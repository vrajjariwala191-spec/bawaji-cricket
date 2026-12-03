import type { Metadata } from "next";
import { AboutView } from "@/views/about";
import { generateMetadata } from "@/utils/seo/generate-page-metadata";

export const metadata: Metadata = generateMetadata({
  title: "About Us — J & S Cricket Ground",
  description:
    "Welcome to J & S Cricket Ground, an open cricket ground for players of all levels on Hazira Road, opposite Chamunda Temple, Icchapore, Surat.",
  url: "/about",
});

export default function AboutPage() {
  return <AboutView />;
}
