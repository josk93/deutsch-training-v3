export function indicationsPluriel() {
  return /\s*\(\s*(?:Pl\.?|(?:[-−–]\s*)?(?:¨\s*)?(?:en|er|e|n|s)|¨|[-−–])\s*\)/giu;
}

export function sansIndicationsPluriel(texte) {
  return texte.replace(indicationsPluriel(), "").trim();
}

export function reponseSelonCasse(saisie, attendu, casse, allemand, plurielFacultatif = false) {
  const echapper = texte => texte.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const fragment = texte => Array.from(texte, lettre => {
    if (allemand && /[ßẞ]/u.test(lettre)) {
      return lettre === "ß" && casse === "exacte" ? "(?:[ßẞB]|ss)" : "(?:[ßẞB]|[sS]{2})";
    }
    if (casse === "exacte" || (casse === "majuscules" && /\p{Lu}/u.test(lettre))) return echapper(lettre);
    const minuscule = lettre.toLowerCase();
    const majuscule = lettre.toUpperCase();
    return minuscule === majuscule || majuscule.toLowerCase() !== minuscule
      ? echapper(lettre) : `(?:${echapper(minuscule)}|${echapper(majuscule)})`;
  }).join("");
  let debut = 0;
  let motif = "";
  if (plurielFacultatif) {
    for (const marque of attendu.matchAll(indicationsPluriel())) {
      motif += fragment(attendu.slice(debut, marque.index)) + `(?:${fragment(marque[0])})?`;
      debut = marque.index + marque[0].length;
    }
  }
  motif += fragment(attendu.slice(debut));
  return new RegExp(`^${motif}$`, "u").test(saisie);
}

export function reponseCorrespond(saisie, attendu, majuscules, allemand = true) {
  const nettoyer = texte => texte.trim().normalize("NFC").replace(/[’‘]/g, "'").replace(/\s+/g, " ");
  return reponseSelonCasse(nettoyer(saisie), nettoyer(attendu), majuscules ? "majuscules" : "indifferente",
    allemand, allemand);
}

export const scriptPluriels = [reponseCorrespond, indicationsPluriel, sansIndicationsPluriel, reponseSelonCasse].join("\n");
