"""Vérifie la publication et les activités d’une liste fictive sur l’aperçu local."""

import argparse
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


TITRE = "Matériel de classe DEV"
MOTS = {
    "le cahier": "das Heft",
    "le stylo": "der Stift",
    "le livre": "das Buch",
    "la trousse": "das Mäppchen",
    "la règle": "das Lineal",
}


def connexion(page, adresse, classe, pin):
    page.goto(adresse)
    expect(page.get_by_text("Aperçu DEV · Compte fictif Camille · Seconde · PIN 0257")).to_be_visible()
    expect(page.locator("#lienListesClasse")).to_be_hidden()
    page.locator("#prenom").fill("Camille")
    page.locator("#classe").select_option(label=classe)
    page.locator("#pin").fill(pin)
    page.locator("#bouton").click()
    expect(page.locator("#bienvenue")).to_contain_text("Hallo Camille")


def publier(page, adresse):
    page.goto(adresse)
    page.get_by_role("link", name="Ajouter une liste").click()
    page.get_by_label("Titre de la liste").fill(TITRE)
    page.get_by_label("Seconde", exact=True).check()
    contenu = "Allemand\tFrançais\n" + "\n".join(f"{de}\t{fr}" for fr, de in MOTS.items())
    page.get_by_label("Liste allemand–français").fill(contenu)
    page.get_by_role("button", name="Prévisualiser").click()
    expect(page.get_by_role("heading", name=f"{TITRE} · 5 entrées")).to_be_visible()
    expect(page.locator("#mots tr")).to_have_count(5)
    page.get_by_role("button", name="Publier en DEV").click()
    expect(page.get_by_role("status")).to_contain_text(f"{TITRE} est disponible en DEV pour Seconde.")


def ouvrir_liste(page):
    page.get_by_role("link", name="Listes de ma classe").click()
    page.get_by_role("button", name=TITRE, exact=True).click()
    module = page.frame_locator(f'iframe[title="{TITRE}"]')
    expect(module.get_by_role("heading", name=TITRE)).to_be_visible()
    return module


def verifier(navigateur, adresse):
    page = navigateur.new_page(viewport={"width": 390, "height": 844})
    publier(page, adresse)

    connexion(page, adresse, "Première 1", "0348")
    expect(page.locator("#lienListesClasse")).to_be_hidden()
    page.goto(f"{adresse.rstrip('/')}/listes")
    expect(page.get_by_text("Aucune nouvelle liste pour ta classe.")).to_be_visible()
    page.goto(adresse)
    page.get_by_role("button", name="Se déconnecter").click()
    expect(page.locator("#pin")).to_be_visible()

    connexion(page, adresse, "Seconde", "0257")
    expect(page.locator("#lienListesClasse")).to_be_visible()
    session = page.evaluate("sessionStorage.getItem('dt-retour-session')")
    assert session
    page.reload()
    expect(page.locator("#lienListesClasse")).to_be_visible()
    expect(page.locator("#pin")).to_be_hidden()
    assert page.evaluate("sessionStorage.getItem('dt-retour-session')") == session
    module = ouvrir_liste(page)
    expect(module.get_by_role("cell", name="das Heft")).to_be_visible()
    expect(module.locator("#week")).to_be_hidden()
    expect(module.locator("#progressStudent")).not_to_contain_text("Moyenne")
    expect(module.get_by_role("button", name="Cartes mémoire", exact=True)).to_be_visible()
    expect(module.get_by_role("button", name="Exercices", exact=True)).to_be_visible()
    module.get_by_role("button", name="Test hebdomadaire", exact=True).click()
    for index in range(1, 6):
        expect(module.get_by_text(f"Question {index} / 5", exact=True)).to_be_visible()
        entree = module.locator("#entry")
        reponse = MOTS[module.locator(".word").inner_text().strip()]
        if reponse == "das Heft":
            entree.fill("das heft")
            entree.press("Enter")
            expect(module.locator("#feedback")).to_contain_text("Nomen schreibt man groß")
        entree.fill(reponse)
        entree.press("Enter")
    expect(module.get_by_role("heading", name="Résultat : 5 / 5")).to_be_visible()
    expect(module.locator("#sendstatus")).to_have_text("Résultat transmis.")

    page.goto(adresse)
    page.get_by_role("button", name="Se déconnecter").click()
    expect(page.locator("#pin")).to_be_visible()
    expect(page.locator("#lienListesClasse")).to_be_hidden()
    page.close()
    page = navigateur.new_page(viewport={"width": 390, "height": 844})
    connexion(page, adresse, "Seconde", "0257")
    module = ouvrir_liste(page)
    expect(module.locator("#progressStudent")).to_contain_text("Tests faits : 1/1")
    page.goto(adresse)
    page.locator('button[data-niveau="seconde"]').click()
    page.locator("#moduleButton").click()
    ancien = page.frame_locator("#moduleFrame")
    expect(ancien.locator("#progressStudent")).to_contain_text("Tests faits : 0/10")
    print("Collage, aperçu, publication et séparation entre classes : OK")
    print("Entrée des listes dans l’accueil habituel et session conservée après rechargement : OK")
    print("Test de la liste importée terminé, relu et séparé du suivi historique : OK")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("adresse")
    parser.add_argument("--chromium", default="/usr/bin/chromium")
    args = parser.parse_args()
    url = urlsplit(args.adresse)
    if url.scheme != "http" or url.hostname not in {"127.0.0.1", "localhost"}:
        parser.error("L’aperçu testé doit être sur localhost.")
    with sync_playwright() as outils:
        navigateur = outils.chromium.launch(executable_path=args.chromium, args=["--no-sandbox"])
        try:
            verifier(navigateur, args.adresse)
        finally:
            navigateur.close()


if __name__ == "__main__":
    main()
