import { useState, useEffect } from 'react';
import { ArrowRight, AlertTriangle, CheckCircle, Activity, ShieldAlert, Cpu } from 'lucide-react';
import './index.css';

function App() {
  const [selectedUser, setSelectedUser] = useState('low_rep_user');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [userState, setUserState] = useState(null);
  const [logs, setLogs] = useState([
    { time: new Date().toLocaleTimeString(), type: 'info', message: 'System Initialized. Connected to MOI Voyage Testnet.' }
  ]);
  const [tradeResult, setTradeResult] = useState(null);

  const addLog = (type, message) => {
    setLogs(prev => [...prev, { time: new Date().toLocaleTimeString(), type, message }]);
  };

  const fetchUserState = async (userId) => {
    try {
      addLog('info', `[MOI Provider] Reading Logic State for participant: ${userId}`);
      const response = await fetch(`http://localhost:3001/api/user/${userId}`);
      const data = await response.json();
      setUserState(data.user);
      addLog('success', `[State Fetched] Found Address: ${data.user.address.slice(0, 10)}...`);
    } catch (err) {
      addLog('error', 'Failed to connect to Voyage Node');
    }
  };

  useEffect(() => {
    setTradeResult(null);
    fetchUserState(selectedUser);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedUser]);

  const handleTrade = async () => {
    if (!amount || isNaN(amount) || amount <= 0) return;
    
    setLoading(true);
    setTradeResult(null);
    addLog('info', '=======================');
    addLog('info', `[Tx Signer] Preparing Trade for ${amount} ₹`);
    addLog('info', `[MOI Network] Invoking ExecuteTrade() on SmartDEX.coco...`);

    try {
      const resp = await fetch('http://localhost:3001/api/trade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: selectedUser, amountStr: amount })
      });
      const data = await resp.json();

      setTimeout(() => { // Small delay for UX REALNESS
        if (!data.success) {
          setTradeResult({ type: 'error', message: data.reason });
          addLog('error', `[Reverted] ${data.reason}`);
          if (data.txHash) {
             addLog('tx', `[Tx Hash] ${data.txHash}`);
          }
        } else {
          setTradeResult({ 
            type: 'success', 
            message: `Trade Successful! Applied ${data.feePercent}% fee. Expected Output: ${data.received} TOKEN_B.` 
          });
          setUserState(prev => ({
            ...prev,
            trade_count: data.newState.trade_count,
            reputation: data.newState.reputation,
            balances: data.newState.balances
          }));
          addLog('tx', `[Tx Hash] ${data.txHash}`);
          addLog('success', `[Confirmed] Reputation increased to ${data.newState.reputation}`);
        }
        setLoading(false);
      }, 800);

    } catch (err) {
      addLog('error', 'Network error during Execution.');
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="header-title">
        <h1>Participant-Aware Smart DEX</h1>
        <p>Built with Cocolang on MOI Voyage Testnet</p>
      </div>

      <div className="glass-panel">
        <div className="panel-header">
          <Activity size={20} />
          Trading Interface
        </div>

        <div className="user-tabs">
          <button 
            className={`tab-btn ${selectedUser === 'low_rep_user' ? 'active low' : ''}`}
            onClick={() => setSelectedUser('low_rep_user')}
          >
            Low Reputation User
          </button>
          <button 
            className={`tab-btn ${selectedUser === 'high_rep_user' ? 'active high' : ''}`}
            onClick={() => setSelectedUser('high_rep_user')}
          >
            High Reputation User
          </button>
        </div>

        {userState && (
          <div className="state-grid">
            <div className="state-card">
              <span className="state-label">MOI Reputation</span>
              <span className="state-value reputation">{userState.reputation}</span>
            </div>
            <div className="state-card">
              <span className="state-label">Trade Count</span>
              <span className="state-value">{userState.trade_count}</span>
            </div>
            <div className="state-card">
              <span className="state-label">TOKEN_A Balance</span>
              <span className="state-value balance">{Math.floor(userState.balances.TOKEN_A)}</span>
            </div>
            <div className="state-card">
              <span className="state-label">TOKEN_B Balance</span>
              <span className="state-value balance">{Math.floor(userState.balances.TOKEN_B)}</span>
            </div>
          </div>
        )}

        <div className="input-group">
          <label className="input-label">Trade Amount (TOKEN_A)</label>
          <input 
            type="number" 
            className="amount-input" 
            placeholder="e.g. 500 or 5000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>

        <button 
          className="execute-btn"
          onClick={handleTrade}
          disabled={loading || !amount}
        >
          {loading ? 'Simulating MOI ISM...' : 'Execute Trade'} 
          {!loading && <ArrowRight size={18} />}
        </button>

        {tradeResult && (
          <div className={`status-banner ${tradeResult.type}`}>
            {tradeResult.type === 'error' ? <ShieldAlert size={24} /> : <CheckCircle size={24} />}
            <div>
              <strong>{tradeResult.type === 'error' ? 'Transaction Failed' : 'Transaction Success'}</strong>
              <p>{tradeResult.message}</p>
            </div>
          </div>
        )}
      </div>

      <div className="glass-panel">
        <div className="panel-header">
          <Cpu size={20} />
          Voyage Explorer Logs
        </div>
        <div className="console-box">
          {logs.map((log, i) => (
            <div key={i} className="log-entry">
              <span className="log-time">[{log.time}]</span>
              <span className={`log-${log.type}`}>{log.message}</span>
            </div>
          ))}
          {/* Empty element to keep scrolled to bottom if needed*/}
          <div style={{ float:"left", clear: "both" }} />
        </div>
      </div>
    </div>
  );
}

export default App;
