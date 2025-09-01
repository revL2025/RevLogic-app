import React, { useState } from "react";
import axios from "axios";

export default function UploadComponent() {
  const [file, setFile] = useState<File | null>(null);

  const handleUpload = async () => {
    if (!file) return alert("Choose a file first");
    const data = new FormData();
    data.append("file", file);

    try {
      const res = await axios.post("http://localhost:8000/upload", data, {
        headers: {
          "Content-Type": "multipart/form-data",
          "x-api-key": "your-secret-api-key",
        },
      });
      alert(`Uploaded to ${res.data.s3_uri}`);
    } catch (err) {
      alert("Upload failed");
      console.error(err);
    }
  };

  return (
    <div className="p-4">
      <input
        type="file"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
        className="mb-2"
      />
      <button
        onClick={handleUpload}
        className="bg-blue-600 text-white px-4 py-2 rounded"
      >
        Upload to RevLogic
      </button>
    </div>
  );
}
