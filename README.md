#  Stellar Micro-Tipping Protocol

A decentralized micro-tipping smart contract built on Stellar using Soroban.
This project enables instant, low-cost tipping for creators with automatic fee distribution and non-custodial payments.

### • Hero Page

<img width="1270" height="671" alt="image" src="https://github.com/user-attachments/assets/8b331452-9a27-4fa8-b0e2-d40e9474973c" />

---

### • Tip Menu

<img width="1280" height="673" alt="image" src="https://github.com/user-attachments/assets/f61ae840-f29e-485d-9688-cca3cb341dc7" />

---

### • Tip Sent

<img width="1280" height="670" alt="image" src="https://github.com/user-attachments/assets/f89b3343-b29f-4197-87d9-c990d0a02e76" />




---

##  Overview

This protocol allows users to send tips directly to creators in a secure and efficient way.
Each transaction is processed on-chain and automatically split between the creator and the platform using configurable basis points.

Designed for the Web3 creator economy, this system is ideal for:

* Social media tipping (Twitter-like)
* Video platforms (YouTube-style donations)
* Live streaming payments
* Digital content monetization

---

##  Features

*  One-click tipping
*  Fast and low-cost transactions (Stellar)
*  Non-custodial (wallet-to-wallet transfers)
*  Automatic fee splitting (basis points)
*  Admin controls (update fee & platform address)
*  Minimal and efficient smart contract design

---

##  Architecture

Frontend → Wallet → Smart Contract → Token → Stellar Network

Flow:

1. User initiates tip
2. Wallet signs transaction
3. Contract executes logic
4. Funds are split:

   * Creator receives majority
   * Platform receives fee

---

##  Tech Stack

* Blockchain: Stellar
* Smart Contracts: Soroban
* Language: Rust
* SDK: soroban-sdk

---

##  Contract Functions

### `init()`

Initializes the contract with:

* Admin address
* Token address
* Platform wallet
* Fee (in basis points)

---

### `tip()`

Executes tipping:

* Validates sender
* Calculates fee
* Transfers:

  * Creator share
  * Platform fee

---

### `set_fee()`

* Updates platform fee
* Admin only

---

### `set_platform()`

* Updates platform wallet
* Admin only

---

### `get_config()`

* Returns current contract configuration

---

##  Basis Points Explained

Fees are calculated using basis points (bps):

1% = 100 bps
5% = 500 bps
100% = 10000 bps

Example:
Tip: 100 XLM
Fee: 500 bps (5%)
→ Creator: 95
→ Platform: 5

---

##  Getting Started

### 1. Clone Repo

git clone <your-repo-url>
cd tip-contract

---

### 2. Install Dependencies

cargo build

---

### 3. Build WASM

cargo build --target wasm32-unknown-unknown --release

Output:
target/wasm32-unknown-unknown/release/tip_contract.wasm

---

### 4. Install Soroban CLI

cargo install --locked soroban-cli

---

### 5. Configure Testnet

soroban config network add testnet --rpc-url https://soroban-testnet.stellar.org --network-passphrase "Test SDF Network ; September 2015"

---

### 6. Create Account

soroban keys generate alice
soroban keys address alice

Fund via:
https://friendbot.stellar.org/

---

### 7. Deploy Contract

soroban contract deploy --wasm target/wasm32-unknown-unknown/release/tip_contract.wasm --source alice --network testnet

---

### 8. Invoke Contract

soroban contract invoke --id <CONTRACT_ID> --source alice --network testnet get_config

---

##  Local Testing

cargo test

---

##  Security Notes

* No private keys stored in contract
* All transactions require user authentication
* Funds are never held by the contract
* Fee limits enforced (0–100%)

---

##  Future Improvements

* Subscription-based tipping
* Multi-recipient split payments
* Creator identity mapping (Twitter/YouTube)
* Analytics dashboard
* Frontend integration (Next.js + Wallet)

---

##  License

MIT License

---

##  Inspiration

Built for the future of decentralized creator monetization.
