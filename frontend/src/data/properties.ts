export type Property = {
  id: number;
  title: string;
  description: string;
  propertyType: string;
  listingType: "sale" | "rent";
  price: number;
  currency: string;
  bedrooms: number;
  bathrooms: number;
  areaSqft: number;
  location: string;
  city: string;
  country: string;
  amenities: string[];
  agent: string;
  agentAgency?: string;
  agentPhone?: string;
  agentEmail?: string;
  /** True for seeded demo listings served by the API. */
  isSample: boolean;
};

/** Gulf cities with listings, used for city tiles and filter fallbacks. */
export const CITIES = ["Dubai", "Abu Dhabi", "Riyadh", "Jeddah", "Doha"];

export function formatPrice(price: number, currency: string) {
  return `${currency} ${price.toLocaleString("en-US")}`;
}
