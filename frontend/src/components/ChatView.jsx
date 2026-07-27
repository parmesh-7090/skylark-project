import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, MessageSquare, AlertCircle } from 'lucide-react';

function ChatView({ backendUrl, boards, kpis, chartData }) {
  const [messages, setMessages] = useState([
    {
      sender: 'agent',
      text: "### 👋 Welcome to FounderAI\n\nI am your Business Intelligence Agent. I have connected to your Monday.com board data and normalized all records.\n\n**Ask me anything, for example:**\n- *'What is our total closed won revenue?'*\n- *'Which work orders are currently delayed?'*\n- *'Show me the sales distribution by sector.'*\n- *'Explain what data cleaning steps were performed.'*"
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  // Scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Dynamic Heuristic Markdown Parser
  const parseMarkdown = (text) => {
    if (!text) return '';
    
    let html = text;
    
    // 1. Escape HTML to prevent injection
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
        // Skip separator rows like | :--- | :---: |
        if (line.includes('---') || line.includes(':---')) {
          continue;
        }
        
        inTable = true;
        const cols = line.split('|').map(c => c.trim()).filter((c, idx, arr) => idx > 0 && idx < arr.length - 1);
        tableRows.push(cols);
      } else {
        if (inTable) {
          // Compile table
          let tableHtml = '<div class="table-wrapper"><table><thead><tr>';
          // Header row
          tableRows[0].forEach(h => {
            tableHtml += `<th>${h}</th>`;
          });
          tableHtml += '</tr></thead><tbody>';
          
          // Body rows
          for (let r = 1; r < tableRows.length; r++) {
            tableHtml += 'tr' + (r % 2 === 0 ? ' class="alt"' : '') + '>';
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
    
    // Catch table at the end of text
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

    // 4. Headers (### and ## and #)
    html = html.replace(/^###\s*(.*)$/gm, '<h3>$1</h3>');
    html = html.replace(/^##\s*(.*)$/gm, '<h2>$1</h2>');
    html = html.replace(/^#\s*(.*)$/gm, '<h1>$1</h1>');

    // 5. Bold & Italic
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    html = html.replace(/`(.*?)`/g, '<code>$1</code>');

    // 6. Bullet Lists
    // Group adjacent list items
    const listLines = html.split('\n');
    let inList = false;
    let listLinesResult = [];
    
    for (let i = 0; i < listLines.length; i++) {
      const line = listLines[i].trim();
      if (line.startsWith('- ') || line.startsWith('* ')) {
        if (!inList) {
          listLinesResult.push('<ul>');
          inList = true;
        }
        listLinesResult.push(`<li>${line.substring(2)}</li>`);
      } else {
        if (inList) {
          listLinesResult.push('</ul>');
          inList = false;
        }
        listLinesResult.push(listLines[i]);
      }
    }
    if (inList) {
      listLinesResult.push('</ul>');
    }
    html = listLinesResult.join('\n');

    // Convert newlines to breaks (except within tags)
    html = html.replace(/\n/g, '<br />');

    return html;
  };

  const handleSend = async (textToSend) => {
    const messageText = textToSend || input;
    if (!messageText.trim()) return;

    // Add user message to history
    setMessages(prev => [...prev, { sender: 'user', text: messageText }]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const response = await fetch(`${backendUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: messageText,
          deals_board: boards.deals_board,
          wo_board: boards.wo_board
        })
      });

      if (!response.ok) {
        throw new Error('Failed to get answer from AI Service');
      }

      const json = await response.json();
      setMessages(prev => [...prev, { sender: 'agent', text: json.response }]);
    } catch (err) {
      setMessages(prev => [
        ...prev, 
        { 
          sender: 'agent', 
          text: `### ❌ Connection Error\n\nI was unable to contact the local AI service. Please ensure the backend is running at ${backendUrl}.` 
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = [
    "What is our total closed won revenue?",
    "Which work orders are currently delayed?",
    "Show me the sector performance value.",
    "Explain what data cleaning was done."
  ];

  return (
    <div className="chat-container">
      {/* Chat History Panel */}
      <div className="glass-card chat-history">
        {messages.map((m, idx) => (
          <div key={idx} className={`chat-bubble ${m.sender}`}>
            {m.sender === 'agent' ? (
              <div 
                dangerouslySetInnerHTML={{ __html: parseMarkdown(m.text) }} 
              />
            ) : (
              <div>{m.text}</div>
            )}
          </div>
        ))}
        {loading && (
          <div className="chat-bubble agent" style={{display: 'flex', gap: '8px', alignItems: 'center'}}>
            <Sparkles size={16} className="spin-anim" style={{color: 'var(--color-primary)'}} />
            <span>Consulting BI database & generating insights...</span>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Suggested Prompt Chips */}
      <div className="chat-suggestions">
        {suggestions.map((s, idx) => (
          <div key={idx} className="chip" onClick={() => handleSend(s)}>
            {s}
          </div>
        ))}
      </div>

      {/* Input Form Bar */}
      <div className="chat-input-bar">
        <input 
          type="text" 
          placeholder="Ask a question about deals pipeline, costs, margins, or operations..." 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          disabled={loading}
        />
        <button 
          className="chat-send-btn" 
          onClick={() => handleSend()}
          disabled={loading || !input.trim()}
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}

export default ChatView;
