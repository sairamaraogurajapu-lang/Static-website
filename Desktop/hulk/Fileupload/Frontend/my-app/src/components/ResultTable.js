import { useState } from "react";
import { downloadFile } from "../services/api";

const ResultTable = ({ data, onDownloaded }) => {
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");
  const [downloaded, setDownloaded] = useState(false);

  if (!data) return null;

  const {
    total_rows, total_columns, duplicates_removed,
    numeric_summary, missing_values, non_numeric_columns,
    null_fill_report, preview, file_path
  } = data;

  const token = localStorage.getItem("token");

  const totalNullsFilled = Object.values(null_fill_report || {})
    .reduce((sum, r) => sum + (r.nulls_filled || 0), 0);

  const handleDownload = async () => {
    try {
      setDownloading(true);
      setDownloadError("");
      await downloadFile(file_path, token);
      setDownloaded(true);

      // Add to history
      const filename = file_path.replace(/\\/g, "/").split("/").pop();
      onDownloaded({
        filename: `processed_${filename.replace(/\.[^.]+$/, "")}.csv`,
        time: new Date().toLocaleString(),
        rows: total_rows,
        columns: total_columns,
        duplicates: duplicates_removed,
        nullsFilled: totalNullsFilled,
      });
    } catch (err) {
      setDownloadError(err.message);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="results">
      <div className="results-header">
        <h2>📊 Data Insights</h2>
        <button className="download-btn" onClick={handleDownload} disabled={downloading}>
          {downloading ? "⏳ Downloading..." : downloaded ? "⬇ Download Again" : "⬇ Download CSV"}
        </button>
      </div>

      {downloaded && (
        <div className="success-box">
          ✅ File downloaded and saved to history!
        </div>
      )}

      {downloadError && (
        <div className="error-box" style={{ marginBottom: 16 }}>⚠️ {downloadError}</div>
      )}

      {/* Stat Boxes */}
      <div className="stat-grid">
        <div className="stat-box">
          <div className="stat-val">{total_rows}</div>
          <div className="stat-lbl">Total Rows</div>
        </div>
        <div className="stat-box">
          <div className="stat-val">{total_columns}</div>
          <div className="stat-lbl">Total Columns</div>
        </div>
        <div className="stat-box">
          <div className="stat-val">{Object.keys(numeric_summary).length}</div>
          <div className="stat-lbl">Numeric Cols</div>
        </div>
        <div className="stat-box">
          <div className="stat-val">{duplicates_removed}</div>
          <div className="stat-lbl">Duplicates Removed</div>
        </div>
        <div className="stat-box">
          <div className="stat-val">{totalNullsFilled}</div>
          <div className="stat-lbl">Nulls Filled</div>
        </div>
      </div>

      {non_numeric_columns && non_numeric_columns.length > 0 && (
        <div className="tag-row">
          <strong>Text Columns:</strong>
          {non_numeric_columns.map(c => <span key={c} className="tag">{c}</span>)}
        </div>
      )}

      {/* Null Fill Report */}
      {null_fill_report && Object.keys(null_fill_report).length > 0 && (
        <>
          <div className="section-title">🧹 Null Values Filled</div>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Column</th><th>Nulls Filled</th><th>Method</th>
                  <th>Fill Value</th><th>Mean</th><th>Median</th><th>Mode</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(null_fill_report).map(([col, info]) => (
                  <tr key={col}>
                    <td><strong>{col}</strong></td>
                    <td className="warn">{info.nulls_filled}</td>
                    <td><span className="method-badge">{info.method}</span></td>
                    <td className="ok">{info.fill_value ?? "—"}</td>
                    <td>{info.mean ?? "—"}</td>
                    <td>{info.median ?? "—"}</td>
                    <td>{info.mode ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Numeric Stats */}
      <div className="section-title">📈 Numeric Statistics</div>
      {Object.keys(numeric_summary).length > 0 ? (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Column</th><th>Mean</th><th>Median</th>
                <th>Min</th><th>Max</th><th>Std Dev</th><th>Nulls</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(numeric_summary).map(([col, stats]) => (
                <tr key={col}>
                  <td><strong>{col}</strong></td>
                  <td>{stats.mean ?? "—"}</td>
                  <td>{stats.median ?? "—"}</td>
                  <td>{stats.min ?? "—"}</td>
                  <td>{stats.max ?? "—"}</td>
                  <td>{stats.std ?? "—"}</td>
                  <td>{stats.null_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="no-data">No numeric columns found.</p>
      )}

      {/* Missing Values */}
      <div className="section-title">🔍 Missing Values per Column</div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr><th>Column</th><th>Missing Count</th><th>Status</th></tr>
          </thead>
          <tbody>
            {Object.entries(missing_values).map(([col, count]) => (
              <tr key={col}>
                <td><strong>{col}</strong></td>
                <td className={count > 0 ? "warn" : "ok"}>{count}</td>
                <td className={count > 0 ? "warn" : "ok"}>
                  {count > 0 ? "⚠ Has Missing" : "✓ Complete"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Preview */}
      <div className="section-title">👁 Data Preview (First 5 Rows)</div>
      {preview && preview.length > 0 ? (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>{Object.keys(preview[0]).map(k => <th key={k}>{k}</th>)}</tr>
            </thead>
            <tbody>
              {preview.map((row, i) => (
                <tr key={i}>
                  {Object.values(row).map((val, idx) => (
                    <td key={idx}>
                      {val === "" || val === "nan"
                        ? <em style={{ color: "#d1d5db" }}>null</em>
                        : val}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="no-data">No preview available.</p>
      )}
    </div>
  );
};

export default ResultTable;
