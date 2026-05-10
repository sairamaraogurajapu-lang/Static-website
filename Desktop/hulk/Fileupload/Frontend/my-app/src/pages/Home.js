import { useState } from "react";
import FileUpload from "../components/FileUpload";
import Loader from "../components/Loader";
import ResultTable from "../components/ResultTable";
import ErrorMessage from "../components/ErrorMessage";
import HistoryPanel from "../components/HistoryPanel";
import useUpload from "../hooks/useUpload";

const Home = ({ token, username, onLogout, history, onAddHistory, onClearHistory }) => {
  const { loading, data, error, handleUpload } = useUpload(token);
  const [activeTab, setActiveTab] = useState("upload");

  return (
    <div className="container">
      <div className="page-header">
        <div className="header-top">
          <div>
            <h1>📊 File Upload & Data Insights</h1>
            <p className="subtitle">Upload CSV or Excel files to instantly view processed data insights</p>
          </div>
          <div className="user-info">
            <span className="user-badge">👤 {username}</span>
            <button className="logout-btn" onClick={onLogout}>Logout</button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button
          className={`tab-btn ${activeTab === "upload" ? "active" : ""}`}
          onClick={() => setActiveTab("upload")}
        >
          📤 Upload & Process
        </button>
        <button
          className={`tab-btn ${activeTab === "history" ? "active" : ""}`}
          onClick={() => setActiveTab("history")}
        >
          🕒 Download History
          {history.length > 0 && <span className="tab-badge">{history.length}</span>}
        </button>
      </div>

      {activeTab === "upload" && (
        <>
          <div className="card">
            <FileUpload onUpload={handleUpload} />
            {loading && <Loader />}
            <ErrorMessage message={error} />
          </div>

          {data && (
            <div className="card">
              <ResultTable data={data} onDownloaded={onAddHistory} />
            </div>
          )}
        </>
      )}

      {activeTab === "history" && (
        <div className="card">
          <HistoryPanel history={history} onClear={onClearHistory} />
        </div>
      )}
    </div>
  );
};

export default Home;
