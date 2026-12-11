export function indicationsPluriel() {
  return /\s*\(\s*(?:Pl\.?|(?:[-−–]\s*)?(?:¨\s*)?(?:en|er|e|n|s)|¨|[-−–])\s*\)/giu;
}

export function sansIndicationsPluriel(texte) {
  return texte.replace(indicationsPluriel(), "").trim();
}

function referenceAvecPlurielsSaisis(reference, reponse) {
  const saisie = reponse.toLowerCase();
  let debut = 0;
  let position = 0;
  let resultat = "";
  for (const marque of reference.matchAll(indicationsPluriel())) {
    const avant = reference.slice(debut, marque.index);
    resultat += avant;
    position += avant.toLowerCase().length;
    if (saisie.startsWith(marque[0].toLowerCase(), position)) {
      resultat += marque[0];
      position += marque[0].toLowerCase().length;
    }
    debut = marque.index + marque[0].length;
  }
  return resultat + reference.slice(debut);
}

export function reponseCorrespond(saisie, attendu, majuscules, plurielFacultatif = true) {
  const nettoyer = texte => texte.trim().normalize("NFC").replace(/[’‘]/g, "'").replace(/\s+/g, " ");
  const reponse = nettoyer(saisie);
  let reference = nettoyer(attendu);
  if (plurielFacultatif) reference = referenceAvecPlurielsSaisis(reference, reponse);
  if (reponse.toLowerCase() !== reference.toLowerCase()) return false;
  if (!majuscules) return true;
  const caracteres = Array.from(reponse);
  return Array.from(reference).every((caractere, index) => !/\p{Lu}/u.test(caractere) || caractere === caracteres[index]);
}

export const scriptPluriels = [reponseCorrespond, indicationsPluriel, sansIndicationsPluriel, referenceAvecPlurielsSaisis].join("\n");
