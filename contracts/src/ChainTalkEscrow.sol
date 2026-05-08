// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/// @title ChainTalkEscrow
/// @notice 4-step B2B escrow: Fund → Ship → Receive → Release
contract ChainTalkEscrow is ReentrancyGuard, Ownable {

    enum Step { Funded, Shipped, Received, Released }
    enum Status { Active, Released, Disputed, Refunded }

    struct Escrow {
        bytes32  quoteRef;
        address  buyer;
        address  seller;
        address  token;
        uint256  amount;
        Step     step;
        Status   status;
        uint256  fundedAt;
        uint256  autoReleaseAt;  // 14-day auto-release
        bool     exists;
    }

    mapping(bytes32 => Escrow) public escrows;

    uint256 public constant AUTO_RELEASE_DELAY = 14 days;

    event EscrowFunded(bytes32 indexed quoteRef, address buyer, address seller, uint256 amount);
    event StepAdvanced(bytes32 indexed quoteRef, Step step);
    event FundsReleased(bytes32 indexed quoteRef, address seller, uint256 amount);
    event Disputed(bytes32 indexed quoteRef, address by);
    event Refunded(bytes32 indexed quoteRef, address buyer, uint256 amount);

    constructor() Ownable(msg.sender) {}

    /// @notice Buyer funds the escrow
    function fund(
        bytes32 quoteRef,
        address seller,
        address token,
        uint256 amount
    ) external nonReentrant {
        require(amount > 0, "Amount must be > 0");
        require(seller != address(0) && seller != msg.sender, "Invalid seller");
        require(!escrows[quoteRef].exists, "Escrow already exists");

        IERC20(token).transferFrom(msg.sender, address(this), amount);

        escrows[quoteRef] = Escrow({
            quoteRef:      quoteRef,
            buyer:         msg.sender,
            seller:        seller,
            token:         token,
            amount:        amount,
            step:          Step.Funded,
            status:        Status.Active,
            fundedAt:      block.timestamp,
            autoReleaseAt: block.timestamp + AUTO_RELEASE_DELAY,
            exists:        true
        });

        emit EscrowFunded(quoteRef, msg.sender, seller, amount);
    }

    /// @notice Seller confirms shipment (Step 1→2)
    function confirmShipment(bytes32 quoteRef) external {
        Escrow storage e = _getActive(quoteRef);
        require(msg.sender == e.seller, "Only seller");
        require(e.step == Step.Funded, "Wrong step");
        e.step = Step.Shipped;
        emit StepAdvanced(quoteRef, Step.Shipped);
    }

    /// @notice Buyer confirms receipt (Step 2→3), triggers release
    function confirmReceipt(bytes32 quoteRef) external nonReentrant {
        Escrow storage e = _getActive(quoteRef);
        require(msg.sender == e.buyer, "Only buyer");
        require(e.step == Step.Shipped, "Wrong step");
        e.step = Step.Received;
        emit StepAdvanced(quoteRef, Step.Received);
        _release(quoteRef);
    }

    /// @notice Auto-release after 14 days if buyer has not disputed
    function autoRelease(bytes32 quoteRef) external nonReentrant {
        Escrow storage e = _getActive(quoteRef);
        require(block.timestamp >= e.autoReleaseAt, "Too early for auto-release");
        require(e.step == Step.Shipped, "Must be in Shipped step");
        _release(quoteRef);
    }

    /// @notice Buyer opens a dispute (pauses auto-release)
    function dispute(bytes32 quoteRef) external {
        Escrow storage e = _getActive(quoteRef);
        require(msg.sender == e.buyer, "Only buyer");
        e.status = Status.Disputed;
        emit Disputed(quoteRef, msg.sender);
    }

    /// @notice Owner resolves dispute — refund to buyer
    function refundBuyer(bytes32 quoteRef) external onlyOwner nonReentrant {
        Escrow storage e = escrows[quoteRef];
        require(e.exists && e.status == Status.Disputed, "Not disputed");
        e.status = Status.Refunded;
        IERC20(e.token).transfer(e.buyer, e.amount);
        emit Refunded(quoteRef, e.buyer, e.amount);
    }

    /// @notice Owner resolves dispute — release to seller
    function releaseToSeller(bytes32 quoteRef) external onlyOwner nonReentrant {
        _getActive(quoteRef); // validates status
        _release(quoteRef);
    }

    function getEscrow(bytes32 quoteRef) external view returns (Escrow memory) {
        return escrows[quoteRef];
    }

    // ── Internal ──────────────────────────────────────────────────────────────

    function _release(bytes32 quoteRef) internal {
        Escrow storage e = escrows[quoteRef];
        e.step = Step.Released;
        e.status = Status.Released;
        IERC20(e.token).transfer(e.seller, e.amount);
        emit FundsReleased(quoteRef, e.seller, e.amount);
        emit StepAdvanced(quoteRef, Step.Released);
    }

    function _getActive(bytes32 quoteRef) internal view returns (Escrow storage) {
        Escrow storage e = escrows[quoteRef];
        require(e.exists, "Escrow does not exist");
        require(e.status == Status.Active, "Escrow not active");
        return e;
    }
}
