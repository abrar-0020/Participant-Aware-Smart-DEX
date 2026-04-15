const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const crypto = require('crypto');

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Simulated Participant State on MOI Voyage Testnet
const moiState = {
    "low_rep_user": {
        reputation: 25,
        trade_count: 5,
        address: "0xLowReputationAddress999",
        balances: {
            "TOKEN_A": 1000,
            "TOKEN_B": 500
        }
    },
    "high_rep_user": {
        reputation: 85,
        trade_count: 142,
        address: "0xHighReputationAddress777",
        balances: {
            "TOKEN_A": 5000,
            "TOKEN_B": 2000
        }
    }
};

const DEX_LIQUIDITY = {
    "TOKEN_A": 100000,
    "TOKEN_B": 100000
};

// --- MOI Usage Simulation Helpers ---
function generateTxHash() {
    return "0x" + crypto.randomBytes(32).toString('hex');
}

function logMoiInteraction(action, details) {
    console.log(`\n[MOI Voyage Testnet] => ${action}`);
    console.log(JSON.stringify(details, null, 2));
}

// API: Get User State (Simulates Provider / Logic Read)
app.get('/api/user/:id', (req, res) => {
    const userId = req.params.id;
    const user = moiState[userId];

    if (!user) {
        return res.status(404).json({ error: "User not found" });
    }

    logMoiInteraction("Logic Read: GetParticipant()", {
        target: "SmartDEX.coco",
        sender: user.address,
        returnedState: { reputation: user.reputation, trade_count: user.trade_count }
    });

    res.json({
        user,
        dexLiquidity: DEX_LIQUIDITY
    });
});

// API: Execute Trade (Simulates Logic Invoke / Write)
app.post('/api/trade', (req, res) => {
    const { userId, amountStr } = req.body;
    let amount = parseInt(amountStr);

    if (isNaN(amount) || amount <= 0) {
        return res.status(400).json({ error: "Invalid amount" });
    }

    const user = moiState[userId];
    if (!user) {
        return res.status(404).json({ error: "User not found" });
    }

    logMoiInteraction("Logic Invoke: ExecuteTrade()", {
        target: "SmartDEX.coco",
        sender: user.address,
        arguments: { amount }
    });

    // Smart Contract Rules Simulation
    let feePercent = 0.3; // Normal fee
    let status = "success";
    let rejectionReason = null;

    if (user.reputation < 30) {
        feePercent = 0.7; // High fee
        if (amount > 1000) {
            status = "rejected";
            rejectionReason = "Rejected: max trade exceeded";
        } else if (user.reputation < 20) {
            status = "rejected";
            rejectionReason = "Rejected: reputation too low";
        }
    } else if (user.reputation > 70) {
        feePercent = 0.1; // Low fee
    }

    if (status === "rejected") {
        logMoiInteraction("Logic Execution Result", { status: "REVERTED", reason: rejectionReason });
        return res.json({ 
            success: false, 
            feePercent: null, 
            reason: rejectionReason,
            txHash: generateTxHash() // even failed txs can have hashes
        });
    }

    // Trade Success Execution
    // For simplicity, Token_A -> Token_B swap (1:1 standard rate minus fee)
    if (user.balances["TOKEN_A"] < amount) {
        return res.status(400).json({ error: "Insufficient Token_A balance" });
    }

    const feeAmount = amount * (feePercent / 100);
    const amountAfterFee = amount - feeAmount;

    // Mutate state locally to match AMM behavior
    user.balances["TOKEN_A"] -= amount;
    user.balances["TOKEN_B"] += amountAfterFee;
    
    // MOI State Increment
    user.trade_count += 1;
    user.reputation += 5;

    const txHash = generateTxHash();

    logMoiInteraction("Logic Execution Result", { 
        status: "SUCCESS", 
        txHash,
        mutatedState: {
            new_reputation: user.reputation,
            new_trade_count: user.trade_count
        }
    });

    res.json({
        success: true,
        feePercent: feePercent,
        feeAmount: feeAmount,
        received: amountAfterFee,
        txHash: txHash,
        newState: {
            reputation: user.reputation,
            trade_count: user.trade_count,
            balances: user.balances
        }
    });
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Backend simulating MOI Voyage Testnet running on port ${PORT}`);
});
