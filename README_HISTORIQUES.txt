RIZERIE SERVICE PRO V27 — ANDROID — HISTORIQUES

Cette version regroupe les actions Modifier/Supprimer dans les historiques de transactions pris en charge :
- Articles (suppression uniquement si l'article n'est lié à aucun stock, mouvement, vente, consommation, inventaire ou bon de commande ; sinon utiliser Archiver)
- Prestations (suppression avec annulation contrôlée des recettes, versements et mouvements GO liés)
- Ventes, consommations, transferts et stocks initiaux (annulation stock/caisse contrôlée)
- Paiements et opérations de caisse (annulation contrôlée des soldes)
- Présences (suppression bloquée si un paiement existe déjà pour le mois)
- Bons de commande non réceptionnés (suppression possible ; les bons reçus/engagés restent protégés)
- Historique global des mouvements (actions proposées uniquement quand le mouvement peut être identifié sans ambiguïté)

Les suppressions demandent confirmation. Si les données liées sont ambiguës ou si une opération ultérieure dépend du stock/solde, la suppression est refusée et l'état est restauré.
Les historiques d'audit, tarifs et relevés qui ne disposent pas d'un mécanisme de suppression transactionnelle sûr ne sont pas supprimables par ce patch.

Compilation : déposer le contenu de ce ZIP à la racine du dépôt GitHub, puis lancer le workflow Android existant.
