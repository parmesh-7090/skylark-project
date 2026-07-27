import React, { useState } from 'react';
import { Sparkles, ArrowRight, Table, HelpCircle } from 'lucide-react';

function DataView({ raw, cleaned }) {
  const [boardType, setBoardType] = useState('deals');

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val || 0);
  };

  // Helper to check if raw deal value has inconsistency
  const isValueMessy = (val) => {
    if (!val) return true;
    const str = String(val);
    return str.includes('$') || str.includes(' ') || str.includes(',') || str.includes('k') || str.toLowerCase() === 'n/a';
  };

  // Helper to check if raw date is messy
  const isDateMessy = (date) => {
    if (!date) return true;
    const str = String(date).trim();
    return str.includes('/') || str.includes(' ') || str.length !== 10;
  };

  // Helper to check if raw category text is messy
  const isTextMessy = (txt) => {
    if (!txt) return true;
    const str = String(txt);
    return str !== str.trim() || str !== str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  return (
    <div>
      {/* Board Selector Tabs */}
      <div style={{display: 'flex', gap: '16px', marginBottom: '24px'}}>
        <button 
          className={`btn ${boardType === 'deals' ? 'primary' : 'secondary'}`} 
          style={{padding: '8px 20px', fontSize: '13px'}}
          onClick={() => setBoardType('deals')}
        >
          <Table size={14} /> Deals Board Data
        </button>
        <button 
          className={`btn ${boardType === 'wos' ? 'primary' : 'secondary'}`} 
          style={{padding: '8px 20px', fontSize: '13px'}}
          onClick={() => setBoardType('wos')}
        >
          <Table size={14} /> Work Orders Board Data
        </button>
      </div>

      <div className="glass-card" style={{marginBottom: '24px'}}>
        <div style={{display: 'flex', gap: '12px', alignItems: 'center'}}>
          <Sparkles size={20} style={{color: 'var(--color-secondary)'}} />
          <div>
            <h3 style={{fontSize: '15px', fontWeight: '600'}}>Cleaning Engine Rules Active</h3>
            <p style={{fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px'}}>
              Real-time filters trim whitespaces, parse custom financial multipliers (e.g., "75k" to 75,000), standardise European formats (DD/MM/YYYY) to ISO, and resolve fuzzy string linkages between boards.
            </p>
          </div>
        </div>
      </div>

      {boardType === 'deals' ? (
        <div className="split-table-container">
          {/* Raw Deals Board */}
          <div className="glass-card">
            <h3 className="chart-title" style={{color: 'var(--color-warning)', display: 'flex', gap: '8px', alignItems: 'center'}}>
              ⚠️ Raw Monday.com Deals Board
            </h3>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Deal Name</th>
                    <th>Value</th>
                    <th>Close Date</th>
                    <th>Sector</th>
                    <th>Stage</th>
                  </tr>
                </thead>
                <tbody>
                  {raw.deals?.map((d) => (
                    <tr key={d.id}>
                      <td style={{fontWeight: '500'}}>{d.name}</td>
                      <td>
                        <span className={isValueMessy(d.value) ? 'highlight-error' : ''}>
                          {d.value === null ? 'null' : String(d.value)}
                        </span>
                      </td>
                      <td>
                        <span className={isDateMessy(d.close_date) ? 'highlight-error' : ''}>
                          {d.close_date === null ? 'null' : String(d.close_date)}
                        </span>
                      </td>
                      <td>
                        <span className={isTextMessy(d.sector) ? 'highlight-error' : ''}>
                          {d.sector === null ? 'null' : String(d.sector)}
                        </span>
                      </td>
                      <td>
                        <span className={isTextMessy(d.stage) ? 'highlight-error' : ''}>
                          {d.stage === null ? 'null' : String(d.stage)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Cleaned Deals Board */}
          <div className="glass-card">
            <h3 className="chart-title" style={{color: 'var(--color-success)', display: 'flex', gap: '8px', alignItems: 'center'}}>
              ✨ Normalized Deals Dataset
            </h3>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Deal Name</th>
                    <th>Value</th>
                    <th>Close Date</th>
                    <th>Sector</th>
                    <th>Stage</th>
                  </tr>
                </thead>
                <tbody>
                  {cleaned.deals?.map((d, index) => {
                    const rawDeal = raw.deals?.[index] || {};
                    return (
                      <tr key={d.id}>
                        <td style={{fontWeight: '500'}}>{d.name}</td>
                        <td>
                          <span className={isValueMessy(rawDeal.value) ? 'highlight-fixed' : ''}>
                            {formatCurrency(d.value)}
                          </span>
                        </td>
                        <td>
                          <span className={isDateMessy(rawDeal.close_date) ? 'highlight-fixed' : ''}>
                            {d.close_date}
                          </span>
                        </td>
                        <td>
                          <span className={isTextMessy(rawDeal.sector) ? 'highlight-fixed' : ''}>
                            {d.sector}
                          </span>
                        </td>
                        <td>
                          <span className={isTextMessy(rawDeal.stage) ? 'highlight-fixed' : ''}>
                            {d.stage}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="split-table-container">
          {/* Raw Work Orders Board */}
          <div className="glass-card">
            <h3 className="chart-title" style={{color: 'var(--color-warning)', display: 'flex', gap: '8px', alignItems: 'center'}}>
              ⚠️ Raw Monday.com Work Orders
            </h3>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Order Name</th>
                    <th>Deal Reference</th>
                    <th>Status</th>
                    <th>Due Date</th>
                    <th>Ops Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {raw.work_orders?.map((wo) => (
                    <tr key={wo.id}>
                      <td style={{fontWeight: '500'}}>{wo.name}</td>
                      <td style={{color: 'var(--text-muted)'}}>{wo.deal_reference || 'null'}</td>
                      <td>
                        <span className={isTextMessy(wo.status) ? 'highlight-error' : ''}>
                          {wo.status === null ? 'null' : String(wo.status)}
                        </span>
                      </td>
                      <td>
                        <span className={isDateMessy(wo.due_date) ? 'highlight-error' : ''}>
                          {wo.due_date === null ? 'null' : String(wo.due_date)}
                        </span>
                      </td>
                      <td>
                        <span className={isValueMessy(wo.operational_cost) ? 'highlight-error' : ''}>
                          {wo.operational_cost === null ? 'null' : String(wo.operational_cost)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Cleaned Work Orders Board */}
          <div className="glass-card">
            <h3 className="chart-title" style={{color: 'var(--color-success)', display: 'flex', gap: '8px', alignItems: 'center'}}>
              ✨ Linked & Cleaned Work Orders
            </h3>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Order Name</th>
                    <th>Connected Deal Link</th>
                    <th>Status</th>
                    <th>Due Date</th>
                    <th>Ops Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {cleaned.work_orders?.map((wo, index) => {
                    const rawWO = raw.work_orders?.[index] || {};
                    return (
                      <tr key={wo.id}>
                        <td style={{fontWeight: '500'}}>{wo.name}</td>
                        <td>
                          {wo.deal_id ? (
                            <span className="highlight-fixed" style={{fontSize: '11px', display: 'inline-flex', alignItems: 'center', gap: '4px'}}>
                              🔗 Linked ID: {wo.deal_id.slice(-4)}
                            </span>
                          ) : (
                            <span className="highlight-error" style={{fontSize: '11px', textDecoration: 'none'}}>
                              ❓ Unlinked Reference
                            </span>
                          )}
                        </td>
                        <td>
                          <span className={isTextMessy(rawWO.status) ? 'highlight-fixed' : ''}>
                            {wo.status}
                          </span>
                        </td>
                        <td>
                          <span 
                            className={
                              wo.is_delayed 
                                ? 'highlight-error' 
                                : isDateMessy(rawWO.due_date) 
                                  ? 'highlight-fixed' 
                                  : ''
                            }
                            style={{textDecoration: 'none'}}
                          >
                            {wo.due_date} {wo.is_delayed && '⚠️ Overdue'}
                          </span>
                        </td>
                        <td>
                          <span className={isValueMessy(rawWO.operational_cost) ? 'highlight-fixed' : ''}>
                            {formatCurrency(wo.operational_cost)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DataView;
