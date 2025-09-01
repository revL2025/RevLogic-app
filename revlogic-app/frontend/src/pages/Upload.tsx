import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Upload() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();

  const handleUpload = async () => {
    if (!file) return;

    setLoading(true);
    setSuccessMessage("");
    setErrorMessage("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post(
        "http://localhost:8000/upload",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      localStorage.setItem("commission_data", JSON.stringify(response.data));
      setSuccessMessage("Upload and processing successful!");
      setTimeout(() => {
        navigate("/dashboard");
      }, 1000);
    } catch (error) {
      console.error("Upload failed:", error);
      setErrorMessage("Upload failed. Please check your file format.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 text-white bg-slate-900 min-h-screen">
      <h2 className="text-2xl mb-4">Upload CSV File</h2>

      <input
        type="file"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
        className="mb-4 block text-white"
        disabled={loading}
      />

      <button
        onClick={handleUpload}
        disabled={!file || loading}
        className={`px-4 py-2 rounded text-white font-medium transition ${
          loading || !file
            ? "bg-indigo-300 cursor-not-allowed"
            : "bg-indigo-500 hover:bg-indigo-600"
        }`}
      >
        {loading ? "Uploading..." : "Upload"}
      </button>

      {successMessage && (
        <p className="mt-4 text-green-400 font-semibold">{successMessage}</p>
      )}
      {errorMessage && (
        <p className="mt-4 text-red-400 font-semibold">{errorMessage}</p>
      )}
    </div>
  );
}
