import React, { useState } from 'react';
import { FileText, Printer, RefreshCw, AlertCircle } from 'lucide-react';

function ReportsView({ backendUrl, boards }) {
  const [report, setReport] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Dynamic Heuristic Markdown Parser
  const parseMarkdown = (text) => {
    if (!text) return '';
    
    let html = text;
    
    // 1. Escape HTML
    html = html
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
      
    // 2. Parse Blockquotes
    html = html.replace(/^&gt;\s*(.*)$/gm, '<blockquote>$1</blockquote>');

    // 3. Parse Tables
    const lines = html.split('\n');
    let inTable = false;
    let tableRows = [];
    let newLines = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line.startsWith('|') && line.endsWith('|')) {
        if (line.includes('---') || line.includes(':---')) {
          continue;
        }
        inTable = true;
        const cols = line.split('|').map(c => c.trim()).filter((c, idx, arr) => idx > 0 && idx < arr.length - 1);
        tableRows.push(cols);
      } else {
        if (inTable) {
          let tableHtml = '<div class="table-wrapper"><table><thead><tr>';
          tableRows[0].forEach(h => {
            tableHtml += `<th>${h}</th>`;
          });
          tableHtml += '</tr></thead><tbody>';
          
          for (let r = 1; r < tableRows.length; r++) {
            tableHtml += '<tr>';
            tableRows[r].forEach(c => {
              tableHtml += `<td>${c}</td>`;
            });
            tableHtml += '</tr>';
          }
          tableHtml += '</tbody></table></div>';
          newLines.push(tableHtml);
          inTable = false;
          tableRows = [];
        }
        newLines.push(lines[i]);
      }
    }
    
    if (inTable && tableRows.length > 0) {
      let tableHtml = '<div class="table-wrapper"><table><thead><tr>';
      tableRows[0].forEach(h => {
        tableHtml += `<th>${h}</th>`;
      });
      tableHtml += '</tr></thead><tbody>';
      for (let r = 1; r < tableRows.length; r++) {
        tableHtml += '<tr>';
        tableRows[r].forEach(c => {
          tableHtml += `<td>${c}</td>`;
        });
        tableHtml += '</tr>';
      }
      tableHtml += '</tbody></table></div>';
      newLines.push(tableHtml);
    }

    html = newLines.join('\n');

    // 4. Headers
    html = html.replace(/^###\s*(.*)$/gm, '<h3>$1</h3>');
    html = html.replace(/^##\s*(.*)$/gm, '<h2>$1</h2>');
    html = html.replace(/^#\s*(.*)$/gm, '<h1>$1</h1>');

    // 5. Bold & Italic & Code
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    html = html.replace(/`(.*?)`/g, '<code>$1</code>');

    // 6. Bullet Lists
    const listLines = html.split('\n');
    let inList = false;
    let listLinesResult = [];
    
    for (let i = 0; i < listLines.length; i++) {
      const line = listLines[i].trim();
      if (line.startsWith('1. ')) {
        if (!inList) {
          listLinesResult.push('<ol>');
          inList = 'ol';
        }
        listLinesResult.push(`<li>${line.substring(3)}</li>`);
      } else if (line.startsWith('- ') || line.startsWith('* ')) {
        if (!inList) {
          listLinesResult.push('<ul>');
          inList = 'ul';
        }
        listLinesResult.push(`<li>${line.substring(2)}</li>`);
      } else {
        if (inList) {
          listLinesResult.push(inList === 'ol' ? '</ol>' : '</ul>');
          inList = false;
        }
        listLinesResult.push(listLines[i]);
      }
    }
    if (inList) {
      listLinesResult.push(inList === 'ol' ? '</ol>' : '</ul>');
    }
    html = listLinesResult.join('\n');

    // Convert newlines to breaks
    html = html.replace(/\n/g, '<br />');

    return html;
  };

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${backendUrl}/api/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deals_board: boards.deals_board,
          wo_board: boards.wo_board
        })
      });

      if (!response.ok) {
        throw new Error('Failed to compile report from server.');
      }

      const json = await response.json();
      setReport(json.report);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div>
      {/* Action Header bar */}
      <div style={{display: 'flex', justifyContent: 'center', gap: '16px', marginBottom: '32px'}}>
        <button className="btn primary" onClick={handleGenerate} disabled={loading}>
          {loading ? (
            <>
              <RefreshCw size={16} className="spin-anim" /> Generating...
            </>
          ) : (
            <>
              <FileText size={16} /> Compile Executive Report
            </>
          )}
        </button>

        {report && (
          <button className="btn secondary" onClick={handlePrint}>
            <Printer size={16} /> Print / Export PDF
          </button>
        )}
      </div>

      {error && (
        <div className="glass-card" style={{borderColor: 'rgba(239, 68, 68, 0.3)', maxWidth: '800px', margin: '0 auto'}}>
          <div style={{display: 'flex', gap: '12px', alignItems: 'center'}}>
            <AlertCircle size={20} style={{color: 'var(--color-danger)'}} />
            <span style={{color: 'var(--color-danger)'}}>{error}</span>
          </div>
        </div>
      )}

      {/* Report Sheet Layout */}
      {report ? (
        <div className="report-paper-view" id="printable-report">
          <div dangerouslySetInnerHTML={{ __html: parseMarkdown(report) }} />
        </div>
      ) : (
        !loading && (
          <div className="glass-card" style={{textAlign: 'center', padding: '60px 40px', maxWidth: '800px', margin: '0 auto'}}>
            <FileText size={48} style={{color: 'var(--text-muted)', marginBottom: '16px', opacity: 0.5}} />
            <h3 style={{fontSize: '16px', fontWeight: '600', marginBottom: '8px'}}>No Active Report Compiled</h3>
            <p style={{fontSize: '13px', color: 'var(--text-muted)', maxWidth: '400px', margin: '0 auto 20px auto'}}>
              Trigger the BI engine to perform full multi-board aggregations, assess operational risks, and generate strategic recommendations.
            </p>
            <button className="btn primary" onClick={handleGenerate}>Compile Report Now</button>
          </div>
        )
      )}

      {loading && (
        <div className="glass-card" style={{textAlign: 'center', padding: '60px 40px', maxWidth: '800px', margin: '0 auto'}}>
          <RefreshCw size={36} className="spin-anim" style={{color: 'var(--color-primary)', marginBottom: '16px'}} />
          <h3 style={{fontSize: '15px', fontWeight: '600'}}>Compiling Board Metrics...</h3>
          <p style={{fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px'}}>
            This will take less than 5 seconds.
          </p>
        </div>
      )}
    </div>
  );
}

export default ReportsView;
