@echo off
title MetaMask Connection Helper
color 0B

echo ========================================
echo METAMASK CONNECTION HELPER
echo ========================================
echo.

echo Checking services...
echo.

echo [1/3] Testing Hardhat Node...
curl -s http://127.0.0.1:8545 -X POST -H "Content-Type: application/json" -d "{\"jsonrpc\":\"2.0\",\"method\":\"eth_blockNumber\",\"params\":[],\"id\":1}" >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Hardhat Node: RUNNING and responding
) else (
    echo ❌ Hardhat Node: NOT responding
    echo    Try restarting: cd contracts && npx hardhat node
)

echo.
echo [2/3] Testing Backend...
curl -s http://localhost:3001/health >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Backend: RUNNING
) else (
    echo ❌ Backend: NOT responding
    echo    Try restarting: cd backend && npm run dev
)

echo.
echo [3/3] Testing Frontend...
curl -s http://localhost:5173 >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Frontend: RUNNING
) else (
    echo ❌ Frontend: NOT responding
    echo    Try restarting: cd frontend && npm run dev
)

echo.
echo ========================================
echo METAMASK SETTINGS NEEDED:
echo ========================================
echo 1. Open MetaMask
echo 2. Click network dropdown (top left)
echo 3. Click "Add network" or "Add Network manually"
echo 4. Enter these EXACT settings:
echo.
echo    Network Name: ChainTalk B2B
echo    New RPC URL: http://127.0.0.1:8545
echo    Chain ID: 31337
echo    Currency Symbol: ETH
echo.
echo 5. Click "Save"
echo 6. Switch to "ChainTalk B2B" network
echo 7. Click "Connect with MetaMask" in the app
echo.

echo COMMON ISSUES:
echo - Make sure RPC URL is: http://127.0.0.1:8545 (NOT localhost)
echo - Chain ID must be: 31337
echo - Network must be "ChainTalk B2B"
echo.

echo Press any key to open the application...
pause >nul
start http://localhost:5173
