// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title AccessControl
 * @notice Role-Based Access Control for the Ethiopian Certificate Verification System
 * @dev Manages three roles: MOE_ADMIN, UNIVERSITY_ISSUER, and PUBLIC_VERIFIER
 *      - MOE_ADMIN: Ministry of Education administrators who manage the system
 *      - UNIVERSITY_ISSUER: Authorized universities that can issue/revoke certificates
 *      - PUBLIC_VERIFIER: (implicit) Anyone can verify certificates without registration
 */
contract AccessControl {

    // ──────────────────────────── Enums ────────────────────────────

    enum Role {
        NONE,               // Default - no special privileges
        MOE_ADMIN,          // Ministry of Education Administrator
        UNIVERSITY_ISSUER   // Authorized University
    }

    // ──────────────────────────── Structs ──────────────────────────

    struct UniversityInfo {
        string name;            // University name (e.g., "Addis Ababa University")
        string code;            // University code (e.g., "AAU")
        bool isActive;          // Whether the university is currently authorized
        uint256 registeredAt;   // Timestamp when registered
    }

    // ──────────────────────────── State ────────────────────────────

    address public owner;   // Contract deployer (initial MoE Admin)

    // Wallet address => Role
    mapping(address => Role) public roles;

    // University wallet => University info
    mapping(address => UniversityInfo) public universities;

    // List of all registered university addresses (for enumeration)
    address[] public universityAddresses;

    // List of all admin addresses
    address[] public adminAddresses;

    // ──────────────────────────── Events ───────────────────────────

    event AdminAdded(address indexed admin, uint256 timestamp);
    event AdminRemoved(address indexed admin, uint256 timestamp);
    event UniversityRegistered(
        address indexed wallet,
        string name,
        string code,
        uint256 timestamp
    );
    event UniversityDeactivated(address indexed wallet, uint256 timestamp);
    event UniversityReactivated(address indexed wallet, uint256 timestamp);

    // ──────────────────────────── Modifiers ────────────────────────

    modifier onlyOwner() {
        require(msg.sender == owner, "AccessControl: caller is not the owner");
        _;
    }

    modifier onlyAdmin() {
        require(
            roles[msg.sender] == Role.MOE_ADMIN,
            "AccessControl: caller is not an MoE Admin"
        );
        _;
    }

    modifier onlyIssuer() {
        require(
            roles[msg.sender] == Role.UNIVERSITY_ISSUER,
            "AccessControl: caller is not a University Issuer"
        );
        require(
            universities[msg.sender].isActive,
            "AccessControl: university is not active"
        );
        _;
    }

    modifier onlyAdminOrIssuer() {
        require(
            roles[msg.sender] == Role.MOE_ADMIN ||
            (roles[msg.sender] == Role.UNIVERSITY_ISSUER && universities[msg.sender].isActive),
            "AccessControl: caller is not authorized"
        );
        _;
    }

    // ──────────────────────────── Constructor ─────────────────────

    constructor() {
        owner = msg.sender;
        roles[msg.sender] = Role.MOE_ADMIN;
        adminAddresses.push(msg.sender);
        emit AdminAdded(msg.sender, block.timestamp);
    }

    // ──────────────────────────── Admin Management ────────────────

    /**
     * @notice Add a new MoE Admin
     * @param _admin Wallet address of the new admin
     */
    function addAdmin(address _admin) external onlyAdmin {
        require(_admin != address(0), "AccessControl: zero address");
        require(roles[_admin] == Role.NONE, "AccessControl: address already has a role");

        roles[_admin] = Role.MOE_ADMIN;
        adminAddresses.push(_admin);

        emit AdminAdded(_admin, block.timestamp);
    }

    /**
     * @notice Remove an MoE Admin (cannot remove the owner)
     * @param _admin Wallet address of the admin to remove
     */
    function removeAdmin(address _admin) external onlyOwner {
        require(_admin != owner, "AccessControl: cannot remove owner");
        require(roles[_admin] == Role.MOE_ADMIN, "AccessControl: address is not an admin");

        roles[_admin] = Role.NONE;

        // Remove from adminAddresses array
        for (uint256 i = 0; i < adminAddresses.length; i++) {
            if (adminAddresses[i] == _admin) {
                adminAddresses[i] = adminAddresses[adminAddresses.length - 1];
                adminAddresses.pop();
                break;
            }
        }

        emit AdminRemoved(_admin, block.timestamp);
    }

    // ──────────────────────────── University Management ───────────

    /**
     * @notice Register a new university with a wallet address
     * @param _wallet Wallet address assigned to the university
     * @param _name Name of the university
     * @param _code Short code for the university
     */
    function registerUniversity(
        address _wallet,
        string calldata _name,
        string calldata _code
    ) external onlyAdmin {
        require(_wallet != address(0), "AccessControl: zero address");
        require(roles[_wallet] == Role.NONE, "AccessControl: address already has a role");
        require(bytes(_name).length > 0, "AccessControl: name cannot be empty");
        require(bytes(_code).length > 0, "AccessControl: code cannot be empty");

        roles[_wallet] = Role.UNIVERSITY_ISSUER;
        universities[_wallet] = UniversityInfo({
            name: _name,
            code: _code,
            isActive: true,
            registeredAt: block.timestamp
        });
        universityAddresses.push(_wallet);

        emit UniversityRegistered(_wallet, _name, _code, block.timestamp);
    }

    /**
     * @notice Deactivate a university (revoke issuing privileges)
     * @param _wallet Wallet address of the university
     */
    function deactivateUniversity(address _wallet) external onlyAdmin {
        require(
            roles[_wallet] == Role.UNIVERSITY_ISSUER,
            "AccessControl: address is not a university"
        );
        require(universities[_wallet].isActive, "AccessControl: university already inactive");

        universities[_wallet].isActive = false;

        emit UniversityDeactivated(_wallet, block.timestamp);
    }

    /**
     * @notice Reactivate a previously deactivated university
     * @param _wallet Wallet address of the university
     */
    function reactivateUniversity(address _wallet) external onlyAdmin {
        require(
            roles[_wallet] == Role.UNIVERSITY_ISSUER,
            "AccessControl: address is not a university"
        );
        require(!universities[_wallet].isActive, "AccessControl: university already active");

        universities[_wallet].isActive = true;

        emit UniversityReactivated(_wallet, block.timestamp);
    }

    // ──────────────────────────── View Functions ──────────────────

    /**
     * @notice Get the role of a given address
     */
    function getRole(address _addr) external view returns (Role) {
        return roles[_addr];
    }

    /**
     * @notice Check if an address is an active university
     */
    function isActiveUniversity(address _addr) external view returns (bool) {
        return roles[_addr] == Role.UNIVERSITY_ISSUER && universities[_addr].isActive;
    }

    /**
     * @notice Check if an address is an MoE Admin
     */
    function isAdmin(address _addr) external view returns (bool) {
        return roles[_addr] == Role.MOE_ADMIN;
    }

    /**
     * @notice Get university details
     */
    function getUniversityInfo(address _wallet) external view returns (
        string memory name,
        string memory code,
        bool isActive,
        uint256 registeredAt
    ) {
        UniversityInfo storage info = universities[_wallet];
        return (info.name, info.code, info.isActive, info.registeredAt);
    }

    /**
     * @notice Get total number of registered universities
     */
    function getUniversityCount() external view returns (uint256) {
        return universityAddresses.length;
    }

    /**
     * @notice Get total number of admins
     */
    function getAdminCount() external view returns (uint256) {
        return adminAddresses.length;
    }

    /**
     * @notice Get all admin addresses
     */
    function getAllAdmins() external view returns (address[] memory) {
        return adminAddresses;
    }

    /**
     * @notice Get all university addresses
     */
    function getAllUniversities() external view returns (address[] memory) {
        return universityAddresses;
    }
}
