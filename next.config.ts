import type { NextConfig } from "next";
const withPWA = require("next-pwa")

const pwaConfig = withPWA({
  dest: "public",  // where the service worker files will e generated and stored
  register: true, // this will register the SW when the app is loaded
  skipWaiting: true,   // this will make the new SW take control of the page as soon as it's installed
  disable: process.env.NODE_ENV === "development",
});

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: ['192.168.0.120'],
  devIndicators: false,



};

export default pwaConfig(nextConfig);
