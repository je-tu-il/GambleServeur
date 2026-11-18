#!/bin/bash
# Script de lancement Linux pour GambleServeur Forge 1.20.1
echo "==================================================================="
echo "              LUCKY ARENA & CASINO - GAMBLE SERVEUR"
echo "                       Minecraft Forge 1.20.1"
echo "==================================================================="

if ! command -v java &> /dev/null; then
    echo "[ERREUR] Java est introuvable. Installez OpenJDK 17."
    exit 1
fi

if [ -f "libraries/net/minecraftforge/forge/1.20.1-47.4.20/unix_args.txt" ]; then
    java @user_jvm_args.txt @libraries/net/minecraftforge/forge/1.20.1-47.4.20/unix_args.txt nogui
else
    echo "[INFO] Installez Forge 1.20.1-47.4.20 avec: java -jar forge-installer.jar --installServer"
fi
