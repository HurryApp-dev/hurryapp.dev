import type { StaticImageData } from "next/image";
import printTeleprompter from "@/assets/gratuitos-teleprompter.webp";

type L = { pt: string; en: string; de: string };

export type FerramentaIcone = "teleprompter";

export interface Ferramenta {
  slug: string;
  icone: FerramentaIcone;
  /** Endereço da ferramenta; abre em outra aba. */
  href: string;
  nome: L;
  descricao: L;
  destaques: L[];
  botao: L;
  /** Print da ferramenta no celular, mostrado ao lado do texto. */
  imagem?: { src: StaticImageData; alt: L };
}

// Ferramentas gratuitas da página /gratuitos. Para pôr uma nova, acrescente um item aqui.
export const ferramentas: Ferramenta[] = [
  {
    slug: "teleprompter",
    icone: "teleprompter",
    href: "/teleprompter",
    nome: { pt: "Teleprompter", en: "Teleprompter", de: "Teleprompter" },
    descricao: {
      pt: "Um teleprompter para quem grava vídeos. Você escreve o seu roteiro e o texto vai passando na tela enquanto o celular grava você. Assim você não se perde na fala, e a leitura fica discreta, imperceptível no vídeo.",
      en: "A teleprompter for people who record videos. You write your script and the text scrolls across the screen while your phone records you. That way you never lose your place, and your reading stays discreet, invisible in the video.",
      de: "Ein Teleprompter für alle, die Videos aufnehmen. Sie schreiben Ihr Skript, und der Text läuft über den Bildschirm, während das Handy Sie filmt. So verlieren Sie nie den Faden, und das Ablesen bleibt diskret, im Video nicht zu sehen.",
    },
    destaques: [
      {
        pt: "Funciona no celular, no tablet e no computador",
        en: "Works on phone, tablet and computer",
        de: "Funktioniert auf Handy, Tablet und Computer",
      },
      {
        pt: "Sem cadastro e sem instalar nada",
        en: "No sign-up and nothing to install",
        de: "Keine Anmeldung, nichts zu installieren",
      },
      {
        pt: "O vídeo fica só no seu aparelho",
        en: "Your video stays on your device",
        de: "Ihr Video bleibt auf Ihrem Gerät",
      },
    ],
    botao: { pt: "Abrir o teleprompter", en: "Open the teleprompter", de: "Teleprompter öffnen" },
    imagem: {
      src: printTeleprompter,
      alt: {
        pt: "Tela do teleprompter no celular: o roteiro em letras grandes e a linha de leitura amarela",
        en: "The teleprompter on a phone: the script in large letters with the yellow reading line",
        de: "Der Teleprompter auf dem Handy: das Skript in großer Schrift mit der gelben Leselinie",
      },
    },
  },
];
