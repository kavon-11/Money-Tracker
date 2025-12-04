import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

function CategoryDetail({ categories, budget }) {
  const { categoryName } = useParams();
  const navigate = useNavigate();

  const decodedCategoryName = decodeURIComponent(categoryName);
  const category = categories.find((cat) => cat.name === decodedCategoryName);

  const categoryBudget = category ? (budget * category.percentage) / 100 : 0;

  // Default sub-categories based on category type
  const getDefaultSubCategories = (catName) => {
    const defaults = {
      Housing: [
        { name: "Rent/Mortgage", percentage: 60, color: "#3B82F6" },
        { name: "Utilities", percentage: 20, color: "#60A5FA" },
        { name: "Maintenance", percentage: 15, color: "#93C5FD" },
        { name: "Insurance", percentage: 5, color: "#DBEAFE" },
      ],
      Food: [
        { name: "Groceries", percentage: 60, color: "#10B981" },
        { name: "Dining Out", percentage: 30, color: "#34D399" },
        { name: "Coffee/Snacks", percentage: 10, color: "#6EE7B7" },
      ],
      Transportation: [
        { name: "Gas/Fuel", percentage: 40, color: "#F59E0B" },
        { name: "Car Payment", percentage: 35, color: "#FBBF24" },
        { name: "Insurance", percentage: 20, color: "#FCD34D" },
        { name: "Maintenance", percentage: 5, color: "#FDE68A" },
      ],
      Entertainment: [
        { name: "Streaming Services", percentage: 20, color: "#EF4444" },
        { name: "Hobbies", percentage: 30, color: "#F87171" },
        { name: "Events/Activities", percentage: 35, color: "#FCA5A5" },
        { name: "Other", percentage: 15, color: "#FECACA" },
      ],
      Investments: [
        { name: "Savings Account", percentage: 40, color: "#8B5CF6" },
        { name: "Stocks/ETFs", percentage: 30, color: "#A78BFA" },
        { name: "Retirement (401k)", percentage: 25, color: "#C4B5FD" },
        { name: "Emergency Fund", percentage: 5, color: "#DDD6FE" },
      ],
    };
    return (
      defaults[catName] || [
        {
          name: "General Expenses",
          percentage: 100,
          color: category?.color || "#6B7280",
        },
      ]
    );
  };

  const [subCategories, setSubCategories] = useState(
    getDefaultSubCategories(decodedCategoryName)
  );

  const totalPercentage = subCategories.reduce(
    (sum, cat) => sum + cat.percentage,
    0
  );

  const handleSubCategoryUpdate = (index, field, value) => {
    const newSubCategories = [...subCategories];
    newSubCategories[index][field] =
      field === "percentage" ? parseFloat(value) || 0 : value;
    setSubCategories(newSubCategories);
  };

  const handleAddSubCategory = () => {
    const colors = [
      "#3B82F6",
      "#10B981",
      "#F59E0B",
      "#EF4444",
      "#8B5CF6",
      "#EC4899",
      "#14B8A6",
    ];
    setSubCategories([
      ...subCategories,
      {
        name: "New Item",
        percentage: 0,
        color: colors[subCategories.length % colors.length],
      },
    ]);
  };

  const handleRemoveSubCategory = (index) => {
    setSubCategories(subCategories.filter((_, i) => i !== index));
  };

  const chartData = subCategories.map((cat) => ({
    name: cat.name,
    value: cat.percentage,
    amount: categoryBudget > 0 ? (categoryBudget * cat.percentage) / 100 : 0,
    color: cat.color,
  }));

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
          <p className="font-semibold text-gray-800">{payload[0].name}</p>
          <p className="text-blue-600">{payload[0].value.toFixed(1)}%</p>
          <p className="text-green-600 font-medium">
            ${payload[0].payload.amount.toFixed(2)}
          </p>
        </div>
      );
    }
    return null;
  };

  if (!category) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-4xl mb-4">❌</p>
          <p className="text-xl text-gray-600">Category not found</p>
          <button
            onClick={() => navigate("/")}
            className="mt-4 bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <button
          onClick={() => navigate("/")}
          className="mb-6 flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium transition-colors"
        >
          ← Back to Dashboard
        </button>

        <header className="text-center mb-12 animate-fade-in">
          <h1
            className="text-6xl font-bold mb-3"
            style={{ color: category.color }}
          >
            {category.name}
          </h1>
          <div className="bg-white rounded-2xl shadow-lg p-6 max-w-2xl mx-auto">
            <p className="text-3xl font-bold text-gray-800">
              Budget Limit:{" "}
              <span className="text-green-600">
                ${categoryBudget.toFixed(2)}
              </span>
            </p>
            <p className="text-gray-600 mt-2">
              {category.percentage}% of your ${budget.toFixed(2)} total budget
            </p>
          </div>
        </header>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-6 animate-slide-up">
            <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-semibold text-gray-800">
                  Sub-Categories
                </h2>
                <button
                  onClick={handleAddSubCategory}
                  className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors font-medium transform hover:scale-105 duration-200"
                >
                  + Add
                </button>
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto">
                {subCategories.map((subCat, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div
                      className="w-4 h-4 rounded-full flex-shrink-0"
                      style={{ backgroundColor: subCat.color }}
                    />
                    <input
                      type="text"
                      value={subCat.name}
                      onChange={(e) =>
                        handleSubCategoryUpdate(index, "name", e.target.value)
                      }
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                    />
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={subCat.percentage}
                        onChange={(e) =>
                          handleSubCategoryUpdate(
                            index,
                            "percentage",
                            e.target.value
                          )
                        }
                        className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                        step="0.1"
                        min="0"
                      />
                      <span className="text-gray-600 font-medium">%</span>
                    </div>
                    <span className="text-sm text-gray-600 w-24 text-right font-medium">
                      ${((categoryBudget * subCat.percentage) / 100).toFixed(2)}
                    </span>
                    <button
                      onClick={() => handleRemoveSubCategory(index)}
                      className="text-red-500 hover:text-red-700 p-2 hover:bg-red-50 rounded transition-colors"
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>

              <div
                className={`mt-4 p-4 rounded-lg ${
                  totalPercentage > 100
                    ? "bg-red-50"
                    : totalPercentage === 100
                    ? "bg-green-50"
                    : "bg-blue-50"
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-700">Total:</span>
                  <span
                    className={`text-2xl font-bold ${
                      totalPercentage > 100
                        ? "text-red-600 animate-pulse-slow"
                        : totalPercentage === 100
                        ? "text-green-600"
                        : "text-blue-600"
                    }`}
                  >
                    {totalPercentage.toFixed(1)}%
                  </span>
                </div>
                {totalPercentage === 100 && (
                  <p className="text-green-700 text-sm mt-2 text-center animate-fade-in">
                    🎯 Perfect allocation!
                  </p>
                )}
                {totalPercentage > 100 && (
                  <p className="text-red-700 text-sm mt-2 text-center animate-fade-in">
                    ⚠️ Over-allocated by {(totalPercentage - 100).toFixed(1)}%
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="animate-slide-up" style={{ animationDelay: "0.1s" }}>
            <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300 sticky top-8">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                {category.name} Breakdown
              </h2>

              {subCategories.length > 0 && (
                <div className="animate-fade-in">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) =>
                          `${name}: ${value.toFixed(1)}%`
                        }
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                        animationBegin={0}
                        animationDuration={800}
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="mt-6 bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-gray-700 mb-3">
                      Spending Details
                    </h3>
                    {subCategories.map((subCat, index) => (
                      <div
                        key={index}
                        className="flex justify-between items-center py-2 border-b border-gray-200 last:border-0"
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: subCat.color }}
                          />
                          <span className="text-gray-700">{subCat.name}</span>
                        </div>
                        <span className="font-semibold text-gray-800">
                          $
                          {((categoryBudget * subCat.percentage) / 100).toFixed(
                            2
                          )}
                        </span>
                      </div>
                    ))}
                    <div className="mt-3 pt-3 border-t-2 border-gray-300 flex justify-between items-center">
                      <span className="font-bold text-gray-800">
                        Total Spent:
                      </span>
                      <span
                        className="font-bold text-lg"
                        style={{ color: category.color }}
                      >
                        ${((categoryBudget * totalPercentage) / 100).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center mt-1">
                      <span className="text-sm text-gray-600">Remaining:</span>
                      <span
                        className={`text-sm font-semibold ${
                          totalPercentage <= 100
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        $
                        {(
                          categoryBudget -
                          (categoryBudget * totalPercentage) / 100
                        ).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CategoryDetail;
