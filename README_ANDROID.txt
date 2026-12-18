RIZERIE SERVICE PRO — ANDROID COMPACT SANS QR

Contenu de cette archive
- Source Android complète (projet Gradle et assets HTML/JS).
- Scan QR supprimé de l'interface et du bridge Android.
- Export/import de fichier .rpsync conservé.
- Interface mobile compacte ajoutée dans index.html : espacements réduits,
  contrôles tactiles plus grands, tableaux défilants horizontalement, notes
  secondaires masquées sur petit écran, panneaux repliables et formulaires
  .form-grid repliés avec bouton d'affichage.
- Les règles ajoutées sont limitées aux écrans <= 680 px; l'affichage PC
  conserve les styles existants.
- Version Android : 2.7.3-compact-no-qr.

Précautions
- Le code métier, la base SQLite et le format de synchronisation ne sont pas
  intentionnellement modifiés.
- Le formulaire compact est une amélioration générique basée sur les conteneurs
  .form-grid; vérifier les différents modules dans le navigateur Android.
- Cette archive est le SOURCE ZIP, pas un APK déjà compilé.
- Compilation et installation réelle sur téléphone restent à effectuer.

Modification supplementaire:
- Lorsqu'un formulaire mobile est ouvert, son état ouvert est conservé pendant les rerenders après enregistrement.
- Le formulaire ne se replie pas automatiquement après une sauvegarde; l'utilisateur le masque lui-même avec le bouton « Masquer le formulaire ».

Correctif personnel mobile : les grilles .cols avec colonnes définies en style inline sont forcées en une seule colonne sur téléphone; panneaux sans chevauchement, largeur bornée et overflow contenu.

Connexion utilisateur : ajout d’un bouton œil pour afficher/masquer le mot de passe administrateur et la confirmation pendant la création du compte. Le mot de passe n’est ni modifié ni transmis par cette fonction.
Correctif navigation : chaque onglet conserve son action/formulaire ouvert et les champs non enregistrés lorsque vous changez d’onglet puis revenez. Les valeurs sont restaurées après le rendu du formulaire.
Correctif saisie numérique : les champs optionnels Gasoil reçu, Versement, Stock gasoil initial et quantité reçue de commande démarrent vides. Les champs optionnels laissés vides sont interprétés comme zéro ; le salaire employé démarre vide mais reste obligatoire.
