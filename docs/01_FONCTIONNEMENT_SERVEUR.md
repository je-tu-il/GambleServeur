# 📖 01 • Fonctionnement du Serveur & Mini-Jeux

Ce document détaille le comportement de chaque composant du serveur : lobby, navigation, mini-jeux d'arène, casino, parcours et système économique.

---

## 🏛️ 1. Le Hub & Salon (`lucky_arena:salon`)

Le hub central est hébergé dans une dimension dédiée (`lucky_arena:salon`).
- **Spawn initial** : Les joueurs apparaissent aux coordonnées `(0.5, 152, -7.5)`.
- **Mode de jeu** : Aventure (`gamemode adventure`).
- **Faim et Saturation** : La faim est verrouillée à 20 et la saturation à 20 à chaque tick du serveur (`p.foodData.setSaturation(20)`). Aucun joueur ne peut avoir faim ou perdre de la vie par inanition.
- **Invulnérabilité au lobby** : Les joueurs possèdent le tag `lb_arrived`, qui annule tout événement de dégâts (`EntityEvents.hurt`) et désactive l'effet de saignement de PlayerRevive (`clear_bleeding`).
- **Protection des blocs** : Impossible de casser ou poser des blocs dans le salon.

---

## 🧭 2. Navigation & Interface Utilisateur

### La Boussole Menu (`lb_menu`)
Chaque joueur reçoit dans son inventaire (slot 0 au lobby, slot 8 au casino) une boussole magique nommée **Lucky Arena • Menu**.
- **Clic droit** : Ouvre un menu GUI en coffre stylisé de 4 lignes (`openChestGUI`) affichant le solde en direct : `Lucky Arena • X jetons`.
- **Contenu du menu** :
  - **Choix du Mode** : Alternance entre *Piliers*, *Îles*, *Bedwars*, *Chaos Gauntlet*.
  - **Nombre de Joueurs** : Bascule de 1 à 6 joueurs.
  - **Rejoindre la file d'attente / Lancer** : Téléportation ou lancement de la manche.
  - **Téléportation Casino** : Accès direct au salon de jeu.
  - **Téléportation Roulette** : Place le joueur face à la roulette.
  - **Téléportation Machines à sous** : Place le joueur face aux bandits manchots.
  - **Banque** : Bouton pour déposer (`/jetons deposer`) et bouton pour retirer (`/jetons retirer`).
  - **Virement** : Suggestion de commande `/jetons envoyer <joueur> <montant>`.
  - **Retour Lobby** : Rapatriement immédiat au centre du hub.
- **Protection contre le drop** : Si le joueur tente de jeter la boussole (`Q`), l'action est annulée.

### Commandes Rapides
- `/menu` ou `/arena` : Ouvre l'interface coffre.
- `/lobby` : Rapatrie le joueur au lobby.
- `/casino` : Rapatrie le joueur au casino.

---

## ⚔️ 3. Les Mini-Jeux d'Arène

### Cycle de vie d'une manche
1. **Sélection et Lancement** :
   - Le salon de commande (coordonnées `y=152, z=9`) propose 4 boutons en pierre :
     - Bouton `-6` : Choix du mode.
     - Bouton `-2` : Choix du nombre de joueurs (1 à 6).
     - Bouton `2` : Lancer la manche.
     - Bouton `6` : Rejoindre le lobby.
2. **Phase de Décompte & Cage de Barrière (3 secondes)** :
   - Les joueurs sont téléportés sur leurs emplacements respectifs dans l'Overworld.
   - Une cage de blocs invisibles (`minecraft:barrier`) entoure chaque joueur pour empêcher les déplacements prématurés et empêcher de casser le lucky block sous leurs pieds.
   - Les joueurs sont maintenus en mode Aventure.
   - Un décompte visuel géant (`title @a title "3"`, `"2"`, `"1"`, `"GO !"`) retentit.
3. **Phase de Combat (Survie)** :
   - À `"GO !"`, les cages de barrières sont instantanément effacées (`fill ... air`).
   - Les joueurs passent en mode Survie (`gamemode survival`).
   - La manche est active (`#current lb_state = 1`).
4. **Gestion Propre des Morts (Anti-Cascade)** :
   - Lorsqu'un joueur perd tous ses cœurs, le mod `lucky-arena-rules.jar` annule la mise à mort globale collective du modpack.
   - Le script `arena_revive.js` intercepte l'événement, supprime le saignement et passe immédiatement le joueur en mode **Spectateur** (`gamemode spectator`).
   - Le joueur éliminé peut voler librement et observer le reste de la partie sans quitter l'arène.
5. **Victoire & Récompenses** :
   - Dès qu'il ne reste qu'un survivant (ou après l'objectif de fin), le vainqueur est proclamé dans le chat et via un titre à l'écran.
   - L'XP gagnée pendant la manche est convertie en jetons de casino via le score `lb_earned` et la fonction `lucky_arena:cashout`.
   - Tous les participants sont rapatriés au lobby en mode Aventure, nettoyés de tous leurs effets et de leur équipement d'arène.
   - La fonction `clean_arena.mcfunction` nettoie intégralement l'arène (eau, lave, blocs résiduels, entités).

---

### Description des Modes de Jeu

#### Mode 0 : Piliers (Lucky Pillars)
- Chaque joueur se retrouve perché sur un pilier de verre/pierre au-dessus du vide.
- Aucun arc ni projectile longue portée initial.
- Le joueur doit casser ses Lucky Blocks pour s'équiper, construire des ponts et éliminer ses adversaires.

#### Mode 1 : Îles (Lucky Islands)
- Îles volantes complètes avec coffres, ressources et plusieurs Lucky Blocks.
- Flèches limitées à 3 pour préserver le dynamisme du corps-à-corps et éviter le spam d'arc.
- Éclairage dynamique garanti par `arena_lighting.js`.

#### Mode 2 : Bedwars (Lucky Bedwars)
- **Base bunker en obsidienne** : Derrière chaque île, un chemin d'obsidienne de 2 blocs mène à une salle fermée en obsidienne avec porte en fer et plaque de pression.
- **Attribution automatique du lit** : Dès l'entrée en jeu, le lit à l'intérieur du bunker est assigné au joueur via `data modify storage lucky_arena:round owner...`. Aucun clic droit manuel n'est nécessaire.
- **Règles de réapparition** :
  - Tant que le lit est intact : Le joueur réapparaît directement sur le pont en obsidienne de sa base après un court délai.
  - Si le lit est détruit : Une alerte sonore et textuelle prévient tous les joueurs. À sa prochaine mort, le joueur est définitivement éliminé et passe en spectateur.
- **Coffre de stockage** : Placé en sécurité dans la zone en obsidienne pour protéger les objets de valeur.

#### Mode 3 : Chaos Gauntlet & Survival Run
- **Chaos Gauntlet** : Déclenché par les lucky blocks de type Chaos. Labyrinthe en bedrock généré à `y=300` dans le ciel avec mur de lave progressif qui pousse le joueur vers l'avant. Slaloms, monstres d'élite et porte de sortie en bois cramoisi.
- **Survival Run** : Couloirs de parkour procéduraux infinis dans la dimension salon avec génération automatique de dalles lumineuses (`sea_lantern`, `lime_concrete`). Le score et les gains en jetons augmentent de façon exponentielle avec le temps de survie.

---

## 🎲 4. Le Casino & Jeux d'Argent

Le casino se situe dans l'aile sud de la dimension `lucky_arena:salon`.

### 🃏 Le Blackjack Multijoueur (2 à 6 Joueurs)
- **Disposition physique** : Une véritable table de blackjack en demi-cercle avec 6 sièges numérotés (`stations`).
- **Affichage 3D moderne** : Pas d'ArmorStands instables. Le jeu utilise des `minecraft:text_display` positionnés au centre de la table, affichant en temps réel :
  - La main et le score de la banque (carte cachée pendant la phase de jeu).
  - La main, le score et la mise de chaque joueur connecté.
  - L'état de chaque joueur (*En attente, Tour en cours, Stand, Bust, Blackjack, Victoire, Défaite*).
- **Règles du jeu** :
  - Un jeu de 52 cartes standard mélangé.
  - Les figures (Valet, Dame, Roi) valent 10.
  - L'As vaut 11, ou 1 s'il ferait dépasser 21 (gestion soft/hard ace intégrale).
  - La banque tire jusqu'à 17 minimum.
- **Actions disponibles** :
  - **Tirer (Hit)** : Reçoit une carte supplémentaire.
  - **Rester (Stand)** : Conserve sa main actuelle et passe son tour.
  - **Doubler (Double)** : Double la mise de départ, reçoit exactement une carte et termine son tour (disponible sur main de 2 cartes si solde suffisant).
  - **Séparer (Split)** : Sépare une paire initiale en deux mains distinctes en ajoutant une mise équivalente.
- **Commandes & Boutons** :
  - Console de sol devant chaque siège : Boutons en pierre pour miser rapidement (+1, +50, +100) ou pour faire ses choix de jeu.
  - Boutons cliquables directement dans le chat via `tellraw`.

---

### 🎡 La Roulette
- Située aux coordonnées `x=-85.5, z=-27`.
- **Mises acceptées** :
  - **Rouge** : Numéros 1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36 (Rapport : 2x la mise).
  - **Noir** : Numéros pairs et impairs correspondants (Rapport : 2x la mise).
  - **Zéro (Vert)** : Le chiffre 0 (Rapport : **36x la mise**).
- **Fonctionnement** :
  - Visez la couleur souhaitée sur le panneau.
  - Jetez (`Q`) un jeton ou une pile de jetons, ou tapez `/jetons allin` en regardant la cible.
  - Une animation de rouleau tourne pendant 15 ticks avant de révéler le numéro et la couleur gagnante.

---

### 🎰 Les Machines à Sous (Slots)
- Deux machines aux coordonnées `x=-77` et `x=-70`.
- **Fonctionnement** :
  - Visez la machine et jetez (`Q`) un jeton, ou faites un clic droit sur le levier/machine en tenant votre jeton en main.
  - Les 3 rouleaux affichent des symboles de cartes (`♠`, `♥`, `♦`, `♣`) avec animation progressive.
- **Table des gains** :
  - **Paire (2 symboles identiques)** : Remboursement de la mise (Rapport 1x).
  - **Brelan (3 symboles identiques)** : Gros lot ! Rapport **6x la mise**.
  - **Aucune correspondance** : Perte de la mise.

---

## 🏃 5. Le Parcours du Hub (Parkour)

Pour occuper les joueurs entre deux manches ou pour se refaire une réserve de jetons :
- **165 sauts** dessinés autour du lobby dans la dimension salon.
- **7 checkpoints numérotés** avec dalles de détection.
- **Filet de sécurité magique** : Si le joueur rate un saut et chute, un filet d'eau et de détection le téléporte instantanément à son dernier checkpoint franchi sans mourir ni perdre sa progression.
- **Récompense** : Franchir les 7 checkpoints dans l'ordre octroie une prime de **200 jetons de casino**.

---

## 💰 6. L'Économie & Le Système Bancaire

Le casino gère une banque virtuelle par UUID joueur enregistrée dans `persistentData` du serveur.

### Les 8 Jetons de la Barre d'Action
À l'entrée au casino, la barre d'action du joueur reçoit automatiquement ses coupures selon son solde disponible :

| Emplacement | Objet | Dénomination | Valeur |
| :--- | :--- | :--- | :--- |
| **Slot 1** (`hotbar.0`) | Pépite d'or | Jeton 1 | **1** jeton |
| **Slot 2** (`hotbar.1`) | Lingot d'or | Jeton 50 | **50** jetons |
| **Slot 3** (`hotbar.2`) | Diamant | Jeton 100 | **100** jetons |
| **Slot 4** (`hotbar.3`) | Bloc d'or | Jeton 500 | **500** jetons |
| **Slot 5** (`hotbar.4`) | Bloc de diamant | Jeton 1 000 | **1 000** jetons |
| **Slot 6** (`hotbar.5`) | Lingot de netherite | Jeton 5 000 | **5 000** jetons |
| **Slot 7** (`hotbar.6`) | Bloc de netherite | Jeton 50 000 | **50 000** jetons |
| **Slot 8** (`hotbar.7`) | Étoile du Nether | **Jeton ALL IN** | **Totalité du solde** |
| **Slot 9** (`hotbar.8`) | Boussole | Menu Lucky Arena | *Navigation* |

### Comment Miser avec les Jetons
- **Jeter un jeton (`Q`)** : Jeter un jeton au sol le consomme immédiatement (`e.item.count = 0`) et place une mise égale à la valeur de la pile jetée.
- **Jeton ALL-IN** : Jeter l'Étoile du Nether ou faire un clic droit avec à sa place de blackjack mise instantanément l'intégralité du solde disponible.

### Dépôts et Retraits en Objets Réels
Les joueurs peuvent injecter leurs ressources minières dans le casino ou en extraire des richesses :
- **/jetons deposer** : Convertit l'objet tenu en main en jetons bancaires selon le barème officiel :
  - Pépite d'or : 1 jeton | Lingot d'or : 50 jetons | Bloc d'or : 500 jetons
  - Diamant : 100 jetons | Bloc de diamant : 1 000 jetons
  - Lingot de netherite : 5 000 jetons | Bloc de netherite : 50 000 jetons
  - Émeraude : 20 jetons | Bloc d'émeraude : 180 jetons
  - Lingot de fer : 1 jeton | Bloc de fer : 9 jetons
- **/jetons retirer <montant>** : Déduit le montant du solde et génère dans l'inventaire la combinaison optimale de blocs, lingots et pépites réels.

### Transferts & Administration
- **/jetons envoyer <joueur> <montant>** : Virement instantané sécurisé entre deux joueurs connectés.
- **/jetons give <joueur> <montant>** : Crédite des jetons (réservé à l'administrateur configuré).
