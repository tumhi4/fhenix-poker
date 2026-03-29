# ♠️ Fhenix Serverless Poker

![License](https://img.shields.io/badge/License-MIT-blue.svg)
![Status](https://img.shields.io/badge/Status-Deployed%20(Testnet)-green.svg)
![Network](https://img.shields.io/badge/Network-Sepolia%20+%20CoFHE-brightgreen)
![Contract](https://img.shields.io/badge/Contract-Verified-blue)

**Fhenix Poker** is a fully trustless, serverless poker hand evaluator built on [Fhenix](https://fhenix.io) — the first Fully Homomorphic Encryption (FHE) blockchain. Cards are stored as encrypted `euint8` ciphertexts. The smart contract evaluates the winner using `FHE.gt()` + `FHE.select()` comparisons entirely in ciphertext — validators never see the cards.

## 🔗 Live Deployment

| | Details |
|---|---|
| **Contract Address** | [`0x015e8f40b426cc80f327f6b6bd26cf241e918958`](https://sepolia.etherscan.io/address/0x015e8f40b426cc80f327f6b6bd26cf241e918958) |
| **Network** | Ethereum Sepolia (Chain ID: 11155111) |
| **Deployment TX** | [`0xd396ff01...`](https://sepolia.etherscan.io/tx/0xd396ff01de4b060f0c27f4f5ee267739cf84617a2a557e8fc723f0d62c8c601b) |
| **FHE Library** | `@fhenixprotocol/cofhe-contracts` |

## ⚡ Architecture

```
Player A encrypts card → euint8 on-chain → FHE.gt() + FHE.select() → Encrypted winner result
                                              ↑
                                   CoFHE coprocessor computes
                                   on ciphertext (zero access
                                   to plaintext card values)
```

## 💡 Why This Matters

On standard EVM chains, you cannot build Poker on-chain because all smart contract state is public — everyone would see everyone's cards. Fhenix's FHE primitives solve this by allowing the blockchain to **compute math on encrypted data without decrypting it**.

### Core Use Cases
- 🎰 **Trustless Gaming** — No central server needed to hide cards
- 🏦 **Dark Pool Trading** — Execute swaps without revealing order sizes
- 🗳️ **Secret Ballots** — DAO voting with mathematical privacy
- 🧬 **Encrypted Biometrics** — Prove identity without exposing data

## 🛠️ Tech Stack

- **Smart Contract:** Solidity 0.8.20 + `@fhenixprotocol/cofhe-contracts`
- **Frontend:** React + Vite + TypeScript
- **Web3:** ethers.js (MetaMask wallet integration)
- **Wallet:** MetaMask (EVM-compatible)
- **Network:** Ethereum Sepolia Testnet + Fhenix CoFHE Coprocessor
- **Styling:** Tailwind CSS v3 (Neon-Hacker Aesthetic)

## 🚀 Getting Started

```bash
git clone https://github.com/YOUR_USERNAME/fhenix-poker.git
cd fhenix-poker
npm install
npm run dev
```

## 🔗 Sepolia Testnet Setup (MetaMask)

| Field | Value |
|-------|-------|
| Network Name | Sepolia Test Network |
| RPC URL | `https://ethereum-sepolia-rpc.publicnode.com` |
| Chain ID | `11155111` |
| Currency | ETH |
| Explorer | `https://sepolia.etherscan.io` |

Get free Sepolia ETH from [Google Cloud Faucet](https://cloud.google.com/application/web3/faucet/ethereum/sepolia) or [Alchemy Faucet](https://sepoliafaucet.com).

## 📁 Project Structure

```
├── contracts/
│   └── Poker.sol              # FHE smart contract (euint8 cards, FHE.gt + FHE.select)
├── src/
│   ├── lib/
│   │   ├── fhenix.ts          # Local FHE simulation engine (offline fallback)
│   │   ├── web3.ts            # MetaMask wallet connection layer
│   │   └── contract.ts        # On-chain contract interaction (ABI + calls)
│   ├── App.tsx                # Main casino dashboard UI
│   └── index.css              # Neon hacker aesthetic
└── package.json
```

## 📜 Smart Contract (`Poker.sol`)

The contract uses Fhenix's native FHE types:
- `euint8` — Encrypted 8-bit unsigned integers for card values
- `InEuint8` — Encrypted input type from client-side SDK
- `FHE.add()` — Homomorphic addition of encrypted scores
- `FHE.gt()` — Homomorphic greater-than comparison
- `FHE.select()` — Encrypted ternary operator (if/else in ciphertext)

```solidity
euint8 aliceScore = FHE.add(aliceCard1, aliceCard2);
euint8 bobScore = FHE.add(bobCard1, bobCard2);

// Encrypted ternary: winner determined without decrypting scores
encryptedResult = FHE.select(FHE.gt(aliceScore, bobScore), one, bobOrTie);
```

## ⚠️ Dual Mode

The UI runs in **two modes**:
- **SIMULATION:** Full interactive demo without MetaMask (local cryptographic simulation)
- **ON-CHAIN:** When connected to Sepolia via MetaMask, the app detects the network and switches to live CoFHE contract interaction

---
*Built for the Fhenix Builder Ecosystem.*
