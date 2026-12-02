import { CITIES } from "@/data/properties";

export default function AdminPage() {
  return (
    <div className="container" style={{ maxWidth: 720 }}>
      <h1 style={{ margin: "0 0 6px" }}>Add a listing</h1>
      <p style={{ margin: "0 0 20px", color: "var(--muted)" }}>
        Day 1 placeholder — submitting this form to the API arrives on a
        later day. The form below shows the fields an admin listing needs.
      </p>
      <form className="card" style={{ padding: 20 }}>
        <label htmlFor="title">Title</label>
        <input
          id="title"
          type="text"
          placeholder="e.g. Marina View 2 Bedroom Apartment"
        />
        <label htmlFor="city">City</label>
        <select id="city">
          {CITIES.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
        <label htmlFor="location">Location / area</label>
        <input id="location" type="text" placeholder="e.g. Dubai Marina" />
        <label htmlFor="type">Property type</label>
        <select id="type">
          <option value="Apartment">Apartment</option>
          <option value="Villa">Villa</option>
          <option value="Townhouse">Townhouse</option>
          <option value="Penthouse">Penthouse</option>
        </select>
        <label htmlFor="listing">Listing type</label>
        <select id="listing">
          <option value="sale">For sale</option>
          <option value="rent">For rent</option>
        </select>
        <label htmlFor="price">Price</label>
        <input id="price" type="number" min={0} placeholder="e.g. 1850000" />
        <label htmlFor="currency">Currency</label>
        <select id="currency">
          <option value="AED">AED</option>
          <option value="SAR">SAR</option>
          <option value="QAR">QAR</option>
        </select>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1 }}>
            <label htmlFor="beds">Bedrooms</label>
            <input id="beds" type="number" min={0} defaultValue={2} />
          </div>
          <div style={{ flex: 1 }}>
            <label htmlFor="baths">Bathrooms</label>
            <input id="baths" type="number" min={0} defaultValue={2} />
          </div>
          <div style={{ flex: 1 }}>
            <label htmlFor="area">Area (sqft)</label>
            <input id="area" type="number" min={0} defaultValue={1250} />
          </div>
        </div>
        <label htmlFor="description">Description</label>
        <textarea id="description" rows={4} placeholder="Describe the property" />
        <button
          type="submit"
          className="btn"
          style={{ width: "100%", marginTop: 20 }}
        >
          Publish listing
        </button>
      </form>
    </div>
  );
}
