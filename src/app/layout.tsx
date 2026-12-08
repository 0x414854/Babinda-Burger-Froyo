import type { Metadata, Viewport } from "next";
import "./globals.css";
import { BUSINESS } from "@/data/business";

export const metadata: Metadata = {
  metadataBase: new URL(BUSINESS.siteUrl),
  title: {
    default: "Babinda Burgers & Froyo — Best in the Tropics",
    template: "Babinda Burgers & Froyo · %s",
  },
  description: BUSINESS.description,
  keywords: [
    "Babinda burgers",
    "smash burgers Babinda",
    "frozen yoghurt Babinda",
    "takeaway Babinda",
    "burgers Far North Queensland",
    "Babinda Burgers & Froyo",
  ],
  openGraph: {
    title: "Babinda Burgers & Froyo — Best in the Tropics",
    description: BUSINESS.description,
    type: "website",
    locale: "en_AU",
    siteName: BUSINESS.name,
    images: [{ url: "/images/hero-burger.webp", width: 1600, height: 1067 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Babinda Burgers & Froyo",
    description: BUSINESS.description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#12160e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-AU" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
