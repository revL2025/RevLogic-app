import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Chart from "../components/Chart";
import axios from "axios";

const API_BASE_URL = "http://localhost:8000";

interface RepData {
  rep_id: number;
  name: string;
  sales: number;
  commission_rate: number;
  commission: number;
  performance_tier: string;
  commission_percentage: number;
}

interface SummaryData {
  total_reps: number;
  total_sales: number;
  total_commission: number;
  avg_commission_rate: number;
  top_performer: string;
  performance_tiers: Record<string, number>;
}

export default function Dashboard() {
  const [data, setData] = useState<RepData[]>([]);
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [filename, setFilename] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const navigate = useNavigate();

  useEffect(() => {
    const loadData = () => {
      const saved = sessionStorage.getItem("commission_data");
      if (!saved) {
        setError("No data found. Please upload a file first.");
        setLoading(false);
        setTimeout(() => navigate("/upload"), 2000);
        return;
      }

      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.data)) {
          setData(parsed.data);
          setSummary(parsed.summary);
          setFilename(parsed.filename || "processed.csv");
        } else {
          setError("Invalid data format.");
        }
      } catch (e) {
        console.error("Failed to parse commission data", e);
        setError("Failed to load data.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [navigate]);

  const handleDownload = async () => {
    if (!filename) {
      alert("No file available for download.");
      return;
    }

    try {
      const response = await axios.get(
        `${API_BASE_URL}/download/${filename}`,
        { 
          responseType: "blob",
          timeout: 10000
        }
      );
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      console.error("Download failed", err);
      if (err.response?.status === 404) {
        alert("File not found on server. It may have been cleaned up.");
      } else {
        alert("Failed to download processed CSV. Please try again.");
      }
    }
  };

  const handleNewUpload = () => {
    sessionStorage.removeItem("commission_data");
    navigate("/upload");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400 mx-auto mb-4"></div>
          <p className="text-lg">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-400 text-5xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold mb-4">Error Loading Data</h2>
          <p className="text-gray-300 mb-6">{error}</p>
          <button
            onClick={handleNewUpload}
            className="bg-cyan-500 hover:bg-cyan-600 px-6 py-3 rounded-lg font-semibold"
          >
            Upload New File
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Commission Dashboard</h1>
            <p className="text-gray-300">Analysis of your sales team performance</p>
          </div>
          <div className="space-x-4">
            <button
              onClick={handleNewUpload}
              className="bg-slate-700 hover:bg-slate-600 px-6 py-2 rounded-lg font-semibold"
            >
              New Upload
            </button>
            <button
              onClick={handleDownload}
              className="bg-cyan-500 hover:bg-cyan-600 px-6 py-2 rounded-lg font-semibold"
            >
              Download CSV
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        {summary && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-slate-800 p-6 rounded-lg">
              <div className="text-2xl font-bold text-cyan-400">
                {summary.total_reps}
              </div>
              <div className="text-gray-300">Total Reps</div>
            </div>
            <div className="bg-slate-800 p-6 rounded-lg">
              <div className="text-2xl font-bold text-green-400">
                ${summary.total_sales?.toLocaleString()}
              </div>
              <div className="text-gray-300">Total Sales</div>
            </div>
            <div className="bg-slate-800 p-6 rounded-lg">
              <div className="text-2xl font-bold text-purple-400">
                ${summary.total_commission?.toLocaleString()}
              </div>
              <div className="text-gray-300">Total Commission</div>
            </div>
            <div className="bg-slate-800 p-6 rounded-lg">
              <div className="text-2xl font-bold text-yellow-400">
                {summary.top_performer}
              </div>
              <div className="text-gray-300">Top Performer</div>
            </div>
          </div>
        )}

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          <Chart 
            data={data} 
            xKey="name" 
            yKey="sales" 
            title="Sales Performance by Rep" 
          />
          <Chart
            data={data}
            xKey="name"
            yKey="commission"
            title="Commission Earned by Rep"
          />
        </div>

        {/* Performance Tiers */}
        {summary?.performance_tiers && (
          <div className="bg-slate-800 p-6 rounded-lg mb-8">
            <h3 className="text-xl font-semibold mb-4">Performance Tiers</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(summary.performance_tiers).map(([tier, count]) => (
                <div key={tier} className="text-center">
                  <div className="text-2xl font-bold text-cyan-400">{count}</div>
                  <div className="text-gray-300 text-sm">{tier}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Data Table */}
        <div className="bg-slate-800 rounded-lg overflow-hidden">
          <div className="p-6 border-b border-slate-700">
            <h3 className="text-xl font-semibold">Detailed Results</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-700">
                <tr>
                  <th className="text-left p-4 font-semibold">Rep</th>
                  <th className="text-left p-4 font-semibold">Sales</th>
                  <th className="text-left p-4 font-semibold">Commission Rate</th>
                  <th className="text-left p-4 font-semibold">Commission</th>
                  <th className="text-left p-4 font-semibold">Performance Tier</th>
                </tr>
              </thead>
              <tbody>
                {data.map((rep, index) => (
                  <tr key={rep.rep_id} className={index % 2 === 0 ? "bg-slate-750" : ""}>
                    <td className="p-4 font-medium">{rep.name}</td>
                    <td className="p-4">${rep.sales?.toLocaleString()}</td>
                    <td className="p-4">{(rep.commission_rate * 100).toFixed(1)}%</td>
                    <td className="p-4 text-green-400 font-medium">
                      ${rep.commission?.toLocaleString()}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        rep.performance_tier === 'Elite' ? 'bg-purple-500/20 text-purple-300' :
                        rep.performance_tier === 'High Performer' ? 'bg-green-500/20 text-green-300' :
                        rep.performance_tier === 'Standard' ? 'bg-blue-500/20 text-blue-300' :
                        'bg-yellow-500/20 text-yellow-300'
                      }`}>
                        {rep.performance_tier}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}