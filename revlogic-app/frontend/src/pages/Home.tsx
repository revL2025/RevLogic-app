// src/pages/Home.tsx
import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <div className="container mx-auto px-6 py-20">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
            Welcome to RevLogic
          </h1>
          <p className="text-xl text-gray-300 mb-8 leading-relaxed">
            Transform your sales commission data into actionable insights. 
            Upload your CSV files and get instant analytics and visualizations 
            to optimize your revenue operations.
          </p>
          
          <div className="grid md:grid-cols-3 gap-8 mt-16 mb-12">
            <div className="bg-slate-800 p-6 rounded-lg">
              <div className="text-cyan-400 text-3xl mb-4">📊</div>
              <h3 className="text-xl font-semibold mb-3">Data Analytics</h3>
              <p className="text-gray-400">
                Get comprehensive insights from your sales and commission data
              </p>
            </div>
            
            <div className="bg-slate-800 p-6 rounded-lg">
              <div className="text-cyan-400 text-3xl mb-4">📈</div>
              <h3 className="text-xl font-semibold mb-3">Visual Reports</h3>
              <p className="text-gray-400">
                Beautiful charts and graphs to understand performance trends
              </p>
            </div>
            
            <div className="bg-slate-800 p-6 rounded-lg">
              <div className="text-cyan-400 text-3xl mb-4">⚡</div>
              <h3 className="text-xl font-semibold mb-3">Fast Processing</h3>
              <p className="text-gray-400">
                Quick CSV processing and instant dashboard generation
              </p>
            </div>
          </div>
          
          <div className="space-x-4">
            <Link 
              to="/upload" 
              className="bg-cyan-500 hover:bg-cyan-600 text-white font-semibold py-3 px-8 rounded-lg transition-colors inline-block"
            >
              Get Started
            </Link>
            <Link 
              to="/dashboard" 
              className="bg-slate-700 hover:bg-slate-600 text-white font-semibold py-3 px-8 rounded-lg transition-colors inline-block"
            >
              View Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}