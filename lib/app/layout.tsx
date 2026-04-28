import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Chatbot from "./components/Chatbot";
import DemoAuth from "./components/DemoAuth";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI DeepFake Detector",
  description: "Advanced AI-powered deepfake detection system with real-time analysis",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gradient-to-b from-gray-900 via-gray-950 to-black`}>
        <Navbar />
        <DemoAuth />
        <main className="min-h-screen pt-24">{children}</main>
        <Footer />
        {/* <Chatbot /> */}
      </body>
    </html>
  );
}

