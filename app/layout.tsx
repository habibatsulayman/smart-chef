import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import AppWrapper from "./components/app-wrapper";
import { HistoryProvider } from "./context/HistoryContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const APP_NAME = "Smart Chef";
const APP_DESCRIPTION =
  "Tell Smart Chef what's in your kitchen and get a practical, AI-generated recipe in seconds.";

// Netlify sets URL at build time; NEXT_PUBLIC_SITE_URL lets you override it (e.g. a custom domain).
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || process.env.URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${APP_NAME} – Recipes from what you have`,
    template: `%s | ${APP_NAME}`,
  },
  description: APP_DESCRIPTION,
  applicationName: APP_NAME,
  keywords: ["recipes", "AI recipe generator", "ingredients", "cooking", "leftovers", "meal ideas"],
  openGraph: {
    type: "website",
    siteName: APP_NAME,
    title: `${APP_NAME} – Recipes from what you have`,
    description: APP_DESCRIPTION,
    url: "/",
  },
  twitter: {
    card: "summary",
    title: `${APP_NAME} – Recipes from what you have`,
    description: APP_DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <HistoryProvider>
          <AppWrapper>{children}</AppWrapper>
        </HistoryProvider>
      </body>
    </html>
  );
}
