import { Bricolage_Grotesque, Source_Serif_4 } from "next/font/google";
import "./globals.css";

const head = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-head", display: "swap" });
const body = Source_Serif_4({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata = {
  title: "Kijani Crumb Bakery | Build your morning box",
  description:
    "A neighborhood bakery in Kilimani, Nairobi. Build your box of fresh bread and pastries, pick a pick-up time, and we will have it warm.",
};

export const viewport = { themeColor: "#2a1a3a" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${head.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
