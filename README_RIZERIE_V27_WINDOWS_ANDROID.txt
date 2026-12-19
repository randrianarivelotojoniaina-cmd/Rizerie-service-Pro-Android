RIZERIE SERVICE PRO V27 — WINDOWS + ANDROID SOURCE

CONTENU
- Windows/: application portable Windows complète. L’exécutable reste
  Windows/RizerieServiceProV27Test.exe. Les ressources Electron modifiées
  se trouvent dans Windows/resources/app.asar.
- android/: projet source Android Gradle.
- tests/: tests de contrat Android et tests simulés des modifications de
  transactions (vente, achat d’article, consommation, transfert, caisse, présence, prestation et suppression sécurisée).
- .github/workflows/build-android-apk.yml: compilation Android automatique
  depuis la racine du dépôt GitHub.

COMPILATION ANDROID SUR GITHUB
1. Extraire le contenu de cette archive dans la racine d’un dépôt GitHub.
   La structure doit conserver les dossiers android/, tests/ et
   .github/workflows/ à la racine.
2. Envoyer les fichiers (commit + push) vers GitHub.
3. Ouvrir l’onglet Actions du dépôt.
4. Choisir « Build Rizerie Service Pro V27 Android APK » puis « Run workflow ».
5. Après réussite, ouvrir le résultat du workflow et télécharger l’artefact
   « Rizerie-Service-Pro-V27-Android-APK ».

APPLICATION WINDOWS
- Démarrer Windows/RizerieServiceProV27Test.exe.
- Garder l’ensemble du dossier Windows : ne pas déplacer l’exécutable seul.

MODIFICATIONS INCLUSES
- Menus d’actions par onglet : afficher d’abord les actions, puis les panneaux
  liés à l’action choisie.
- Historiques défilants verticalement (environ dix lignes visibles selon la
  hauteur de l’écran, toutes les lignes restent accessibles).
- Boutons Modifier et Supprimer côte à côte sur les historiques opérationnels
  pris en charge. La suppression annule les écritures liées et réajuste stock,
  caisse et historique. Elle est refusée si des mouvements plus récents
  dépendent de l’opération, si le solde ne permet pas l’annulation ou si les
  références historiques sont absentes ou ambiguës. Les bons déjà réceptionnés
  et les traces d’audit protégées ne sont pas supprimables depuis cette interface.
- Compteurs de mouvements affectés au module propriétaire : les opérations
  GO reçu et versement rattachées à une prestation ne sont pas comptées comme
  mouvements Magasin ou Caisse.
- Les corrections et suppressions de présence conservent des mouvements d’audit distincts; une présence déjà payée pour le mois est protégée contre la suppression.
- Sur Android, le bouton supplémentaire « Afficher le formulaire » a été retiré : choisir une action montre immédiatement son formulaire. Les panneaux d’action s’ouvrent automatiquement même s’ils étaient précédemment repliés.
- Navigation ☰ existante conservée, fermeture en cliquant à l’extérieur.

TESTS
Depuis la racine du dépôt :
  node tests/android_qr_contract.test.js
  node tests/rsp_transaction_core.test.cjs
  node tests/rsp_transaction_extended.test.cjs
  node tests/rsp_transaction_delete.test.cjs

Les tests de transactions sont des tests simulés sur les fonctions de correction,
ils ne remplacent pas un essai réel sur PC ou téléphone. L’APK debug produit par
ce workflow n’est pas signé pour publication. La clé de signature privée
existante n’est pas incluse ni modifiée.
