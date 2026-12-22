import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { StoreProvider } from "@/components/store-provider";
import { SITE_NAME, SITE_URL } from "@/lib/config";
import "./globals.css";

const volkhov = localFont({ variable: "--font-volkhov", src: "./fonts/volkhov-latin-400-normal.woff2", weight: "400" });
const poppins = localFont({
  variable: "--font-poppins",
  src: [
    { path: "./fonts/poppins-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/poppins-latin-500-normal.woff2", weight: "500" },
  ],
});
const jost = localFont({
  variable: "--font-jost",
  preload: false,
  src: [
    { path: "./fonts/jost-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/jost-latin-500-normal.woff2", weight: "500" },
    { path: "./fonts/jost-latin-600-normal.woff2", weight: "600" },
  ],
});
/** The digits of the deal countdown. */
const dseg = localFont({ variable: "--font-dseg", preload: false, src: "./fonts/DSEG7Classic-Regular.woff2" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} Clothing`, template: `%s | ${SITE_NAME}` },
  description: "Women’s fashion, new arrivals and deals.",
  openGraph: { siteName: SITE_NAME, type: "website" },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${volkhov.variable} ${poppins.variable} ${jost.variable} ${dseg.variable} antialiased`}>
      <body>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
