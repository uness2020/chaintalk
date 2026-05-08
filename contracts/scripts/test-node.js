const { ethers } = require("hardhat");

async function startSimpleNode() {
  console.log("Starting simple ETH node...");
  
  // Create a local provider
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
  
  try {
    const blockNumber = await provider.getBlockNumber();
    console.log("✅ Node is working! Block number:", blockNumber);
    console.log("✅ Ready for MetaMask connection!");
    console.log("✅ Use this in MetaMask:");
    console.log("   Network Name: ChainTalk B2B");
    console.log("   RPC URL: http://127.0.0.1:8545");
    console.log("   Chain ID: 31337");
    console.log("   Currency: ETH");
  } catch (error) {
    console.error("❌ Node not responding:", error.message);
  }
}

startSimpleNode();
