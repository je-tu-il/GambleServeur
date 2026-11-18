# ⚙️ 03 • Architecture Technique & Approches de Conception

Ce document analyse les choix d'ingénierie et les paradigmes architecturaux qui font fonctionner le serveur GambleServeur / Lucky Arena.

---

## 🏛️ 1. L'Approche Hybride : KubeJS + Datapack

L'une des plus grandes forces de ce projet réside dans sa stricte séparation des responsabilités entre un **Datapack Minecraft natif** et une **couche événementielle KubeJS (Rhino)**.

```
┌────────────────────────────────────────────────────────────────────────┐
│                          JOUEUR / CLIENT                               │
│       Commandes, Clics, Mises (Q), Déplacements, Chat, GUI             │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                   COUCHE ÉVÉNEMENTIELLE (KubeJS Rhino)                 │
│  - casino_blackjack.js : État du jeu, cartes, As souple, banque NBT    │
│  - ItemEvents.dropped : Consommation instantanée d'item (anti-dupe)    │
│  - openChestGUI : Menus visuels en coffre vanilla sans mod client      │
│  - arena_lighting.js : Injection de paquets réseau NMS (LightEngine)   │
│  - arena_revive.js : Neutralisation du saignement & passage spectateur │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ Déclenchements / Scores / Fonctions
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                    COUCHE MONDE & PHYSIQUE (Datapack)                  │
│  - lucky_arena datapack (143 mcfunctions)                              │
│  - Clones de structures (build_island, build_pillar, build_bedwars)   │
│  - Cage de barrières temporaires & décompte 3 secondes                 │
│  - Nettoyage du monde (clean_arena : suppression eau, lave, entités)   │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                    COUCHE MIXIN BAS NIVEAU (Forge)                     │
│  - lucky-arena-rules.jar (ArenaLivesMixin & ArenaXpMixin)              │
│  - Annulation de la punition de mort collective du modpack             │
└────────────────────────────────────────────────────────────────────────┘
```

### Pourquoi pas 100% en Datapack ?
- Les commandes et fonctions Minecraft (`.mcfunction`) sont dépourvues de structures de données dynamiques (pas de tableaux, pas d'objets, pas de dictionnaires).
- Implémenter le mélange d'un deck de 52 cartes, la gestion des mains multiples (Split), le calcul dynamique des As (1 ou 11) et les mathématiques bancaires en pur scoreboard nécessiterait des milliers de lignes de fonctions lentes et impossibles à maintenir.

### Pourquoi pas 100% en Mod Java compilé ?
- Un mod compilé (`.jar`) nécessite un redémarrage complet du serveur (2 à 3 minutes sur un gros modpack) à chaque modification de code.
- KubeJS permet le **rechargement à chaud instantané** (`/kubejs reload server_scripts` ou `/reload`) en 1 seconde pendant que les joueurs sont connectés sur le serveur.

---

## 🌌 2. Modèle de Dimension Isolée (`lucky_arena:salon`)

Plutôt que d'éloigner le salon à 10 000 blocs dans l'Overworld, le lobby et le casino occupent une dimension personnalisée : `lucky_arena:salon`.

### Bénéfices Techniques :
1. **Zéro pollution sonore et visuelle** : Les explosions de Lucky Blocks, éclairs et cris de boss mutants dans l'arène n'atteignent jamais les oreilles des joueurs qui jouent au casino ou font du parkour.
2. **Indépendance météo et temporelle** : L'arène peut avoir un cycle jour/nuit ou des orages sans impacter le salon, qui reste constamment verrouillé à midi avec un ciel dégagé.
3. **Chargement de chunks hermétique** : Les chunks du salon restent chargés en mémoire de manière continue sans forcer le chargement de portions inutiles de l'Overworld.
4. **Contrôle absolu des règles de vie** : Le joueur dans la dimension salon voit sa nourriture, sa saturation et sa vie protégées par les ticks sans risquer de corrompre les conditions de survie des combattants dans l'Overworld.

---

## 🪞 3. Rendu Visuel Moderne : Les `Text Displays` 3D

Traditionnellement, les mini-jeux Minecraft utilisaient des **ArmorStands invisibles** pour afficher des textes flottants.
Cette approche obsolète posait de graves problèmes :
- Entités physiques lourdes pour le CPU serveur.
- Décalage de position si poussées par de l'eau, des pistons ou des explosions.
- Clignotement lors des mises à jour textuelles.

### La solution 1.20.1 : `minecraft:text_display`
Dans `casino_blackjack.js`, l'intégralité des cartes et scores du Blackjack, de la Roulette et des Machines à sous est rendue par des entités `text_display` :
- **Propriété `billboard: "center"`** : Le texte pivote automatiquement et parfaitement vers les yeux du joueur, quel que soit son angle de vision.
- **Propriété `background: 0`** : Fond complètement transparent ou teinté élégamment.
- **Zéro hitbox** : Les flèches, clics et joueurs passent au travers sans collision.
- **Interpolation fluide** : Les modifications de texte s'affichent instantanément sans lag.

---

## 💡 4. Forçage Réseau des Paquets Lumineux (`arena_lighting.js`)

Lorsqu'une arène est générée dans le vide par clonage de blocs (`/clone`), le moteur d'éclairage de Minecraft (`LightEngine`) tarde souvent à recalculer la luminosité transmise aux clients distants. Les îles apparaissent alors totalement noires (glitch de "chunk noir").

### La Solution Implémentée :
Le script `arena_lighting.js` intercepte les ticks des joueurs en combat ou sur le parcours et force l'envoi des paquets NMS officiels :
```javascript
var LightUpdate = Java.loadClass('net.minecraft.network.protocol.game.ClientboundLightUpdatePacket')
var LightChunk = Java.loadClass('net.minecraft.world.level.ChunkPos')
var IslandTerrain = Java.loadClass('net.minecraft.network.protocol.game.ClientboundLevelChunkWithLightPacket')
```
À intervalles réguliers (ticks 8, 15, 64 et 95 après l'apparition), le serveur renvoie les deux couches de lumière directement dans la connexion du joueur (`p.connection.send(...)`). Le terrain redevient instantanément éclatant et éclairé.

---

## 🛡️ 5. Découplage de la Mort Collective & Gestion de PlayerRevive

Le modpack "Lucky World Invasion Reloaded" incluait par défaut un système de punition collective et un mod de saignement au sol (`PlayerRevive`).
Lors d'une mort en combat :
1. Un joueur tombé au sol se mettait à ramper et saigner, bloquant la détection de fin de manche.
2. Lorsqu'il expirait, le modpack déclenchait une cascade de morts qui éliminait tous les autres joueurs connectés !

### Architecture de Résolution à Deux Étages :

#### Étage 1 : Le Mod Mixin (`lucky-arena-rules.jar`)
Injecté au niveau du bytecode Java :
```java
@Inject(method = "onLivingDeath", at = @At("HEAD"), cancellable = true)
private static void luckyArena$useArenaDeathRules(LivingDeathEvent event, CallbackInfo ci) {
    // Si la fonction lucky_arena:world_marker est présente sur le serveur:
    ci.cancel(); // Annule la mort collective / cascade du modpack !
}
```

#### Étage 2 : Le Script d'Arbitrage (`arena_revive.js`)
Gère l'état du joueur avec précision :
- Si le joueur est en jeu (`in_game`) et commence à saigner -> Exécution immédiate de `ReviveServer.kill(p)` pour clore son tour sans agonie et le faire passer directement en mode spectateur (`gamemode spectator`).
- Si le joueur est hors jeu (salon ou lobby) -> Exécution immédiate de `ReviveServer.revive(p)` pour le relever instantanément sans écran de mort.

---

## 🔒 6. Sécurité Économique & Anti-Duplication

Dans un serveur comportant des jeux d'argent, la duplication d'items est le risque numéro 1.
L'implémentation de `casino_blackjack.js` utilise un **modèle de consommation atomique** :

1. **Destruction préalable de l'item jeté** :
   Dès que l'événement `ItemEvents.dropped` est intercepté par le serveur, la toute première instruction exécutée est :
   ```javascript
   e.item.count = 0;
   ```
   L'objet est annihilé avant même que la mise ne soit calculée ou que le solde ne soit débité. Il est physiquement impossible pour un joueur de récupérer l'item au sol.

2. **Validation stricte des transactions** :
   Dans les fonctions de virement et d'administration :
   - Vérification que le montant est un entier strictement positif (`amount >= 1 && Math.floor(amount) === amount`).
   - Vérification du plafond de sécurité JavaScript (`Number.MAX_SAFE_INTEGER : 9007199254740991`) pour éviter tout dépassement d'entier.
   - Interdiction de s'envoyer de l'argent à soi-même.

3. **Protection contre le dépôt de jetons** :
   La fonction `/jetons deposer` vérifie la présence du tag NBT `la_chip`. Un joueur ne peut pas redéposer un jeton de casino pour gonfler artificiellement son solde : seuls les vrais lingots et blocs minés dans le jeu sont acceptés.
