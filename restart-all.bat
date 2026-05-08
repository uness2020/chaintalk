@echo off
echo Stopping all Node processes...
taskkill /F /IM node.exe 2>nul

echo Waiting 3 seconds...
timeout /t 3 /nobreak >nul

echo Starting Hardhat node...
start "Hardhat Node" cmd /k "cd /d %~dp0contracts && npx hardhat node --hostname 0.0.0.0 --port 8545"

echo Waiting 5 seconds for Hardhat to start...
timeout /t 5 /nobreak >nul

echo Starting Backend...
start "Backend" cmd /k "cd /d %~dp0backend && npm run dev"

echo Waiting 3 seconds for Backend to start...
timeout /t 3 /nobreak >nul

echo Starting Frontend...
start "Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ========================================
echo All servers started!
echo Frontend: http://localhost:5173
echo Backend:  http://localhost:3001
echo Hardhat:  http://localhost:8545
echo ========================================
echo.
echo Now configure MetaMask:
echo 1. Network Name: Localhost 8545
echo 2. RPC URL: http://127.0.0.1:8545
echo 3. Chain ID: 31337
echo 4. Currency: ETH
echo.
pause
