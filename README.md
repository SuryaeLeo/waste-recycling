# WasteRecycling DApp (FHEVM)

This project implements an end-to-end DApp using Zama FHEVM, following the exact patterns from the official templates.

## Structure

- backend: Hardhat + Solidity
- frontend: Next.js + Relayer SDK

## Prerequisites

- Node.js >= 20
- npm or pnpm
- MetaMask

## Backend

Install:

```bash
cd backend
npm install
```

Compile:

```bash
npm run compile
```

Deploy locally (Hardhat, chainId 31337):

```bash
npm run deploy:localhost
```

Outputs:
- backend/deployments/localhost/WasteRecycling.json

(Optional) Sepolia:

```bash
# set ENV: MNEMONIC, INFURA_API_KEY, ETHERSCAN_API_KEY
npm run deploy:sepolia
```

## Frontend

Install:

```bash
cd ../frontend
npm install
```

Generate ABI files:

```bash
npm run genabi
```

Creates:
- frontend/abi/WasteRecyclingABI.ts
- frontend/abi/WasteRecyclingAddresses.ts

Run dev:

```bash
npm run dev
```

Open http://localhost:3000

## How it works (FHEVM)

- Contract uses `SepoliaConfig` and `FHE.fromExternal(...)` with `externalEuint*` + `inputProof`, and grants ACL via `FHE.allowThis` and `FHE.allow` like the official template.
- Frontend initializes Relayer SDK or Hardhat mock (31337) and decrypts via `userDecrypt` using an EIP-712 signature cached by `FhevmDecryptionSignature` (same logic as template).

### Extensions in this repo
- NFT Badges (`ERC721`): users are awarded badges when encrypted total points pass thresholds (1k/5k/10k). Threshold checks decrypt only boolean outcomes; the total points themselves remain encrypted.
- Leaderboard (demo): a simple endpoint returns record owners from input IDs; front-end demonstrates fetching users, then computing encrypted aggregate sum via `getAggregatePoints(users)` and decrypting it with the same user decryption flow.

## Troubleshooting

- Ensure backend deployments exist before running `npm run genabi` in the frontend.
- If decryption fails, ensure the account has ACL permissions (the contract calls allow/allowThis on updates) and you are connected to the correct network.
