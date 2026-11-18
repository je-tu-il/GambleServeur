# 🧩 02 • Catalogue Exhaustif des 132 Mods & Dépendances

Ce guide détaille l'ensemble des 132 fichiers `.jar` présents dans le dossier `mods/` du serveur GambleServeur / Lucky Arena. Il explique leur utilité, leurs dépendances techniques, et distingue les composants obligatoires côté serveur des modules purement clients ou d'optimisation.

---

## ⚙️ Spécifications du Moteur

- **Jeu** : Minecraft Java Edition **1.20.1**
- **Chargeur de Mods (Modloader)** : **Minecraft Forge 47.4.20**
- **Version Java Requise** : **Java 17 LTS** (Eclipse Temurin 17 ou OpenJDK 17 recommandé)
- **Architecture de Scripting** : **KubeJS 2001.6.5** propulsé par le moteur ECMAScript **Rhino**

---

## 🏗️ 1. Les 6 Grandes Catégories de Mods

```
                  ┌──────────────────────────────────────────────┐
                  │          Forge 1.20.1 Server Core            │
                  └──────────────────────┬───────────────────────┘
                                         │
     ┌───────────────────┬───────────────┴───────────────┬───────────────────┐
     ▼                   ▼                               ▼                   ▼
┌───────────────┐ ┌───────────────┐               ┌───────────────┐   ┌───────────────┐
│ Moteur / KJS  │ │ Custom Mixin  │               │ Gameplay      │   │ Optimisations │
│ KubeJS, Rhino │ │ lucky-arena-  │               │ Lucky Block,  │   │ ModernFix,    │
│ Architectury  │ │ rules.jar     │               │ Born in Chaos │   │ FerriteCore   │
└───────────────┘ └───────────────┘               └───────────────┘   └───────────────┘
```

### Catégorie A : Moteur & Scripting (Critiques Serveur & Client)
Ces mods fournissent l'API de scripting et la gestion d'événements. Si l'un d'eux manque, le serveur ne peut pas charger `casino_blackjack.js` ni les autres systèmes.
- `kubejs-forge-2001.6.5-build.14.jar` : Cœur de toute la logique de jeu, de la roulette, du blackjack et des commandes `/jetons`.
- `rhino-forge-2001.2.3-build.6.jar` : Moteur d'exécution JavaScript Java 17 pour KubeJS.
- `architectury-9.2.14-forge.jar` : Couche d'abstraction multi-plateforme indispensable à KubeJS et aux mods modernes.
- `cloth-config-11.1.136-forge.jar` : Gestionnaire de configuration pour les mods modernes.
- `ftb-library-forge-2001.2.13.jar` : Bibliothèque de support FTB pour KubeJS et FTB Ultimine.
- `balm-forge-1.20.1-7.3.38-all.jar` : Couche d'abstraction Waystones et utilitaires.
- `curios-forge-5.14.1+1.20.1.jar` : Gestionnaire d'emplacements d'accessoires.

### Catégorie B : Mod Custom Dédié (Exclusivité Serveur)
- `lucky-arena-rules.jar` :
  - **Développé spécialement pour ce serveur**.
  - Intègre deux Mixins (`ArenaLivesMixin` et `ArenaXpMixin`).
  - Annule les mécanismes du modpack punissant tous les joueurs quand un seul meurt (supprime la cascade de morts collective).
  - Détourne l'XP gagnée en arène vers le compteur de score `lb_earned`.
  - Configuré avec `displayTest="IGNORE_ALL_VERSION"` : les joueurs n'ont **pas besoin** de l'installer sur leur client pour se connecter !

### Catégorie C : Gameplay & Éléments d'Arène
Ces mods ajoutent les blocs, monstres, reliques et mécaniques joués dans les arènes.
- `lucky-block-forge-1.20.1-13.0.jar` : Le mod original Lucky Block (drop de structures, monstres, trésors, et déclencheur du Chaos Gauntlet).
- `born_in_chaos_[Forge]1.20.1_1.7.jar` : Monstres cauchemardesques et loots d'élite pour le mode Chaos Gauntlet.
- `mutantmonsters-v8.0.8-1.20.1-Forge.jar` : Mutants d'arène (Zombies, Squelettes, Creepers géants).
- `artifacts-forge-9.5.19.jar` & `relics-1.20.1-0.8.0.13.jar` : Objets magiques trouvables dans les coffres de Lucky Blocks.
- `ftb-ultimine-forge-2001.1.8.jar` : Minage rapide (filtré par `ftbultimine_exclude_lucky.js` pour empêcher de briser tous les lucky blocks d'un coup).
- `PlayerRevive_FORGE_v2.0.31_mc1.20.1.jar` : Gère les états d'agonie (reconfiguré par `arena_revive.js` pour éviter les blocages de mort).

### Catégorie D : Optimisation & Performance Serveur
Essentiels pour garantir un TPS stable à 20 même lors d'explosions massives de Lucky Blocks.
- `modernfix-forge-5.27.50+mc1.20.1.jar` : Corrige les fuites de mémoire, optimise le chargement des structures et la boucle de jeu.
- `ferritecore-6.0.1-forge.jar` : Réduit drastiquement l'empreinte RAM des modèles de blocs et de l'état du monde.
- `radium-mc1.20.1-0.12.4+git.26c9d8e.jar` : Port de Lithium optimisant les calculs de collision, d'IA de monstres et de chunks.
- `immediatelyfast-forge-1.5.4+1.20.4.jar` : Accélère le rendu et les paquets d'entités (essentiel pour les cartes Text Display du casino).
- `entityculling-forge-1.10.2-mc1.20.1.jar` : Supprime le calcul des entités cachées derrière les murs.
- `ksyxis-1.4.3.jar` : Accélère le chargement initial du monde.

### Catégorie E : Multijoueur sans Port-Forwarding (Peer-to-Peer)
- `Essential_1-5-2_forge_1-20-1.jar` : Permet d'inviter des amis directement depuis le menu solo Minecraft via le réseau Essential.
- `e4mc-forge-6.2.0.jar` : Génère un lien de tunneling public temporaire pour inviter n'importe quel joueur sans ouvrir les ports de sa box internet.

### Catégorie F : Interface Client & Confort de Jeu (Optionnels Serveur)
Ces mods améliorent la vue du joueur (HUD, recettes, zoom, inventaire).
- `jei-1.20.1-forge-15.20.0.132.jar` (Just Enough Items) : Visualisation des recettes.
- `jade-1.20.1-Forge-11.13.2.jar` : Infobulles indiquant le bloc ou la créature visée.
- `inventoryhud.forge.1.20.1-3.4.26.jar` : Affichage de l'armure, des effets de potion et de l'inventaire à l'écran.
- `xaerominimap-forge-1.20.1-26.1.0.jar` & `xaeroworldmap-forge-1.20.1-1.41.2.jar` : Cartographie (désactivée en arène via les scripts pour préserver le secret des cachettes).
- `justzoom_forge_2.1.1_MC_1.20.1.jar` : Zoom optique avec la touche C.

---

## 📋 2. Tableau Exhaustif des 132 Mods

| Nom du Fichier JAR | Rôle & Fonction | Côté | Nécessité |
| :--- | :--- | :---: | :---: |
| `0World2Create-Universal-1.19-1.20.X-1.0.0.jar` | Génération de structures du pack | Serveur & Client | Recommandé |
| `AI-Improvements-1.20-0.5.2.jar` | Optimisation de l'IA des mobs | Serveur & Client | Recommandé |
| `AttributeFix-Forge-1.20.1-21.0.5.jar` | Débloque les limites d'attributs de vie/dégâts | Serveur & Client | Requis |
| `BiomesOPlenty-forge-1.20.1-19.0.0.96.jar` | Nouveaux biomes et blocs | Serveur & Client | Requis |
| `Bookshelf-Forge-1.20.1-20.2.15.jar` | Librairie commune pour plusieurs mods | Serveur & Client | Requis |
| `Clumps-forge-1.20.1-12.0.0.4.jar` | Regroupe les orbes d'XP pour éliminer le lag | Serveur & Client | Recommandé |
| `Controlling-forge-1.20.1-12.0.2.jar` | Recherche et gestion des touches | Client | Optionnel |
| `CreativeCore_FORGE_v2.12.39_mc1.20.1.jar` | Bibliothèque pour PlayerRevive | Serveur & Client | Requis |
| `DreamCasLib 1.0.1 - 1.20.1.jar` | Bibliothèque utilitaire du modpack | Serveur & Client | Requis |
| `EasyAnvils-v8.0.2-1.20.1-Forge.jar` | Amélioration du renommage d'enclume | Serveur & Client | Optionnel |
| `Enchanted-Book-Redesign-forge-1.20.1-0.jar` | Icônes uniques pour livres enchantés | Client | Optionnel |
| `EnchantmentDescriptions-Forge-1.20.1-17.1.21.jar` | Descriptions textuelles des enchantements | Client | Optionnel |
| `Essential_1-5-2_forge_1-20-1.jar` | Réseau social, skins et invitations P2P | Client & Serveur | Recommandé |
| `FastSuite-1.20.1-5.1.2.jar` | Optimisation de la recherche de recettes | Serveur & Client | Recommandé |
| `FpsReducer2-forge-1.20.1-2.5.1.jar` | Réduit les FPS en arrière-plan pour économiser le GPU | Client | Optionnel |
| `GeckoLibOculusCompat-Forge-1.0.1.jar` | Compatibilité animations GeckoLib et shaders | Client | Optionnel |
| `GlitchCore-forge-1.20.1-0.0.1.1.jar` | Librairie commune Biomes O' Plenty | Serveur & Client | Requis |
| `Highlighter-1.20.1-forge-1.1.9.jar` | Met en évidence les nouveaux items | Client | Optionnel |
| `Iceberg-1.20.1-forge-1.1.25.jar` | Bibliothèque interface utilisateur | Serveur & Client | Requis |
| `ImmediatelyFast-Forge-1.5.4+1.20.4.jar` | Accélérateur de rendu pour Display Entities | Serveur & Client | Recommandé |
| `Jade-1.20.1-Forge-11.13.2.jar` | Infobulle HUD des blocs et entités | Serveur & Client | Recommandé |
| `Ksyxis-1.4.3.jar` | Optimisation de la vitesse de démarrage | Serveur & Client | Recommandé |
| `Log-Begone-Forge-1.20.1-1.0.8.jar` | Filtre les avertissements inutiles dans les logs | Serveur & Client | Recommandé |
| `MaxHealthFix-Forge-1.20.1-12.0.4.jar` | Empêche la perte de cœurs au respawn | Serveur & Client | Requis |
| `MouseTweaks-forge-mc1.20.1-2.25.1.jar` | Raccourcis de souris d'inventaire | Client | Optionnel |
| `MutantMonsters-v8.0.8-1.20.1-Forge.jar` | Boss et monstres mutants d'arène | Serveur & Client | Requis |
| `Mutants Buff 1.5.10 - 1.20.1.jar` | Ajustement des statistiques des mutants | Serveur & Client | Recommandé |
| `Neruina-2.1.2-forge+1.20.1.jar` | Empêche les crashs de tick causés par entités corrompues | Serveur & Client | Recommandé |
| `NonConflictKeys-Forge-1.19.X-1.20-1.0.0.jar` | Résolution des conflits de raccourcis | Client | Optionnel |
| `OctoLib-FORGE-0.5.0.1+1.20.1.jar` | Librairie commune d'animations | Serveur & Client | Requis |
| `OldSchoolHardcore-1.20-3.0.0.5.jar` | Gestionnaire d'épreuves hardcore | Serveur & Client | Requis |
| `OpenLoader-Forge-1.20.1-19.0.5.jar` | Chargement automatique de datapacks | Serveur & Client | Requis |
| `Patchouli-1.20.1-85-FORGE.jar` | Livres de documentation en jeu | Serveur & Client | Requis |
| `Pehkui-3.8.2+1.20.1-forge.jar` | Redimensionnement dynamique des entités | Serveur & Client | Requis |
| `Placebo-1.20.1-8.6.3.jar` | Bibliothèque pour Enchantment Descriptions | Serveur & Client | Requis |
| `PlayerRevive_FORGE_v2.0.31_mc1.20.1.jar` | Système de réanimation (adapté par KubeJS) | Serveur & Client | Requis |
| `Progressive Difficulty Chaos Integration-1.0.1-1.20.1.jar` | Difficulté progressive en combat | Serveur & Client | Recommandé |
| `PureSuffering-1.20.1-1.6.8.5R-LTS1.jar` | Mod de défi et d'ambiance du modpack | Serveur & Client | Requis |
| `PuzzlesLib-v8.1.33-1.20.1-Forge.jar` | Bibliothèque pour Easy Anvils | Serveur & Client | Requis |
| `Quark-4.0-462.jar` | Éléments QoL et blocs utilitaires | Serveur & Client | Requis |
| `Searchables-forge-1.20.1-1.0.3.jar` | Barre de recherche pour listes de mods | Client | Optionnel |
| `TES-forge-1.20.1-1.6.1.jar` | Optimisations de stockage de chunks | Serveur & Client | Recommandé |
| `TerraBlender-forge-1.20.1-3.0.1.10.jar` | Mélangeur de biomes pour Biomes O' Plenty | Serveur & Client | Requis |
| `TerraCurio-0.1.13-all.jar` | Intégration Curios et Terraria-style | Serveur & Client | Requis |
| `Zeta-1.0-31.jar` | Bibliothèque obligatoire pour Quark | Serveur & Client | Requis |
| `almanac-1.20.x-forge-1.0.2.jar` | Guide et almanach en jeu | Client | Optionnel |
| `architectury-9.2.14-forge.jar` | Cœur multi-loader indispensable à KubeJS | Serveur & Client | **CRITIQUE** |
| `armorpointspp-forge-1.20-3.1.1.jar` | Affichage propre des cœurs et points d'armure | Client | Recommandé |
| `artifacts-forge-9.5.19.jar` | Accessoires et trésors d'arène | Serveur & Client | Requis |
| `balm-forge-1.20.1-7.3.38-all.jar` | Couche d'abstraction pour Waystones | Serveur & Client | Requis |
| `betterfpsdist-1.20.1-6.0.jar` | Optimisation de la distance de rendu | Client | Recommandé |
| `born_in_chaos_[Forge]1.20.1_1.7.jar` | Monstres d'arène et d'élite | Serveur & Client | Requis |
| `bounced-4.1.0-forge1.20.1.jar` | Physique de rebond des blocs de slime | Serveur & Client | Requis |
| `caelus-forge-3.2.0+1.20.1.jar` | API de gestion du vol en élytre | Serveur & Client | Requis |
| `catalogue-forge-1.20.1-1.8.0.jar` | Interface du menu de mods | Client | Optionnel |
| `charmofundying-forge-6.5.0+1.20.1.jar` | Amulettes d'immortalité | Serveur & Client | Requis |
| `citresewn-1.20.1-5.jar` | Support des textures d'items personnalisées (CIT) | Client | Recommandé |
| `clientsort-forge-2.2.2+1.20.1.jar` | Tri automatique d'inventaire | Client | Optionnel |
| `cloth-config-11.1.136-forge.jar` | Moteur de configuration indispensable | Serveur & Client | **CRITIQUE** |
| `collective-1.20.1-8.25.jar` | Bibliothèque utilitaire Serilum | Serveur & Client | Requis |
| `comforts-forge-6.4.0+1.20.1.jar` | Hamacs et sacs de couchage | Serveur & Client | Requis |
| `configured-forge-1.20.1-2.2.3.jar` | Menu de configuration en jeu | Client | Optionnel |
| `coroutil-forge-1.20.1-1.3.7.jar` | Utilitaires Coro | Serveur & Client | Requis |
| `corpse-forge-1.20.1-1.0.23.jar` | Cadavre au sol à la mort pour récupérer le loot | Serveur & Client | Requis |
| `cupboard-1.20.1-3.7.jar` | Utilitaires de conteneurs | Serveur & Client | Requis |
| `curios-forge-5.14.1+1.20.1.jar` | Emplacements d'équipement d'accessoires | Serveur & Client | **CRITIQUE** |
| `defaultoptions-forge-1.20.1-18.0.5.jar` | Force les options graphiques par défaut | Client | Recommandé |
| `difficultylock-1.20.1-4.7.jar` | Verrouillage de la difficulté | Serveur & Client | Requis |
| `distraction_free_recipes-forge-1.2.1-1.20.1.jar` | Masquage des recettes encombrantes | Client | Optionnel |
| `dragonfight-1.20.1-4.7.jar` | Amélioration du combat de boss final | Serveur & Client | Recommandé |
| `dynamiclightsreforged-1.20.1_v1.6.0.jar` | Lumière dynamique des torches tenues en main | Client | Recommandé |
| `e4mc-forge-6.2.0.jar` | Tunneling public pour inviter des amis en LAN | Client & Serveur | Recommandé |
| `elytraslot-forge-6.4.4+1.20.1.jar` | Emplacement dédié pour élytre | Serveur & Client | Requis |
| `enchlevel-langpatch-3.8.10.jar` | Traduction des niveaux d'enchantement | Client | Optionnel |
| `endertrigon-1.20.1-1.1-all.jar` | Extension de l'Ender Dragon | Serveur & Client | Requis |
| `enhancedai-3.3.7.3.jar` | Intelligence artificielle avancée des monstres | Serveur & Client | Requis |
| `entity_model_features_forge_1.20.1-2.2.6.jar` | Modèles d'entités personnalisés (EMF) | Client | Recommandé |
| `entity_texture_features_forge_1.20.1-6.2.5.jar` | Textures d'entités dynamiques (ETF) | Client | Recommandé |
| `entityculling-forge-1.10.2-mc1.20.1.jar` | Élimination du rendu des entités masquées | Client | Recommandé |
| `explosiveenhancement-1.1.0-1.20.1-client-and-server.jar` | Particules et effets d'explosion réalistes | Serveur & Client | Optionnel |
| `ferritecore-6.0.1-forge.jar` | Réduction massive de la mémoire RAM | Serveur & Client | **CRITIQUE** |
| `flerovium-forge-1.20.1-1.2.15-all.jar` | Librairie utilitaire bas niveau | Serveur & Client | Requis |
| `ftb-library-forge-2001.2.13.jar` | Bibliothèque FTB | Serveur & Client | **CRITIQUE** |
| `ftb-ultimine-forge-2001.1.8.jar` | Minage rapide en chaîne | Serveur & Client | Requis |
| `fuze_relics-1.20.1-1.0.9.jar` | Reliques et objets du modpack de base | Serveur & Client | Requis |
| `geckolib-forge-1.20.1-4.7.3.jar` | Moteur d'animations 3D pour monstres et boss | Serveur & Client | **CRITIQUE** |
| `giantspawn-1.20.1-5.3.jar` | Apparition de monstres géants | Serveur & Client | Requis |
| `immersivehotbar-1.1.2-forge-1.20.1.jar` | Barre d'action immersive et animations | Client | Optionnel |
| `improvedmobs-1.20.1-1.13.7-forge.jar` | Les monstres apprennent et brisent des blocs | Serveur & Client | Requis |
| `insanelib-1.23.4.6.jar` | Librairie pour Enhanced AI | Serveur & Client | Requis |
| `inventoryhud.forge.1.20.1-3.4.26.jar` | Affichage complet de l'inventaire et durabilité | Client | Recommandé |
| `jei-1.20.1-forge-15.20.0.132.jar` | Just Enough Items (consultation des crafts) | Serveur & Client | Recommandé |
| `justzoom_forge_2.1.1_MC_1.20.1.jar` | Fonction zoom (touche C) | Client | Optionnel |
| `konkrete_forge_1.8.0_MC_1.20-1.20.1.jar` | Utilitaires d'interface Konkrete | Serveur & Client | Requis |
| `kubejs-forge-2001.6.5-build.14.jar` | Cœur de programmation du serveur | Serveur & Client | **INDISPENSABLE** |
| `letmedespawn-1.20.x-forge-1.5.0.jar` | Despawn propre des monstres éloignés | Serveur & Client | Recommandé |
| `lootbeams-1.20.1-1.2.6.jar` | Faisceaux de lumière au-dessus des objets rares | Client | Recommandé |
| `lucky-arena-rules.jar` | Mixins Anti-Cascade de mort & Conversion XP | **Serveur** | **INDISPENSABLE** |
| `lucky-block-forge-1.20.1-13.0.jar` | Lucky Blocks officiels | Serveur & Client | **INDISPENSABLE** |
| `luckystats-1.0.9.jar` | Statistiques de chance des Lucky Blocks | Serveur & Client | Requis |
| `luckytools-1.2.6.jar` | Outils spéciaux issus des Lucky Blocks | Serveur & Client | Requis |
| `luckytweaks-1.1.3.jar` | Ajustements d'équilibrage des drops | Serveur & Client | Requis |
| `luckyxp-1.0.3.jar` | Récompenses d'expérience des Lucky Blocks | Serveur & Client | Requis |
| `majrusz-library-forge-1.20.1-7.0.8.jar` | Bibliothèque commune Majrusz | Serveur & Client | Requis |
| `majruszs-difficulty-forge-1.20.1-1.9.10.jar` | Saignement et difficulté progressive | Serveur & Client | Requis |
| `mobtimizations-forge-1.20.1-1.0.1.jar` | Optimisation de calcul des monstres | Serveur & Client | Recommandé |
| `modernfix-forge-5.27.50+mc1.20.1.jar` | Correctif géant de fuites de mémoire et de bugs | Serveur & Client | **CRITIQUE** |
| `oculus-mc1.20.1-1.8.0.jar` | Moteur de Shaders (Iris pour Forge) | Client | Optionnel |
| `optionalsuffering-1.1.6.jar` | Gestion de l'ambiance et des malus | Serveur & Client | Requis |
| `player-animation-lib-forge-1.0.2-rc1+1.20.jar` | Moteur d'animation du joueur | Serveur & Client | Requis |
| `propertymodifier-1.20.1-0.1-all.jar` | Modificateur de propriétés d'items | Serveur & Client | Requis |
| `quickrightclick-1.20.1-1.9.jar` | Clic droit rapide sur conteneurs | Serveur & Client | Requis |
| `radium-mc1.20.1-0.12.4+git.26c9d8e.jar` | Optimisation Lithium côté serveur | Serveur & Client | **CRITIQUE** |
| `relics-1.20.1-0.8.0.13.jar` | Reliques de combat et pouvoirs passifs | Serveur & Client | Requis |
| `rhino-forge-2001.2.3-build.6.jar` | Moteur JS pour KubeJS | Serveur & Client | **INDISPENSABLE** |
| `ruok-forge_1.20.1-1.7.2.jar` | Vérification de santé et statut du joueur | Serveur & Client | Requis |
| `sodiumoptionsapi-forge-1.0.2-1.20.1.jar` | Menu d'options vidéo Sodium/Embeddium | Client | Optionnel |
| `sophisticatedbackpacks-1.20.1-3.24.56.1903.jar` | Sacs à dos améliorés | Serveur & Client | Requis |
| `sophisticatedcore-1.20.1-1.3.52.2018.jar` | Bibliothèque pour Sophisticated Backpacks | Serveur & Client | Requis |
| `tenshilib-1.20.1-1.7.6-forge.jar` | Bibliothèque utilitaire Tenshi | Serveur & Client | Requis |
| `totembeforeplayerrevive-1.0.0.jar` | Priorité du Totem d'immortalité sur le saignement | Serveur & Client | Recommandé |
| `trashslot-forge-1.20.1-15.1.5.jar` | Emplacement poubelle dans l'inventaire | Client | Optionnel |
| `txnilib-forge-1.0.24-1.20.1.jar` | Bibliothèque commune TXNI | Serveur & Client | Requis |
| `waystones-forge-1.20.1-14.1.20.jar` | Pierres de téléportation | Serveur & Client | Requis |
| `worldplaytime-1.2.3-1.20.x-FORGE.jar` | Suivi du temps de jeu dans le monde | Serveur & Client | Recommandé |
| `xaerominimap-forge-1.20.1-26.1.0.jar` | Minimap d'angle en jeu | Client | Optionnel |
| `xaeros_waystones_compatibility-1.1 - 1.20.1.jar` | Affichage des Waystones sur la minimap | Client | Optionnel |
| `xaeroworldmap-forge-1.20.1-1.41.2.jar` | Carte du monde plein écran | Client | Optionnel |
| `xenon-0.3.31+mc1.20.1.jar` | Port Sodium pour Forge (rendu haute performance) | Client | Recommandé |
| `yakurum-1.20.1-1.5.jar` | Mécaniques de dégâts magiques et électriques | Serveur & Client | Requis |
| `yet_another_config_lib_v3-3.6.6+1.20.1-forge.jar` | YACL - Gestionnaire de configuration GUI | Serveur & Client | Requis |
