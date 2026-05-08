const { expect } = require('chai')
const { ethers } = require('hardhat')

describe('ChainTalkPayment', function () {
  let payment, token, buyer, seller, feeRecipient

  beforeEach(async () => {
    ;[buyer, seller, feeRecipient] = await ethers.getSigners()

    // Deploy a mock ERC20
    const ERC20 = await ethers.getContractFactory('MockERC20')
    token = await ERC20.deploy('Mock BUSD', 'BUSD', ethers.parseUnits('1000000', 18))

    // Deploy payment contract with 0.1% fee
    const Payment = await ethers.getContractFactory('ChainTalkPayment')
    payment = await Payment.deploy(feeRecipient.address, 10)

    // Fund buyer
    await token.transfer(buyer.address, ethers.parseUnits('100000', 18))
    await token.connect(buyer).approve(await payment.getAddress(), ethers.parseUnits('100000', 18))
  })

  it('should process a payment and emit event', async () => {
    const quoteRef = ethers.keccak256(ethers.toUtf8Bytes('QT-2024-1102'))
    const amount = ethers.parseUnits('30000', 18)

    await expect(payment.connect(buyer).pay(quoteRef, seller.address, await token.getAddress(), amount))
      .to.emit(payment, 'PaymentMade')
      .withArgs(quoteRef, buyer.address, seller.address, await token.getAddress(), amount, amount / 1000n)

    expect(await payment.isPaid(quoteRef)).to.be.true
  })

  it('should prevent double payment on same quote', async () => {
    const quoteRef = ethers.keccak256(ethers.toUtf8Bytes('QT-2024-DOUBLE'))
    const amount = ethers.parseUnits('1000', 18)

    await payment.connect(buyer).pay(quoteRef, seller.address, await token.getAddress(), amount)
    await expect(payment.connect(buyer).pay(quoteRef, seller.address, await token.getAddress(), amount))
      .to.be.revertedWith('Quote already paid')
  })
})

describe('ChainTalkEscrow', function () {
  let escrow, token, buyer, seller, owner

  beforeEach(async () => {
    ;[owner, buyer, seller] = await ethers.getSigners()

    const ERC20 = await ethers.getContractFactory('MockERC20')
    token = await ERC20.deploy('Mock BUSD', 'BUSD', ethers.parseUnits('1000000', 18))

    const Escrow = await ethers.getContractFactory('ChainTalkEscrow')
    escrow = await Escrow.deploy()

    await token.transfer(buyer.address, ethers.parseUnits('50000', 18))
    await token.connect(buyer).approve(await escrow.getAddress(), ethers.parseUnits('50000', 18))
  })

  it('should fund escrow and advance through all steps', async () => {
    const quoteRef = ethers.keccak256(ethers.toUtf8Bytes('ESC-2024-001'))
    const amount = ethers.parseUnits('8750', 18)

    // Fund
    await expect(escrow.connect(buyer).fund(quoteRef, seller.address, await token.getAddress(), amount))
      .to.emit(escrow, 'EscrowFunded')

    // Confirm shipment
    await escrow.connect(seller).confirmShipment(quoteRef)
    let state = await escrow.getEscrow(quoteRef)
    expect(state.step).to.equal(1) // Shipped

    // Confirm receipt — triggers release
    const sellerBalBefore = await token.balanceOf(seller.address)
    await escrow.connect(buyer).confirmReceipt(quoteRef)
    const sellerBalAfter = await token.balanceOf(seller.address)
    expect(sellerBalAfter - sellerBalBefore).to.equal(amount)

    state = await escrow.getEscrow(quoteRef)
    expect(state.step).to.equal(3)  // Released
    expect(state.status).to.equal(1) // Released
  })

  it('should allow buyer to dispute', async () => {
    const quoteRef = ethers.keccak256(ethers.toUtf8Bytes('ESC-2024-DISPUTE'))
    const amount = ethers.parseUnits('1000', 18)
    await escrow.connect(buyer).fund(quoteRef, seller.address, await token.getAddress(), amount)
    await escrow.connect(seller).confirmShipment(quoteRef)
    await escrow.connect(buyer).dispute(quoteRef)
    const state = await escrow.getEscrow(quoteRef)
    expect(state.status).to.equal(2) // Disputed
  })
})
