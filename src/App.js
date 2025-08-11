import React, { useState, useEffect } from "react";
import "./App.css";

const CurrencyConverterApp = () => {
  const [amount, setAmount] = useState(1);
  const [fromCurrency, setFromCurrency] = useState("USD");
  const [toCurrency, setToCurrency] = useState("INR");
  const [convertedAmount, setConvertedAmount] = useState(null);
  const [exchangeRates, setExchangeRates] = useState({});
  const [dailyChanges, setDailyChanges] = useState({});

  // Helper to get yesterday's date in YYYY-MM-DD format
  const getYesterdayDate = () => {
    const date = new Date();
    date.setDate(date.getDate() - 1);
    return date.toISOString().split("T")[0];
  };

  useEffect(() => {
    const fetchRates = async () => {
      try {
        // Fetch today's rates
        const todayRes = await fetch(
          `https://api.exchangerate.host/latest?base=${fromCurrency}`
        );
        const todayData = await todayRes.json();

        // Fetch yesterday's rates
        const yesterday = getYesterdayDate();
        const yesterdayRes = await fetch(
          `https://api.exchangerate.host/${yesterday}?base=${fromCurrency}`
        );
        const yesterdayData = await yesterdayRes.json();

        setExchangeRates(todayData.rates);

        // Calculate % change for key currencies
        const currencies = ["USD", "EUR", "GBP", "INR", "CAD", "AUD", "JPY"];
        const changes = {};
        currencies.forEach((cur) => {
          const todayRate = todayData.rates[cur];
          const yestRate = yesterdayData.rates[cur];
          const percentChange = ((todayRate - yestRate) / yestRate) * 100;
          changes[cur] = {
            rate: todayRate.toFixed(4),
            change: percentChange.toFixed(2),
          };
        });
        setDailyChanges(changes);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchRates();
  }, [fromCurrency]);

  useEffect(() => {
    if (exchangeRates[toCurrency]) {
      setConvertedAmount((amount * exchangeRates[toCurrency]).toFixed(2));
    }
  }, [amount, toCurrency, exchangeRates]);

  return (
    <div className="converter-container">
      <h1>🌍 Currency Converter</h1>
      <div className="converter-box">
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        <select
          value={fromCurrency}
          onChange={(e) => setFromCurrency(e.target.value)}
        >
          {Object.keys(exchangeRates).map((currency) => (
            <option key={currency} value={currency}>
              {currency}
            </option>
          ))}
        </select>

        <span>➡️</span>

        <select
          value={toCurrency}
          onChange={(e) => setToCurrency(e.target.value)}
        >
          {Object.keys(exchangeRates).map((currency) => (
            <option key={currency} value={currency}>
              {currency}
            </option>
          ))}
        </select>

        <h2>
          Converted Amount:{" "}
          <span className="highlight">
            {convertedAmount
              ? `${convertedAmount} ${toCurrency}`
              : "Loading..."}
          </span>
        </h2>
      </div>

      <div className="daily-changes">
        <h3>📈 Daily Exchange Rates ({fromCurrency} Base)</h3>
        <table>
          <thead>
            <tr>
              <th>Currency</th>
              <th>Rate</th>
              <th>% Change (vs Yesterday)</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(dailyChanges).map(([currency, data]) => (
              <tr key={currency}>
                <td>{currency}</td>
                <td>{data.rate}</td>
                <td
                  style={{
                    color: data.change >= 0 ? "green" : "red",
                  }}
                >
                  {data.change}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CurrencyConverterApp;
