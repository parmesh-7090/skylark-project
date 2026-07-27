import React from 'react';
import { 
  DollarSign, 
  Briefcase, 
  TrendingUp, 
  Clock, 
  Users, 
  AlertTriangle 
} from 'lucide-react';

function DashboardView({ kpis, chartData }) {
  // Format numbers to currency
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val || 0);
  };

  // Find max pipeline value to scale chart rows
  const maxStageValue = chartData.pipeline_by_stage 
    ? Math.max(...chartData.pipeline_by_stage.map(s => s.value), 1) 
    : 1;

  // Find max sector value to scale sector rows
  const maxSectorValue = chartData.sector_performance 
    ? Math.max(...chartData.sector_performance.map(s => s.value), 1) 
    : 1;

  // Calculate project completion percentage
  const totalTasks = kpis.total_work_orders_count || 0;
  const completedTasksCount = chartData.work_orders_by_status
    ? (chartData.work_orders_by_status.find(s => s.status === 'Completed')?.count || 0)
    : 0;
  const completionPercentage = totalTasks > 0 ? Math.round((completedTasksCount / totalTasks) * 100) : 0;
  
  // Calculate dash offset for circle svg progress (radius = 60, circumference = 376.8)
  const strokeDashoffset = 376.8 - (376.8 * completionPercentage) / 100;

  return (
    <div>
      {/* Metrics Row */}
      <section className="metrics-grid">
        <div className="glass-card kpi-card">
          <div className="kpi-header">
            <span>Total Pipeline</span>
            <Briefcase size={16} style={{color: 'var(--color-primary)'}} />
          </div>
          <div className="kpi-value">{formatCurrency(kpis.total_pipeline_value)}</div>
          <div className="kpi-footer" style={{color: 'var(--text-muted)'}}>
            Active Contracts: <strong>{kpis.total_deals_count}</strong>
          </div>
        </div>

        <div className="glass-card kpi-card">
          <div className="kpi-header">
            <span>Closed Won Revenue</span>
            <TrendingUp size={16} style={{color: 'var(--color-success)'}} />
          </div>
          <div className="kpi-value" style={{background: 'linear-gradient(to right, #34D399, #6EE7B7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'}}>
            {formatCurrency(kpis.total_revenue_won)}
          </div>
          <div className="kpi-footer" style={{color: 'var(--text-muted)'}}>
            Estimated Margin: <strong style={{color: 'var(--color-success)'}}>{kpis.net_profit_margin_won?.toFixed(1)}%</strong>
          </div>
        </div>

        <div className="glass-card kpi-card">
          <div className="kpi-header">
            <span>Operational Expenses</span>
            <DollarSign size={16} style={{color: 'var(--color-secondary)'}} />
          </div>
          <div className="kpi-value">{formatCurrency(kpis.total_operational_cost)}</div>
          <div className="kpi-footer" style={{color: 'var(--text-muted)'}}>
            Across <strong>{kpis.total_work_orders_count}</strong> Delivery Orders
          </div>
        </div>

        <div className="glass-card kpi-card" style={{borderLeftColor: kpis.delayed_work_orders_count > 0 ? 'var(--color-danger)' : 'var(--border-muted)'}}>
          <div className="kpi-header">
            <span>Project Delays</span>
            <Clock size={16} style={{color: kpis.delayed_work_orders_count > 0 ? 'var(--color-danger)' : 'var(--text-muted)'}} />
          </div>
          <div className="kpi-value" style={{color: kpis.delayed_work_orders_count > 0 ? 'var(--color-danger)' : 'var(--text-main)'}}>
            {kpis.delayed_work_orders_count}
          </div>
          <div className="kpi-footer" style={{color: 'var(--text-muted)'}}>
            Overall Delay Rate: <strong style={{color: kpis.delayed_work_orders_count > 0 ? 'var(--color-danger)' : 'inherit'}}>{kpis.delayed_work_orders_percentage?.toFixed(1)}%</strong>
          </div>
        </div>
      </section>

      {/* Visual Analytics Sections */}
      <section className="charts-grid">
        {/* Deal Pipeline Graph */}
        <div className="glass-card">
          <div className="chart-header">
            <h3 className="chart-title">Sales Pipeline Stage Value</h3>
            <span style={{fontSize: '12px', color: 'var(--text-muted)'}}>GraphQL Boards Data</span>
          </div>
          <div className="bar-chart-container">
            {chartData.pipeline_by_stage?.map((item) => {
              const widthPercentage = (item.value / maxStageValue) * 100;
              return (
                <div className="chart-row" key={item.stage}>
                  <div className="chart-row-label">{item.stage}</div>
                  <div className="chart-bar-wrapper">
                    <div className="chart-bar" style={{width: `${widthPercentage}%`}}></div>
                  </div>
                  <div className="chart-row-value">
                    {formatCurrency(item.value)}
                    <span style={{fontSize: '10px', color: 'var(--text-muted)', marginLeft: '6px'}}>({item.count})</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Operational Completion Progress Circle */}
        <div className="glass-card">
          <div className="chart-header">
            <h3 className="chart-title">Project Delivery Completion</h3>
          </div>
          <div className="progress-ring-container">
            <div className="progress-ring">
              <svg>
                <circle className="progress-ring-bg" cx="70" cy="70" r="60" />
                <circle 
                  className="progress-ring-fg" 
                  cx="70" 
                  cy="70" 
                  r="60" 
                  style={{
                    strokeDashoffset: strokeDashoffset,
                    stroke: completionPercentage > 75 ? 'var(--color-success)' : completionPercentage > 40 ? 'var(--color-secondary)' : 'var(--color-warning)'
                  }} 
                />
              </svg>
              <div className="progress-ring-value">{completionPercentage}%</div>
            </div>
            <div className="progress-legend">
              <div className="legend-item">
                <span className="legend-color" style={{backgroundColor: 'var(--color-success)'}}></span>
                <span>Active Tasks ({kpis.total_work_orders_count - kpis.delayed_work_orders_count})</span>
              </div>
              <div className="legend-item">
                <span className="legend-color" style={{backgroundColor: 'var(--color-danger)'}}></span>
                <span>Delayed ({kpis.delayed_work_orders_count})</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="charts-grid" style={{gridTemplateColumns: '1fr 1fr'}}>
        {/* Sector Performance Margins */}
        <div className="glass-card">
          <div className="chart-header">
            <h3 className="chart-title">Segment Performance & Margins</h3>
          </div>
          <div className="bar-chart-container" style={{height: 'auto', gap: '20px'}}>
            {chartData.sector_performance?.map((sector) => {
              const widthPercentage = (sector.value / maxSectorValue) * 100;
              return (
                <div key={sector.sector} style={{display: 'flex', flexDirection: 'column', gap: '6px'}}>
                  <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '12px'}}>
                    <span style={{fontWeight: '600'}}>{sector.sector}</span>
                    <span>
                      Pipeline: <strong>{formatCurrency(sector.value)}</strong> | Margin:{' '}
                      <strong style={{color: sector.margin_percentage > 70 ? 'var(--color-success)' : 'var(--color-warning)'}}>
                        {sector.margin_percentage?.toFixed(1)}%
                      </strong>
                    </span>
                  </div>
                  <div className="chart-bar-wrapper" style={{height: '8px'}}>
                    <div 
                      className="chart-bar" 
                      style={{
                        width: `${widthPercentage}%`,
                        background: `linear-gradient(90deg, var(--color-primary), var(--color-secondary))`
                      }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Operational Resource Allocation */}
        <div className="glass-card">
          <div className="chart-header">
            <h3 className="chart-title">Resource Allocation Load</h3>
          </div>
          <div className="table-wrapper" style={{marginTop: '0'}}>
            <table>
              <thead>
                <tr>
                  <th>Owner</th>
                  <th style={{textAlign: 'center'}}>Active Orders</th>
                  <th style={{textAlign: 'center'}}>Overdue</th>
                  <th style={{textAlign: 'right'}}>Ops Cost</th>
                </tr>
              </thead>
              <tbody>
                {chartData.team_performance?.map((member) => (
                  <tr key={member.assigned_to}>
                    <td>
                      <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                        <div style={{
                          width: '24px', 
                          height: '24px', 
                          borderRadius: '50%', 
                          backgroundColor: 'rgba(168, 85, 247, 0.1)', 
                          color: 'var(--color-primary)', 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          fontSize: '11px',
                          fontWeight: '600'
                        }}>
                          {member.assigned_to[0]}
                        </div>
                        {member.assigned_to}
                      </div>
                    </td>
                    <td style={{textAlign: 'center', fontWeight: '600'}}>{member.work_orders_count}</td>
                    <td style={{textAlign: 'center'}}>
                      <span className={member.delayed_count > 0 ? 'highlight-error' : ''} style={{textDecoration: 'none', padding: '1px 6px', fontSize: '11px'}}>
                        {member.delayed_count}
                      </span>
                    </td>
                    <td style={{textAlign: 'right', fontWeight: '500'}}>{formatCurrency(member.total_operational_cost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}

export default DashboardView;
