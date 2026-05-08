// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IChainTalkEscrow {
    enum Step   { Funded, Shipped, Received, Released }
    enum Status { Active, Released, Disputed, Refunded }

    event EscrowFunded(bytes32 indexed quoteRef, address buyer, address seller, uint256 amount);
    event StepAdvanced(bytes32 indexed quoteRef, Step step);
    event FundsReleased(bytes32 indexed quoteRef, address seller, uint256 amount);
    event Disputed(bytes32 indexed quoteRef, address by);
    event Refunded(bytes32 indexed quoteRef, address buyer, uint256 amount);

    function fund(bytes32 quoteRef, address seller, address token, uint256 amount) external;
    function confirmShipment(bytes32 quoteRef) external;
    function confirmReceipt(bytes32 quoteRef) external;
    function autoRelease(bytes32 quoteRef) external;
    function dispute(bytes32 quoteRef) external;
    function refundBuyer(bytes32 quoteRef) external;
    function releaseToSeller(bytes32 quoteRef) external;
}
