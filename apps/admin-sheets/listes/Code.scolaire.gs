
const SHEET_ID = 'IDENTIFIANT_CLASSEUR';

function doGet(e) {
  if (e?.parameter?.atelier === "1") return dtAtelierListes_();
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Deutsch-Training')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function ouvrirModule(session, module) {
  const eleve = obtenirEleve_(session);

  if (!eleve) throw new Error('Session expirée.');
  return ouvrirModulePourEleve_(eleve, session, module);
}

function ouvrirModulePourEleve_(eleve, session, module) {
  let fichier;

  if (module === 'Basisvokabeln') {
    fichier = 'Basisvokabeln';

  } else if (module === 'VeganesLeben') {
    if (normaliser_(eleve.classe) !== 'seconde') {
      throw new Error('Module réservé aux Secondes.');
    }
    fichier = 'VeganesLeben';

  } else {
    throw new Error('Module inconnu.');
  }

  const etat = dtControleModuleHistorique_(fichier, eleve);
  const page = HtmlService.createTemplateFromFile(fichier);
  page.eleve = eleve;
  page.session = session;

  return dtAppliquerPalettePage_(DT_LISTES.rendreModuleHistorique(page.evaluate().getContent(), etat ?? {}), fichier);
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return reponseJSON_({ok:false, message:'Requête invalide.'});
    }

    if (e.postData.contents.length > 20000) {
      return reponseJSON_({ok:false, message:'Requête trop longue.'});
    }

    const d = JSON.parse(e.postData.contents);

    if (!d || typeof d !== 'object') {
      return reponseJSON_({ok:false, message:'Requête invalide.'});
    }

    if (DT_ACTIONS_LISTES.includes(d.action)) {
      return reponseJSON_(dtTraiterActionListes_(d));
    }

    if (d.action === 'connexion') {
      return reponseJSON_(
        connexion(d.prenom, d.classe, d.pin)
      );
    }

    const eleve = obtenirEleve_(d.session);
    if (!eleve) {
      return reponseJSON_({
        ok:false,
        message:'Session expirée.'
      });
    }

    switch (d.action) {

      case 'verifierSession':
        return reponseJSON_(verifierSession(d.session));

      case 'modifierPIN':
        return reponseJSON_(modifierPIN_(
          d.session,
          d.ancienPIN,
          d.nouveauPIN,
          d.confirmation
        ));

      case 'deconnexion':
        deconnexion(d.session);
        return reponseJSON_({ok:true});

      case 'ouvrirModule':
        return reponseJSON_({
          ok:true,
          html:ouvrirModulePourEleve_(eleve, d.session, d.module)
        });

      case 'saveActivity':
        return reponseJSON_(
          saveActivity(d.session, d.activity)
        );

      case 'getProgress':
        return reponseJSON_({
          ok:true,
          progress:getProgress(d.session)
        });

      case 'saveVeganesActivity':
        return reponseJSON_(
          saveVeganesActivity(d.session, d.activity)
        );

      case 'getVeganesProgress':
        return reponseJSON_({
          ok:true,
          progress:getVeganesProgress(d.session)
        });

      default:
        return reponseJSON_({
          ok:false,
          message:'Action inconnue.'
        });
    }

  } catch (erreur) {
    console.error(erreur);

    return reponseJSON_({
      ok:false,
      message:erreur.message || 'La requête a échoué.'
    });
  }
}

function reponseJSON_(donnees) {
  return ContentService
    .createTextOutput(JSON.stringify(donnees))
    .setMimeType(ContentService.MimeType.JSON);
}
