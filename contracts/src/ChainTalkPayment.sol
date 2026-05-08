// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/// @title ChainTalkPayment
/// @notice Direct B2B stablecoin payments with on-chain receipts
contract ChainTalkPayment is ReentrancyGuard, Ownable {

    struct PaymentRecord {
        bytes32  quoteRef;
        address  payer;
        address  payee;
        address  token;
        uint256  amount;
        uint256  timestamp;
        bool     exists;
    }

    // quoteRef => PaymentRecord
    mapping(bytes32 => PaymentRecord) public payments;

    // Platform fee in basis points (e.g. 10 = 0.1%)
    uint256 public feeBps;
    address public feeRecipient;

    event PaymentMade(
        bytes32 indexed quoteRef,
        address indexed payer,
        address indexed payee,
        address token,
        uint256 amount,
        uint256 fee
    );

    constructor(address _feeRecipient, uint256 _feeBps) Ownable(msg.sender) {
        feeRecipient = _feeRecipient;
        feeBps = _feeBps;
    }

    /// @notice Pay a quote directly, recording an on-chain receipt
    function pay(
        bytes32 quoteRef,
        address payee,
        address token,
        uint256 amount
    ) external nonReentrant {
        require(amount > 0, "Amount must be > 0");
        require(payee != address(0), "Invalid payee");
        require(!payments[quoteRef].exists, "Quote already paid");

        uint256 fee = (amount * feeBps) / 10000;
        uint256 netAmount = amount - fee;

        IERC20(token).transferFrom(msg.sender, payee, netAmount);
        if (fee > 0) IERC20(token).transferFrom(msg.sender, feeRecipient, fee);

        payments[quoteRef] = PaymentRecord({
            quoteRef:  quoteRef,
            payer:     msg.sender,
            payee:     payee,
            token:     token,
            amount:    amount,
            timestamp: block.timestamp,
            exists:    true
        });

        emit PaymentMade(quoteRef, msg.sender, payee, token, amount, fee);
    }

    /// @notice Check if a quote has been paid
    function isPaid(bytes32 quoteRef) external view returns (bool) {
        return payments[quoteRef].exists;
    }

    /// @notice Update fee (owner only)
    function setFee(uint256 _feeBps, address _recipient) external onlyOwner {
        require(_feeBps <= 500, "Fee too high"); // max 5%
        feeBps = _feeBps;
        feeRecipient = _recipient;
    }
}
