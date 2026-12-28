import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "DotStore | Online Shopping",
    template: "%s | DotStore",
  },
  description:
    "Shop your favorite products at DotStore. Discover quality products, great prices and a convenient online shopping experience.",
  applicationName: "DotStore",
  keywords: [
    "DotStore",
    "Online Shopping",
    "E-commerce",
    "Wholesale Shopping",
    "Online Store Bangladesh",
  ],
  authors: [{ name: "DotStore" }],
  openGraph: {
    title: "DotStore | Online Shopping",
    description:
      "Discover quality products and enjoy a convenient shopping experience with DotStore.",
    siteName: "DotStore",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}
        <Toaster
          position="top-right"
          richColors
          closeButton
          duration={3500}
        /></body>
    </html>
  );
}
