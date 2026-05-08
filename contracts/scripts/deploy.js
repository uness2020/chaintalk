const { ethers } = require("hardhat");
const fs = require('fs');
const path = require('path');

async function main() {
  const network = await ethers.provider.getNetwork();
  const chainId = Number(network.chainId);

  console.log(`Deploying contracts to chainId=${chainId}...`);

  console.log("Deploying MockERC20...");
  const MockERC20 = await ethers.getContractFactory("MockERC20");
  const mock = await MockERC20.deploy(
    "Mock USD",
    "mUSD",
    ethers.parseUnits('1000000', 18)
  );
  await mock.waitForDeployment();
  const mockAddress = await mock.getAddress();
  console.log(`MockERC20 deployed to: ${mockAddress}`);

  console.log("Deploying ChainTalkEscrow...");
  const ChainTalkEscrow = await ethers.getContractFactory("ChainTalkEscrow");
  const escrow = await ChainTalkEscrow.deploy();
  await escrow.waitForDeployment();
  const escrowAddress = await escrow.getAddress();
  console.log(`ChainTalkEscrow deployed to: ${escrowAddress}`);

  console.log("Deploying B2B Workflow contract...");

  const B2BWorkflow = await ethers.getContractFactory("B2BWorkflow");
  const b2bWorkflow = await B2BWorkflow.deploy();

  await b2bWorkflow.waitForDeployment();

  const address = await b2bWorkflow.getAddress();
  console.log(`B2BWorkflow deployed to: ${address}`);
  
  // Save contract address and ABI for frontend
  const b2bWorkflowInfo = {
    chainId,
    address: address,
    abi: require('../artifacts/contracts/B2BWorkflow.sol/B2BWorkflow.json').abi,
  };

  const escrowInfo = {
    chainId,
    address: escrowAddress,
    abi: require('../artifacts/contracts/ChainTalkEscrow.sol/ChainTalkEscrow.json').abi,
  };

  const mockErc20Info = {
    chainId,
    address: mockAddress,
    abi: require('../artifacts/contracts/MockERC20.sol/MockERC20.json').abi,
  };
  
  // Ensure frontend directory exists
  const frontendContractsDir = path.join(__dirname, '../../frontend/src/contracts');
  if (!fs.existsSync(frontendContractsDir)) {
    fs.mkdirSync(frontendContractsDir, { recursive: true });
  }
  
  fs.writeFileSync(
    path.join(frontendContractsDir, 'B2BWorkflow.json'),
    JSON.stringify(b2bWorkflowInfo, null, 2)
  );
  fs.writeFileSync(
    path.join(frontendContractsDir, 'ChainTalkEscrow.json'),
    JSON.stringify(escrowInfo, null, 2)
  );
  fs.writeFileSync(
    path.join(frontendContractsDir, 'MockERC20.json'),
    JSON.stringify(mockErc20Info, null, 2)
  );

  console.log("Contract info saved to frontend/src/contracts/*.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
