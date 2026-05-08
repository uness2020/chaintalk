// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IChainTalkPayment {
    event PaymentMade(
        bytes32 indexed quoteRef,
        address indexed payer,
        address indexed payee,
        address token,
        uint256 amount,
        uint256 fee
    );

    function pay(bytes32 quoteRef, address payee, address token, uint256 amount) external;
    function isPaid(bytes32 quoteRef) external view returns (bool);
    function setFee(uint256 feeBps, address recipient) external;
}
