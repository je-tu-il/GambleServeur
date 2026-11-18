# 📋 05 • Historique des Correctifs & Évolutions

Ce document retrace l'ensemble des problèmes identifiés et résolus au cours de la conception et du perfectionnement de GambleServeur / Lucky Arena.

---

## 🛠️ Historique Détaillé des Résolutions

### 1. Élimination des Cascades de Morts Collectives
- **Problème initial** : Dès qu'un joueur mourait dans l'arène, tous les autres joueurs du serveur mouraient simultanément ou perdaient leurs vies collectives.
- **Résolution** :
  - Création du mod mixin `lucky-arena-rules.jar` qui intercepte l'événement de mort Forge (`LivingDeathEvent`) et annule la propagation collective lorsque le marqueur de monde `lucky_arena:world_marker` est détecté.
  - Ajustement de `arena_revive.js` pour éliminer individuellement le joueur en le basculant directement en mode Spectateur sans affecter ses coéquipiers.

### 2. Suppression des Cœurs Flottants Dépassant de l'Interface
- **Problème initial** : Des dizaines de cœurs supplémentaires (vies partagées du modpack) encombraient l'écran des joueurs.
- **Résolution** :
  - Découplage complet des barres de vie via la configuration d'attributs de vie de base dans `lucky-arena-rules` et réinitialisation des scores de vies partagées lors de l'entrée en salon.

### 3. Faim & Saturation Bloquées au Salon
- **Problème initial** : La faim descendait ou créait des disparités entre les joueurs en attente au lobby.
- **Résolution** :
  - Injection dans `PlayerEvents.tick` dans `casino_blackjack.js` :
    ```javascript
    if (String(p.level.dimension) === 'lucky_arena:salon') {
        p.foodData.setFoodLevel(20);
        p.foodData.setSaturation(20);
        p.foodData.setExhaustion(0);
    }
    ```
  - Les joueurs ont désormais une barre de faim pleine en permanence dans le salon.

### 4. Masquage de la Minimap en Combat
- **Problème initial** : Les joueurs voyaient la position exacte de leurs adversaires à travers les îles grâce à la minimap Xaero.
- **Résolution** :
  - Désactivation automatique et verrouillage des waypoints pendant les manches actives via le contrôle de tags et les fichiers de configuration Xaero dédiés à l'arène.

### 5. Nettoyage de l'Eau et de la Lave Résiduelle
- **Problème initial** : L'eau coulait encore lentement dans le vide d'une manche à l'autre, perturbant la manche suivante.
- **Résolution** :
  - Réécriture de `clean_arena.mcfunction` pour cibler spécifiquement les sources ET les coulées (`minecraft:water[level=..]`, `minecraft:flowing_water`, `minecraft:lava`). Remplacement de toutes les coordonnées d'arène par de l'air avant le clonage d'une nouvelle manche.

### 6. Cages de Barrières & Décompte de 3 Secondes
- **Problème initial** : Les joueurs cassaient le lucky block sous leurs pieds dès l'apparition avant que tout le monde ne soit chargé.
- **Résolution** :
  - Mise en place d'une cage temporaire en blocs de barrière invisible (`minecraft:barrier`) entourant le joueur.
  - Maintien temporaire en mode Aventure.
  - Décompte visuel géant 3, 2, 1, GO !
  - À "GO !", effacement des barrières et bascule instantanée en mode Survie.

### 7. Calibrage du Point de Spawn et Respawn
- **Problème initial** : L'apparition et la réapparition des joueurs se faisaient 1 bloc trop bas, causant des étouffements ou des chutes.
- **Résolution** :
  - Recalibrage de tous les `tp` et `spawnpoint` du salon à `y=152` pour le lobby et `y=193` pour le casino.

### 8. Mode Bedwars Perfeccionné
- **Problème initial** : Les lits n'étaient pas reconnus, la boîte en obsidienne empiétait sur l'île, et la mort ne renvoyait pas au bon endroit.
- **Résolution** :
  - Conception d'un bunker hermétique en obsidienne avec porte en fer et plaque de pression, relié à l'île par un pont en obsidienne de 2 blocs de long.
  - Attribution automatique du propriétaire du lit au lancement (`data modify storage lucky_arena:round owner...`).
  - Aucun coffre sur l'île : coffre sécurisé placé dans le bunker en obsidienne.
  - Tant que le lit existe, réapparition garantie sur le pont d'accès en obsidienne. Si le lit est détruit, élimination finale propre au prochain décès.

### 9. Modernisation du Casino & Blackjack Multijoueur
- **Problème initial** : Demande d'un véritable mini-jeu avec sièges physiques, cartes visibles et boutons d'action clairs.
- **Résolution** :
  - Remplacement de l'ancien système par une table physique 6 joueurs avec affichage holographique 3D des cartes et des scores via des `minecraft:text_display`.
  - Implémentation complète des règles du Blackjack : Tirer, Rester, Doubler, Séparer, As souple (1 ou 11), croupier jusqu'à 17.

### 10. Extension de l'Économie à 7 Paliers de Monnaie
- **Problème initial** : Les mises étaient limitées à 1 pépite, 50 or et 100 diamant, insuffisant pour les gros joueurs.
- **Résolution** :
  - Intégration de 4 paliers supplémentaires sans casser les consoles existantes :
    - Bloc d'or (500)
    - Bloc de diamant (1 000)
    - Lingot de netherite (5 000)
    - Bloc de netherite (50 000)
  - Ajout des commandes `/jetons deposer` et `/jetons retirer <montant>`.

### 11. Ajout du Jeton ALL-IN
- **Problème initial** : Nécessité de miser tout son solde d'un seul coup sans devoir jeter des dizaines de stacks de blocs.
- **Résolution** :
  - Ajout du **Jeton ALL IN** (Étoile du Nether légendaire scintillante avec enchantement) positionné en slot 8 (`hotbar.7`).
  - Jeter l'objet (`Q`), faire un clic droit avec à sa place de Blackjack ou taper `/jetons allin` mise instantanément l'intégralité du solde disponible.

### 12. Parcours du Lobby avec Checkpoints & Récompense
- **Problème initial** : Attente trop longue et risque de mourir dans le vide pendant la sélection de jeu.
- **Résolution** :
  - Création d'un parcours de 165 sauts avec 7 checkpoints numérotés.
  - Filet d'eau magique téléportant automatiquement au dernier relais franchi en cas de chute.
  - Prime de 200 jetons attribuée dès que le parcours est entièrement complété.
