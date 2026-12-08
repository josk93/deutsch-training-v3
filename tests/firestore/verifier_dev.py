"""Parcours PIN fictif → sujet → correction → résultat persisté, sur DEV uniquement."""

import argparse
import hashlib
import hmac
import json
import re
import statistics
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from threading import Barrier, Lock
from urllib.parse import urlsplit
from uuid import uuid4

EMULATOR = "http://127.0.0.1:8789"
DEMO_PROJECT = "demo-deutsch-training-e04"
DEV_PROJECT = "deutsch-training-refonte-dev"


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, new_url):
        return None


class Campaign:
    def __init__(self, base, project, fixture):
        self.base = base
        self.fixture = fixture
        self.key = bytes.fromhex(fixture["DEV_ACCESS_KEY"])
        origin = EMULATOR if project == DEMO_PROJECT else "https://firestore.googleapis.com"
        root = f"{origin}/v1/projects/{project}/databases/(default)/documents"
        self.document = f"{root}/e04Fixtures/{fixture['DEV_RUN_ID']}"
        self.transport = urllib.request.build_opener(NoRedirect())
        self.count_lock = Lock()
        self.requests = 0

    def sign(self, use, seat):
        message = f"{use}:{self.fixture['DEV_RUN_ID']}:{seat}"
        return hmac.new(self.key, message.encode(), hashlib.sha256).hexdigest()

    def request(self, url, expected, method="GET", headers=None, data=None, worker=False, reveal=False):
        headers = {"User-Agent": "Deutsch-Training-E04-DEV/1.0", **(headers or {})}
        if data is not None:
            headers["Content-Type"] = "application/json"
            data = json.dumps(data).encode()
        request = urllib.request.Request(url, data=data, method=method, headers=headers)
        with self.count_lock:
            self.requests += 1
        try:
            result = self.transport.open(request, timeout=20)
        except urllib.error.HTTPError as error:
            result = error
        with result:
            allowed = (expected,) if isinstance(expected, int) else expected
            assert result.status in allowed, f"{urlsplit(url).path}: HTTP {result.status}, attendu {allowed}"
            if worker:
                assert result.headers.get("Cache-Control") == "no-store"
            payload = result.read(8192)
            assert len(payload) < 8192
            document = json.loads(payload)
            if not reveal:
                application_data = json.dumps(document, ensure_ascii=False)
                assert self.fixture["answer"] not in application_data
                assert self.fixture["transcript"] not in application_data
            return result.status, document

    def call(self, endpoint, expected, token=None, data=None, method="GET", release_for=None, reveal=False):
        headers = {"Authorization": f"Bearer {token}"} if token else {}
        if release_for:
            headers["X-Dev-Release-Proof"] = self.sign("release", release_for)
        return self.request(
            f"{self.base}/dev/v2/{endpoint}", expected, method, headers, data, worker=True, reveal=reveal,
        )

    def login(self, seat, incorrect=False):
        invite = f"{seat}.{self.sign('invite', seat)}"
        pin = int(self.sign("pin", seat)[:8], 16) % 1_000_000
        typed_pin = (pin + 1) % 1_000_000 if incorrect else pin
        _, data = self.call("login", 401 if incorrect else 200, invite, {"pin": f"{typed_pin:06}"}, "POST")
        return data.get("session")

    def answer(self, session, text, expected=200, request_id=None):
        return self.call(
            "answer", expected, session, {"requestId": request_id or str(uuid4()), "answer": text}, "POST",
        )

    def seed_emulator(self):
        assert self.document.startswith(f"{EMULATOR}/")
        fields = {name: {"stringValue": self.fixture[name]} for name in ("prompt", "answer", "transcript")}
        self.request(f"{self.document}?currentDocument.exists=false", 200, "PATCH",
                     {"Authorization": "Bearer owner"}, {"fields": fields}, reveal=True)

    def verify_access_and_persistence(self):
        self.request(self.document, (401, 403))
        self.call("question", 401)
        self.call("feedback", 401)
        self.call("corrige", 404)
        seat, other = uuid4().hex, uuid4().hex
        self.login(seat, incorrect=True)
        session = self.login(seat)
        other_session = self.login(other)
        self.call("question", 401, f"{seat}.{self.sign('invite', seat)}")
        assert self.call("question", 200, session)[1] == {"prompt": self.fixture["prompt"]}
        self.call("feedback", 403, session)
        self.call("result", 404, session)
        self.call("release", 403, session, method="POST", release_for=other)
        self.call("release", 409, session, method="POST", release_for=seat)
        self.call("answer", 400, session, {"answer": "x" * 2048}, method="POST")

        request_id = str(uuid4())
        assert self.answer(session, "incorrect", request_id=request_id)[1] == {"correct": False}
        assert self.answer(session, self.fixture["answer"], request_id=request_id)[1] == {"correct": False}
        self.answer(session, self.fixture["answer"], 409)
        renewed = self.login(seat)
        assert self.call("result", 200, renewed)[1] == {"correct": False}
        self.call("result", 404, other_session)
        self.call("feedback", 403, renewed)
        self.call("release", 200, renewed, method="POST", release_for=seat)
        assert self.call("feedback", 200, renewed, reveal=True)[1] == {
            "answer": self.fixture["answer"], "transcript": self.fixture["transcript"],
        }
        self.call("feedback", 403, other_session)

        concurrent = self.login(uuid4().hex)
        with ThreadPoolExecutor(max_workers=8) as pool:
            outcomes = list(pool.map(
                lambda _: self.answer(concurrent, self.fixture["answer"], (200, 409))[0], range(8),
            ))
        assert sorted(outcomes) == [200] + [409] * 7

    def load(self, learners):
        barrier = Barrier(learners, timeout=60)

        def journey(_):
            seat = uuid4().hex
            session = self.login(seat)
            assert self.call("question", 200, session)[1] == {"prompt": self.fixture["prompt"]}
            barrier.wait()
            start = time.perf_counter()
            assert self.answer(session, self.fixture["answer"])[1] == {"correct": True}
            milliseconds = (time.perf_counter() - start) * 1000
            assert self.call("result", 200, session)[1] == {"correct": True}
            return milliseconds

        with ThreadPoolExecutor(max_workers=learners) as pool:
            samples = sorted(pool.map(journey, range(learners)))
        p95 = samples[(len(samples) * 95 + 99) // 100 - 1]
        print(f"{learners:3} élèves : {len(samples)}/{learners} résultats relus, "
              f"correction p50 {statistics.median(samples):.1f} ms, p95 {p95:.1f} ms", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("base")
    parser.add_argument("project")
    parser.add_argument("fixture", type=Path)
    parser.add_argument("--seed-emulator", action="store_true")
    args = parser.parse_args()
    base = args.base.rstrip("/")
    local = bool(re.fullmatch(r"http://127\.0\.0\.1:[0-9]{1,5}", base))
    cloud = bool(re.fullmatch(r"https://deutsch-training-firestore-dev-e224098\.[a-z0-9-]+\.workers\.dev", base))
    if not ((local and args.project == DEMO_PROJECT)
            or ((local or cloud) and args.project == DEV_PROJECT and not args.seed_emulator)):
        parser.error("Origine Worker et projet Firestore DEV incompatibles.")
    fixture = json.loads(args.fixture.read_text(encoding="utf-8"))
    if not re.fullmatch(r"[a-f0-9]{32}", fixture["DEV_RUN_ID"]):
        parser.error("Identifiant de campagne DEV invalide.")
    trial = Campaign(base, args.project, fixture)
    if args.seed_emulator:
        trial.seed_emulator()
    trial.verify_access_and_persistence()
    print("PIN fictif, Firestore direct interdit, E04, rejeu, concurrence et relecture : OK", flush=True)
    for count in (1, 10, 30, 100):
        trial.load(count)
    print(f"{trial.requests} requêtes HTTP de contrôle, avec l’amorçage éventuel.", flush=True)


if __name__ == "__main__":
    main()
