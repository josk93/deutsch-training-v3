import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const API = "https://firebasehosting.googleapis.com/v1beta1";
const FICHIERS_MODIFIES = ["/index.html", "/listes-eleve.js"];
const LIBELLE_BASE = "deutsch-training-base";

export async function heberger({ action, site, base, argument, jeton, projetQuota = site, requete = fetch }) {
  if (!["inspecter", "preparer", "publier"].includes(action) || !/^[a-z\d-]+$/.test(site ?? "") ||
      !/^[a-f\d]{6,}$/i.test(base ?? "") || (action !== "inspecter" && !argument)) {
    throw Error("Usage : node hebergement-firebase.mjs inspecter|preparer|publier SITE BASE [DOSSIER_OU_VERSION]");
  }
  const nomSite = `sites/${site}`;
  const publications = `${nomSite}/channels/live/releases`;

  async function envoyer(url, { method = "GET", json, binaire } = {}) {
    const headers = { Authorization: `Bearer ${jeton}`, "x-goog-user-project": projetQuota };
    if (json !== undefined) headers["Content-Type"] = "application/json";
    if (binaire) headers["Content-Type"] = "application/octet-stream";
    const reponse = await requete(url, {
      method, headers, body: binaire ?? (json === undefined ? undefined : JSON.stringify(json)), redirect: "error",
    });
    if (!reponse.ok) {
      const { error } = await reponse.json().catch(() => ({}));
      throw Error(`Firebase Hosting (${reponse.status}) : ${error?.message ?? reponse.statusText}`);
    }
    return binaire ? undefined : reponse.json();
  }
  const firebase = (chemin, options) => envoyer(`${API}/${chemin}`, options);
  const versionActive = async () => (await firebase(`${publications}?pageSize=1`)).releases?.[0]?.version?.name;
  const active = await versionActive();
  if (!active?.startsWith(`${nomSite}/versions/${base}`)) {
    throw Error(`La version Firebase en ligne a changé (${active ?? "version introuvable"}).`);
  }

  if (action === "publier") {
    if (!/^[\w-]+$/.test(argument)) throw Error("Indique l’identifiant de la version préparée.");
    const nom = `${nomSite}/versions/${argument}`;
    const version = await firebase(nom);
    if (version.status !== "FINALIZED" || version.labels?.[LIBELLE_BASE] !== active.split("/").at(-1)) {
      throw Error("La version préparée ne correspond pas à la version actuellement en ligne.");
    }
    if (await versionActive() !== active) throw Error("La version Firebase en ligne a changé pendant la vérification.");
    const publication = await firebase(`${publications}?versionName=${encodeURIComponent(nom)}`, { method: "POST", json: {} });
    return { ancienne: active, publiee: publication.version?.name ?? nom };
  }

  const version = await firebase(active);
  const fichiers = new Map();
  let pageToken;
  do {
    const parametres = new URLSearchParams({ pageSize: "1000" });
    if (pageToken) parametres.set("pageToken", pageToken);
    const page = await firebase(`${active}/files?${parametres}`);
    for (const fichier of page.files ?? []) {
      fichiers.set(fichier.path.startsWith("/") ? fichier.path : `/${fichier.path}`, fichier.hash);
    }
    pageToken = page.nextPageToken;
  } while (pageToken);
  if (!fichiers.has("/index.html") || !fichiers.has("/api.js")) {
    throw Error("L’accueil et le script de connexion doivent être présents dans la version active.");
  }
  if (action === "inspecter") return { version: active, fichiers: [...fichiers.keys()] };
  if (!version.config) throw Error("La configuration de la version active n’a pas été fournie.");

  const envois = new Map();
  for (const chemin of FICHIERS_MODIFIES) {
    const donnees = gzipSync(readFileSync(join(argument, chemin.slice(1))));
    const empreinte = createHash("sha256").update(donnees).digest("hex");
    fichiers.set(chemin, empreinte);
    envois.set(empreinte, donnees);
  }
  const candidate = await firebase(`${nomSite}/versions`, {
    method: "POST", json: { config: version.config, labels: { [LIBELLE_BASE]: active.split("/").at(-1) } },
  });
  const chargement = await firebase(`${candidate.name}:populateFiles`, {
    method: "POST", json: { files: Object.fromEntries(fichiers) },
  });
  if (chargement.uploadRequiredHashes?.length) {
    const url = new URL(chargement.uploadUrl);
    if (url.protocol !== "https:" || url.host !== "upload-firebasehosting.googleapis.com") {
      throw Error("Adresse de chargement Firebase inattendue.");
    }
    for (const hash of chargement.uploadRequiredHashes) {
      const binaire = envois.get(hash);
      if (!binaire) throw Error("Firebase demande un fichier d’origine absent de la copie locale.");
      await envoyer(`${url.href.replace(/\/$/, "")}/${hash}`, { method: "POST", binaire });
    }
  }
  await firebase(`${candidate.name}?updateMask=status`, { method: "PATCH", json: { status: "FINALIZED" } });
  return { ancienne: active, preparee: candidate.name, fichiersModifies: FICHIERS_MODIFIES };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [action, site, base, argument] = process.argv.slice(2);
  try {
    const jeton = execFileSync("gcloud", ["auth", "print-access-token", "--quiet"], { encoding: "utf8" }).trim();
    const projetQuota = process.env.GOOGLE_CLOUD_QUOTA_PROJECT || site;
    console.log(JSON.stringify(await heberger({ action, site, base, argument, jeton, projetQuota }), null, 2));
  } catch (erreur) {
    console.error(erreur.message);
    process.exitCode = 1;
  }
}
