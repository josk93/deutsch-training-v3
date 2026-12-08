import { firestoreDev, isFirestoreDev } from "../stockage/firestore-dev.mjs";

const encoder = new TextEncoder();
const routes = new Map([
  ["/dev/v2/login", "POST"],
  ["/dev/v2/question", "GET"],
  ["/dev/v2/answer", "POST"],
  ["/dev/v2/result", "GET"],
  ["/dev/v2/release", "POST"],
  ["/dev/v2/feedback", "GET"],
]);
const tokenPattern = /^Bearer ([a-f0-9]{32})\.([a-f0-9]{64})$/;
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;

function response(status, data) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}

function fail(status, error) {
  return response(status, { error });
}

async function body(request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  try {
    const bytes = new Uint8Array(1024);
    let offset = 0;
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(0, offset)));
      if (offset + chunk.value.length > bytes.length) {
        await reader.cancel();
        return null;
      }
      bytes.set(chunk.value, offset);
      offset += chunk.value.length;
    }
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

function decodeHex(value) {
  return Uint8Array.from(value.match(/../g), (pair) => Number.parseInt(pair, 16));
}

async function signature(key, message) {
  const bytes = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function verify(key, message, proof) {
  return /^[a-f0-9]{64}$/.test(proof ?? "") && crypto.subtle.verify(
    "HMAC", key, decodeHex(proof), encoder.encode(message),
  );
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (url.protocol !== "https:" && url.hostname !== "127.0.0.1") {
      return fail(426, "https_required");
    }
    if (routes.get(path) !== request.method) return fail(404, "not_found");
    if (!isFirestoreDev(env)
      || !/^[a-f0-9]{64}$/.test(env.DEV_ACCESS_KEY ?? "")
      || !/^[a-f0-9]{32}$/.test(env.DEV_RUN_ID ?? "")
      || !(Date.parse(env.DEV_EXPIRES_AT) > Date.now())) return fail(503, "dev_unavailable");

    try {
      const token = tokenPattern.exec(request.headers.get("Authorization") ?? "");
      if (!token) return fail(401, "unauthorized");
      const [, seat, proof] = token;
      const key = await crypto.subtle.importKey(
        "raw", decodeHex(env.DEV_ACCESS_KEY),
        { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"],
      );
      const context = `${env.DEV_RUN_ID}:${seat}`;
      const login = path === "/dev/v2/login";
      if (!await verify(key, `${login ? "invite" : "session"}:${context}`, proof)) {
        return fail(401, "unauthorized");
      }
      if (login) {
        const input = await body(request);
        const pinHex = (await signature(key, `pin:${context}`)).slice(0, 8);
        const expectedPin = String(parseInt(pinHex, 16) % 1_000_000).padStart(6, "0");
        if (input?.pin !== expectedPin) return fail(401, "unauthorized");
        return response(200, { session: `${seat}.${await signature(key, `session:${context}`)}` });
      }

      const db = firestoreDev(env);
      const fixturePath = `e04Fixtures/${env.DEV_RUN_ID}`;
      const attemptPath = `e04Attempts/${env.DEV_RUN_ID}_${seat}`;
      if (path === "/dev/v2/question") {
        const question = await db.read(fixturePath);
        if (!question || typeof question.prompt !== "string") return fail(503, "dev_unavailable");
        return response(200, { prompt: question.prompt });
      }
      if (path === "/dev/v2/answer") {
        const input = await body(request);
        if (typeof input?.requestId !== "string" || !uuid.test(input.requestId)
          || typeof input.answer !== "string" || !input.answer.trim()
          || input.answer.length > 160) return fail(400, "invalid_answer");
        const question = await db.read(fixturePath);
        if (!question || typeof question.answer !== "string") return fail(503, "dev_unavailable");
        const correct = input.answer.trim().normalize("NFC") === question.answer.trim().normalize("NFC");
        if (await db.create(attemptPath, { requestId: input.requestId, correct, released: false })) {
          return response(200, { correct });
        }
        const previous = await db.read(attemptPath);
        return previous?.requestId === input.requestId
          ? response(200, { correct: previous.correct }) : fail(409, "attempt_used");
      }
      if (path === "/dev/v2/release") {
        if (!await verify(key, `release:${context}`, request.headers.get("X-Dev-Release-Proof"))) {
          return fail(403, "forbidden");
        }
        return await db.release(attemptPath)
          ? response(200, { released: true }) : fail(409, "attempt_required");
      }

      const saved = await db.read(attemptPath);
      if (path === "/dev/v2/result") {
        return saved ? response(200, { correct: saved.correct }) : fail(404, "not_recorded");
      }
      if (!saved?.released) return fail(403, "feedback_locked");
      const question = await db.read(fixturePath);
      if (!question || typeof question.answer !== "string" || typeof question.transcript !== "string") {
        return fail(503, "dev_unavailable");
      }
      return response(200, { answer: question.answer, transcript: question.transcript });
    } catch {
      return fail(503, "dev_unavailable");
    }
  },
};
