@echo off
echo ========================================
echo META MASK SETUP HELPER
echo ========================================
echo.
echo Make sure Hardhat node is running first!
echo.
echo META MASK NETWORK SETTINGS:
echo ---------------------------
echo Network Name: ChainTalk B2B
echo RPC URL: http://127.0.0.1:8545
echo Chain ID: 31337
echo Currency Symbol: ETH
echo.
echo STEPS:
echo 1. Open MetaMask
echo 2. Click network dropdown (top left)
echo 3. Click "Add network"
echo 4. Enter the settings above
echo 5. Click "Save"
echo 6. Switch to "ChainTalk B2B" network
echo.
echo TESTING CONNECTION...
curl http://127.0.0.1:8545 2>nul || echo ERROR: Node not running!
echo.
echo Press any key to open MetaMask extension guide...
pause >nul
start https://support.metamask.io/hc/en-us/articles/360043227632-How-to-add-a-custom-network-RPC
pause
