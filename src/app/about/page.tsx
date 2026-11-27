import type { Metadata } from "next";
import { AboutView } from "@/views/about";
import { generateMetadata } from "@/utils/seo/generate-page-metadata";

export const metadata: Metadata = generateMetadata({
  title: "About Us — Bawaji Cricket Ground",
  description:
    "Welcome to Bawaji Cricket Ground, Surat's premier destination for cricket enthusiasts of all levels near Tapovan Farms, Bhatpore.",
  url: "/about",
});

export default function AboutPage() {
  return <AboutView />;
}
