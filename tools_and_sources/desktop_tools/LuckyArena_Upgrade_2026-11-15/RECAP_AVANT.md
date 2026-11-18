# 📜 RÉCAPITULATIF COMPLET — LUCKY ARENA & SYSTÈMES

> **Date de mise à jour :** 15 Novembre 2026  
> **Modpack :** Lucky World Invasion Reloaded (Minecraft 1.20.1 Forge 47.4.20)  
> **Monde de référence :** `Lucky_Skyblock_Pillars`  
> **Instances synchronisées :** Instance 1 (principale), Instance 2, Instance 3  

---

## 🎮 1. FONCTIONNEMENT ACTUEL DU SYSTÈME

Le système est propulsé par deux moteurs complémentaires :
1. **Le Datapack `lucky_arena`** : gère les modes de jeu, la génération des arènes, le nettoyage des blocs, les téléportations, le compte à rebours et l'arbitrage des éliminations/victoires.
2. **KubeJS (`casino_blackjack.js`)** : gère le mini-jeu Casino Blackjack avec interface graphique de coffre et détection d'items au sol.

---

### 🕹️ Les 4 Modes de Jeu (Panneau Central)

Le sélecteur de mode permet de basculer en boucle entre 4 modes :

| Mode | Nom | Description & Équipement |
| :--- | :--- | :--- |
| **0** | **SKYBLOCK LUCKY** | Île hexagonale en Lucky Blocks. Coffre central avec 19 types de Lucky Blocks et équipement. **1 arc + 3 flèches** par joueur. |
| **1** | **PILIERS** | Combat sur de hauts piliers (Y=87). **AUCUN arc ni flèche** (combat rapproché pur). |
| **2** | **LUCKY BEDWARS** | Île Lucky **sans coffre**. Chemin de 2 blocs d'obsidienne menant à un bunker en obsidienne fermé par une porte en fer et plaque de pression. À l'intérieur : **lit bicolore attitré** et **coffre complet**. Tant que le lit est intact, le joueur réapparaît sur son île. Si le lit est détruit, la mort est définitive. |
| **3** | **CASINO BLACKJACK** | Les joueurs sont téléportés autour de la table de jeu au Lobby. Pari en temps réel en jetant des lingots d'or, suivi d'une partie avec interface interactive. |

---

### ⏳ Déroulement d'une Partie Arena (Modes 0, 1, 2)

1. **Lancement (`/function lucky_arena:start`) :**
   - Inventaires et effets entièrement nettoyés (`clear @a`, `effect clear @a`).
   - L'arène précédente est nettoyée à 100% (`clean_arena` supprime blocs posés, eau et lave).
   - Les îles du mode sélectionné sont générées pour le nombre de joueurs choisi (2 à 6).
   - Les joueurs sont assignés aléatoirement aux slots (P1 à P6).
   - Téléportation à la bonne hauteur (Y=72 pour Skyblock/Bedwars, Y=87 pour Piliers).
2. **Compte à Rebours & Sécurité :**
   - Les joueurs sont placés en **Mode Aventure**.
   - Une **cage de barrières invisibles** entoure chaque joueur pour empêcher tout saut prématuré ou casse de bloc sous les pieds.
   - Compte à rebours affiché au centre de l'écran : **3** (rouge, 1s) ➔ **2** (or, 1s) ➔ **1** (jaune, 1s) ➔ **GO!** (vert).
3. **Début du Combat (au GO) :**
   - Toutes les barrières invisibles sont supprimées.
   - Les joueurs passent en **Mode Survie**.
   - Effets temporaires de démarrage : Résistance (5s) et Régénération (5s).
   - **Faim/Saturation normale** : la faim descend naturellement.
4. **Gestion des Morts & Éliminations :**
   - En cas de chute dans le vide ou mort :
     - **Mode Bedwars (lit intact) :** Téléportation immédiate sur son île avec résistance temporaire.
     - **Mode Bedwars (lit cassé) ou Autres Modes :** Le joueur est transformé en **Spectateur**, téléporté à Y=100 au-dessus de l'arène pour voler et observer la fin de partie.
     - Suppression automatique du cadavre (mod Corpse).
   - **Victoire :** Dès qu'il ne reste qu'un seul survivant, annonce globale, son de victoire, puis téléportation de tout le monde au Lobby à Y=152 avec nettoyage de l'arène.
   - **Égalité :** Si tous les joueurs meurent simultanément, match nul déclaré et retour au Lobby.

---

### 🎲 Fonctionnement du Mode Casino Blackjack

- **Emplacement :** Table en feutre vert située à l'ouest du Lobby.
- **Mise en jeu :**
  - Les joueurs jettent leurs lingots d'or (`Q`) sur la table.
  - Le script KubeJS détecte l'or au sol, l'encaisse et affiche au-dessus de la table le montant misé via un texte flottant doré (`NomJoueur : X 📙`).
- **Interface Graphique (Coffre interactif) :**
  - Ligne supérieure : Cartes du croupier (1 carte cachée `[?]`, 1 carte visible).
  - Ligne centrale : Cartes du joueur et calcul automatique de la valeur (avec gestion des As 1 ou 11).
  - Ligne inférieure (Boutons d'action) :
    - 🟢 **TIRER** : Demande une carte supplémentaire.
    - 🟡 **RESTER** : Valide la main actuelle.
    - 🟠 **DOUBLER** : Double la mise et tire une seule carte (grisé en gris si impossible).
    - 🔵 **SÉPARER (SPLIT)** : Divise deux cartes de même valeur en deux mains distinctes (grisé si pas de paire).
- **Résultats & Récompenses :**
  - Écran de résultat avec code couleur (vert = victoire, rouge = défaite, bleu = égalité, or = blackjack).
  - En cas de victoire, les gains en lingots d'or sont reversés directement dans l'inventaire du joueur.

---

### 🏃 Parkour du Lobby

- Situé à l'est du Lobby (X=10 à 60, Y=152 à 168).
- 10 sauts de difficulté progressive (laine blanche ➔ jaune ➔ orange ➔ rouge ➔ violet ➔ bloc d'or).
- **Anti-mort absolu :** Un plancher de barrières invisibles est posé sous tout le parcours. Si un joueur rate un saut, il ne subit aucun dégât de chute et le système le retéléporte au départ du parkour.

---

## 🛠️ 2. HISTORIQUE DES BUGS ET CORRECTIONS APPLIQUÉES

| # | Bug Signalé / Constaté | Cause Technique | Statut & Solution Appliquée |
| :-: | :--- | :--- | :--- |
| **1** | `Unknown function lucky_arena:start` et `build_lobby` inexistante | Windows PowerShell 5.1 a enregistré les fichiers avec un en-tête **BOM UTF-8** (`EF BB BF`). Minecraft 1.20.1 a rejeté la première ligne de 25 fichiers. | **RÉSOLU** : Nettoyage via script Python des 87 fichiers du datapack en UTF-8 strict sans BOM. Toutes les fonctions sont chargées. |
| **2** | "Si un joueur meurt, tout le monde meurt" | 1) Le mod `luckytweaks` applique un système de vies partagées d'équipe qui tuait tout le monde.<br>2) `someone_died.mcfunction` exécutait un reset global. | **RÉSOLU** :<br>1) `sharedLivesBase` et `sharedLivesPerPlayer` fixés à 100 dans `luckytweaks-common.toml`.<br>2) `someone_died` transformé en simple message d'annonce. Le datapack gère les éliminations individuelles. |
| **3** | `Unknown command: luckylives set 999` | Commande inexistante dans la version installée du mod Lucky Tweaks. | **RÉSOLU** : Retirée de tous les fichiers de chargement. |
| **4** | Saturation permanente (la faim ne descendait jamais) | Un effet `saturation` infini était appliqué dans `tick.mcfunction` et au départ. | **RÉSOLU** : Effet saturation totalement supprimé. La faim diminue normalement en jeu. |
| **5** | Spawn / Respawn 1 bloc trop bas | Coordonnées de téléportation réglées à Y=71 (niveau herbe au lieu du dessus). | **RÉSOLU** : Ajusté à Y=72 pour les îles et Bedwars, Y=87 pour les piliers, et Y=152 pour le Lobby. |
| **6** | Débris d'îles et eau coulante restant entre les manches | Les commandes `fill air` ne couvraient pas toute la zone et l'eau courante continuait de s'écouler. | **RÉSOLU** : Ajout de 200 blocs de purge `fill air` et d'une suppression ciblée de `minecraft:water` et `minecraft:lava`. |
| **7** | Cœurs partagés débordant sur l'écran | L'interface HUD du mod Lucky Tweaks affichait une centaine de cœurs superposés. | **RÉSOLU** : Décalage de l'affichage dans `luckytweaks-client.toml` (`offsetX = -99999`, `offsetY = -99999`). Cœurs masqués sans casser le mod. |
| **8** | Minimap affichée | Xaero's Minimap était activée par défaut. | **RÉSOLU** : Désactivée dans `xaerominimap.txt` (`minimap:false`, `active=false`). Toujours réactivable avec la touche `Y`. |
| **9** | Messages de mort envahissant l'écran | Gamerule vanilla active. | **RÉSOLU** : Ajout automatique de `gamerule showDeathMessages false` et `gamerule doImmediateRespawn true`. |
| **10** | Bedwars : lit et coffre superposés et enfoncés dans le sol | Coordonnées identiques pour le lit et le coffre au niveau Y=70 (dans le sol d'obsidienne). | **RÉSOLU** : Nouvelle structure d'abri en obsidienne (5x4x4) : sol Y=70, porte fer + plaque à Y=71/72, lit double couleur et coffre séparés à l'intérieur à Y=71, aucun coffre sur l'île. |
| **11** | Sélecteur de mode bloqué / boucle infinie | Les conditions du fichier `btn_toggle_mode` s'exécutaient en cascade dans le même tick (0 ➔ 1 ➔ 2 ➔ 3 ➔ 0). | **RÉSOLU** : Remplacé par une incrémentation propre (`scoreboard players add #current lb_mode 1` avec modulo). |
| **12** | Commande `/return` non reconnue | La commande `/return` a été ajoutée en Minecraft 1.20.2 et n'existe pas en 1.20.1. | **RÉSOLU** : Remplacement par des sous-fonctions conditionnelles (`start.mcfunction` redirige vers `start_casino` ou `start_game`). |
| **13** | Compte à rebours bloqué 20 secondes | Typo dans la planification : `schedule ... 20s` (20 secondes) au lieu de `1s`. | **RÉSOLU** : Corrigé à 1 seconde par étape (3... 2... 1... GO en 3 secondes chrono). |
| **14** | Crash KubeJS Casino `TypeError: closeContainer` | `containerPlayer.closeContainer()` n'existait pas sous cette signature dans KubeJS 1.20.1. | **RÉSOLU** : Fonction `safeClose()` avec repli sur `closeMenu()` et `doCloseContainer()`. |
| **15** | Clics sur les pancartes inactifs pour les joueurs non-OP | Les pancartes exécutaient des commandes `/function` interdites aux joueurs sans permissions. | **RÉSOLU** : Remplacé par `/trigger lb_trigger set X`, accessible par n'importe quel joueur en survie ou aventure. |

---

## 📌 3. COMMANDES UTILES EN JEU

- `/reload` : Recharge tous les fichiers du datapack et les scripts KubeJS.
- `/function lucky_arena:build_lobby` : Reconstruit instantanément le Lobby complet avec les boutons, la table de casino et le parkour.
- `/function lucky_arena:tp_lobby` : Réinitialise la partie en cours et téléporte tout le monde au Lobby.
- `/function lucky_arena:start` : Lance immédiatement une partie avec le mode et le nombre de joueurs configurés.
- `/casino start` : Ouvre la table de Blackjack pour le joueur.
