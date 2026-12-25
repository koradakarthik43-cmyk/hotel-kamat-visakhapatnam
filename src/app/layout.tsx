import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
  Noto_Sans_Telugu,
} from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-jakarta",
});

const telugu = Noto_Sans_Telugu({
  subsets: ["telugu"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-telugu",
});

export const metadata: Metadata = {
  title: "Hotel Kamat | Visakhapatnam — A Taste Worth Remembering",
  description:
    "Hotel Kamat in Visakhapatnam, Andhra Pradesh — Biryani, Coastal Seafood, North Indian & Indo-Chinese dining for families and food lovers. Explore our digital menu, photo gallery, and location.",
  keywords: [
    "Hotel Kamat",
    "Hotel Kamat Visakhapatnam",
    "Vizag Biryani",
    "Visakhapatnam Restaurant",
    "Chicken Fry Biryani",
    "Tandoori Pomfret",
    "Andhra Seafood",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} ${telugu.variable} antialiased`}
    >
      <body className="min-h-screen flex flex-col selection:bg-[#5B121F] selection:text-[#FAF5EC]">
        {children}
      </body>
    </html>
  );
}
