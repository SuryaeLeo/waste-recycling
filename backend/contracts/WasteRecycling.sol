// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint32, euint64, euint128, euint256, ebool, eaddress, externalEuint32, externalEuint64} from "@fhevm/solidity/lib/FHE.sol";
import {SepoliaConfig} from "@fhevm/solidity/config/ZamaConfig.sol";
import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/// @title WasteRecycling - FHEVM-based recycling records and points system
/// @notice Stores user recycling records and accumulates encrypted points. Follows the same FHE patterns as Zama template.
contract WasteRecycling is SepoliaConfig, ERC721, Ownable {
    /// @dev per-user accumulated points (encrypted)
    mapping(address => euint64) private _userPoints;

    /// @dev unique id => record owner
    mapping(uint256 => address) private _recordOwner;

    /// @dev unique id => encrypted score for the record (euint32)
    mapping(uint256 => euint32) private _recordScore;

    /// @dev unique id => metadata
    mapping(uint256 => string) private _recordProofCid; // IPFS/Arweave CID
    mapping(uint256 => uint64) private _recordTimestamp; // unix seconds
    mapping(uint256 => uint8) private _recordCategory; // small category enum

    /// @dev monotonically increasing record id
    uint256 private _nextRecordId;

    /// @dev admin address that can approve records (could be the deployer by default)
    address public admin;

    // --- Badge NFT ---
    uint256 private _nextBadgeId;
    mapping(address => uint256) public highestBadge; // simplistic badge level per user

    event RecordSubmitted(uint256 indexed recordId, address indexed user);
    event RecordApproved(uint256 indexed recordId, address indexed user);
    event BadgeMinted(address indexed user, uint256 indexed badgeId, uint256 level);

    constructor() ERC721("WRBadge", "WRB") Ownable(msg.sender) {
        admin = msg.sender;
        _nextRecordId = 1;
        _nextBadgeId = 1;
    }

    /// @notice Submit a recycling record with plaintext metadata and encrypted weight/factor.
    /// @dev The frontend should build the encrypted input using Relayer SDK:
    ///      - buffer.add64(weight)
    ///      - buffer.add32(typeFactor)
    ///      and pass handles[0], handles[1] with inputProof
    function submitRecord(
        uint8 category,
        uint64 timestamp,
        string calldata proofCid,
        externalEuint64 weightEnc,
        externalEuint32 typeFactorEnc,
        bytes calldata inputProof
    ) external returns (uint256 recordId) {
        euint64 weight = FHE.fromExternal(weightEnc, inputProof);
        euint32 typeFactor = FHE.fromExternal(typeFactorEnc, inputProof);

        // Derive a basic encrypted score = min( (weight * factor), cap )
        // - weight: euint64
        // - factor: euint32
        // Cast factor to euint64 before mul
        euint64 factor64 = FHE.asEuint64(typeFactor);
        euint64 baseScore = FHE.mul(weight, factor64);

        // Cap score to avoid runaway values (cap = 10_000)
        euint64 cap = FHE.asEuint64(uint64(10000));
        ebool isOver = FHE.gt(baseScore, cap);
        euint64 score64 = FHE.select(isOver, cap, baseScore);

        // store per-record encrypted score as euint32 (downcast)
        euint32 score32 = FHE.asEuint32(score64);

        uint256 id = _nextRecordId++;
        _recordOwner[id] = msg.sender;
        _recordScore[id] = score32;
        _recordCategory[id] = category;
        _recordTimestamp[id] = timestamp;
        _recordProofCid[id] = proofCid;

        // Allow contract and sender to access the ciphertexts (same pattern as template)
        FHE.allowThis(score32);
        FHE.allow(score32, msg.sender);

        emit RecordSubmitted(id, msg.sender);
        return id;
    }

    /// @notice Admin approves a record, adding its encrypted score to the user's encrypted total points.
    function approveRecord(uint256 recordId) external {
        require(msg.sender == admin, "not admin");
        address owner = _recordOwner[recordId];
        require(owner != address(0), "invalid record");

        euint32 recScore32 = _recordScore[recordId];
        // ensure visibility
        FHE.allowThis(recScore32);

        // accumulate in euint64
        euint64 current = _userPoints[owner];
        euint64 inc = FHE.asEuint64(recScore32);
        euint64 updated = FHE.add(current, inc);
        _userPoints[owner] = updated;

        // grant ACL
        FHE.allowThis(updated);
        FHE.allow(updated, owner);

        emit RecordApproved(recordId, owner);
    }

    /// @notice Returns the encrypted per-user total points handle.
    /// @dev Frontend will decrypt using userDecrypt flow (same as template hook).
    function getUserPoints(address user) external view returns (euint64) {
        return _userPoints[user];
    }

    /// @notice Returns the encrypted score handle of a record.
    function getRecordScore(uint256 recordId) external view returns (euint32) {
        return _recordScore[recordId];
    }

    /// @notice Returns plaintext metadata for a record (owner, timestamp, category, proofCid).
    function getRecordMeta(uint256 recordId)
        external
        view
        returns (address owner, uint64 timestamp, uint8 category, string memory proofCid)
    {
        owner = _recordOwner[recordId];
        timestamp = _recordTimestamp[recordId];
        category = _recordCategory[recordId];
        proofCid = _recordProofCid[recordId];
    }

    /// @notice Allows admin transfer.
    function setAdmin(address newAdmin) external {
        require(msg.sender == admin, "not admin");
        admin = newAdmin;
    }

    // -----------------------------
    // Leaderboard & Aggregation
    // -----------------------------

    /// @notice Returns top `n` users by a naive proxy: last approved record score (public, for demo).
    /// @dev For privacy, production should avoid leaking ordering directly; here it's a simplified showcase.
    function getTopUsers(uint256[] calldata recordIds)
        external
        view
        returns (address[] memory users)
    {
        // For demo: return record owners in input order (frontend can sort after decryption aggregates)
        users = new address[](recordIds.length);
        for (uint256 i = 0; i < recordIds.length; ++i) {
            users[i] = _recordOwner[recordIds[i]];
        }
    }

    /// @notice Returns encrypted sum of points for a list of users (privacy-preserving aggregate).
    function getAggregatePoints(address[] calldata users)
        external
        returns (euint64)
    {
        euint64 total = FHE.asEuint64(uint64(0));
        for (uint256 i = 0; i < users.length; ++i) {
            total = FHE.add(total, _userPoints[users[i]]);
        }
        return total;
    }
}


