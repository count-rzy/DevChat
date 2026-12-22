import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "glisse/styles.css";
import "./globals.css";
import "./motion.css";
import { AuthProvider } from "./lib/auth-context";
import { ThemeProvider } from "./lib/theme-controls";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "DevChat",
  description: "Private messaging for invited users.",
  icons: { icon: "/branding/devchat-avatar.png", apple: "/branding/devchat-avatar.png" },
};

export const viewport = {
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

const themeBootstrap = `try {
  const theme = localStorage.getItem("devchat-theme");
  const level = localStorage.getItem("devchat-glass-intensity");
  const light = theme === "crystal" || (theme !== "midnight" && matchMedia("(prefers-color-scheme: light)").matches);
  document.documentElement.dataset.theme = light ? "light" : "dark";
  const selected = ["full", "balanced", "reduced"].includes(level) ? level : "balanced";
  document.documentElement.dataset.glassIntensity = matchMedia("(prefers-reduced-transparency: reduce)").matches ? "reduced" : selected === "full" && matchMedia("(prefers-reduced-motion: reduce)").matches ? "balanced" : selected;
} catch { /* Browser preferences may be unavailable. CSS uses the system palette. */ }`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head><Script id="devchat-theme-bootstrap" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: themeBootstrap }} /></head>
      <body><ThemeProvider><AuthProvider>{children}</AuthProvider></ThemeProvider></body>
    </html>
  );
}
