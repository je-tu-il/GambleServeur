# ==========================================
# SALLE PRINCIPALE DU LOBBY (Centre: 0, 150, 0)
# ==========================================
fill -8 150 -8 8 150 8 smooth_quartz
fill -8 151 -8 8 155 8 barrier
fill -7 151 -7 7 155 7 air
fill -8 151 -8 8 151 8 tinted_glass
fill -7 156 -7 7 156 7 sea_lantern
fill -8 156 -8 8 156 8 glowstone

tag @a add admin
scoreboard objectives add lb_dummy dummy
scoreboard objectives add lb_trigger trigger

# Pont vers le parkour (est)
fill 8 152 -1 11 152 1 smooth_quartz

# ==========================================
# PANNEAU CENTRAL : SELECTEUR DE JEUX (Z=7, Y=151..153)
# ==========================================
# Mode (X=-3)
setblock -3 150 7 polished_blackstone
setblock -3 151 7 polished_blackstone
setblock -3 152 7 polished_blackstone
setblock -3 152 6 stone_button[facing=north]
setblock -3 152 8 command_block[facing=north]{Command:"function lucky_arena:btn_toggle_mode"}
setblock -3 153 6 oak_wall_sign[facing=north]{front_text:{messages:['{"text":"[ MODE DE JEU ]","color":"blue","bold":true,"clickEvent":{"action":"run_command","value":"/trigger lb_trigger set 1"}}','{"text":"Clic ou Bouton","color":"dark_gray"}','{"text":"Sky/Pil/Bed/Casino","color":"dark_purple"}','{"text":">> CHANGER <<","color":"blue","bold":true}']}}

# Nombre de joueurs (X=-1)
setblock -1 150 7 polished_blackstone
setblock -1 151 7 polished_blackstone
setblock -1 152 7 polished_blackstone
setblock -1 152 6 stone_button[facing=north]
setblock -1 152 8 command_block[facing=north]{Command:"function lucky_arena:btn_toggle_players"}
setblock -1 153 6 oak_wall_sign[facing=north]{front_text:{messages:['{"text":"[ JOUEURS ]","color":"gold","bold":true,"clickEvent":{"action":"run_command","value":"/trigger lb_trigger set 6"}}','{"text":"Clic ou Bouton","color":"dark_gray"}','{"text":"2 a 6 Joueurs","color":"dark_green"}','{"text":">> CHANGER <<","color":"gold","bold":true}']}}

# Bouton LANCER (X=1)
setblock 1 150 7 emerald_block
setblock 1 151 7 emerald_block
setblock 1 152 7 emerald_block
setblock 1 152 6 oak_button[facing=north]
setblock 1 152 8 command_block[facing=north]{Command:"function lucky_arena:start"}
setblock 1 153 6 oak_wall_sign[facing=north]{front_text:{messages:['{"text":">> LANCER <<","color":"green","bold":true,"clickEvent":{"action":"run_command","value":"/trigger lb_trigger set 3"}}','{"text":"Lancer l Arena","color":"dark_green"}','{"text":"Combat Lucky","color":"dark_aqua"}','{"text":">> GO ! <<","color":"green","bold":true}']}}

# Bouton RESET / LOBBY (X=3)
setblock 3 150 7 redstone_block
setblock 3 151 7 redstone_block
setblock 3 152 7 redstone_block
setblock 3 152 6 stone_button[facing=north]
setblock 3 152 8 command_block[facing=north]{Command:"function lucky_arena:tp_lobby"}
setblock 3 153 6 oak_wall_sign[facing=north]{front_text:{messages:['{"text":"[ LOBBY ]","color":"red","bold":true,"clickEvent":{"action":"run_command","value":"/trigger lb_trigger set 5"}}','{"text":"Reset & Nettoyage","color":"dark_red"}','{"text":"Retour Lobby","color":"black"}','{"text":">> RESET <<","color":"red","bold":true}']}}

# ==========================================
# TABLE CASINO (cote ouest du lobby, Z negatif)
# ==========================================
fill -6 151 -2 -4 151 2 green_wool
fill -6 152 -2 -4 152 2 green_carpet
setblock -7 151 0 gold_block
setblock -7 152 0 oak_wall_sign[facing=east]{front_text:{messages:['{"text":"[CASINO]","color":"gold","bold":true,"clickEvent":{"action":"run_command","value":"/casino start"}}','{"text":"Mode 3 dans","color":"gray"}','{"text":"la selection","color":"gray"}','{"text":">> Blackjack <<","color":"yellow","bold":true}']}}

# Chaises autour de la table (troncs de bois)
setblock -5 151 3 oak_log
setblock -5 151 -3 oak_log
setblock -3 151 3 oak_log
setblock -3 151 -3 oak_log

# ==========================================
# PARKOUR (cote est) - construit separement
# ==========================================
function lucky_arena:build_parkour

# Point d'apparition
setworldspawn 0 152 0
spawnpoint @a 0 152 0
