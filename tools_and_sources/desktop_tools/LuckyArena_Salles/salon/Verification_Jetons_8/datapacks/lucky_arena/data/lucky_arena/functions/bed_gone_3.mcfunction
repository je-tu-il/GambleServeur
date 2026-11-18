scoreboard players set #bed3 lb_ui 2
tellraw @a[tag=lb_match] [{"text": "Lit de ", "color": "red"}, {"nbt": "owner3", "storage": "lucky_arena:round"}, {"text": " détruit !", "color": "red"}]
