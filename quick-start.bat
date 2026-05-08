@echo off
echo ========================================
echo Restarting ChainTalk B2B Development
echo ========================================

echo.
echo 1. Stopping all Node processes...
taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak >nul

echo.
echo 2. Starting Hardhat Node...
start "Hardhat" cmd /k "cd /d %~dp0contracts && npx hardhat node --hostname 0.0.0.0 --port 8545"
timeout /t 5 /nobreak >nul

echo.
echo 3. Starting Backend...
start "Backend" cmd /k "cd /d %~dp0backend && npm run dev"
timeout /t 3 /nobreak >nul

echo.
echo 4. Starting Frontend...
start "Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"
timeout /t 3 /nobreak >nul

echo.
echo ========================================
echo ALL SERVICES STARTED!
echo ========================================
echo.
echo Frontend: http://localhost:5173
echo Backend:  http://localhost:3001
echo Hardhat:  http://127.0.0.1:8545
echo.
echo META MASK SETUP:
echo Network Name: Localhost 8545
echo RPC URL: http://127.0.0.1:8545
echo Chain ID: 31337
echo Currency: ETH
echo.
echo Press any key to open the app...
pause >nul
start http://localhost:5173
