const oauthUrl = "https://oauth2.googleapis.com/token";
const emulatorProject = "demo-deutsch-training-e04";
const cloudProject = "deutsch-training-refonte-dev";
const encoder = new TextEncoder();
let currentToken;

export function isFirestoreDev(env) {
  return env.DT_ENV === "e04-firestore-dev" && (
    env.FIRESTORE_MODE === "emulator" && env.FIRESTORE_PROJECT_ID === emulatorProject
    || env.FIRESTORE_MODE === "spark" && env.FIRESTORE_PROJECT_ID === cloudProject
  );
}

function base64Url(bytes) {
  return btoa(String.fromCharCode(...bytes)).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function encodeJson(value) {
  return base64Url(encoder.encode(JSON.stringify(value)));
}

async function exchange(serviceAccount) {
  const privateKey = serviceAccount.private_key
    .replace("-----BEGIN PRIVATE KEY-----", "")
    .replace("-----END PRIVATE KEY-----", "")
    .replace(/\s/g, "");
  const key = await crypto.subtle.importKey(
    "pkcs8", Uint8Array.from(atob(privateKey), (character) => character.charCodeAt(0)),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"],
  );
  const now = Math.floor(Date.now() / 1000);
  const claims = {
    iss: serviceAccount.client_email,
    aud: oauthUrl,
    scope: "https://www.googleapis.com/auth/datastore",
    iat: now,
    exp: now + 600,
  };
  const unsigned = `${encodeJson({ alg: "RS256", typ: "JWT" })}.${encodeJson(claims)}`;
  const signed = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, encoder.encode(unsigned));
  const response = await fetch(oauthUrl, {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${unsigned}.${base64Url(new Uint8Array(signed))}`,
    }),
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) throw new Error("oauth_unavailable");
  const token = await response.json();
  if (typeof token.access_token !== "string" || !Number.isFinite(token.expires_in)) {
    throw new Error("oauth_invalid");
  }
  return { value: token.access_token, refreshAt: Date.now() + (token.expires_in - 60) * 1000 };
}

async function accessToken(env) {
  if (env.FIRESTORE_MODE === "emulator") return "owner";
  const cacheKey = env.FIRESTORE_SERVICE_ACCOUNT_JSON;
  if (currentToken?.credential === cacheKey && Date.now() < currentToken.refreshAt) {
    return currentToken.value;
  }
  const account = JSON.parse(env.FIRESTORE_SERVICE_ACCOUNT_JSON);
  const project = env.FIRESTORE_PROJECT_ID;
  if (account.project_id !== project || account.type !== "service_account"
    || account.client_email !== `dt-e04-worker@${project}.iam.gserviceaccount.com`) {
    throw new Error("wrong_service_account");
  }
  const token = await exchange(account);
  currentToken = { credential: cacheKey, ...token };
  return token.value;
}

function toFields(data) {
  return Object.fromEntries(Object.entries(data).map(([field, value]) => [
    field, typeof value === "boolean" ? { booleanValue: value } : { stringValue: value },
  ]));
}

export function firestoreDev(env) {
  if (!isFirestoreDev(env)) throw new Error("wrong_project");
  const base = env.FIRESTORE_MODE === "emulator"
    ? "http://127.0.0.1:8789"
    : "https://firestore.googleapis.com";
  const resource = `projects/${env.FIRESTORE_PROJECT_ID}/databases/(default)/documents`;
  const root = `${base}/v1/${resource}`;

  function validate(path) {
    if (!/^(e04Fixtures|e04Attempts)\/[a-f0-9_]+$/.test(path)) {
      throw new Error("wrong_collection");
    }
  }

  async function send(url, method, data) {
    const token = await accessToken(env);
    return fetch(url, {
      method,
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "Cache-Control": "no-store" },
      cache: "no-store",
      body: data ? JSON.stringify(data) : undefined,
      signal: AbortSignal.timeout(7500),
    });
  }

  function request(path, method, query, data) {
    validate(path);
    return send(`${root}/${path}${query}`, method, { fields: toFields(data) });
  }

  return {
    async read(path) {
      validate(path);
      const response = await send(`${root}:batchGet`, "POST", { documents: [`${resource}/${path}`] });
      if (!response.ok) throw new Error("firestore_read_failed");
      const [document] = await response.json();
      if (document?.missing) return null;
      if (!document?.found?.fields) throw new Error("firestore_document_invalid");
      return Object.fromEntries(Object.entries(document.found.fields).map(([field, encoded]) => [
        field, encoded.stringValue ?? encoded.booleanValue,
      ]));
    },

    async create(path, data) {
      const response = await request(path, "PATCH", "?currentDocument.exists=false", data);
      const body = await response.json();
      if (response.ok) return true;
      if (["ALREADY_EXISTS", "FAILED_PRECONDITION"].includes(body.error?.status)) return false;
      throw new Error("firestore_create_failed");
    },

    async release(path) {
      const response = await request(
        path, "PATCH", "?currentDocument.exists=true&updateMask.fieldPaths=released",
        { released: true },
      );
      const body = await response.json();
      if (response.ok) return true;
      if (["NOT_FOUND", "FAILED_PRECONDITION"].includes(body.error?.status)) return false;
      throw new Error("firestore_update_failed");
    },
  };
}
