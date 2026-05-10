import { useState, useRef } from "react";

const FileUpload = ({ onUpload }) => {
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  const handleChange = (e) => {
    const selected = e.target.files[0];
    if (selected) setFile(selected);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  };

  const handleBrowse = (e) => {
    e.stopPropagation();
    inputRef.current.value = "";
    inputRef.current.click();
  };

  const handleSubmit = (e) => {
    e.stopPropagation();
    if (!file) { alert("Please select a CSV or Excel file."); return; }
    onUpload(file);
  };

  return (
    <div
      className={`upload-box ${dragOver ? "dragover" : ""}`}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".csv,.xlsx,.xls"
        onChange={handleChange}
        style={{ display: "none" }}
      />

      <div className="upload-icon">📂</div>
      <p className="upload-hint">Drag & drop your file here, or</p>

      <button type="button" className="file-label" onClick={handleBrowse}>
        Browse File
      </button>

      {file && (
        <p className="file-name">
          ✅ {file.name} ({(file.size / 1024).toFixed(1)} KB)
        </p>
      )}

      <button type="button" className="upload-btn" onClick={handleSubmit}>
        Upload & Process
      </button>
    </div>
  );
};

export default FileUpload;
