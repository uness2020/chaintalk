const { ethers } = require("hardhat");

async function getAccountsWithKeys() {
  // Get the mnemonic from the default hardhat config
  const mnemonic = ethers.Mnemonic.fromPhrase("test test test test test test test test test test test junk");
  
  console.log("=== HARDHAT TEST ACCOUNTS WITH PRIVATE KEYS ===");
  console.log("Import these into MetaMask for testing!\n");
  
  for (let i = 0; i < 5; i++) {
    const derivePath = `m/44'/60'/0'/0/${i}`;
    const wallet_i = ethers.HDNodeWallet.fromMnemonic(mnemonic, derivePath);
    
    console.log(`Account ${i + 1} - Business ${i + 1}:`);
    console.log(`Address: ${wallet_i.address}`);
    console.log(`Private Key: ${wallet_i.privateKey}`);
    console.log(`---`);
  }
  
  console.log("\n=== QUICK IMPORT STEPS ===");
  console.log("1. MetaMask → Account → Import Account");
  console.log("2. Paste each private key above");
  console.log("3. Name them: Business 1, Business 2, etc.");
  console.log("4. Make sure MetaMask is on Localhost 8545");
  console.log("5. Each account has 10000 ETH ready!");
}

getAccountsWithKeys()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
