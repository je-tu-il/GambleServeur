scoreboard players set #bed6 lb_ui 2
tellraw @a[tag=lb_match] [{"text": "Lit de ", "color": "red"}, {"nbt": "owner6", "storage": "lucky_arena:round"}, {"text": " détruit !", "color": "red"}]
