// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./AccessControl.sol";

/**
 * @title CertificateRegistry
 * @notice Core contract for certificate issuance, verification, versioning, and revocation
 * @dev Splits certificate data into two sub-structs to avoid "stack too deep" errors
 *
 * Certificate Lifecycle:
 *   1. University uploads cert file -> SHA-256 hash + fuzzy hash computed off-chain
 *   2. File stored on IPFS -> CID obtained
 *   3. University calls issueCertificate() -> data recorded on blockchain
 *   4. Anyone calls verifyCertificate() -> compares submitted hash against stored hash
 *   5. University/Admin can revokeCertificate() -> marks cert as revoked
 *   6. University can issueNewVersion() -> links corrected cert to original
 */
contract CertificateRegistry {

    // ──────────────────────────── Reference ───────────────────────

    AccessControl public accessControl;

    // ──────────────────────────── Enums ────────────────────────────

    enum CertStatus {
        ACTIVE,     // Valid certificate
        REVOKED,    // Revoked by issuer or admin
        SUPERSEDED  // Replaced by a newer version
    }

    // ──────────────────────────── Structs ──────────────────────────

    /// @dev Core identity + hash data for a certificate
    struct CertCore {
        bytes32 sha256Hash;         // SHA-256 hash of the certificate file
        string fuzzyHash;           // ssdeep fuzzy hash for similarity detection
        string ipfsCid;             // IPFS Content Identifier
        address issuer;             // University wallet that issued it
        string studentId;           // Student identifier
        string studentName;         // Student full name
        string programme;           // Degree programme name
        string graduationDate;      // Graduation date
    }

    /// @dev Metadata: status, revocation, versioning, timestamps
    struct CertMeta {
        uint256 issuedAt;           // Block timestamp when issued
        CertStatus status;          // Current status
        string revocationReason;    // Reason if revoked
        uint256 revokedAt;          // Timestamp if revoked
        bytes32 previousVersion;    // Link to previous version hash (0x0 if first)
        bytes32 nextVersion;        // Link to next version hash (0x0 if latest)
        uint256 versionNumber;      // Version number (starts at 1)
    }

    /// @dev Input parameter struct to avoid stack-too-deep on issueCertificate
    struct IssuanceParams {
        bytes32 sha256Hash;
        string fuzzyHash;
        string ipfsCid;
        string studentId;
        string studentName;
        string programme;
        string graduationDate;
    }

    // ──────────────────────────── State ────────────────────────────

    mapping(bytes32 => CertCore) public certCores;
    mapping(bytes32 => CertMeta) public certMetas;

    bytes32[] public allCertificateHashes;
    mapping(string => bytes32[]) public studentCertificates;
    mapping(address => bytes32[]) public universityCertificates;
    mapping(bytes32 => bool) public hashExists;

    // ──────────────────────────── Events ───────────────────────────

    event CertificateIssued(
        bytes32 indexed certHash,
        address indexed issuer,
        string studentId,
        string ipfsCid,
        uint256 timestamp
    );

    event CertificateRevoked(
        bytes32 indexed certHash,
        address indexed revokedBy,
        string reason,
        uint256 timestamp
    );

    event CertificateVersioned(
        bytes32 indexed oldHash,
        bytes32 indexed newHash,
        address indexed issuer,
        uint256 versionNumber,
        uint256 timestamp
    );

    event CertificateVerified(
        bytes32 indexed certHash,
        address indexed verifier,
        bool isAuthentic,
        uint256 timestamp
    );

    // ──────────────────────────── Modifiers ────────────────────────

    modifier onlyIssuer() {
        require(
            accessControl.isActiveUniversity(msg.sender),
            "CertRegistry: caller is not an active university"
        );
        _;
    }

    modifier onlyAdminOrIssuer() {
        require(
            accessControl.isAdmin(msg.sender) ||
            accessControl.isActiveUniversity(msg.sender),
            "CertRegistry: caller is not authorized"
        );
        _;
    }

    modifier certMustExist(bytes32 _hash) {
        require(hashExists[_hash], "CertRegistry: certificate not found");
        _;
    }

    // ──────────────────────────── Constructor ─────────────────────

    constructor(address _accessControl) {
        require(_accessControl != address(0), "CertRegistry: invalid AccessControl address");
        accessControl = AccessControl(_accessControl);
    }

    // ──────────────────────────── Issuance ─────────────────────────

    /**
     * @notice Issue a new certificate on the blockchain
     * @param p IssuanceParams struct containing all certificate data
     */
    function issueCertificate(IssuanceParams calldata p) external onlyIssuer {
        require(p.sha256Hash != bytes32(0), "CertRegistry: invalid hash");
        require(!hashExists[p.sha256Hash], "CertRegistry: certificate already exists");
        require(bytes(p.ipfsCid).length > 0, "CertRegistry: IPFS CID required");
        require(bytes(p.studentId).length > 0, "CertRegistry: student ID required");
        require(bytes(p.studentName).length > 0, "CertRegistry: student name required");

        certCores[p.sha256Hash] = CertCore({
            sha256Hash: p.sha256Hash,
            fuzzyHash: p.fuzzyHash,
            ipfsCid: p.ipfsCid,
            issuer: msg.sender,
            studentId: p.studentId,
            studentName: p.studentName,
            programme: p.programme,
            graduationDate: p.graduationDate
        });

        certMetas[p.sha256Hash] = CertMeta({
            issuedAt: block.timestamp,
            status: CertStatus.ACTIVE,
            revocationReason: "",
            revokedAt: 0,
            previousVersion: bytes32(0),
            nextVersion: bytes32(0),
            versionNumber: 1
        });

        hashExists[p.sha256Hash] = true;
        allCertificateHashes.push(p.sha256Hash);
        studentCertificates[p.studentId].push(p.sha256Hash);
        universityCertificates[msg.sender].push(p.sha256Hash);

        emit CertificateIssued(
            p.sha256Hash,
            msg.sender,
            p.studentId,
            p.ipfsCid,
            block.timestamp
        );
    }

    // ──────────────────────────── Verification ────────────────────

    /**
     * @notice Verify a certificate by its SHA-256 hash
     * @param _sha256Hash SHA-256 hash to verify
     * @return status The verification result string
     * @return core The certificate core data (if found)
     * @return meta The certificate metadata (if found)
     */
    function verifyCertificate(bytes32 _sha256Hash)
        external
        returns (string memory status, CertCore memory core, CertMeta memory meta)
    {
        if (!hashExists[_sha256Hash]) {
            emit CertificateVerified(_sha256Hash, msg.sender, false, block.timestamp);
            return ("NOT_FOUND", core, meta);
        }

        core = certCores[_sha256Hash];
        meta = certMetas[_sha256Hash];

        if (meta.status == CertStatus.REVOKED) {
            emit CertificateVerified(_sha256Hash, msg.sender, false, block.timestamp);
            return ("REVOKED", core, meta);
        }

        if (meta.status == CertStatus.SUPERSEDED) {
            emit CertificateVerified(_sha256Hash, msg.sender, true, block.timestamp);
            return ("SUPERSEDED", core, meta);
        }

        emit CertificateVerified(_sha256Hash, msg.sender, true, block.timestamp);
        return ("AUTHENTIC", core, meta);
    }

    /**
     * @notice Get stored fuzzy hash for off-chain similarity comparison
     */
    function getFuzzyHash(bytes32 _sha256Hash)
        external
        view
        returns (string memory storedFuzzyHash, bool exists)
    {
        if (!hashExists[_sha256Hash]) {
            return ("", false);
        }
        return (certCores[_sha256Hash].fuzzyHash, true);
    }

    // ──────────────────────────── Revocation ──────────────────────

    /**
     * @notice Revoke a certificate
     * @param _sha256Hash Hash of the certificate to revoke
     * @param _reason Reason for revocation
     */
    function revokeCertificate(bytes32 _sha256Hash, string calldata _reason)
        external
        onlyAdminOrIssuer
        certMustExist(_sha256Hash)
    {
        CertMeta storage meta = certMetas[_sha256Hash];
        address issuer = certCores[_sha256Hash].issuer;

        require(meta.status == CertStatus.ACTIVE, "CertRegistry: certificate is not active");
        require(bytes(_reason).length > 0, "CertRegistry: reason required");
        require(
            issuer == msg.sender || accessControl.isAdmin(msg.sender),
            "CertRegistry: only original issuer or admin can revoke"
        );

        meta.status = CertStatus.REVOKED;
        meta.revocationReason = _reason;
        meta.revokedAt = block.timestamp;

        emit CertificateRevoked(_sha256Hash, msg.sender, _reason, block.timestamp);
    }

    // ──────────────────────────── Versioning ──────────────────────

    /**
     * @notice Issue a corrected version of an existing certificate
     * @param _oldHash Hash of the certificate being superseded
     * @param _newHash SHA-256 hash of the corrected certificate
     * @param _newFuzzyHash Fuzzy hash of the corrected certificate
     * @param _newIpfsCid IPFS CID of the corrected certificate
     */
    function issueNewVersion(
        bytes32 _oldHash,
        bytes32 _newHash,
        string calldata _newFuzzyHash,
        string calldata _newIpfsCid
    ) external onlyIssuer certMustExist(_oldHash) {
        require(!hashExists[_newHash], "CertRegistry: new hash already exists");
        require(_newHash != bytes32(0), "CertRegistry: invalid new hash");

        CertCore storage oldCore = certCores[_oldHash];
        CertMeta storage oldMeta = certMetas[_oldHash];

        require(oldCore.issuer == msg.sender, "CertRegistry: only original issuer");
        require(oldMeta.status == CertStatus.ACTIVE, "CertRegistry: must be active");

        uint256 newVersion = oldMeta.versionNumber + 1;

        // Store new certificate core
        certCores[_newHash] = CertCore({
            sha256Hash: _newHash,
            fuzzyHash: _newFuzzyHash,
            ipfsCid: _newIpfsCid,
            issuer: msg.sender,
            studentId: oldCore.studentId,
            studentName: oldCore.studentName,
            programme: oldCore.programme,
            graduationDate: oldCore.graduationDate
        });

        // Store new certificate meta
        certMetas[_newHash] = CertMeta({
            issuedAt: block.timestamp,
            status: CertStatus.ACTIVE,
            revocationReason: "",
            revokedAt: 0,
            previousVersion: _oldHash,
            nextVersion: bytes32(0),
            versionNumber: newVersion
        });

        // Mark old as superseded and link forward
        oldMeta.status = CertStatus.SUPERSEDED;
        oldMeta.nextVersion = _newHash;

        // Track new certificate
        hashExists[_newHash] = true;
        allCertificateHashes.push(_newHash);
        studentCertificates[oldCore.studentId].push(_newHash);
        universityCertificates[msg.sender].push(_newHash);

        emit CertificateVersioned(_oldHash, _newHash, msg.sender, newVersion, block.timestamp);
    }

    // ──────────────────────────── View Functions ──────────────────

    /**
     * @notice Get full certificate data by hash
     */
    function getCertificate(bytes32 _hash)
        external
        view
        certMustExist(_hash)
        returns (CertCore memory core, CertMeta memory meta)
    {
        return (certCores[_hash], certMetas[_hash]);
    }

    /**
     * @notice Get all certificate hashes for a student
     */
    function getStudentCertificates(string calldata _studentId)
        external
        view
        returns (bytes32[] memory)
    {
        return studentCertificates[_studentId];
    }

    /**
     * @notice Get all certificate hashes issued by a university
     */
    function getUniversityCertificates(address _university)
        external
        view
        returns (bytes32[] memory)
    {
        return universityCertificates[_university];
    }

    /**
     * @notice Get total number of certificates in the system
     */
    function getTotalCertificates() external view returns (uint256) {
        return allCertificateHashes.length;
    }

    /**
     * @notice Get the latest version hash of a certificate chain
     */
    function getLatestVersion(bytes32 _hash)
        external
        view
        certMustExist(_hash)
        returns (bytes32 latestHash)
    {
        latestHash = _hash;
        while (certMetas[latestHash].nextVersion != bytes32(0)) {
            latestHash = certMetas[latestHash].nextVersion;
        }
    }

    /**
     * @notice Get the full version chain of a certificate
     */
    function getVersionChain(bytes32 _hash)
        external
        view
        certMustExist(_hash)
        returns (bytes32[] memory chain)
    {
        // Find the root (first version)
        bytes32 root = _hash;
        while (certMetas[root].previousVersion != bytes32(0)) {
            root = certMetas[root].previousVersion;
        }

        // Count versions
        uint256 count = 0;
        bytes32 current = root;
        while (current != bytes32(0)) {
            count++;
            current = certMetas[current].nextVersion;
        }

        // Build chain
        chain = new bytes32[](count);
        current = root;
        for (uint256 i = 0; i < count; i++) {
            chain[i] = current;
            current = certMetas[current].nextVersion;
        }
    }

    /**
     * @notice Get the issuing university info for a certificate
     */
    function getCertificateIssuerInfo(bytes32 _hash)
        external
        view
        certMustExist(_hash)
        returns (
            string memory universityName,
            string memory universityCode,
            bool isActive
        )
    {
        address issuer = certCores[_hash].issuer;
        (universityName, universityCode, isActive, ) = accessControl.getUniversityInfo(issuer);
    }
}
