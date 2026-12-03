import type { Metadata } from "next";
import { ServicesView } from "@/views/services";
import { generateMetadata } from "@/utils/seo/generate-page-metadata";

export const metadata: Metadata = generateMetadata({
  title: "Our Services — J & S Cricket Ground",
  description:
    "Day matches, practice sessions, ground booking for matches and tournaments, and event support in Icchapore, Surat.",
  url: "/services",
});

export default function ServicesPage() {
  return <ServicesView />;
}
