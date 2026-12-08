# Structure de développement

- `apps/eleve/public/` recevra les fichiers publics de la PWA et les ressources explicitement publiables.
- `apps/eleve/src/interface/` regroupe navigation, vues et composants. `domaine/pedagogie/` porte activités, sélection et progression. `domaine/langues/` contient les règles linguistiques propres à chaque langue. `infrastructure/` adapte API et stockage client.
- `apps/eleve/src/styles/palette.css` initialise les couleurs exactes du §32. Les bordures, le contraste, l'ordre des menus et la validation visuelle sont suivis dans la matrice.
- `apps/admin-sheets/modele/` contient le schéma versionné et le classeur de départ importable. Les prochains travaux y relieront le script Apps Script et les fenêtres.
- `services/api/src/` sépare accès, évaluations, contenus et adaptateur de stockage.
- `infra/firebase/` et `infra/worker/` accueilleront les réglages DEV et les procédures de promotion.
- `tests/phase1/` vérifie les artefacts versionnés. Les vérifications pédagogiques et la charge requièrent une application et un environnement DEV.

Les répertoires réservés sont matérialisés par des fichiers vides. Voir le [plan d'architecture](ARCHITECTURE_PHASE_1.md) et la [matrice](MATRICE_SUIVI_45_SECTIONS.md).
