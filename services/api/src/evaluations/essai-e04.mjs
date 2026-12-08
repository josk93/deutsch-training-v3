import { DurableObject } from "cloudflare:workers";

const encoder = new TextEncoder();
const limits = { bytes: 1024, answer: 160 };
const prompt = "Saisis le code fictif communiqué par la personne qui organise l’essai.";
const seatToken = /^Bearer ([a-f0-9]{32})\.([a-f0-9]{64})$/;
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const methods = new Map([
  ["/dev/v1/question", "GET"],
  ["/dev/v1/answer", "POST"],
  ["/dev/v1/release", "POST"],
  ["/dev/v1/feedback", "GET"],
]);

function json(status, body) {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function failure(status, error) {
  return json(status, { error });
}

function configured(env) {
  const expiry = Date.parse(env.DEV_EXPIRES_AT);
  return env.DT_ENV === "e04-test"
    && /^[a-f0-9]{64}$/.test(env.DEV_ACCESS_KEY ?? "")
    && typeof env.DEV_ANSWER === "string" && env.DEV_ANSWER.trim().length > 0
    && env.DEV_ANSWER.length <= limits.answer
    && typeof env.DEV_TRANSCRIPT === "string" && env.DEV_TRANSCRIPT.length > 0
    && env.DEV_TRANSCRIPT.length <= limits.bytes
    && expiry > Date.now();
}

async function verified(env, message, signature) {
  if (!/^[a-f0-9]{64}$/.test(signature ?? "")) return false;
  const bytes = Uint8Array.fromHex(signature);
  const key = await crypto.subtle.importKey(
    "raw", Uint8Array.fromHex(env.DEV_ACCESS_KEY),
    { name: "HMAC", hash: "SHA-256" }, false, ["verify"],
  );
  return crypto.subtle.verify("HMAC", key, bytes, encoder.encode(message));
}

async function readAnswer(request) {
  if (!request.body || request.headers.get("Content-Type")?.split(";")[0] !== "application/json") {
    return null;
  }

  const reader = request.body.getReader();
  const buffer = new Uint8Array(limits.bytes);
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (size + value.length > buffer.length) {
        await reader.cancel();
        return null;
      }
      buffer.set(value, size);
      size += value.length;
    }
    const input = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(buffer.subarray(0, size)));
    if (!input || typeof input.requestId !== "string" || !uuid.test(input.requestId)
      || typeof input.answer !== "string" || input.answer.length > limits.answer
      || !input.answer.trim()) return null;

    return { requestId: input.requestId, answer: input.answer };
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    const method = methods.get(path);
    if (!method || method !== request.method) return failure(404, "not_found");
    if (!configured(env)) return failure(503, "test_unavailable");

    try {
      const match = seatToken.exec(request.headers.get("Authorization") ?? "");
      if (!match || !await verified(env, `seat:${match[1]}`, match[2])) {
        return failure(401, "unauthorized");
      }

      if (path === "/dev/v1/question") return json(200, { prompt });
      const attempt = env.ATTEMPTS.getByName(match[1]);

      if (path === "/dev/v1/answer") {
        const input = await readAnswer(request);
        if (!input) return failure(400, "invalid_answer");
        const result = await attempt.submit(input);
        return result ? json(200, { correct: result.correct }) : failure(409, "attempt_used");
      }

      if (path === "/dev/v1/release") {
        const proof = request.headers.get("X-Dev-Release-Proof");
        if (!await verified(env, `release:${match[1]}`, proof)) {
          return failure(403, "forbidden");
        }
        return await attempt.release()
          ? json(200, { released: true }) : failure(409, "attempt_required");
      }

      if (!await attempt.isReleased()) return failure(403, "feedback_locked");
      return json(200, { answer: env.DEV_ANSWER, transcript: env.DEV_TRANSCRIPT });
    } catch {
      return failure(503, "test_unavailable");
    }
  },
};

export class TestAttempt extends DurableObject {
  submit({ requestId, answer }) {
    const correct = answer.trim().normalize("NFC") === this.env.DEV_ANSWER.trim().normalize("NFC");
    const storage = this.ctx.storage;
    return storage.transactionSync(() => {
      const previous = storage.kv.get("attempt");
      if (previous) return previous.requestId === requestId ? { correct: previous.correct } : null;
      storage.kv.put("attempt", { requestId, correct, released: false });
      return { correct };
    });
  }

  release() {
    const storage = this.ctx.storage;
    return storage.transactionSync(() => {
      const attempt = storage.kv.get("attempt");
      if (!attempt) return false;
      if (!attempt.released) storage.kv.put("attempt", { ...attempt, released: true });
      return true;
    });
  }

  isReleased() {
    return this.ctx.storage.kv.get("attempt")?.released === true;
  }
}
