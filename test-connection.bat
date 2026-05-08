@echo off
title Wallet Connection Test
color 0B

echo ========================================
echo WALLET CONNECTION TEST
echo ========================================
echo.

echo Testing Hardhat Node...
curl -s http://127.0.0.1:8545 >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Hardhat Node: RUNNING
) else (
    echo ❌ Hardhat Node: NOT RUNNING
)

echo.
echo Testing Backend...
curl -s http://localhost:3001/health >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Backend: RUNNING
) else (
    echo ❌ Backend: NOT RUNNING
)

echo.
echo Testing Frontend...
curl -s http://localhost:5173 >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Frontend: RUNNING
) else (
    echo ❌ Frontend: NOT RUNNING
)

echo.
echo ========================================
echo META MASK SETTINGS:
echo ========================================
echo Network Name: ChainTalk B2B
echo RPC URL: http://127.0.0.1:8545
echo Chain ID: 31337
echo Currency: ETH
echo.
echo TROUBLESHOOTING:
echo 1. Make sure MetaMask is on ChainTalk B2B network
echo 2. Make sure account is unlocked
echo 3. Try refreshing the browser
echo 4. Try reconnecting wallet
echo.
echo Press any key to open the app...
pause >nul
start http://localhost:5173
