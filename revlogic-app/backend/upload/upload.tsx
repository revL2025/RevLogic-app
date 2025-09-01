import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API_BASE_URL = "http://localhost:8000";

export default function Upload() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [processingInfo, setProcessingInfo] = useState<any>(null);
  const navigate = useNavigate();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    setFile(selectedFile);
    setErrorMessage("");
    setSuccessMessage("");
    setProcessingInfo(null);
  };

  const handleUpload = async () => {
    if (!file) {
      setErrorMessage("Please select a CSV file to upload.");
      return;
    }

    // Basic file validation
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setErrorMessage("Please upload a valid CSV file.");
      return;
    }

    setLoading(true);
    setSuccessMessage("");
    setErrorMessage("");
    setProcessingInfo(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/upload`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          timeout: 30000, // 30 second timeout
        }
      );

      const result = response.data;
      
      // Store the complete response data
      sessionStorage.setItem("commission_data", JSON.stringify(result));
      
      setSuccessMessage("File uploaded and processed successfully!");
      setProcessingInfo(result.summary);
      
      // Navigate to dashboard after a short delay
      setTimeout(() => {
        navigate("/dashboard");
      }, 2000);
      
    } catch (error: any) {
      console.error("Upload failed:", error);
      
      if (error.response) {
        // Server responded with error status
        const errorMsg = error.response.data?.detail || "Server error occurred";
        setErrorMessage(`Upload failed: ${errorMsg}`);
      } else if (error.request) {
        // Request was made but no response received
        setErrorMessage("No response from server. Please check if the backend is running.");
      } else {
        // Something else happened
        setErrorMessage("Upload failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.name.toLowerCase().endsWith('.csv')) {
      setFile(droppedFile);
      setErrorMessage("");
    } else {
      setErrorMessage("Please drop a valid CSV file.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-8">
      <div className="max-w-2xl mx-auto">
        <h2 className="text-3xl font-bold mb-6">Upload Sales Data</h2>
        <p className="text-gray-300 mb-8">
          Upload your CSV file with sales representative data. The file should include columns: 
          rep_id, name, sales, commission_rate
        </p>

        {/* File Upload Area */}
        <div
          className={`border-2 border-dashed rounded-lg p-8 mb-6 transition-colors ${
            file 
              ? "border-cyan-500 bg-cyan-500/10" 
              : "border-gray-600 hover:border-gray-500"
          }`}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          <div className="text-center">
            <div className="text-4xl mb-4">📊</div>
            {file ? (
              <div>
                <p className="text-lg font-medium text-cyan-400 mb-2">
                  Selected: {file.name}
                </p>
                <p className="text-sm text-gray-400">
                  Size: {(file.size / 1024).toFixed(1)} KB
                </p>
              </div>
            ) : (
              <div>
                <p className="text-lg mb-2">Drop your CSV file here or</p>
                <label className="cursor-pointer text-cyan-400 hover:text-cyan-300">
                  browse to select
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    className="hidden"
                    disabled={loading}
                  />
                </label>
              </div>
            )}
          </div>
        </div>

        {/* File Input (backup) */}
        {!file && (
          <div className="mb-6">
            <input
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="w-full text-white bg-slate-800 border border-gray-600 rounded-lg p-3"
              disabled={loading}
            />
          </div>
        )}

        {/* Upload Button */}
        <button
          onClick={handleUpload}
          disabled={!file || loading}
          className={`w-full py-3 px-6 rounded-lg font-semibold transition-all ${
            loading || !file
              ? "bg-gray-600 cursor-not-allowed"
              : "bg-cyan-500 hover:bg-cyan-600 active:transform active:scale-98"
          }`}
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
              Processing...
            </span>
          ) : (
            "Upload & Process"
          )}
        </button>

        {/* Processing Info */}
        {processingInfo && (
          <div className="mt-6 bg-slate-800 rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-3 text-green-400">Processing Summary</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-400">Total Reps:</span>
                <span className="ml-2 font-medium">{processingInfo.total_reps}</span>
              </div>
              <div>
                <span className="text-gray-400">Total Sales:</span>
                <span className="ml-2 font-medium">${processingInfo.total_sales?.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-gray-400">Total Commission:</span>
                <span className="ml-2 font-medium">${processingInfo.total_commission?.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-gray-400">Top Performer:</span>
                <span className="ml-2 font-medium">{processingInfo.top_performer}</span>
              </div>
            </div>
          </div>
        )}

        {/* Messages */}
        {successMessage && (
          <div className="mt-6 bg-green-500/20 border border-green-500 rounded-lg p-4">
            <p className="text-green-400 font-medium">{successMessage}</p>
          </div>
        )}
        
        {errorMessage && (
          <div className="mt-6 bg-red-500/20 border border-red-500 rounded-lg p-4">
            <p className="text-red-400 font-medium">{errorMessage}</p>
          </div>
        )}

        {/* Sample Data Format */}
        <div className="mt-8 bg-slate-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-3">Expected CSV Format</h3>
          <div className="bg-slate-700 rounded p-3 font-mono text-sm">
            <div>rep_id,name,sales,commission_rate</div>
            <div>1,Alice,10000,0.1</div>
            <div>2,Bob,15000,0.08</div>
            <div>3,Charlie,20000,0.09</div>
          </div>
        </div>
      </div>
    </div>
  );
}