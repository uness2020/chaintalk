@echo off
title ChainTalk B2B - All Services
color 0A

echo ========================================
echo Starting ChainTalk B2B Development
echo ========================================
echo.

echo [1/3] Starting Hardhat Node...
start "Hardhat Node" cmd /k "cd /d %~dp0contracts && npx hardhat node --hostname 0.0.0.0 --port 8545"
timeout /t 8 /nobreak >nul

echo [2/3] Starting Backend Server...
start "Backend Server" cmd /k "cd /d %~dp0backend && npm run dev"
timeout /t 5 /nobreak >nul

echo [3/3] Starting Frontend Server...
start "Frontend Server" cmd /k "cd /d %__dp0frontend && npm run dev"
timeout /t 5 /nobreak >nul

echo.
echo ========================================
echo ALL SERVICES RUNNING!
echo ========================================
echo.
echo Frontend: http://localhost:5173
echo Backend:  http://localhost:3001
echo Hardhat:  http://127.0.0.1:8545
echo.
echo META MASK SETTINGS:
echo Network Name: ChainTalk B2B
echo RPC URL: http://127.0.0.1:8545
echo Chain ID: 31337
echo Currency: ETH
echo.
echo Press any key to open the application...
pause >nul
start http://localhost:5173

echo.
echo Services are running in separate windows.
echo Close this window to keep services running.
pause
