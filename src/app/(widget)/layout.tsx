import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "../globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });

export const metadata: Metadata = { title: "Chat", robots: { index: false, follow: false } };

/**
 * The website chat's own root layout: nothing of the app (no backdrop,
 * analytics, live chat or providers) and a transparent page, because it is
 * drawn inside an iframe on someone else's website. It follows the visitor's
 * system theme, not the app's switch.
 */
export default function WidgetLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} bg-transparent antialiased`}>
      <body className="m-0 bg-transparent font-sans text-ink">{children}</body>
    </html>
  );
}
