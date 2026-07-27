import { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Database, 
  MessageSquare, 
  FileText, 
  Settings as SettingsIcon,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Wifi,
  WifiOff
} from 'lucide-react';
import DashboardView from './components/DashboardView';
import DataView from './components/DataView';
import ChatView from './components/ChatView';
import ReportsView from './components/ReportsView';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState({
    raw: { deals: [], work_orders: [] },
    cleaned: { deals: [], work_orders: [] },
    kpis: {},
    chart_data: {}
  });

  const [config, setConfig] = useState({
    monday_api_token: '',
    openai_api_key: '',
    gemini_api_key: '',
    demo_mode: true
  });

  const [boards, setBoards] = useState({
    deals_board: 'deals_board_1',
    wo_board: 'work_orders_board_1'
  });

  const [health, setHealth] = useState({
    status: 'healthy',
    demo_mode: true,
    monday_api_configured: false,
    openai_configured: false,
    gemini_configured: false
  });

  const backendUrl = 'http://localhost:8000';

  // Fetch data from backend
  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${backendUrl}/api/data?deals_board=${boards.deals_board}&wo_board=${boards.wo_board}`);
      if (!response.ok) {
        throw new Error('Failed to connect to local BI server.');
      }
      const json = await response.json();
      setData(json);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch health status
  const fetchHealth = async () => {
    try {
      const response = await fetch(`${backendUrl}/api/health`);
      if (response.ok) {
        const json = await response.json();
        setHealth(json);
        setConfig(prev => ({
          ...prev,
          demo_mode: json.demo_mode
        }));
      }
    } catch (err) {
      console.warn('Backend server is not running yet.');
    }
  };

  useEffect(() => {
    fetchHealth();
    fetchData();
  }, [boards]);

  // Handle configuration update
  const handleSaveConfig = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${backendUrl}/api/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });
      if (response.ok) {
        const json = await response.json();
        alert('Configuration saved successfully!');
        fetchHealth();
        fetchData();
      } else {
        alert('Failed to save configuration');
      }
    } catch (err) {
      alert('Error connecting to backend server');
    }
  };

  const handleConfigChange = (key, val) => {
    setConfig(prev => ({
      ...prev,
      [key]: val
    }));
  };

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div>
          <div className="logo-container">
            <div className="logo-icon">F</div>
            <div className="logo-text">FounderAI</div>
          </div>
          
          <nav>
            <ul className="nav-links">
              <li 
                className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
                onClick={() => setActiveTab('dashboard')}
              >
                <LayoutDashboard size={18} />
                Dashboard
              </li>
              <li 
                className={`nav-item ${activeTab === 'dataview' ? 'active' : ''}`}
                onClick={() => setActiveTab('dataview')}
              >
                <Database size={18} />
                Data Cleansing
              </li>
              <li 
                className={`nav-item ${activeTab === 'chat' ? 'active' : ''}`}
                onClick={() => setActiveTab('chat')}
              >
                <MessageSquare size={18} />
                AI Chat Agent
              </li>
              <li 
                className={`nav-item ${activeTab === 'reports' ? 'active' : ''}`}
                onClick={() => setActiveTab('reports')}
              >
                <FileText size={18} />
                Leadership Reports
              </li>
              <li 
                className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
                onClick={() => setActiveTab('settings')}
              >
                <SettingsIcon size={18} />
                Settings
              </li>
            </ul>
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="connection-status">
            <div>BI Server Status:</div>
            {error ? (
              <span className="status-badge demo" style={{backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.2)'}}>
                <WifiOff size={12} /> Offline
              </span>
            ) : (
              <span className="status-badge live">
                <Wifi size={12} /> Connected
              </span>
            )}
          </div>
          <div className="connection-mode">
            Mode:
            {health.demo_mode ? (
              <span className="status-badge demo">Simulation Mode</span>
            ) : (
              <span className="status-badge live">Live Integration</span>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <main className="main-content">
        <header className="header">
          <div className="title-section">
            <h1>
              {activeTab === 'dashboard' && 'Executive BI Dashboard'}
              {activeTab === 'dataview' && 'Data Cleaning Engine'}
              {activeTab === 'chat' && 'AI Analytics Consultant'}
              {activeTab === 'reports' && 'Leadership Reports'}
              {activeTab === 'settings' && 'Systems Configuration'}
            </h1>
            <p>
              {activeTab === 'dashboard' && 'Real-time performance metrics and pipelines summaries.'}
              {activeTab === 'dataview' && 'Cleaned data compared side-by-side with original messy boards.'}
              {activeTab === 'chat' && 'Ask natural language questions about deals, costs, and delays.'}
              {activeTab === 'reports' && 'Review and print business health summaries and actionable items.'}
              {activeTab === 'settings' && 'Manage API connection keys and board identifiers.'}
            </p>
          </div>

          <div style={{display: 'flex', gap: '12px', alignItems: 'center'}}>
            <button 
              className="btn secondary" 
              onClick={fetchData} 
              style={{padding: '8px 16px', fontSize: '13px'}}
              disabled={loading}
            >
              <RefreshCw size={14} className={loading ? 'spin-anim' : ''} /> Refresh Data
            </button>
          </div>
        </header>

        {/* Global Loading / Error State banners */}
        {loading && activeTab !== 'chat' && (
          <div className="glass-card" style={{display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px'}}>
            <div style={{textAlign: 'center'}}>
              <RefreshCw size={40} className="spin-anim" style={{color: 'var(--color-primary)', marginBottom: '16px'}} />
              <p>Re-calculating BI metrics and cleaning data...</p>
            </div>
          </div>
        )}

        {error && !loading && activeTab !== 'settings' && (
          <div className="glass-card" style={{borderColor: 'rgba(239, 68, 68, 0.3)', marginBottom: '24px'}}>
            <div style={{display: 'flex', gap: '16px', alignItems: 'center'}}>
              <AlertTriangle size={24} style={{color: 'var(--color-danger)'}} />
              <div>
                <h3 style={{color: 'var(--color-danger)', fontSize: '15px', fontWeight: '600'}}>BI Server Connection Error</h3>
                <p style={{color: 'var(--text-muted)', fontSize: '13px', marginTop: '4px'}}>
                  Please ensure your FastAPI backend is running by executing: <code>python -m uvicorn app.main:app --reload</code> inside the <code>backend/</code> directory.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab content rendering */}
        {(!loading || activeTab === 'chat') && !error && (
          <>
            {activeTab === 'dashboard' && (
              <DashboardView kpis={data.kpis} chartData={data.chart_data} />
            )}
            
            {activeTab === 'dataview' && (
              <DataView raw={data.raw} cleaned={data.cleaned} />
            )}
            
            {activeTab === 'chat' && (
              <ChatView backendUrl={backendUrl} boards={boards} kpis={data.kpis} chartData={data.chart_data} />
            )}
            
            {activeTab === 'reports' && (
              <ReportsView backendUrl={backendUrl} boards={boards} />
            )}
          </>
        )}

        {/* Settings view is always available even on error */}
        {activeTab === 'settings' && (
          <div className="glass-card">
            <h2 style={{fontFamily: 'var(--font-heading)', fontSize: '18px', marginBottom: '20px'}}>API Integration & Secrets</h2>
            <form onSubmit={handleSaveConfig} className="settings-grid">
              <div className="form-group">
                <label>Monday.com API Token</label>
                <input 
                  type="password" 
                  value={config.monday_api_token} 
                  onChange={(e) => handleConfigChange('monday_api_token', e.target.value)} 
                  placeholder="Paste your Monday.com GraphQL API key (leave blank for Simulation)" 
                />
              </div>

              <div className="form-group">
                <label>OpenAI API Key</label>
                <input 
                  type="password" 
                  value={config.openai_api_key} 
                  onChange={(e) => handleConfigChange('openai_api_key', e.target.value)} 
                  placeholder="sk-..." 
                />
              </div>

              <div className="form-group">
                <label>Google Gemini API Key</label>
                <input 
                  type="password" 
                  value={config.gemini_api_key} 
                  onChange={(e) => handleConfigChange('gemini_api_key', e.target.value)} 
                  placeholder="AIzaSy..." 
                />
              </div>

              <div className="form-group">
                <label>Monday Deals Board ID</label>
                <input 
                  type="text" 
                  value={boards.deals_board} 
                  onChange={(e) => setBoards(prev => ({ ...prev, deals_board: e.target.value }))} 
                  placeholder="e.g. 123456789" 
                />
              </div>

              <div className="form-group">
                <label>Monday Work Orders Board ID</label>
                <input 
                  type="text" 
                  value={boards.wo_board} 
                  onChange={(e) => setBoards(prev => ({ ...prev, wo_board: e.target.value }))} 
                  placeholder="e.g. 987654321" 
                />
              </div>

              <div className="form-group" style={{marginTop: '10px'}}>
                <label className="checkbox-group">
                  <input 
                    type="checkbox" 
                    checked={config.demo_mode} 
                    onChange={(e) => handleConfigChange('demo_mode', e.target.checked)} 
                  />
                  <span>Force Simulation / Demo Mode (loads rich mock datasets)</span>
                </label>
              </div>

              <div style={{marginTop: '20px'}}>
                <button type="submit" className="btn primary">Save Changes</button>
              </div>
            </form>
          </div>
        )}
      </main>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .spin-anim {
          animation: spin 1.5s linear infinite;
        }
      `}</style>
    </div>
  );
}

export default App;
