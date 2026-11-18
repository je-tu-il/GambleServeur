# Annonce de mort dans le chat (sans tuer tout le monde!)
tellraw @a [{"text":"[Lucky Arena] ","color":"red","bold":true},{"selector":"@s","color":"yellow","bold":true},{"text":" est mort !","color":"dark_red","bold":true}]
playsound minecraft:entity.lightning_bolt.thunder master @a 0 70 0 0.5 1
