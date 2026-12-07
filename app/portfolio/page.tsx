import type { Metadata } from "next";
import Portfolio from "@/views/Portfolio";

export const metadata: Metadata = {
  title: "Portfólio — HurryApp",
  description: "Projetos da HurryApp: apps, sites, automações e atendentes de IA que já entregamos.",
  alternates: { canonical: "/portfolio" },
  openGraph: { url: "https://www.hurryapp.dev/portfolio" },
};

export default function Page() {
  return <Portfolio />;
}
