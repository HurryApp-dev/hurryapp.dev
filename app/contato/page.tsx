import type { Metadata } from "next";
import Contato from "@/views/Contato";

export const metadata: Metadata = {
  title: "Fale com a HurryApp: conte a rotina que toma o seu tempo",
  description:
    "Conte para a gente qual rotina da sua empresa toma tempo e peça um orçamento ou uma conversa com a HurryApp.",
  alternates: { canonical: "/contato" },
  openGraph: { url: "https://www.hurryapp.dev/contato" },
};

export default function Page() {
  return <Contato />;
}
