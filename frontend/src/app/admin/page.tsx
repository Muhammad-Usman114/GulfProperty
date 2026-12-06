"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  createProperty,
  listAgents,
  listCities,
  type ApiAgent,
  type ApiCity,
} from "@/lib/api";
import type { Property } from "@/data/properties";

const PROPERTY_TYPES = ["Apartment", "Villa", "Townhouse", "Penthouse"];
const CURRENCIES = ["AED", "SAR", "QAR"];

/** Real admin add-listing page (Day 5): the form creates the property
 *  through POST /api/properties/ and shows the new listing. */
export default function AdminPage() {
  const [cities, setCities] = useState<ApiCity[]>([]);
  const [agents, setAgents] = useState<ApiAgent[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<Property | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [cityId, setCityId] = useState("");
  const [propertyType, setPropertyType] = useState("Apartment");
  const [listingType, setListingType] = useState<"sale" | "rent">("sale");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("AED");
  const [bedrooms, setBedrooms] = useState(2);
  const [bathrooms, setBathrooms] = useState(2);
  const [areaSqft, setAreaSqft] = useState(1250);
  const [location, setLocation] = useState("");
  const [amenities, setAmenities] = useState("");
  const [agentId, setAgentId] = useState("");

  useEffect(() => {
    Promise.all([listCities(), listAgents()])
      .then(([cityList, agentList]) => {
        setCities(cityList);
        setAgents(agentList);
        if (cityList.length > 0) {
          setCityId(String(cityList[0].id));
          setCurrency(cityList[0].currency);
        }
      })
      .catch(() => setError("Could not load cities and agents from the API."))
      .finally(() => setLoadingOptions(false));
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (!cityId) {
      setError("Pick a city first.");
      return;
    }
    const priceValue = Number(price);
    if (!priceValue || priceValue <= 0) {
      setError("Enter a price above 0.");
      return;
    }
    setSubmitting(true);
    try {
      const property = await createProperty({
        title: title.trim(),
        description: description.trim(),
        property_type: propertyType,
        listing_type: listingType,
        price: priceValue,
        currency,
        bedrooms,
        bathrooms,
        area_sqft: areaSqft,
        location: location.trim(),
        amenities: amenities
          .split(",")
          .map((a) => a.trim())
          .filter(Boolean),
        city_id: Number(cityId),
        agent_id: agentId ? Number(agentId) : null,
      });
      setCreated(property);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create listing.");
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setCreated(null);
    setTitle("");
    setDescription("");
    setPrice("");
    setLocation("");
    setAmenities("");
    setBedrooms(2);
    setBathrooms(2);
    setAreaSqft(1250);
    setPropertyType("Apartment");
    setListingType("sale");
    setAgentId("");
  }

  if (created) {
    return (
      <div className="container" style={{ maxWidth: 720 }}>
        <h1 style={{ margin: "0 0 6px" }}>Listing published</h1>
        <p style={{ margin: "0 0 20px", color: "var(--muted)" }}>
          Your new listing is live on GulfHomes.
        </p>
        <div className="card" style={{ padding: 20 }}>
          <h2 style={{ margin: "0 0 6px" }}>{created.title}</h2>
          <p style={{ margin: "0 0 4px", color: "var(--muted)" }}>
            {created.city} · {created.location}
          </p>
          <p style={{ margin: "0 0 16px", fontWeight: 700 }}>
            {created.currency} {created.price.toLocaleString("en-US")} ·{" "}
            {created.bedrooms} bed · {created.bathrooms} bath ·{" "}
            {created.areaSqft.toLocaleString("en-US")} sqft
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link href={`/properties/${created.id}`} className="btn">
              View the new listing
            </Link>
            <button
              type="button"
              className="btn btn-outline"
              onClick={resetForm}
              style={{ background: "transparent" }}
            >
              Add another listing
            </button>
          </div>
        </div>
        <p style={{ marginTop: 20 }}>
          <Link href="/agent">See it on the agent dashboard →</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: 720 }}>
      <h1 style={{ margin: "0 0 6px" }}>Add a listing</h1>
      <p style={{ margin: "0 0 20px", color: "var(--muted)" }}>
        Fill in the details and publish. The listing is created in the
        database through the API and appears on Browse and the agent
        dashboard straight away.
      </p>
      {error && (
        <p
          style={{
            background: "#fdecea",
            color: "#7a1f1a",
            border: "1px solid #f5c6c0",
            borderRadius: 6,
            padding: "10px 12px",
          }}
        >
          {error}
        </p>
      )}
      <form className="card" style={{ padding: 20 }} onSubmit={handleSubmit}>
        <label htmlFor="title">Title</label>
        <input
          id="title"
          type="text"
          required
          minLength={3}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Marina View 2 Bedroom Apartment"
        />
        <label htmlFor="city">City</label>
        <select
          id="city"
          value={cityId}
          disabled={loadingOptions}
          onChange={(e) => {
            setCityId(e.target.value);
            const city = cities.find((c) => String(c.id) === e.target.value);
            if (city) setCurrency(city.currency);
          }}
        >
          {cities.map((city) => (
            <option key={city.id} value={city.id}>
              {city.name}, {city.country}
            </option>
          ))}
        </select>
        <label htmlFor="location">Location / area</label>
        <input
          id="location"
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="e.g. Dubai Marina"
        />
        <label htmlFor="type">Property type</label>
        <select
          id="type"
          value={propertyType}
          onChange={(e) => setPropertyType(e.target.value)}
        >
          {PROPERTY_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        <label htmlFor="listing">Listing type</label>
        <select
          id="listing"
          value={listingType}
          onChange={(e) =>
            setListingType(e.target.value as "sale" | "rent")
          }
        >
          <option value="sale">For sale</option>
          <option value="rent">For rent</option>
        </select>
        <label htmlFor="price">Price</label>
        <input
          id="price"
          type="number"
          min={1}
          required
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="e.g. 1850000"
        />
        <label htmlFor="currency">Currency</label>
        <select
          id="currency"
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
        >
          {CURRENCIES.map((code) => (
            <option key={code} value={code}>
              {code}
            </option>
          ))}
        </select>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1 }}>
            <label htmlFor="beds">Bedrooms</label>
            <input
              id="beds"
              type="number"
              min={0}
              value={bedrooms}
              onChange={(e) => setBedrooms(Number(e.target.value))}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label htmlFor="baths">Bathrooms</label>
            <input
              id="baths"
              type="number"
              min={0}
              value={bathrooms}
              onChange={(e) => setBathrooms(Number(e.target.value))}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label htmlFor="area">Area (sqft)</label>
            <input
              id="area"
              type="number"
              min={0}
              value={areaSqft}
              onChange={(e) => setAreaSqft(Number(e.target.value))}
            />
          </div>
        </div>
        <label htmlFor="amenities">Amenities (comma separated)</label>
        <input
          id="amenities"
          type="text"
          value={amenities}
          onChange={(e) => setAmenities(e.target.value)}
          placeholder="e.g. Shared pool, Gym, Covered parking"
        />
        <label htmlFor="agent">Agent (optional)</label>
        <select
          id="agent"
          value={agentId}
          onChange={(e) => setAgentId(e.target.value)}
        >
          <option value="">No agent assigned</option>
          {agents.map((agent) => (
            <option key={agent.id} value={agent.id}>
              {agent.name} — {agent.agency}
            </option>
          ))}
        </select>
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the property"
        />
        <button
          type="submit"
          className="btn"
          style={{ width: "100%", marginTop: 20 }}
          disabled={submitting || loadingOptions}
        >
          {submitting ? "Publishing…" : "Publish listing"}
        </button>
      </form>
    </div>
  );
}
