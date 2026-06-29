import { useEffect, useState } from "react";
import { getProducts } from "../api/productApi";
import NutriBadge from "../components/NutriBadge";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [gradeFilter, setGradeFilter] = useState("");

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      try {
        const res = await getProducts({
          page,
          grade: gradeFilter,
        });

        setProducts(res.data.data);
        setError(null);
      } catch (error) {
        console.error(error);
        setError("Failed to load products");
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, [page, gradeFilter]);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-green-700">All Products</h2>

        <select
          value={gradeFilter}
          onChange={(e) => setGradeFilter(e.target.value)}
          className="border rounded px-3 py-2"
        >
          <option value="">All Grades</option>
          <option value="A">Grade A</option>
          <option value="B">Grade B</option>
          <option value="C">Grade C</option>
          <option value="D">Grade D</option>
          <option value="E">Grade E</option>
        </select>
      </div>

      {/* Loading / Error */}
      {loading && (
        <div className="bg-white p-6 rounded shadow text-center">
          Loading products...
        </div>
      )}

      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded">{error}</div>
      )}

      {!loading && products.length === 0 && (
        <div className="bg-white p-6 rounded shadow text-center text-gray-500">
          No products added yet.
        </div>
      )}

      {/* Table */}
      {!loading && products.length > 0 && (
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-green-600 text-white">
              <tr>
                <th className="p-4 text-left">Product</th>
                <th className="p-4 text-center">Score</th>
                <th className="p-4 text-center">Nutri Grade</th>
              </tr>
            </thead>

            <tbody>
              {products.map((p) => (
                <tr
                  key={p._id}
                  className="border-t hover:bg-gray-50 transition"
                >
                  <td className="p-4 font-medium">{p.name}</td>

                  <td className="p-4 text-center">{p.finalScore}</td>

                  <td className="p-4 text-center">
                    <NutriBadge grade={p.nutriGrade} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination (Basic) */}
      <div className="flex justify-center space-x-4 mt-6">
        <button
          onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
          className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
        >
          Prev
        </button>

        <span className="px-4 py-2 bg-white shadow rounded">Page {page}</span>

        <button
          onClick={() => setPage((prev) => prev + 1)}
          className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
        >
          Next
        </button>
      </div>
    </div>
  );
}
