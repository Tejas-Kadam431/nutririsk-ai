export default function NutriScale({ grade }) {
  const grades = ["A", "B", "C", "D", "E"];

  const colors = {
    A: "bg-green-700",
    B: "bg-green-400",
    C: "bg-yellow-400",
    D: "bg-orange-500",
    E: "bg-red-600",
  };

  return (
    <div className="flex rounded overflow-hidden shadow w-max">
      {grades.map((g) => (
        <div
          key={g}
          className={`px-4 py-2 text-white font-bold transition-all duration-300
            ${
              grade === g
                ? `${colors[g]} scale-110 z-10`
                : "bg-gray-300 text-gray-500"
            }`}
        >
          {g}
        </div>
      ))}
    </div>
  );
}
