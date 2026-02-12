import React, { useState } from "react";
import axios from "axios";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  Legend
} from "chart.js";
import { Line } from "react-chartjs-2";
import "./App.css";

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Tooltip, Legend);

function App() {
  const [store, setStore] = useState("");
  const [forecast, setForecast] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchData = async () => {
    if (!store) {
      setError("Please enter a store number.");
      return;
    }

    setLoading(true);
    setError("");
    setForecast(null);
    setRecommendation(null);

    try {
      const forecastRes = await axios.get(`http://localhost:8000/forecast/${store}/0`);
      const recRes = await axios.get(`http://localhost:8000/recommendation/${store}/0`);

      setForecast(forecastRes.data);
      setRecommendation(recRes.data);
    } catch (err) {
      console.error(err);
      setError("No data found for this store. Try another store number.");
    }

    setLoading(false);
  };

  const chartData = forecast
    ? {
        labels: forecast.ds,
        datasets: [
          {
            label: "Predicted Demand",
            data: forecast.yhat,
            borderColor: "#4CAF50",
            backgroundColor: "rgba(76,175,80,0.1)",
            tension: 0.3,
            fill: true
          }
        ]
      }
    : null;

  // robust reason extraction (handles Explanation or Reason from backend)
  const reasonText = recommendation
    ? (recommendation.Explanation ?? recommendation.Reason ?? recommendation.explanation ?? "No reason provided.")
    : "";

  return (
    <div className="app-container">
      <h1 className="app-title">📦 Retail Demand Predictor</h1>
      <p className="app-subtitle">Store-level AI Forecasting System</p>

      <div className="card">
        <input
          className="input"
          type="number"
          placeholder="Enter Store Number (e.g. 1)"
          value={store}
          onChange={(e) => setStore(e.target.value)}
        />
        <button className="button" onClick={fetchData}>
          Get Forecast
        </button>
      </div>

      {loading && <p className="loading">Loading forecast...</p>}
      {error && <p className="error">{error}</p>}

      {forecast && (
        <div className="section chart-box">
          <h2>📈 Demand Forecast</h2>
          <Line data={chartData} />
        </div>
      )}

      {recommendation && (
        <div className="section">
          <h2>🧠 AI Recommendation</h2>
          <p className="recommendation-box"><strong>Decision:</strong> {recommendation.Decision ?? recommendation.Decide ?? "N/A"}</p>
          <p><strong>Reason:</strong> {reasonText}</p>
          <p><strong>Viability Score:</strong> {(recommendation.PVI ?? recommendation.pvi ?? 0).toFixed(2)}</p>
        </div>
      )}
    </div>
  );
}

export default App;
