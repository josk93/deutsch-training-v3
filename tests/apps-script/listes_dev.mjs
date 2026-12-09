import { randomUUID } from "node:crypto";
import { readFileSync, renameSync, writeFileSync } from "node:fs";

import { lireListe } from "../../apps/admin-sheets/listes/coeur.mjs";

export function creerCatalogue(fichier) {
  let listes = [];
  try {
    listes = JSON.parse(readFileSync(fichier, "utf8"));
  } catch (erreur) {
    if (erreur.code !== "ENOENT") throw erreur;
  }
  return {
    pourClasse: classe => listes.filter(liste => liste.niveaux.includes(classe)),
    chercher: id => listes.find(liste => liste.id === id),
    ajouter(saisie) {
      const contenu = lireListe(saisie);
      const existante = listes.find(({ id, ...liste }) => JSON.stringify(liste) === JSON.stringify(contenu));
      if (existante) return existante;
      const liste = { id: randomUUID(), ...contenu };
      const nouveaux = [...listes, liste];
      const temporaire = `${fichier}.tmp`;
      writeFileSync(temporaire, JSON.stringify(nouveaux), { mode: 0o600 });
      renameSync(temporaire, fichier);
      listes = nouveaux;
      return liste;
    },
  };
}
