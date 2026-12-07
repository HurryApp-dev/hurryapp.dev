import type { Metadata } from "next";
import Gratuitos from "@/views/Gratuitos";

export const metadata: Metadata = {
  title: "Ferramentas Grátis — HurryApp",
  description: "Presentes da HurryApp: ferramentas gratuitas, como um teleprompter para gravar vídeos pelo celular.",
  alternates: { canonical: "/gratuitos" },
  openGraph: { url: "https://www.hurryapp.dev/gratuitos" },
};

export default function Page() {
  return <Gratuitos />;
}
