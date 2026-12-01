import type { Metadata } from "next";
import { Barlow_Condensed, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Grha BPJS Ketenagakerjaan · 3D Digital Twin & Lantai 7 RPT",
  description:
    "Digital Twin 3D Grha BPJS Ketenagakerjaan Gatot Subroto No. 79 dan Lantai 7 (RPT Tim IT): eksplorasi arsitektur kayu cerah & kaca heksagonal, direktori meja PSI 1–4, dan booking ruang rapat.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${barlowCondensed.variable} ${plusJakartaSans.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
