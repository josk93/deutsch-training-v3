"""Vérifie l’interface de Basisvokabeln sur une instance DEV locale fraîche."""

import argparse
import re
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


def ouvrir_module(page):
    expect(page.get_by_text("Aperçu DEV · Compte fictif Camille · Seconde · PIN 0257")).to_be_visible()
    page.locator("#prenom").fill("Camille")
    page.locator("#classe").select_option(label="Seconde")
    page.locator("#pin").fill("0257")
    page.locator("#bouton").click()
    page.locator('button[data-niveau="seconde"]').click()
    page.locator("#moduleButton").click()
    module = page.frame_locator("#moduleFrame")
    expect(module.locator("header h1")).to_contain_text("Basisvokabeln")
    return module


def verifier(navigateur, adresse):
    premier_contexte = navigateur.new_context(viewport={"width": 390, "height": 844})
    page = premier_contexte.new_page()
    page.goto(adresse)
    module = ouvrir_module(page)
    semaine = re.compile(r"^Semaine 1\s*Modalité")
    module.get_by_role("button", name=semaine).click()
    module.get_by_role("button", name="Liste de vocabulaire", exact=True).click()

    traductions = {}
    for ligne in module.locator("table tr").all()[1:]:
        cellules = ligne.locator("td")
        allemand = cellules.nth(1).locator("b").inner_text().split(" · ", 1)[0]
        francais = cellules.nth(2).inner_text()
        traductions[francais.strip()] = allemand.strip()
    total = len(traductions)
    assert total == 15
    module.get_by_role("button", name="Test hebdomadaire", exact=True).click()

    for index in range(1, total + 1):
        expect(module.get_by_text(f"Question {index} / {total}", exact=True)).to_be_visible()
        mot = module.locator(".word").inner_text().strip()
        saisie = module.locator("#entry")
        if index == 1:
            saisie.fill("erreur fictive")
            saisie.press("Enter")
            expect(module.locator("#feedback")).to_contain_text("Bitte noch einmal!")
        saisie.fill(traductions[mot])
        saisie.press("Enter")

    expect(module.get_by_role("heading", name="Résultat : 15 / 15")).to_be_visible()
    expect(module.get_by_text("Correct dès le premier essai : 14 / 15")).to_be_visible()
    expect(module.locator("#sendstatus")).to_have_text("Résultat transmis.")
    print("Navigateur mobile : test hebdomadaire terminé et résultat transmis (14/15 au premier essai, 15/15 final).")

    page.locator("#retour").click()
    page.get_by_role("button", name="Se déconnecter").click()
    expect(page.locator("#pin")).to_be_visible()
    premier_contexte.close()

    second_contexte = navigateur.new_context(viewport={"width": 390, "height": 844})
    page = second_contexte.new_page()
    page.goto(adresse)
    module = ouvrir_module(page)
    progression = module.locator("#progressStudent")
    expect(progression).to_contain_text("Tests faits : 1/10")
    progression.get_by_text("Ma progression", exact=True).click()
    expect(progression.get_by_text("Premier essai : 93 % · Résultat : 100 %", exact=False).first).to_be_visible()
    print("Nouveau navigateur : même résultat retrouvé après reconnexion.")
    second_contexte.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("adresse", help="Adresse HTTP locale de l’aperçu DEV")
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
