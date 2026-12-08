import assert from "node:assert/strict";
import { generateKeyPairSync, verify } from "node:crypto";
import test from "node:test";

import worker from "../../services/api/src/evaluations/essai-firestore-dev.mjs";
import { firestoreDev, isFirestoreDev } from "../../services/api/src/stockage/firestore-dev.mjs";

const project = "deutsch-training-refonte-dev";
const env = { DT_ENV: "e04-firestore-dev", FIRESTORE_MODE: "spark", FIRESTORE_PROJECT_ID: project };

test("le Worker refuse HTTP avant de lire les données d’authentification", async () => {
  const request = new Request("http://worker.dev.example/dev/v2/question");
  const response = await worker.fetch(request, {});
  assert.equal(response.status, 426);
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  assert.deepEqual(await response.json(), { error: "https_required" });
});

test("la configuration refuse un projet hors DEV avant tout appel réseau", () => {
  assert.equal(isFirestoreDev(env), true);
  assert.throws(() => firestoreDev({ ...env, FIRESTORE_PROJECT_ID: "site-scolaire-existant" }), /wrong_project/);
  assert.throws(() => firestoreDev({ ...env, FIRESTORE_MODE: "emulator" }), /wrong_project/);
  const local = { ...env, FIRESTORE_MODE: "emulator", FIRESTORE_PROJECT_ID: "demo-deutsch-training-e04" };
  assert.equal(isFirestoreDev(local), true);
  assert.throws(() => firestoreDev({ ...local, DT_ENV: "production" }), /wrong_project/);
});

test("l'adaptateur Spark signe le JWT et restreint la portée au Firestore DEV", async (t) => {
  const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const email = `dt-e04-worker@${project}.iam.gserviceaccount.com`;
  const serviceAccount = {
    type: "service_account",
    project_id: project,
    client_email: email,
    private_key: privateKey.export({ type: "pkcs8", format: "pem" }),
  };

  const oauth = "https://oauth2.googleapis.com/token";
  const path = `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/e04Attempts/012345`;
  const network = t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url === oauth) {
      const [header, claims, signature] = options.body.get("assertion").split(".");
      assert.equal(options.body.get("grant_type"), "urn:ietf:params:oauth:grant-type:jwt-bearer");
      assert.deepEqual(JSON.parse(Buffer.from(header, "base64url")), { alg: "RS256", typ: "JWT" });
      assert.equal(verify("sha256", Buffer.from(`${header}.${claims}`), publicKey, Buffer.from(signature, "base64url")), true);
      const payload = JSON.parse(Buffer.from(claims, "base64url"));
      assert.equal(payload.iss, email);
      assert.equal(payload.aud, oauth);
      assert.equal(payload.scope, "https://www.googleapis.com/auth/datastore");
      assert.equal(payload.exp - payload.iat, 600);
      return Response.json({ access_token: "test-token", expires_in: 3600 });
    }
    if (url.endsWith("/documents:batchGet")) {
      assert.equal(options.method, "POST");
      assert.equal(options.headers.Authorization, "Bearer test-token");
      assert.equal(options.cache, "no-store");
      assert.deepEqual(JSON.parse(options.body), {
        documents: [`projects/${project}/databases/(default)/documents/e04Attempts/012345`],
      });
      return Response.json([{ found: { fields: { correct: { booleanValue: false } } } }]);
    }
    assert.equal(url, `${path}?currentDocument.exists=false`);
    assert.equal(options.method, "PATCH");
    assert.equal(options.headers.Authorization, "Bearer test-token");
    assert.deepEqual(JSON.parse(options.body), {
      fields: { correct: { booleanValue: true }, requestId: { stringValue: "essai" } },
    });
    return Response.json({ error: { status: "ALREADY_EXISTS" } }, { status: 409 });
  });

  const otherAccount = { ...serviceAccount, project_id: "autre-projet" };
  const withoutAccess = firestoreDev({ ...env, FIRESTORE_SERVICE_ACCOUNT_JSON: JSON.stringify(otherAccount) });
  await assert.rejects(() => withoutAccess.create("e04Attempts/012345", {}), /wrong_service_account/);
  assert.equal(network.mock.callCount(), 0);

  const storage = firestoreDev({ ...env, FIRESTORE_SERVICE_ACCOUNT_JSON: JSON.stringify(serviceAccount) });
  assert.equal(await storage.create("e04Attempts/012345", { correct: true, requestId: "essai" }), false);
  assert.deepEqual(await storage.read("e04Attempts/012345"), { correct: false });
  assert.equal(network.mock.callCount(), 3);
  await assert.rejects(() => storage.read("unrelatedCollection/012345"), /wrong_collection/);
  assert.equal(network.mock.callCount(), 3);
});
