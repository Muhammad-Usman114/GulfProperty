export type Property = {
  id: number;
  title: string;
  description: string;
  propertyType: string;
  listingType: "sale" | "rent";
  price: number;
  currency: "AED" | "SAR" | "QAR";
  bedrooms: number;
  bathrooms: number;
  areaSqft: number;
  location: string;
  city: string;
  country: string;
  agent: string;
  isSample: boolean;
};

/**
 * Sample data — clearly labelled, for Day 1 only.
 * Real listings will come from the FastAPI backend in later days.
 */
export const SAMPLE_PROPERTIES: Property[] = [
  {
    id: 1,
    title: "Marina View 2 Bedroom Apartment",
    description:
      "Bright 2 bedroom apartment with a full Dubai Marina view, shared pool and gym, 5 minutes from the beach.",
    propertyType: "Apartment",
    listingType: "sale",
    price: 1850000,
    currency: "AED",
    bedrooms: 2,
    bathrooms: 2,
    areaSqft: 1250,
    location: "Dubai Marina",
    city: "Dubai",
    country: "United Arab Emirates",
    agent: "Sara Al Mansouri",
    isSample: true,
  },
  {
    id: 2,
    title: "Palm Jumeirah Luxury Villa",
    description:
      "Private beach access villa on Palm Jumeirah with a garden, maids room and covered parking for two cars.",
    propertyType: "Villa",
    listingType: "sale",
    price: 12500000,
    currency: "AED",
    bedrooms: 5,
    bathrooms: 6,
    areaSqft: 7200,
    location: "Palm Jumeirah",
    city: "Dubai",
    country: "United Arab Emirates",
    agent: "Sara Al Mansouri",
    isSample: true,
  },
  {
    id: 3,
    title: "Corniche Sea View Apartment",
    description:
      "Modern 3 bedroom apartment on the Corniche with a sea view balcony, close to the mall and the beach.",
    propertyType: "Apartment",
    listingType: "rent",
    price: 180000,
    currency: "AED",
    bedrooms: 3,
    bathrooms: 3,
    areaSqft: 1900,
    location: "Corniche West",
    city: "Abu Dhabi",
    country: "United Arab Emirates",
    agent: "Sara Al Mansouri",
    isSample: true,
  },
  {
    id: 4,
    title: "Al Olaya Smart Studio",
    description:
      "Furnished smart studio in Al Olaya, walking distance to the metro, ideal for professionals working in central Riyadh.",
    propertyType: "Apartment",
    listingType: "rent",
    price: 65000,
    currency: "SAR",
    bedrooms: 0,
    bathrooms: 1,
    areaSqft: 620,
    location: "Al Olaya",
    city: "Riyadh",
    country: "Saudi Arabia",
    agent: "Omar Khalid",
    isSample: true,
  },
  {
    id: 5,
    title: "Al Hamra Family Villa",
    description:
      "Spacious 4 bedroom family villa in Al Hamra with a private garden, driver room and easy access to the corniche.",
    propertyType: "Villa",
    listingType: "sale",
    price: 2950000,
    currency: "SAR",
    bedrooms: 4,
    bathrooms: 5,
    areaSqft: 4800,
    location: "Al Hamra",
    city: "Jeddah",
    country: "Saudi Arabia",
    agent: "Omar Khalid",
    isSample: true,
  },
  {
    id: 6,
    title: "The Pearl Marina Apartment",
    description:
      "Elegant 2 bedroom apartment on The Pearl with marina views, a community pool and cafes right below the building.",
    propertyType: "Apartment",
    listingType: "sale",
    price: 2400000,
    currency: "QAR",
    bedrooms: 2,
    bathrooms: 2,
    areaSqft: 1450,
    location: "The Pearl",
    city: "Doha",
    country: "Qatar",
    agent: "Sara Al Mansouri",
    isSample: true,
  },
];

export const CITIES = ["Dubai", "Abu Dhabi", "Riyadh", "Jeddah", "Doha"];

export function formatPrice(price: number, currency: string) {
  return `${currency} ${price.toLocaleString("en-US")}`;
}
