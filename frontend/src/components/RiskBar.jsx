import React from "react";

const RiskBar = ({ risk_level = "Low Risk", confidence = 0.5 }) => {
  const conf = Math.max(0, Math.min(1, confidence));

  const basePositions = {
    "Low Risk": 0.15,
    "Medium Risk": 0.5,
    "High Risk": 0.85,
  };

  const adjustedPosition =
    (basePositions[risk_level] ?? 0.5) +
    (conf - 0.5) * 0.1;

  const left = `${Math.max(0, Math.min(100, adjustedPosition * 100))}%`;
  const displayConf = Math.min(conf, 0.99);
  const percentage = Math.round(displayConf * 100);

  const textColor = {
    "Low Risk": "text-green-600",
    "Medium Risk": "text-yellow-600",
    "High Risk": "text-red-600",
  };

  return (
    <div className="w-full max-w-xl mx-auto p-4">
      <div className="relative w-full h-6 rounded-full overflow-hidden shadow-inner">
        <div className="absolute inset-0 bg-gradient-to-r from-green-500 via-yellow-400 to-red-500" />

        <div
          className="absolute top-1/2 -translate-y-1/2 transition-all duration-500 ease-in-out"
          style={{ left }}
        >
          <div className="w-4 h-4 bg-white border-2 border-gray-700 rounded-full shadow-md" />
          <div className="w-0 h-0 border-l-4 border-r-4 border-t-6 border-l-transparent border-r-transparent border-t-gray-700 mx-auto mt-1" />
        </div>
      </div>

      <div className="flex justify-between text-xs text-gray-600 mt-2 px-1">
        <span>Low</span>
        <span>Medium</span>
        <span>High</span>
      </div>

      <div className="text-center mt-3 text-sm font-medium text-gray-800">
        Risk Level: <span className={`font-semibold ${textColor[risk_level] ?? "text-slate-800"}`}>
          {risk_level}
        </span> ({percentage}%)
      </div>
    </div>
  );
};

export default RiskBar;
