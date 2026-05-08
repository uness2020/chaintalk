const { ethers } = require("hardhat");

async function getTestAccounts() {
  const accounts = await ethers.getSigners();
  
  console.log("=== HARDHAT TEST ACCOUNTS ===");
  console.log("Import these into MetaMask for testing!\n");
  
  for (let i = 0; i < 5; i++) {
    const account = accounts[i];
    console.log(`Account ${i + 1} - Business ${i + 1}:`);
    console.log(`Address: ${account.address}`);
    console.log(`Private Key: ${account.privateKey}`);
    console.log(`---`);
  }
  
  console.log("\n=== IMPORT INSTRUCTIONS ===");
  console.log("1. Open MetaMask");
  console.log("2. Click account → Import Account");
  console.log("3. Paste private key");
  console.log("4. Give it a name (Business 1, Business 2, etc.)");
  console.log("5. Switch to Localhost 8545 network");
  console.log("6. Each account already has 10000 ETH!");
}

getTestAccounts()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
