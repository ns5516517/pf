import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Navdeep Singh — Full-Stack & Next.js Developer",
  description:
    "Interactive 3D portfolio of Navdeep Singh, a full-stack developer specializing in frontend, Next.js (RSC, SSR, PPR), TypeScript, React, smooth animations, API binding, and backend integration.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full overflow-hidden bg-[#241734] font-sans text-[#f3e6c8]">
        {children}
      </body>
    </html>
  );
}
