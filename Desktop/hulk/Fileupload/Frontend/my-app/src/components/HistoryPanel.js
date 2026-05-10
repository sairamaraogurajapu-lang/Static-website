const HistoryPanel = ({ history, onClear }) => {
  if (history.length === 0) {
    return (
      <div className="history-empty">
        <div className="history-empty-icon">📂</div>
        <p>No downloads yet. Process and download a file to see history here.</p>
      </div>
    );
  }

  return (
    <div className="history-list">
      <div className="history-header-row">
        <span>{history.length} download{history.length > 1 ? "s" : ""}</span>
        <button className="clear-btn" onClick={onClear}>🗑 Clear History</button>
      </div>
      {history.map((item, i) => (
        <div key={i} className="history-item">
          <div className="history-item-icon">📄</div>
          <div className="history-item-info">
            <div className="history-item-name">{item.filename}</div>
            <div className="history-item-meta">
              <span>🕒 {item.time}</span>
              <span>📊 {item.rows} rows · {item.columns} cols</span>
              <span>🧹 {item.duplicates} duplicates removed</span>
              <span>✏️ {item.nullsFilled} nulls filled</span>
            </div>
          </div>
          <div className="history-item-badge">Downloaded</div>
        </div>
      ))}
    </div>
  );
};

export default HistoryPanel;
