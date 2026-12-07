import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { AuthProvider } from "@/components/AuthProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "GulfHomes — Find your home across the Gulf",
  description:
    "Property finder for Dubai, Abu Dhabi, Riyadh, Jeddah and Doha. Buy or rent apartments and villas across the Gulf.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <Header />
          <main style={{ minHeight: "70vh", padding: "32px 0 48px" }}>
            {children}
          </main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
