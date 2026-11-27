import type { Metadata } from "next";
import { ServicesView } from "@/views/services";
import { generateMetadata } from "@/utils/seo/generate-page-metadata";

export const metadata: Metadata = generateMetadata({
  title: "Our Services — Bawaji Cricket Ground",
  description:
    "Night cricket floodlit grounds, multiple grounds in one location, tournament hosting, and event support in Bhatpore, Surat.",
  url: "/services",
});

export default function ServicesPage() {
  return <ServicesView />;
}
