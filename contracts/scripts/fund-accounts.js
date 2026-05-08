const { ethers } = require("hardhat");

async function fundAccounts() {
  console.log("=== FUNDING FRESH ACCOUNTS ===");
  
  // Fresh account addresses to fund
  const freshAccounts = [
    "0xd0Db55998bC3D8218dcE2dD74F29aea6D66B9B35",
    "0x6A50ba5FcBe9C7842A0b0DFFaB227dEA4fE60a6d", 
    "0x356ae69Db684f05b29C95101491d6E4F9E918524",
    "0xEfBAE0a75877033dFD7E63B3f1c48332Dc92dc8C",
    "0x490f5d7D38a37938b60e3BEb85b2910AE9ab47E0"
  ];
  
  // Get the first Hardhat account (has 10000 ETH)
  const [signer] = await ethers.getSigners();
  
  for (let i = 0; i < freshAccounts.length; i++) {
    const address = freshAccounts[i];
    
    console.log(`\nFunding Account ${i + 1}: ${address}`);
    
    // Send 1000 ETH to each fresh account
    const tx = await signer.sendTransaction({
      to: address,
      value: ethers.parseEther("1000.0") // 1000 ETH
    });
    
    console.log(`Transaction hash: ${tx.hash}`);
    await tx.wait();
    console.log(`✅ Account ${i + 1} funded with 1000 ETH!`);
  }
  
  console.log("\n=== ALL ACCOUNTS FUNDED! ===");
  console.log("Now check MetaMask - your fresh accounts should have 1000 ETH each!");
}

fundAccounts()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
