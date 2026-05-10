import { useState } from "react";
import { uploadFile } from "../services/api";

const useUpload = (token) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const handleUpload = async (file) => {
    try {
      setLoading(true);
      setError("");
      setData(null);
      const result = await uploadFile(file, token);
      setData(result);
    } catch (err) {
      setError(err.message || "Upload failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return { loading, data, error, handleUpload };
};

export default useUpload;
