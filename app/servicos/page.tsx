import type { Metadata } from "next";
import Servicos from "@/views/Servicos";

export const metadata: Metadata = {
  title: "Serviços da HurryApp: automação, atendimento com IA e apps sob medida",
  description:
    "O que a HurryApp faz: automação de relatórios e cobrança, atendente de IA no WhatsApp (AtendeAI), integrações entre as suas ferramentas e apps sob medida.",
  alternates: { canonical: "/servicos" },
  openGraph: { url: "https://www.hurryapp.dev/servicos" },
};

export default function Page() {
  return <Servicos />;
}
