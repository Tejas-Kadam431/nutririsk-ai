export default function NutriBadge({ grade }) {
  const colors = {
    A: "bg-green-700",
    B: "bg-green-400",
    C: "bg-yellow-400",
    D: "bg-orange-500",
    E: "bg-red-600",
  };

  return (
    <div
      className={`${colors[grade]} text-white text-3xl font-bold px-6 py-4 rounded-lg shadow`}
    >
      {grade}
    </div>
  );
}
