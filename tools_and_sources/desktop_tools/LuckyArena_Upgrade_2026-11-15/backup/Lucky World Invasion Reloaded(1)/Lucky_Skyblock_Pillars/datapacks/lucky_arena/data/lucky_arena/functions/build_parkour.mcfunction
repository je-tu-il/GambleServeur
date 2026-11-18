# Nettoyer la zone parkour
fill 10 148 -4 65 170 4 minecraft:air

# Sol de départ du lobby (pont vers le parkour)
fill 9 152 -1 10 152 1 minecraft:smooth_quartz

# Barriere de securite en dessous de tout le parkour
fill 10 149 -5 65 149 5 minecraft:barrier

# --- PLATEFORME DE DEPART (signe d'info) ---
fill 11 152 -1 13 152 1 minecraft:white_concrete
setblock 12 153 -1 minecraft:oak_wall_sign[facing=west]{front_text:{messages:['{"text":">> PARKOUR <<","color":"aqua","bold":true}','{"text":"Bon courage !","color":"yellow"}','{"text":"Sautez !","color":"green"}','{"text":"(anti-mort actif)","color":"gray"}']}}

# --- SAUT 1 ---
setblock 16 152 0 minecraft:yellow_concrete

# --- SAUT 2 ---
setblock 20 153 0 minecraft:yellow_concrete

# --- SAUT 3 ---
setblock 24 154 0 minecraft:yellow_concrete

# --- SAUT 4 : plateforme large ---
fill 27 155 -1 29 155 1 minecraft:orange_concrete

# --- SAUT 5 ---
setblock 32 156 1 minecraft:orange_concrete
setblock 32 156 -1 minecraft:orange_concrete

# --- SAUT 6 : bloc haut ---
setblock 36 158 0 minecraft:red_concrete

# --- SAUT 7 ---
setblock 40 157 0 minecraft:red_concrete

# --- SAUT 8 : longue plateforme ---
fill 43 156 -1 45 156 1 minecraft:red_concrete

# --- SAUT 9 ---
setblock 49 155 0 minecraft:purple_concrete

# --- SAUT 10 ---
setblock 53 154 0 minecraft:purple_concrete

# --- FINISH : Plateforme d'arrivee ---
fill 56 153 -1 60 153 1 minecraft:gold_block
fill 57 154 -1 59 154 1 minecraft:air
setblock 58 154 0 minecraft:oak_wall_sign[facing=east]{front_text:{messages:['{"text":">> BRAVO ! <<","color":"gold","bold":true}','{"text":"Tu l as fait !","color":"green"}','{"text":"Retour : sautez","color":"yellow"}','{"text":"dans le vide ;)","color":"gray"}']}}

# Barriere sous la plateforme finish aussi
fill 56 150 -1 60 150 1 minecraft:barrier

# Point de retour automatique (tick le gere deja pour lobby)
# Signe de retour
setblock 60 154 0 minecraft:oak_wall_sign[facing=west]{front_text:{messages:['{"text":"[RETOUR]","color":"red","bold":true}','{"text":"Saute dans le vide","color":"gray"}','{"text":"ou /function","color":"gray"}','{"text":"lucky_arena:tp_lobby","color":"dark_gray"}']}}
