"""Vérifie le découpage des collages texte et HTML dans l’Atelier."""

from pathlib import Path
from shutil import which

from playwright.sync_api import sync_playwright


ATELIER = Path(__file__).resolve().parents[2] / "apps/admin-sheets/listes/atelier.js"


def importer(page, texte, html=""):
    return page.evaluate(
        """([texte, html]) => {
            const pressePapiers = new DataTransfer();
            pressePapiers.setData("text/plain", texte);
            if (html) pressePapiers.setData("text/html", html);
            return partiesImporteesEnAllemand(lignesDepuisPressePapiers(pressePapiers))
              .map(partie => [partie.titre, partie.vocabulaire.split("\\n").map(ligne => ligne.trimEnd())]);
        }""",
        [texte, html],
    )


def verifier():
    with sync_playwright() as outils:
        navigateur = outils.chromium.launch(executable_path=which("chromium"), args=["--no-sandbox"])
        page = navigateur.new_page()
        page.add_script_tag(path=str(ATELIER))
        mots = [f"Wort {numero}" for numero in range(1, 14)]
        ecarts = ["\n\n"] * 12
        ecarts[1] = "\n"
        ecarts[4] = "\n\n \n"
        texte = mots[0] + "".join(ecart + mot for ecart, mot in zip(ecarts, mots[1:]))
        assert importer(page, texte) == [["", mots]]
        assert importer(page, texte + "\n\n \n\t\nnoch ein Wort") == [["", mots], ["", ["noch ein Wort"]]]
        assert importer(page, "\n\n\n".join(mots)) == [["", mots]]

        html = """<style>
        p.texte {margin-bottom:8pt}
        p.partie {margin-top:42pt}
        p.titre {margin-top:24pt;font-weight:bold}
        </style>
        <p class="texte">lesen</p><p class="texte"><strong>schreiben</strong></p>
        <p class="texte">kommen</p><p class="texte partie">gehen</p><p class="texte">fahren</p>
        <p class="texte titre">Pause</p><p class="texte">spielen</p>
        <p class="texte"><mark>Zu Hause</mark></p><p class="texte">kochen</p>"""
        mots_html = ["lesen", "schreiben", "kommen", "gehen", "fahren", "Pause", "spielen", "Zu Hause", "kochen"]
        assert importer(page, "\n\n".join(mots_html), html) == [
            ["", ["lesen", "schreiben", "kommen"]],
            ["", ["gehen", "fahren"]],
            ["Pause", ["spielen"]],
            ["Zu Hause", ["kochen"]],
        ]
        assert importer(page, "lesen\nschreiben\n\nSchule\nkommen", """
        <b id="docs-internal-guid-test"><p>lesen</p><p>schreiben</p><p><br></p>
        <p><span style="font-weight:700">Schule</span></p><p>kommen</p></b>
        """) == [["", ["lesen", "schreiben"]], ["Schule", ["kommen"]]]
        assert importer(page, "lesen\n---\nschreiben") == [["", ["lesen"]], ["", ["schreiben"]]]
        navigateur.close()


if __name__ == "__main__":
    verifier()
    print("Espacements habituels, grandes coupures, titres en gras et titres surlignés vérifiés.")
