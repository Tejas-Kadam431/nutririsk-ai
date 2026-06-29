import { useEffect, useState } from "react";
import { getAnalytics } from "../api/productApi";
import NutriBadge from "../components/NutriBadge";

export default function Dashboard() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetch() {
      try {
        const res = await getAnalytics();
        setData(res.data.data);
      } catch (err) {
        console.error("Analytics error:", err);
      } finally {
        setLoading(false);
      }
    }
    fetch();
  }, []);

  const gradeColors = {
    A: "bg-green-700",
    B: "bg-green-400",
    C: "bg-yellow-400",
    D: "bg-orange-500",
    E: "bg-red-600",
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Loading */}
      {loading && (
        <div className="bg-white p-6 rounded-xl shadow text-center">
          Loading analytics...
        </div>
      )}

      {/* Empty State */}
      {!loading && data.length === 0 && (
        <div className="bg-white p-6 rounded-xl shadow text-center text-gray-500">
          No product data available.
        </div>
      )}

      {/* Grade Cards */}
      {!loading && data.length > 0 && (
        <div className="grid md:grid-cols-5 gap-6">
          {data.map((item) => (
            <div
              key={item._id}
              className={`p-6 rounded-xl shadow text-white text-center transition transform hover:scale-105 ${gradeColors[item._id]}`}
            >
              <p className="text-4xl font-bold">{item._id}</p>
              <p className="mt-2 text-lg">{item.count} Products</p>
            </div>
          ))}
        </div>
      )}

      {/* Optional: Summary Section */}
      {!loading && data.length > 0 && (
        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-lg font-semibold mb-4">Summary</h3>
          <div className="flex flex-wrap gap-4">
            {data.map((item) => (
              <div key={item._id} className="flex items-center gap-2">
                <NutriBadge grade={item._id} />
                <span className="text-gray-700 font-medium">
                  {item.count} items
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
