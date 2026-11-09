@echo off
title Salama - Demarrage de l'environnement de developpement
echo ========================================================
echo   DEMARRAGE DU CENTRE MEDICAL SALAMA (BACKEND + FRONTEND)
echo ========================================================
echo.

echo [1/2] Lancement du Backend Laravel (http://127.0.0.1:8000)...
start "Salama Backend (Laravel :8000)" cmd /k "cd /d %~dp0SalamaBack && php artisan serve --port=8000"

echo [2/2] Lancement du Frontend React (http://localhost:3000)...
start "Salama Frontend (Vite :3000)" cmd /k "cd /d %~dp0Salama_front && npm run dev"

echo.
echo Application lancee avec succes !
echo - Backend API : http://127.0.0.1:8000/api
echo - Frontend UI : http://localhost:3000
echo.
pause
