import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import LayoutWrapper from "../components/layout/LayoutWraper"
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
  title: "KingsLanding",
  description: "A local AI-agent that can help you with your daily tasks.",
  manifest: "/manifest.json",
};

// Next 16: themeColor/colorScheme belong in `viewport`, not in metadata or a raw <meta>
export const viewport: Viewport = {
  themeColor: "#CC0000",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <head>
        {/* theme-color is emitted from the `viewport` export above
            apple-mobile-web-app-capable = yes makes the page behave like a native app when added to the home screen
            apple-mobile-web-app-status-bar-style = black makes the status bar black when the app is launched from the home screen
            rlinks to manifest file
        */}
        <meta name="apple-mobile-web-app-capable" content="yes" />  
        <meta name="apple-mobile-web-app-status-bar-style" content="black" />
        <link rel="manifest" href="/manifest.json" />
      </head>
     <body className="min-h-full">

      <LayoutWrapper>
        {children}
        <Toaster 
            theme="dark" 
            position="top-right" 
            closeButton 
            richColors 
          />
      </LayoutWrapper>
     </body>
    </html>
  );
}
