const { ethers } = require("hardhat");

async function generateFreshAccounts() {
  console.log("=== FRESH TEST ACCOUNTS ===");
  console.log("These are guaranteed to be new!\n");
  
  for (let i = 0; i < 5; i++) {
    // Create completely new random wallet
    const wallet = ethers.Wallet.createRandom();
    
    console.log(`Fresh Account ${i + 1}:`);
    console.log(`Address: ${wallet.address}`);
    console.log(`Private Key: ${wallet.privateKey}`);
    console.log(`---`);
  }
  
  console.log("\n=== IMPORT STEPS ===");
  console.log("1. MetaMask → Account → Import Account");
  console.log("2. Paste any private key above");
  console.log("3. Name it: Fresh Business 1, Fresh Business 2, etc.");
  console.log("4. Switch to Localhost 8545 network");
  console.log("5. Fund account from Hardhat faucet if needed");
}

generateFreshAccounts()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
