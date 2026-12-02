"use client";

import { useMemo, useState } from "react";

export default function MortgagePage() {
  const [price, setPrice] = useState(1850000);
  const [downPct, setDownPct] = useState(20);
  const [rate, setRate] = useState(4.5);
  const [years, setYears] = useState(25);
  const [currency, setCurrency] = useState("AED");

  const result = useMemo(() => {
    const loan = price * (1 - downPct / 100);
    const monthlyRate = rate / 100 / 12;
    const months = years * 12;
    const monthly =
      monthlyRate === 0
        ? loan / months
        : (loan * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));
    return { loan, monthly, downPayment: price * (downPct / 100) };
  }, [price, downPct, rate, years]);

  return (
    <div className="container" style={{ maxWidth: 720 }}>
      <h1 style={{ margin: "0 0 6px" }}>Mortgage calculator</h1>
      <p style={{ margin: "0 0 20px", color: "var(--muted)" }}>
        Estimate your monthly payment for a home in the Gulf. Amounts in AED
        or SAR.
      </p>
      <div className="card" style={{ padding: 20 }}>
        <label htmlFor="currency">Currency</label>
        <select
          id="currency"
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
        >
          <option value="AED">AED</option>
          <option value="SAR">SAR</option>
        </select>

        <label htmlFor="price">Property price ({currency})</label>
        <input
          id="price"
          type="number"
          min={0}
          value={price}
          onChange={(e) => setPrice(Number(e.target.value))}
        />

        <label htmlFor="down">Down payment (%)</label>
        <input
          id="down"
          type="number"
          min={0}
          max={100}
          value={downPct}
          onChange={(e) => setDownPct(Number(e.target.value))}
        />

        <label htmlFor="rate">Interest rate (% per year)</label>
        <input
          id="rate"
          type="number"
          min={0}
          step={0.1}
          value={rate}
          onChange={(e) => setRate(Number(e.target.value))}
        />

        <label htmlFor="years">Loan term (years)</label>
        <input
          id="years"
          type="number"
          min={1}
          max={30}
          value={years}
          onChange={(e) => setYears(Number(e.target.value))}
        />

        <div
          style={{
            marginTop: 24,
            padding: 16,
            background: "var(--charcoal)",
            color: "var(--white)",
            borderRadius: 8,
          }}
        >
          <p style={{ margin: "0 0 6px", color: "var(--gold)" }}>
            Estimated monthly payment
          </p>
          <p style={{ margin: "0 0 12px", fontSize: 28, fontWeight: 800 }}>
            {currency} {Math.round(result.monthly).toLocaleString("en-US")}
          </p>
          <p style={{ margin: 0, color: "#cfc8b8" }}>
            Loan amount: {currency}{" "}
            {Math.round(result.loan).toLocaleString("en-US")} · Down payment:{" "}
            {currency}{" "}
            {Math.round(result.downPayment).toLocaleString("en-US")}
          </p>
        </div>
      </div>
    </div>
  );
}
