import React, { useState } from "react";

const ROICalculator: React.FC = () => {
  const [revenueIncrease, setRevenueIncrease] = useState("");
  const [costSavings, setCostSavings] = useState("");
  const [investment, setInvestment] = useState("");
  const [roi, setRoi] = useState<number | null>(null);

  const calculateROI = () => {
    const revenue = parseFloat(revenueIncrease);
    const savings = parseFloat(costSavings);
    const invest = parseFloat(investment);

    if (!isNaN(revenue) && !isNaN(savings) && !isNaN(invest) && invest !== 0) {
      const result = ((revenue + savings - invest) / invest) * 100;
      setRoi(result);
    } else {
      setRoi(null);
    }
  };

  return (
    <section className="bg-[#F5F5F5] text-black py-20 px-6 sm:px-10">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-4xl sm:text-5xl font-semibold tracking-tight text-center mb-12">
          ROI Calculator
        </h2>
        <div className="grid gap-8">
          <div>
            <label className="block text-sm font-medium mb-2 uppercase tracking-wide">
              Expected Revenue Increase ($)
            </label>
            <input
              type="number"
              value={revenueIncrease}
              onChange={(e) => setRevenueIncrease(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-none px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black text-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2 uppercase tracking-wide">
              Expected Cost Savings ($)
            </label>
            <input
              type="number"
              value={costSavings}
              onChange={(e) => setCostSavings(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-none px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black text-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2 uppercase tracking-wide">
              Estimated Investment ($)
            </label>
            <input
              type="number"
              value={investment}
              onChange={(e) => setInvestment(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-none px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black text-lg"
            />
          </div>
        </div>

        <div className="mt-10 text-center">
          <button
            onClick={calculateROI}
            className="bg-black text-white text-lg font-semibold px-10 py-4 tracking-wide uppercase hover:bg-neutral-800 transition"
          >
            Calculate ROI
          </button>
        </div>

        {roi !== null && (
          <div className="mt-12 text-center">
            <p className="text-2xl font-semibold">
              Estimated ROI:{" "}
              <span className="text-black">{roi.toFixed(2)}%</span>
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default ROICalculator;
