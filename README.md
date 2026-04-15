# Participant-Aware Smart DEX 🚀

> [!IMPORTANT]
> **Status: Under Development**
> This project is currently a functional prototype and is actively being developed. Features and documentation are subject to change.


This repository demonstrates a complete working prototype of a **Participant-Aware Smart DEX**, powered by the MOI network and Cocolang. 

## The Problem
Traditional DEXs (Decentralized Exchanges) like Uniswap treat all users exactly the same based on their liquidity pool ratios. This means a user making their first trade and a loyal power trader who has completed 1,000 successful transactions get essentially identical fee structures and protocol constraints. There's no built-in "context" about the user.

## The Solution
By utilizing MOI's **Interaction State Machine (ISM)** and **Cocolang**, we created a trading logic that executes natively based on *participant-centric state*. 
This Smart DEX tracks each trader's:
1. `reputation`
2. `trade_count`

**Dynamic Trade Rules:**
- **High Reputation (>70)**: 0.1% transaction fee (Loyalty Reward).
- **Medium Reputation (30-70)**: 0.3% normal transaction fee.
- **Low Reputation (<30)**: 0.7% high-risk fee + hard limit on maximum trade amount (Sybil & Spam protection).
- If a low reputation user attempts a highly anomalous bulk trade (e.g. >1000 tokens), the smart contract **rejects** the interaction natively ("Trade Rejection Reason: max trade exceeded").

## Architecture
- **Contract (`/contract/SmartDEX.coco`)**: Defines the logic handling the participant's Reputation map, parsing trades, and either executing them (success) or throwing context-aware rejection messages.
- **Backend (`/backend/server.js`)**: Serves as the MOI SDK Provider/Signer proxy handling the participant private keys, validating interactions against Voyage Testnet variables, and executing token balance updates.
- **Frontend (`/frontend`)**: A React dashboard to toggle between mock users and verify the dynamic rules executing live.

## Quick Demo Guide
Follow these steps to demonstrate the critical functionality:

1. **Step 1:** Select the "Low Reputation User".
   - Enter `5000` in the amount field and click Execute.
   - **Result:** ❌ The trade is **Rejected** because the amount exceeds the low-reputation limit (`Rejected: max trade exceeded`).

2. **Step 2:**
   - Change the amount to `500` and click Execute.
   - **Result:** ✅ The trade is **Allowed**, but a high fee (0.7%) is applied due to the low user reputation.

3. **Step 3:** Switch entirely to the "High Reputation User".
   - Enter `5000` in the amount field and click Execute.
   - **Result:** ✅ The trade is **Allowed**! A low fee (0.1%) is applied dynamically.

4. **Step 4: The Win Moment**
   - Look at the MOI State Grid. You will see that after an accepted trade, the participant's `reputation` and `trade_count` have automatically increased. This sets them up for better protocol conditions going forward.

## Setup Instructions
1. Navigate to `backend` and run `npm install`, then `npm start`.
2. Open a separate terminal, navigate to `frontend`, run `npm install`, then `npm run dev`.
3. Open `http://localhost:5173` to view the Participant-Aware Smart DEX.
