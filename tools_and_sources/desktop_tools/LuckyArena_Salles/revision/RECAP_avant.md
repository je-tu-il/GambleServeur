# Lucky Arena Premium — récapitulatif à jour

Mise à jour du 15 novembre 2026. Minecraft 1.20.1, Forge 47.4.20, KubeJS 2001.6.5-build.14.

## Ouvrir et jouer

1. Ouvrir le raccourci **Lucky Arena Premium** sur le Bureau.
2. Dans **Solo**, ouvrir **Lucky Skyblock & Pillars Arena** (`Lucky_Skyblock_Pillars`).
3. Au lobby, sélectionner la boussole puis faire un clic droit. La commande `/arena` ouvre le même menu.
4. Choisir un mode, régler les places (2 à 6), puis cliquer sur **Lancer**. Un test solo est autorisé.

Le panneau du lobby propose également quatre vrais boutons : mode, places, jouer et retour au lobby. Les pancartes utilisent un déclencheur accessible sans être opérateur. Le menu exécute uniquement ses actions prévues avec les droits du serveur.

## Ce qui a été refait

- Lobby agrandi avec quartz, ardoise, dorures, verrière, lustre, lanternes, jardins, banquettes et terrasse.
- Salon Blackjack séparé, table abaissée à une hauteur utilisable, panneau et éclairages.
- Parkour séparé à l'est, dix sauts praticables, protection contre les chutes et message de réussite.
- Menu avec sélection directe des quatre modes, compteur de places, lancement, parkour, casino, aide et retour général avec confirmation.
- Habillage local bleu nuit et or pour les interfaces de coffre, langue française, affichages de statistiques et d'équipement allégés.
- Minimap et repères désactivés dans le **profil Xaero actuel**, en plus des anciens réglages. Ils prennent effet au lancement suivant.
- Le catalogue JEI peut être masqué ou réaffiché avec **Ctrl + O** dans un inventaire.

## Modes de combat

**Skyblock Lucky** : îles Lucky, coffre d'équipement, arc et trois flèches.

**Piliers** : piliers Lucky, sans arc. Le sommet réel est à Y=75, les pieds du joueur à Y=76.

**Lucky Bedwars** : îles et bunkers avec lit et coffre. Le joueur revient sur son île tant que son lit est intact ; sans lit, il devient spectateur.

Les places sont attribuées dans le même ordre que les îles générées. Les joueurs au-delà du nombre de places deviennent spectateurs. Le compte à rebours possède son propre état protégé. Le retour au lobby annule ses étapes planifiées. Le dernier survivant gagne ; le solo se termine à l'élimination.

## Casino

Le casino utilise un **solde de jetons persistant** : 64 jetons de bienvenue, une seule fois par joueur et par monde. Un jeton correspond à un lingot d'or.

- `/casino`, `/casino start` et `/casino blackjack` ouvrent ou reprennent la table.
- Mises disponibles : 1, 5, 10 ou 20 jetons, débitées avant la distribution.
- Jeter de l'or dans le salon crédite son propriétaire et ouvre la table. Utiliser la touche de l'action **Jeter** du clavier configuré ; sur le clavier AZERTY utilisé pour les essais, l'injection de la touche A correspondait à la liaison Minecraft Q.
- `/casino depot` convertit l'or de l'inventaire en jetons. Fermer le menu avant cette commande.
- `/casino retrait` retire le solde en lingots lorsqu'aucune manche n'est conservée. Après un résultat, revenir au menu ou choisir Nouvelle partie pour terminer la session précédente.
- Tirer, rester, doubler et séparer sont gérés. Le double et la séparation débitent une mise supplémentaire et vérifient le solde.
- Une séparation produit deux mains, jouées successivement. Les deux gains sont calculés indépendamment.
- Le croupier reste sur 17. Les As valent 1 ou 11. Un 21 issu d'une séparation est payé comme une victoire ordinaire.
- Versement total : victoire x2, blackjack naturel x2,5 arrondi à l'entier inférieur, égalité = mise remboursée, défaite = zéro.
- Les gains sont crédités dès le résultat, une seule fois. Fermer l'interface ne perd ni la partie en cours ni un gain. Un rechargement des scripts conserve la main.

## Blocages corrigés

1. `tick.mcfunction` rejeté : sélecteurs de coordonnées invalides (`x=9..65`, etc.). Toute la boucle des boutons était donc absente.
2. `btn_toggle_mode` rejeté : plage `..(-1)` invalide, remplacée par `..-1`.
3. Boutons physiques : les anciens blocs de commande n'étaient pas alimentés correctement. Détection directe de l'état du bouton, avec verrou jusqu'au relâchement.
4. Crash au démarrage : BOM UTF-8 dans `luckytweaks-client.toml`. Retiré dans les trois instances ; valeurs conservées.
5. Ancien casino : API de coffre incorrecte. Utilisation de `openChestGUI`, `slot` et `leftClicked`, compatibles avec la version installée.
6. Compatibilité Rhino : déclarations de variables adaptées à son interpréteur ; les erreurs de redéclaration ont été corrigées.
7. Lecture des scores : un `execute as` renvoie un nombre d'exécutions réussies, pas la valeur de son score interne. Lecture directe des scores pour les contrôles du menu.
8. Cage de départ : coque creuse, sans écraser les Lucky Blocks, le coffre ou le joueur ; retrait complet au GO.
9. Téléportations : sommet réel des piliers et emplacements libres à côté des coffres.
10. Nettoyage : plusieurs anciennes commandes dépassaient 32 768 blocs, certaines dépassant 400 000. Nouvelle purge complète de X/Z -112 à 111, Y -64 à 140, en 343 commandes valides. Elle peut provoquer une courte pause au lancement ou au retour.
11. Les décorations du lobby restent hors de la zone de purge. Les plantations sont persistantes et les débris issus de leur ancienne disparition ont été nettoyés.
12. Retour au lobby et reconnexions : remise de la boussole, état du joueur rétabli, arrivée en spectateur pour un nouvel arrivant pendant une manche.

## Vérifications réalisées

Essais dans Minecraft sur l'instance principale, en solo :

- Chargement et rechargement sans erreur KubeJS ni fonction Lucky Arena rejetée sur la version finale.
- Les quatre boutons physiques, changement de places via déclencheur public et annulation du compte à rebours.
- Génération, état protégé, GO, disparition des cages, élimination et retour au lobby pour Skyblock, Piliers et Bedwars.
- Lit Bedwars intact : conservation du participant et retour sur son île. Lit retiré : élimination puis fin de la manche solo.
- Téléportation au parkour et récupération après chute.
- Ouverture par la boussole, choix direct Bedwars puis Skyblock dans le menu.
- Dépôt réel d'un lingot, mise de cinq jetons, reprise de la main après rechargement, Tirer, Rester, victoire et versement automatique de dix jetons, retour au menu.
- Contrôles automatisés du calcul des As, des deux mains séparées, des fonds insuffisants, du blackjack naturel, des dépassements, de la persistance et de l'absence de double paiement.
- Validation des JSON, TOML modifiés, références entre fonctions, absence de BOM et limites des commandes de remplissage.
- Comparaison des datapacks et scripts déployés sur les trois instances.

**Limite de vérification :** aucune partie avec plusieurs clients connectés n'a été exécutée. Les interactions des nombreux mods du pack, notamment les effets rares des Lucky Blocks et le système de vies partagées de Lucky Tweaks, ne sont pas couvertes exhaustivement. Le réglage précédent de 100 vies de base et 100 par joueur est conservé ; il ne constitue pas une désactivation du système de vies partagées.

Les scripts temporaires de test ne sont pas installés dans la version livrée. Un relevé des tests est conservé dans `LuckyArena_Upgrade_2026-11-15/validation.log`.

## Instances et restauration

Les fichiers de jeu sont synchronisés sur :

- `Lucky World Invasion Reloaded(1)` — instance principale, monde rénové enregistré et testé.
- `Lucky World Invasion Reloaded 2`.
- `Lucky World Invasion Reloaded 3`.

Dans les deux dernières instances, le nouveau lobby se construit automatiquement à la première ouverture du monde. Les fichiers de joueurs et la progression des autres mondes n'ont pas été recopiés depuis l'instance principale.

Sauvegardes complètes des trois mondes, scripts et réglages d'origine : dossier `LuckyArena_Upgrade_2026-11-15/backup` sur le Bureau. L'ancien récap se trouve dans `LuckyArena_Upgrade_2026-11-15/RECAP_AVANT.md`.

Commandes d'entretien (opérateur) :

- `/reload`
- `/function lucky_arena:build_lobby`
- `/function lucky_arena:tp_lobby`
- `/function lucky_arena:start`

Le pack de ressources local est `resourcepacks/Lucky_Arena_Premium.zip` ; sa désactivation restaure l'apparence vanilla des coffres.
