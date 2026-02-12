// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./AccessControl.sol";
import "./CertificateRegistry.sol";

/**
 * @title MultiSigAdmin
 * @notice Multi-signature control for sensitive administrative operations
 * @dev Requires 2-of-3 (or configurable threshold) admin approvals
 */
contract MultiSigAdmin {

    AccessControl public accessControl;
    CertificateRegistry public certRegistry;

    // ──────────────────────────── Enums ────────────────────────────

    enum ProposalType {
        REVOKE_CERTIFICATE,
        REGISTER_UNIVERSITY,
        DEACTIVATE_UNIVERSITY,
        REACTIVATE_UNIVERSITY,
        ADD_ADMIN,
        REMOVE_ADMIN
    }

    enum ProposalStatus {
        PENDING,
        EXECUTED,
        EXPIRED,
        CANCELLED
    }

    // ──────────────────────────── Structs ──────────────────────────

    // Split into two structs to avoid stack-too-deep

    struct ProposalCore {
        uint256 id;
        ProposalType proposalType;
        ProposalStatus status;
        address proposer;
        uint256 createdAt;
        uint256 expiresAt;
        uint256 approvalCount;
    }

    struct ProposalParams {
        address targetAddress;
        bytes32 certHash;
        string stringParam1;
        string stringParam2;
    }

    // ──────────────────────────── State ────────────────────────────

    uint256 public requiredApprovals;
    uint256 public proposalExpiry;
    uint256 public proposalCount;

    mapping(uint256 => ProposalCore) public proposalCores;
    mapping(uint256 => ProposalParams) public proposalParams;
    mapping(uint256 => mapping(address => bool)) public hasApproved;

    // ──────────────────────────── Events ───────────────────────────

    event ProposalCreated(
        uint256 indexed proposalId,
        ProposalType proposalType,
        address indexed proposer,
        uint256 expiresAt
    );

    event ProposalApproved(
        uint256 indexed proposalId,
        address indexed approver,
        uint256 approvalCount,
        uint256 requiredApprovals
    );

    event ProposalExecuted(
        uint256 indexed proposalId,
        ProposalType proposalType,
        uint256 timestamp
    );

    event ProposalCancelled(uint256 indexed proposalId, uint256 timestamp);
    event ThresholdUpdated(uint256 oldThreshold, uint256 newThreshold);

    // ──────────────────────────── Modifiers ────────────────────────

    modifier onlyAdmin() {
        require(
            accessControl.isAdmin(msg.sender),
            "MultiSig: caller is not an MoE Admin"
        );
        _;
    }

    modifier proposalExists(uint256 _id) {
        require(_id > 0 && _id <= proposalCount, "MultiSig: proposal does not exist");
        _;
    }

    modifier proposalPending(uint256 _id) {
        require(
            proposalCores[_id].status == ProposalStatus.PENDING,
            "MultiSig: proposal is not pending"
        );
        require(
            block.timestamp <= proposalCores[_id].expiresAt,
            "MultiSig: proposal has expired"
        );
        _;
    }

    // ──────────────────────────── Constructor ─────────────────────

    constructor(
        address _accessControl,
        address _certRegistry,
        uint256 _requiredApprovals,
        uint256 _proposalExpiryHours
    ) {
        require(_accessControl != address(0), "MultiSig: invalid AccessControl");
        require(_certRegistry != address(0), "MultiSig: invalid CertRegistry");
        require(_requiredApprovals >= 2, "MultiSig: threshold must be at least 2");

        accessControl = AccessControl(_accessControl);
        certRegistry = CertificateRegistry(_certRegistry);
        requiredApprovals = _requiredApprovals;
        proposalExpiry = _proposalExpiryHours * 1 hours;
    }

    // ──────────────────────────── Proposal Creation ───────────────

    function proposeRevocation(bytes32 _certHash, string calldata _reason)
        external
        onlyAdmin
        returns (uint256)
    {
        require(_certHash != bytes32(0), "MultiSig: invalid hash");
        require(bytes(_reason).length > 0, "MultiSig: reason required");

        return _createProposal(
            ProposalType.REVOKE_CERTIFICATE,
            address(0),
            _certHash,
            _reason,
            ""
        );
    }

    function proposeUniversityRegistration(
        address _wallet,
        string calldata _name,
        string calldata _code
    ) external onlyAdmin returns (uint256) {
        require(_wallet != address(0), "MultiSig: invalid address");

        return _createProposal(
            ProposalType.REGISTER_UNIVERSITY,
            _wallet,
            bytes32(0),
            _name,
            _code
        );
    }

    function proposeUniversityDeactivation(address _wallet)
        external
        onlyAdmin
        returns (uint256)
    {
        require(_wallet != address(0), "MultiSig: invalid address");
        return _createProposal(ProposalType.DEACTIVATE_UNIVERSITY, _wallet, bytes32(0), "", "");
    }

    function proposeUniversityReactivation(address _wallet)
        external
        onlyAdmin
        returns (uint256)
    {
        require(_wallet != address(0), "MultiSig: invalid address");
        return _createProposal(ProposalType.REACTIVATE_UNIVERSITY, _wallet, bytes32(0), "", "");
    }

    function proposeAddAdmin(address _admin)
        external
        onlyAdmin
        returns (uint256)
    {
        require(_admin != address(0), "MultiSig: invalid address");
        return _createProposal(ProposalType.ADD_ADMIN, _admin, bytes32(0), "", "");
    }

    function proposeRemoveAdmin(address _admin)
        external
        onlyAdmin
        returns (uint256)
    {
        require(_admin != address(0), "MultiSig: invalid address");
        return _createProposal(ProposalType.REMOVE_ADMIN, _admin, bytes32(0), "", "");
    }

    // ──────────────────────────── Approval & Execution ────────────

    function approveProposal(uint256 _proposalId)
        external
        onlyAdmin
        proposalExists(_proposalId)
        proposalPending(_proposalId)
    {
        require(!hasApproved[_proposalId][msg.sender], "MultiSig: already approved");

        hasApproved[_proposalId][msg.sender] = true;
        proposalCores[_proposalId].approvalCount++;

        uint256 count = proposalCores[_proposalId].approvalCount;

        emit ProposalApproved(_proposalId, msg.sender, count, requiredApprovals);

        if (count >= requiredApprovals) {
            _executeProposal(_proposalId);
        }
    }

    function cancelProposal(uint256 _proposalId)
        external
        proposalExists(_proposalId)
        proposalPending(_proposalId)
    {
        require(
            proposalCores[_proposalId].proposer == msg.sender,
            "MultiSig: only proposer can cancel"
        );
        proposalCores[_proposalId].status = ProposalStatus.CANCELLED;
        emit ProposalCancelled(_proposalId, block.timestamp);
    }

    function markExpired(uint256 _proposalId) external proposalExists(_proposalId) {
        ProposalCore storage core = proposalCores[_proposalId];
        require(core.status == ProposalStatus.PENDING, "MultiSig: not pending");
        require(block.timestamp > core.expiresAt, "MultiSig: not yet expired");
        core.status = ProposalStatus.EXPIRED;
    }

    // ──────────────────────────── Internal ─────────────────────────

    function _createProposal(
        ProposalType _type,
        address _target,
        bytes32 _certHash,
        string memory _str1,
        string memory _str2
    ) internal returns (uint256) {
        proposalCount++;
        uint256 id = proposalCount;
        uint256 expires = block.timestamp + proposalExpiry;

        // Write to two separate mappings to avoid stack overflow
        ProposalCore storage core = proposalCores[id];
        core.id = id;
        core.proposalType = _type;
        core.status = ProposalStatus.PENDING;
        core.proposer = msg.sender;
        core.createdAt = block.timestamp;
        core.expiresAt = expires;
        core.approvalCount = 1;

        ProposalParams storage params = proposalParams[id];
        params.targetAddress = _target;
        params.certHash = _certHash;
        params.stringParam1 = _str1;
        params.stringParam2 = _str2;

        hasApproved[id][msg.sender] = true;

        emit ProposalCreated(id, _type, msg.sender, expires);

        if (1 >= requiredApprovals) {
            _executeProposal(id);
        }

        return id;
    }

    function _executeProposal(uint256 _id) internal {
        ProposalCore storage core = proposalCores[_id];
        ProposalParams storage params = proposalParams[_id];

        core.status = ProposalStatus.EXECUTED;

        ProposalType pType = core.proposalType;

        if (pType == ProposalType.REVOKE_CERTIFICATE) {
            certRegistry.revokeCertificate(params.certHash, params.stringParam1);
        }
        else if (pType == ProposalType.REGISTER_UNIVERSITY) {
            accessControl.registerUniversity(
                params.targetAddress,
                params.stringParam1,
                params.stringParam2
            );
        }
        else if (pType == ProposalType.DEACTIVATE_UNIVERSITY) {
            accessControl.deactivateUniversity(params.targetAddress);
        }
        else if (pType == ProposalType.REACTIVATE_UNIVERSITY) {
            accessControl.reactivateUniversity(params.targetAddress);
        }
        else if (pType == ProposalType.ADD_ADMIN) {
            accessControl.addAdmin(params.targetAddress);
        }
        else if (pType == ProposalType.REMOVE_ADMIN) {
            accessControl.removeAdmin(params.targetAddress);
        }

        emit ProposalExecuted(_id, pType, block.timestamp);
    }

    // ──────────────────────────── View Functions ──────────────────

    function getProposalCore(uint256 _id)
        external
        view
        proposalExists(_id)
        returns (ProposalCore memory)
    {
        return proposalCores[_id];
    }

    function getProposalParams(uint256 _id)
        external
        view
        proposalExists(_id)
        returns (ProposalParams memory)
    {
        return proposalParams[_id];
    }

    function hasAdminApproved(uint256 _id, address _admin)
        external
        view
        returns (bool)
    {
        return hasApproved[_id][_admin];
    }

    function getPendingProposals() external view returns (uint256[] memory) {
        uint256 pendingCount = 0;
        uint256 total = proposalCount;

        for (uint256 i = 1; i <= total; i++) {
            if (
                proposalCores[i].status == ProposalStatus.PENDING &&
                block.timestamp <= proposalCores[i].expiresAt
            ) {
                pendingCount++;
            }
        }

        uint256[] memory pendingIds = new uint256[](pendingCount);
        uint256 idx = 0;
        for (uint256 i = 1; i <= total; i++) {
            if (
                proposalCores[i].status == ProposalStatus.PENDING &&
                block.timestamp <= proposalCores[i].expiresAt
            ) {
                pendingIds[idx] = i;
                idx++;
            }
        }

        return pendingIds;
    }

    function getTotalProposals() external view returns (uint256) {
        return proposalCount;
    }

    function updateThreshold(uint256 _newThreshold) external onlyAdmin {
        require(_newThreshold >= 2, "MultiSig: threshold must be at least 2");
        uint256 adminCount = accessControl.getAdminCount();
        require(_newThreshold <= adminCount, "MultiSig: threshold exceeds admin count");

        uint256 oldThreshold = requiredApprovals;
        requiredApprovals = _newThreshold;

        emit ThresholdUpdated(oldThreshold, _newThreshold);
    }
}
