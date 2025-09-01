import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

interface FormulaExplanation {
  description: string;
  logic: string;
}

export default function Analyze() {
  const [data, setData] = useState<any[]>([]);
  const [filename, setFilename] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [explanation, setExplanation] = useState<FormulaExplanation | null>(null);
  const [editableLogic, setEditableLogic] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const raw = localStorage.getItem("commission_data");
    if (!raw) {
      setError("No data found. Please upload a file first.");
      setLoading(false);
      return;
    }
    const parsed = JSON.parse(raw);
    setData(parsed.data);
    setFilename(parsed.filename || "");
    fetchExplanation(parsed.data);
  }, []);

  const fetchExplanation = async (rows: any[]) => {
    try {
      const res = await axios.post("http://localhost:8000/analyze", { rows });
      setExplanation(res.data);
      setEditableLogic(res.data.logic);
    } catch (err: any) {
      console.error(err);
      setError("Failed to analyze formula.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    try {
      await axios.post("http://localhost:8000/calculate", {
        rows: data,
        formula: editableLogic,
      });
      navigate("/dashboard");
    } catch (err: any) {
      console.error(err);
      alert("Error applying formula. Please try again.");
    }
  };

  if (loading) return <div className="text-white p-8">Analyzing...</div>;
  if (error) return <div className="text-red-500 p-8">{error}</div>;

  return (
    <div className="p-8 text-white bg-slate-900 min-h-screen">
      <h2 className="text-2xl font-bold mb-4">Formula Analysis</h2>
      {explanation && (
        <>
          <p className="mb-4 text-slate-300">{explanation.description}</p>
          <label className="block mb-2 font-medium">Edit Calculation Logic:</label>
          <textarea
            value={editableLogic}
            onChange={(e) => setEditableLogic(e.target.value)}
            rows={5}
            className="w-full text-black rounded p-2 mb-4"
          />
        </>
      )}
      <button
        onClick={handleConfirm}
        className="bg-cyan-500 hover:bg-cyan-600 px-6 py-2 rounded text-white"
      >
        Confirm and Calculate
      </button>
    </div>
  );
}
