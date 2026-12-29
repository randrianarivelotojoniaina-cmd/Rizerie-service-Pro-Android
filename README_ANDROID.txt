RIZERIE SERVICE PRO — ANDROID COMPACT SANS QR

Contenu de cette archive
- Source Android complète (projet Gradle et assets HTML/JS).
- Scan QR supprimé de l'interface et du bridge Android.
- Export/import de fichier .rpsync conservé.
- Interface mobile compacte ajoutée dans index.html : espacements réduits,
  contrôles tactiles plus grands, tableaux défilants horizontalement, notes
  secondaires masquées sur petit écran et panneaux repliables. Les formulaires
  s’affichent directement après le choix d’une action, sans bouton supplémentaire.
- Les règles ajoutées sont limitées aux écrans <= 680 px; l'affichage PC
  conserve les styles existants.
- Version Android : 2.7.3-compact-no-qr.

Précautions
- La base SQLite et le format de synchronisation sont conservés. Les nouvelles
  actions de suppression appliquent des inversions contrôlées aux écritures métier.
- Lorsqu’une action est sélectionnée dans un onglet, son formulaire s’affiche
  directement. Le bouton « Afficher le formulaire » a été supprimé.
- Cette archive est le SOURCE ZIP, pas un APK déjà compilé.
- Compilation et installation réelle sur téléphone restent à effectuer.

Correctif personnel mobile : les grilles .cols avec colonnes définies en style inline sont forcées en une seule colonne sur téléphone; panneaux sans chevauchement, largeur bornée et overflow contenu.

Connexion utilisateur : ajout d’un bouton œil pour afficher/masquer le mot de passe administrateur et la confirmation pendant la création du compte. Le mot de passe n’est ni modifié ni transmis par cette fonction.
Correctif navigation : chaque onglet conserve son action/formulaire ouvert et les champs non enregistrés lorsque vous changez d’onglet puis revenez. Les valeurs sont restaurées après le rendu du formulaire.
Correctif saisie numérique : les champs optionnels Gasoil reçu, Versement, Stock gasoil initial et quantité reçue de commande démarrent vides. Les champs optionnels laissés vides sont interprétés comme zéro ; le salaire employé démarre vide mais reste obligatoire.

Correctif historique — Actions de suppression :
- Un bouton « Supprimer » est affiché à côté de « Modifier » sur les historiques opérationnels pris en charge.
- La suppression annule les effets liés sur les stocks et les caisses lorsque le mouvement d’origine peut être identifié et que les soldes le permettent.
- La suppression est bloquée si des mouvements de stock plus récents dépendent de l’opération, si un versement/une recette a déjà été consommé, ou si l’historique est incomplet ou ambigu.
- Les bons de commande déjà réceptionnés, les ouvertures ayant remplacé un stock prérempli non traçable et certaines lignes d’audit ne sont pas supprimables depuis cet historique.
- Les présences déjà couvertes par une paie du même mois ne peuvent pas être supprimées.
- Une confirmation explicite est demandée avant chaque suppression.

Tests supplémentaires : node tests/rsp_transaction_delete.test.cjs

SAUVEGARDE COMPLETE ET RESTAURATION LOCALE (V27)
------------------------------------------------
Depuis l'application Android, ouvrez le bouton rond « ⇄ » en bas à droite.
La fenêtre « Données locales & sauvegarde » propose :
- « Sauvegarde complète (.rpbak) » : exporte l'état SQLite complet, le compte
  administrateur, l'identité de l'appareil et toutes les opérations en attente.
- « Restaurer une sauvegarde (.rpbak) » : lit un fichier de sauvegarde choisi
  avec le sélecteur Android et remplace la base locale dans une transaction.

Le fichier .rpbak est chiffré avec AES-GCM. Le code secret choisi doit avoir
au moins 10 caractères. Il faut conserver ce code : sans lui, le fichier ne
peut pas être restauré. Gardez le fichier et le code secret séparément.
La restauration remplace les données et le compte administrateur actuels ;
après restauration, reconnectez-vous avec le mot de passe du compte contenu
dans la sauvegarde. Faites une sauvegarde récente avant de restaurer.

La fonction « Exporter opérations vers PC (.rpsync) » reste distincte : elle
sert uniquement à la synchronisation Android → PC, pas à la restauration
complète locale.

Correctif écran Prestations — actions directes
----------------------------------------------
- Le menu des actions est affiché dès l'entrée dans l'onglet Prestations;
  aucun bouton « Voir les indicateurs » ou étape préalable n'est nécessaire.
- Deux actions sont disponibles immédiatement : « Nouvelle prestation » et
  « Historique des prestations ».
- Le choix d'une action ouvre directement le panneau correspondant.
- En revenant dans l'onglet Prestations, le menu des actions est de nouveau
  affiché par défaut.
