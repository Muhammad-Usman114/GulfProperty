"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { formatPrice, type Property } from "@/data/properties";
import { getProperty } from "@/lib/api";

/** Mortgage calculator (Day 4). Opened on its own it starts from a
 *  typical Gulf home price; opened from a property page with
 *  ?property=<id> it prefills that property's price and currency. */
function MortgageCalculator() {
  const searchParams = useSearchParams();
  const propertyId = searchParams.get("property");
  const [linkedProperty, setLinkedProperty] = useState<Property | null>(null);
  const [propertyError, setPropertyError] = useState(false);

  const [price, setPrice] = useState(1850000);
  const [downPct, setDownPct] = useState(20);
  const [rate, setRate] = useState(4.5);
  const [years, setYears] = useState(25);
  const [currency, setCurrency] = useState("AED");

  useEffect(() => {
    if (!propertyId) return;
    const id = Number(propertyId);
    if (!Number.isFinite(id)) {
      setPropertyError(true);
      return;
    }
    getProperty(id)
      .then((property) => {
        if (!property) {
          setPropertyError(true);
          return;
        }
        setLinkedProperty(property);
        setPrice(property.price);
        setCurrency(property.currency);
      })
      .catch(() => setPropertyError(true));
  }, [propertyId]);

  const result = useMemo(() => {
    const loan = price * (1 - downPct / 100);
    const monthlyRate = rate / 100 / 12;
    const months = years * 12;
    const monthly =
      monthlyRate === 0
        ? loan / months
        : (loan * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));
    const totalPaid = monthly * months;
    return {
      loan,
      monthly,
      downPayment: price * (downPct / 100),
      totalPaid,
      totalInterest: totalPaid - loan,
    };
  }, [price, downPct, rate, years]);

  return (
    <div className="container" style={{ maxWidth: 720 }}>
      <h1 style={{ margin: "0 0 6px" }}>Mortgage calculator</h1>
      <p style={{ margin: "0 0 20px", color: "var(--muted)" }}>
        Estimate your monthly payment for a home in the Gulf. Amounts in AED
        or SAR.
      </p>

      {linkedProperty && (
        <p
          className="card"
          style={{ padding: "12px 16px", margin: "0 0 20px" }}
        >
          Calculating for{" "}
          <Link href={`/properties/${linkedProperty.id}`}>
            {linkedProperty.title}
          </Link>{" "}
          — {formatPrice(linkedProperty.price, linkedProperty.currency)}
          {linkedProperty.listingType === "rent"
            ? " (yearly rent — a mortgage only applies to homes for sale, so the rent is shown as the price)"
            : ""}
          . Change the price below to try another home.
        </p>
      )}
      {propertyError && (
        <p
          className="card"
          style={{ padding: "12px 16px", margin: "0 0 20px" }}
        >
          Could not load that property, so the calculator starts from a
          typical price instead.
        </p>
      )}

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
          <p style={{ margin: "0 0 4px", color: "#cfc8b8" }}>
            Loan amount: {currency}{" "}
            {Math.round(result.loan).toLocaleString("en-US")} · Down payment:{" "}
            {currency}{" "}
            {Math.round(result.downPayment).toLocaleString("en-US")}
          </p>
          <p style={{ margin: 0, color: "#cfc8b8" }}>
            Total interest over {years} years: {currency}{" "}
            {Math.round(result.totalInterest).toLocaleString("en-US")} ·
            Total paid: {currency}{" "}
            {Math.round(result.totalPaid).toLocaleString("en-US")}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function MortgagePage() {
  return (
    <Suspense>
      <MortgageCalculator />
    </Suspense>
  );
}
