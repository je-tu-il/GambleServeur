function lucky_arena:build_lobby
scoreboard players set #premium lb_ui 5
execute as @a[tag=lb_course] run function lucky_arena:parkour_start
