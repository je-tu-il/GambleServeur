@echo off
title GambleServeur - Lucky Arena 1.20.1 (Forge 47.4.20)
chcp 65001 > nul
echo ===================================================================
echo               LUCKY ARENA & CASINO - GAMBLE SERVEUR
echo                        Minecraft Forge 1.20.1
echo ===================================================================
echo.
echo Vérification de Java 17+...
java -version > nul 2>&1
if %errorlevel% neq 0 (
    echo [ERREUR] Java 17 ou supérieur est introuvable dans le PATH.
    echo Veuillez installer Java 17 Temurin/Oracle et réessayer.
    pause
    exit /b 1
)

echo Démarrage du serveur avec les arguments optimisés...
echo Pour arrêter proprement le serveur, tapez 'stop' dans la console.
echo.

if exist "run.bat.custom" (
    call run.bat.custom
) else if exist "libraries/net/minecraftforge/forge/1.20.1-47.4.20/win_args.txt" (
    java @user_jvm_args.txt @libraries/net/minecraftforge/forge/1.20.1-47.4.20/win_args.txt nogui
) else (
    echo [INFO] Serveur Forge local ou lancement via PrismLauncher/Custom.
    echo Si vous utilisez le serveur dédié Forge, téléchargez l'installateur Forge 1.20.1-47.4.20
    echo et exécutez: java -jar forge-1.20.1-47.4.20-installer.jar --installServer
    echo Ensuite réexécutez ce script run.bat.
)
pause
