scoreboard players set #bed4 lb_ui 2
tellraw @a[tag=lb_match] [{"text": "Lit de ", "color": "red"}, {"nbt": "owner4", "storage": "lucky_arena:round"}, {"text": " détruit !", "color": "red"}]
