"""Contrôles HTTP du Worker E04 isolé, sans dépendance Python externe."""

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


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, new_url):
        return None


class Trial:
    def __init__(self, base, credentials):
        self.base = base
        self.key = bytes.fromhex(credentials["DEV_ACCESS_KEY"])
        self.answer = credentials["DEV_ANSWER"]
        self.transcript = credentials["DEV_TRANSCRIPT"]
        self.requests = 0
        self.lock = Lock()
        self.http = urllib.request.build_opener(NoRedirect())

    def sign(self, purpose, seat):
        return hmac.new(self.key, f"{purpose}:{seat}".encode(), hashlib.sha256).hexdigest()

    def call(self, path, status, *, seat=None, method="GET", body=None, release_for=None, reveal=False):
        headers = {"User-Agent": "Deutsch-Training-E04-Test/1.0"}
        if seat:
            headers["Authorization"] = f"Bearer {seat}.{self.sign('seat', seat)}"
        if release_for:
            headers["X-Dev-Release-Proof"] = self.sign("release", release_for)
        if body is not None:
            headers["Content-Type"] = "application/json"
        request = urllib.request.Request(
            f"{self.base}{path}", data=body, headers=headers, method=method,
        )
        with self.lock:
            self.requests += 1
        try:
            response = self.http.open(request, timeout=20)
        except urllib.error.HTTPError as error:
            response = error
        with response:
            allowed = (status,) if isinstance(status, int) else status
            assert response.status in allowed, f"{path}: HTTP {response.status}, attendu {allowed}"
            assert response.headers.get("Cache-Control") == "no-store", path
            payload = response.read(4096)
            assert len(payload) < 4096, path
            document = json.loads(payload)

        if not reveal:
            serialized = json.dumps(document, ensure_ascii=False)
            assert self.answer not in serialized, f"{path}: corrigé exposé"
            assert self.transcript not in serialized, f"{path}: transcription exposée"
        return response.status, document

    def submit(self, seat, answer, expected=200, request_id=None):
        body = json.dumps({"requestId": request_id or str(uuid4()), "answer": answer}).encode()
        return self.call("/dev/v1/answer", expected, seat=seat, method="POST", body=body)

    def verify_confidentiality(self):
        seat, other = uuid4().hex, uuid4().hex
        for path in ["/dev/v1/question", "/dev/v1/feedback"]:
            self.call(path, 401)
        for path in ["/corrige.json", "/transcription.txt", "/dev/v1/corrige"]:
            self.call(path, 404, seat=seat)
        _, question = self.call("/dev/v1/question", 200, seat=seat)
        assert set(question) == {"prompt"}
        self.call("/dev/v1/feedback", 403, seat=seat)
        self.call("/dev/v1/release", 403, seat=seat, method="POST")
        self.call("/dev/v1/release", 403, seat=seat, method="POST", release_for=other)
        self.call("/dev/v1/release", 409, seat=seat, method="POST", release_for=seat)

        for payload in [b"{", b" " * 1025, b'{"answer":5}']:
            self.call("/dev/v1/answer", 400, seat=seat, method="POST", body=payload)
        request_id = str(uuid4())
        assert self.submit(seat, "code incorrect", request_id=request_id)[1] == {"correct": False}
        assert self.submit(seat, self.answer, request_id=request_id)[1] == {"correct": False}
        self.submit(seat, self.answer, 409)
        self.call("/dev/v1/feedback", 403, seat=seat)
        self.call("/dev/v1/release", 200, seat=seat, method="POST", release_for=seat)
        self.call("/dev/v1/release", 200, seat=seat, method="POST", release_for=seat)
        _, feedback = self.call("/dev/v1/feedback", 200, seat=seat, reveal=True)
        assert feedback == {"answer": self.answer, "transcript": self.transcript}
        self.call("/dev/v1/feedback", 403, seat=other)

        concurrent_seat = uuid4().hex
        with ThreadPoolExecutor(max_workers=8) as pool:
            outcomes = list(pool.map(
                lambda _: self.submit(concurrent_seat, self.answer, (200, 409))[0], range(8),
            ))
        assert sorted(outcomes) == [200] + [409] * 7

    def verify_load(self, concurrency):
        submit_together = Barrier(concurrency, timeout=25)

        def run_seat(_):
            seat = uuid4().hex
            self.call("/dev/v1/question", 200, seat=seat)
            submit_together.wait()
            start = time.perf_counter()
            _, result = self.submit(seat, self.answer)
            duration = (time.perf_counter() - start) * 1000
            assert result == {"correct": True}
            self.call("/dev/v1/feedback", 403, seat=seat)
            return duration

        with ThreadPoolExecutor(max_workers=concurrency) as pool:
            samples = sorted(pool.map(run_seat, range(concurrency)))
        p95 = samples[(len(samples) * 95 + 99) // 100 - 1]
        print(f"{concurrency:3} élèves : {len(samples)}/{concurrency} corrigés, "
              f"p50 {statistics.median(samples):.1f} ms, p95 {p95:.1f} ms")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("base")
    parser.add_argument("credentials", type=Path)
    args = parser.parse_args()
    base = args.base.rstrip("/")
    parts = urlsplit(base)
    valid = (
        parts.scheme == "http" and parts.hostname in {"localhost", "127.0.0.1"}
        or parts.scheme == "https"
        and re.fullmatch(r"deutsch-training-e04-dev-2ab89ee\.[a-z0-9-]+\.workers\.dev", parts.netloc)
    )
    if not valid or parts.path or parts.query or parts.fragment or parts.username:
        parser.error("Une origine localhost ou le sous-domaine exact du Worker DEV est requis.")
    trial = Trial(base, json.loads(args.credentials.read_text(encoding="utf-8")))
    trial.verify_confidentiality()
    print("Confidentialité, autorisations, rejeu et concurrence d’une tentative : OK")
    for concurrency in (1, 10, 30, 100):
        trial.verify_load(concurrency)
    print(f"Requêtes HTTP : {trial.requests}. Latence client, CPU Cloudflare non mesuré.")


if __name__ == "__main__":
    main()
