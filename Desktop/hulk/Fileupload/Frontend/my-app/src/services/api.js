import axios from "axios";

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:8000",
});

const authHeaders = (token) => ({ Authorization: `Bearer ${token}` });

export const loginUser = async (username, password) => {
  try {
    const res = await API.post("/api/auth/login", { username, password });
    return res.data;
  } catch (err) {
    throw new Error(err.response?.data?.detail || "Login failed.");
  }
};

export const registerUser = async (username, password) => {
  try {
    const res = await API.post("/api/auth/register", { username, password });
    return res.data;
  } catch (err) {
    throw new Error(err.response?.data?.detail || "Registration failed.");
  }
};

export const uploadFile = async (file, token) => {
  const formData = new FormData();
  formData.append("file", file);

  let uploadRes;
  try {
    uploadRes = await API.post("/api/upload", formData, { headers: authHeaders(token) });
  } catch (err) {
    throw new Error(err.response?.data?.detail || "Upload failed. Is the backend running on port 8000?");
  }

  let summaryRes;
  try {
    summaryRes = await API.get("/api/summary", {
      params: { file_path: uploadRes.data.path },
      headers: authHeaders(token),
    });
  } catch (err) {
    throw new Error(err.response?.data?.detail || "Failed to process file data.");
  }

  return { ...summaryRes.data, file_path: uploadRes.data.path };
};

export const downloadFile = async (filePath, token) => {
  try {
    const response = await API.get("/api/download", {
      params: { file_path: filePath },
      headers: authHeaders(token),
      responseType: "blob",
    });

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;

    const disposition = response.headers["content-disposition"];
    const filename = disposition ? disposition.split("filename=")[1] : "processed_data.csv";
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (err) {
    throw new Error("Download failed. Please try again.");
  }
};
