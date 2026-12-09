"""Vérifie les confirmations dans un cadre qui interdit les fenêtres du navigateur."""

import subprocess
from pathlib import Path
from shutil import which
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


RACINE = Path(__file__).resolve().parents[2]
ATELIER = "https://atelier.test"
PARENT = "https://apercu.test/"

SIMULATION = """
let liste = { id: 'exemple', titre: 'Liste fictive', niveaux: ['Seconde'],
  mots: [['lesen', 'lire']], revision: 1, archivee: false };
brancherAtelier(async (url, donnees) => {
  if (url.endsWith('/catalogue')) return { listes: liste ? [liste] : [] };
  if (url.endsWith('/charger')) return { liste };
  if (url.endsWith('/visibilite')) {
    liste = { ...liste, archivee: donnees.archivee, revision: liste.revision + 1 };
    return { liste };
  }
  if (url.endsWith('/supprimer') && donnees.confirmee === true) {
    liste = null;
    return {};
  }
  throw Error('Commande inattendue');
});
"""


def verifier():
    html = subprocess.check_output(
        ["node", "--input-type=module", "-e", """
import { pageAtelier } from './apps/admin-sheets/listes/pages.mjs';
process.stdout.write(pageAtelier({ production: true,
  script: '<script src="/atelier.js"></script><script src="/simulation.js"></script>' }));
"""], cwd=RACINE, text=True,
    )
    ressources = {
        "/": ("text/html", html),
        "/atelier.js": ("text/javascript", (RACINE / "apps/admin-sheets/listes/atelier.js").read_text()),
        "/simulation.js": ("text/javascript", SIMULATION),
    }

    def servir(route):
        type_contenu, contenu = ressources[urlsplit(route.request.url).path]
        route.fulfill(content_type=type_contenu + "; charset=utf-8", body=contenu)

    with sync_playwright() as outils:
        navigateur = outils.chromium.launch(executable_path=which("chromium"), args=["--no-sandbox"])
        page = navigateur.new_page(viewport={"width": 400, "height": 860})
        page.route(PARENT, lambda route: route.fulfill(content_type="text/html", body=f"""
<iframe sandbox="allow-scripts allow-same-origin" src="{ATELIER}/" style="width:100%;height:800px"></iframe>
"""))
        page.route(ATELIER + "/**", servir)
        page.goto(PARENT)
        cadre = page.frame_locator("iframe")
        listes = cadre.get_by_label("Mes listes")
        listes.select_option("exemple")
        dialogue = cadre.get_by_role("dialog")
        retirer = cadre.get_by_role("button", name="Retirer de l’accueil", exact=True)
        supprimer = cadre.get_by_role("button", name="Supprimer définitivement", exact=True)

        retirer.click()
        expect(dialogue).to_contain_text("Liste fictive")
        expect(dialogue.get_by_role("button", name="Annuler")).to_be_focused()
        page.keyboard.press("Escape")
        expect(dialogue).to_be_hidden()
        expect(retirer).to_be_visible()

        retirer.click()
        dialogue.get_by_role("button", name="Retirer de l’accueil").click()
        remettre = cadre.get_by_role("button", name="Remettre en ligne")
        expect(remettre).to_be_visible()
        remettre.click()
        expect(retirer).to_be_visible()

        supprimer.click()
        dialogue.get_by_role("button", name="Annuler").click()
        expect(listes).to_have_value("exemple")
        supprimer.click()
        dialogue.get_by_role("button", name="Supprimer définitivement").click()
        expect(listes).to_have_value("")
        expect(cadre.get_by_role("status")).to_contain_text("supprimée définitivement")
        expect(listes.locator("option[value=exemple]")).to_have_count(0)
        navigateur.close()


if __name__ == "__main__":
    verifier()
    print("Confirmation, annulation, retrait et suppression vérifiés dans un cadre sans allow-modals.")
