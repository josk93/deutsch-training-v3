"""Vérifie le site d’essai, avec les verbes forts fictifs et une API simulée."""

import argparse
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


def verifier(page, adresse):
    retardees = {}
    ralentir = False
    expiree = False
    erreurs = []
    page.on("pageerror", lambda erreur: erreurs.append(str(erreur)))
    page.set_viewport_size({"width": 390, "height": 844})

    def operation(requete):
        return (requete.post_data_json or {}).get("action") if requete.url.endswith("/api-test") else None

    def retarder(route):
        action = operation(route.request)
        if expiree and action == "verifierSession":
            route.fulfill(json={"ok": False, "message": "Session expirée."})
        elif ralentir and (
            action in {"verifierSession", "dtCatalogueListes"}
            or action == "dtEnregistrerListe" and route.request.post_data_json["activite"]["status"] == "Interrompu"
        ):
            retardees[action] = route
        else:
            route.continue_()

    page.route("**/api-test", retarder)
    page.goto(adresse)
    page.locator("#prenom").fill("Camille")
    page.locator("#classe").select_option(label="Seconde")
    page.locator("#pin").fill("0257")
    page.locator("#bouton").click()
    liste = page.get_by_role("button", name="Verbes forts – essai 3 sous-listes")
    liste.click()
    module = page.frame_locator("#moduleFrame")
    module.locator("#homeWeeks button").first.click()
    module.get_by_role("button", name="Dire ou écrire en allemand").click()
    panneau = module.locator("#panel")
    expect(panneau.get_by_text("Question 1 / 2", exact=True)).to_be_visible()
    assert panneau.evaluate("""() => new Promise(verifier => {
      const entree = document.getElementById('entry');
      const mot = expected;
      entree.value = mot;
      entree.dispatchEvent(new Event('input'));
      setTimeout(() => verifier(pos === 0 && entree.isConnected && entree.value === mot), 500);
    })""")
    expect(panneau.get_by_text("Question 2 / 2", exact=True)).to_be_visible()
    expect(module.locator("#entry")).to_have_value("")
    module.locator("#entry").press("Enter")
    assert panneau.evaluate("() => pos === 1 && attempts === 0")

    ralentir = True
    with page.expect_request(lambda r: operation(r) == "dtEnregistrerListe"
                             and r.post_data_json["activite"]["status"] == "Interrompu"):
        module.locator("#dtRetourActivites").click()
    with page.expect_request(lambda r: operation(r) == "verifierSession"):
        page.locator("#retour").click()
    assert liste.is_visible()
    assert abs(page.evaluate("window.scrollY - positionAccueil")) <= 2
    assert not page.locator("#moduleView").is_visible()
    expect(page.locator("#frameHost iframe[hidden]")).to_have_count(1)

    with page.expect_request(lambda r: operation(r) == "dtCatalogueListes"):
        retardees.pop("verifierSession").continue_()
    assert liste.is_visible()
    liste.click()
    expect(module.locator("#homeWeeks button")).to_have_count(3)
    with page.expect_response(lambda r: operation(r.request) == "dtEnregistrerListe") as ecriture:
        retardees.pop("dtEnregistrerListe").continue_()
    assert ecriture.value.json()["ok"]
    ralentir = False
    retardees.pop("dtCatalogueListes").continue_()
    expect(page.locator("#frameHost iframe[hidden]")).to_have_count(0)
    expect(page.locator("#moduleView")).to_be_visible()

    expiree = True
    page.locator("#retour").click()
    expect(page.locator("#login")).to_be_visible()
    expect(page.locator("#message")).to_have_text("Session expirée.")
    expect(page.locator("#accueil")).to_be_hidden()
    assert not erreurs, erreurs


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("adresse")
    parser.add_argument("--chromium", default="/usr/bin/chromium")
    parser.add_argument("--application", action="store_true")
    args = parser.parse_args()
    adresse = args.adresse.rstrip("/") + "/"
    url = urlsplit(adresse)
    if url.scheme != "http" or url.hostname not in {"127.0.0.1", "localhost"} or url.path != "/":
        parser.error("L’aperçu à vérifier doit être servi à la racine sur localhost.")

    with sync_playwright() as outils, TemporaryDirectory(prefix="dt-profil-") as temporaire:
        profil = Path(temporaire)
        environnement = dict(os.environ, XDG_DATA_HOME=str(profil / "data"), XDG_CONFIG_HOME=str(profil / "config"))
        options = ["--no-sandbox", "--ozone-platform=headless"] if args.application else ["--no-sandbox"]
        contexte = outils.chromium.launch_persistent_context(
            str(profil / "chrome"), executable_path=args.chromium, args=options, env=environnement,
            headless=not args.application,
        )
        try:
            page = contexte.pages[0]
            if args.application:
                page.goto(adresse)
                page.evaluate("async () => !!await navigator.serviceWorker.ready")
                cdp = contexte.new_cdp_session(page)
                cdp.send("PWA.install", {"manifestId": adresse, "installUrlOrBundleUrl": adresse})
                cdp.send("PWA.changeAppUserSettings", {"manifestId": adresse, "displayMode": "standalone"})
                with contexte.expect_page() as ouverte:
                    cdp.send("PWA.launch", {"manifestId": adresse})
                page = ouverte.value
                page.wait_for_load_state()
                assert page.evaluate("matchMedia('(display-mode: standalone)').matches")
            verifier(page, adresse)
            if args.application:
                cdp.send("PWA.uninstall", {"manifestId": adresse})
        finally:
            contexte.close()
    mode = "Application installée" if args.application else "Site web"
    print(f"{mode} : délai de lecture, accueil sans clignotement, sauvegarde en arrière-plan et session expirée vérifiés.")


if __name__ == "__main__":
    main()
