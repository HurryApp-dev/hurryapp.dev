type L = { pt: string; en: string; de: string };

export type ProductDetailIcon =
  | "description"
  | "integrations"
  | "costs"
  | "signups"
  | "delivery"
  | "support";

export interface ProductModule {
  name: L;
  price: L;
  summary: L;
}

export interface ProductDetail {
  icon: ProductDetailIcon;
  label: L;
  summary: L;
  full: L;
}

export interface Product {
  slug: string;
  name: L;
  tagline: L;
  totalPrice: L;
  priceNote: L;
  modules: ProductModule[];
  details: ProductDetail[];
  /** Botão próprio, que abre um site externo em outra aba. Sem ele, o botão leva a /contato. */
  cta?: { label: L; href: string };
}

const atendeai: Product = {
  slug: "atendeai",
  name: { pt: "AtendeAI", en: "AtendeAI", de: "AtendeAI" },
  tagline: {
    pt: "Atendente de inteligência artificial no WhatsApp do seu negócio: responde seus clientes, tira dúvidas e marca horários, 24 horas por dia.",
    en: "An artificial intelligence attendant on your business's WhatsApp: it answers your customers, clears up questions and books appointments, 24 hours a day.",
    de: "Ein KI-Assistent im WhatsApp Ihres Unternehmens: Er antwortet Ihren Kunden, klärt Fragen und vereinbart Termine, 24 Stunden am Tag.",
  },
  totalPrice: { pt: "R$ 149 por mês", en: "R$ 149 per month", de: "R$ 149 pro Monat" },
  priceNote: {
    pt: "Teste grátis por 7 dias, sem cartão. Cancele quando quiser.",
    en: "7-day free trial, no card needed. Cancel anytime.",
    de: "7 Tage kostenlos testen, ohne Karte. Jederzeit kündbar.",
  },
  modules: [],
  details: [
    {
      icon: "description",
      label: { pt: "Descrição", en: "Description", de: "Beschreibung" },
      summary: {
        pt: "Responde seus clientes no WhatsApp, 24 horas por dia.",
        en: "Answers your customers on WhatsApp, 24 hours a day.",
        de: "Antwortet Ihren Kunden auf WhatsApp, 24 Stunden am Tag.",
      },
      full: {
        pt: "O AtendeAI responde às dúvidas dos clientes com o que você ensinou: serviços, preços, horários. Entende texto, áudio e imagem, consulta a sua agenda e marca horários. Você assume a conversa quando quiser e, no plano pago, ele chama uma pessoa da sua equipe quando precisa.",
        en: "AtendeAI answers customers' questions with what you taught it: services, prices, opening hours. It understands text, audio and images, checks your calendar and books appointments. You can take over the conversation whenever you want and, on the paid plan, it calls someone from your team when needed.",
        de: "AtendeAI beantwortet Kundenfragen mit dem, was Sie ihm beigebracht haben: Leistungen, Preise, Öffnungszeiten. Er versteht Text, Audio und Bilder, prüft Ihren Kalender und vereinbart Termine. Sie können das Gespräch jederzeit übernehmen, und im bezahlten Plan ruft er bei Bedarf jemanden aus Ihrem Team hinzu.",
      },
    },
    {
      icon: "integrations",
      label: { pt: "Integrações", en: "Integrations", de: "Integrationen" },
      summary: { pt: "WhatsApp e a sua agenda.", en: "WhatsApp and your calendar.", de: "WhatsApp und Ihr Kalender." },
      full: {
        pt: "Funciona no seu próprio número de WhatsApp e consulta a sua agenda para marcar horários, respeitando a duração de cada serviço.",
        en: "It works on your own WhatsApp number and checks your calendar to book appointments, respecting the length of each service.",
        de: "Er funktioniert mit Ihrer eigenen WhatsApp-Nummer und prüft Ihren Kalender, um Termine zu vereinbaren, unter Berücksichtigung der Dauer jeder Leistung.",
      },
    },
    {
      icon: "costs",
      label: { pt: "Custos", en: "Costs", de: "Kosten" },
      summary: {
        pt: "Teste grátis e depois R$ 149 por mês.",
        en: "Free trial, then R$ 149 per month.",
        de: "Kostenloser Test, danach R$ 149 pro Monat.",
      },
      full: {
        pt: "7 dias grátis, sem cartão. O Plano Atende custa R$ 149 por mês e inclui 5 atendentes, base de conhecimento, agendamentos e a chamada para uma pessoa da sua equipe. O plano vem com uma quantidade de tokens, que é o que as conversas consomem. Se acabarem, você recarrega.",
        en: "7 days free, no card needed. The Atende Plan costs R$ 149 per month and includes 5 attendants, a knowledge base, appointment booking and calling in someone from your team. The plan comes with an amount of tokens, which is what conversations use up. If they run out, you top up.",
        de: "7 Tage kostenlos, ohne Karte. Der Atende-Plan kostet R$ 149 pro Monat und umfasst 5 Assistenten, eine Wissensdatenbank, Terminbuchung und das Hinzurufen einer Person aus Ihrem Team. Der Plan enthält ein Kontingent an Tokens, die von den Gesprächen verbraucht werden. Sind sie aufgebraucht, laden Sie nach.",
      },
    },
    {
      icon: "signups",
      label: { pt: "O que você precisa", en: "What you need", de: "Was Sie brauchen" },
      summary: {
        pt: "Só o seu número de WhatsApp.",
        en: "Just your WhatsApp number.",
        de: "Nur Ihre WhatsApp-Nummer.",
      },
      full: {
        pt: "Você responde 5 perguntas, envia um texto ou arquivo com as informações do seu negócio e conecta o seu WhatsApp. Não precisa saber programar. Os dados de pagamento só são pedidos quando você contrata o plano.",
        en: "You answer 5 questions, send a text or file with your business information and connect your WhatsApp. No coding needed. Payment details are only requested when you subscribe to the plan.",
        de: "Sie beantworten 5 Fragen, senden einen Text oder eine Datei mit den Informationen Ihres Unternehmens und verbinden Ihr WhatsApp. Programmierkenntnisse sind nicht nötig. Zahlungsdaten werden erst beim Abschluss des Plans abgefragt.",
      },
    },
    {
      icon: "delivery",
      label: { pt: "Prazo", en: "Timeline", de: "Zeitrahmen" },
      summary: {
        pt: "Você mesmo configura, em 3 passos.",
        en: "You set it up yourself, in 3 steps.",
        de: "Sie richten es selbst ein, in 3 Schritten.",
      },
      full: {
        pt: "1. Escolha o estilo do seu atendente. 2. Adicione a base de conhecimento. 3. Conecte o WhatsApp. Não depende da nossa equipe.",
        en: "1. Choose your attendant's style. 2. Add the knowledge base. 3. Connect WhatsApp. It doesn't depend on our team.",
        de: "1. Wählen Sie den Stil Ihres Assistenten. 2. Fügen Sie die Wissensdatenbank hinzu. 3. Verbinden Sie WhatsApp. Unser Team wird dafür nicht gebraucht.",
      },
    },
  ],
  cta: {
    label: { pt: "Testar 7 dias grátis", en: "Try 7 days free", de: "7 Tage kostenlos testen" },
    href: "https://atendeai.hurryapp.dev/",
  },
};

export const products: Product[] = [atendeai, {slug:"automacao-comercial",name:{pt:"Automação Comercial Pronta",en:"Ready-made Sales Automation",de:"Fertige Vertriebsautomatisierung"},tagline:{pt:"Três automações para distribuidoras que usam o ERP WinThor (Oracle): relatórios de vendas e positivação, cobrança automatizada e análise de crédito.",en:"Three automations for distributors running the WinThor ERP (Oracle): sales and coverage reports, automated billing and credit analysis.",de:"Drei Automatisierungen für Distributoren mit WinThor-ERP (Oracle): Vertriebsberichte, automatisierte Inkasso und Kreditanalyse."},totalPrice:{pt:"R$ 19.000 (valor inicial, sem mensalidade)",en:"R$ 19,000 (initial value, no subscription)",de:"R$ 19.000 (Anfangswert, keine monatliche Gebühr)"},priceNote:{pt:"Divididos por módulos. O 1º módulo escolhido já inclui toda a infraestrutura base e custa R$ 19.000; cada módulo adicional +R$ 5.000.",en:"Divided by modules. The 1st chosen module already includes all base infrastructure and costs R$ 19,000; each additional module +R$ 5,000.",de:"Aufgeteilt in Module. Das 1. gewählte Modul enthält bereits die gesamte Basisinfrastruktur und kostet R$ 19.000; jedes weitere Modul +R$ 5.000."},modules:[{name:{pt:"Relatórios de vendas e positivação",en:"Sales & coverage reports",de:"Vertriebs- und Abdeckungsberichte"},price:{pt:"R$ 5.000",en:"R$ 5,000",de:"R$ 5.000"},summary:{pt:"Relatório diário com filtros, enviado por e-mail para a equipe comercial.",en:"Daily filtered report emailed to the sales team.",de:"Täglicher gefilterter Bericht per E-Mail an das Vertriebsteam."}},{name:{pt:"Cobrança automatizada",en:"Automated billing",de:"Automatisiertes Inkasso"},price:{pt:"R$ 5.000",en:"R$ 5,000",de:"R$ 5.000"},summary:{pt:"Envio de boletos e lembretes de vencimento via WhatsApp, todos os dias.",en:"Invoices and due-date reminders sent via WhatsApp every day.",de:"Rechnungen und Zahlungserinnerungen täglich per WhatsApp."}},{name:{pt:"Análise de crédito automatizada",en:"Automated credit analysis",de:"Automatisierte Kreditanalyse"},price:{pt:"R$ 5.000",en:"R$ 5,000",de:"R$ 5.000"},summary:{pt:"Consulta de crédito de novos clientes e devolutiva automática ao vendedor.",en:"Credit check for new customers with automatic feedback to the rep.",de:"Kreditprüfung neuer Kunden mit automatischer Rückmeldung."}}],details:[{icon:"description",label:{pt:"Descrição",en:"Description",de:"Beschreibung"},summary:{pt:"Rotinas que rodam todos os dias sem ninguém apertar botão.",en:"Routines that run every day with nobody pressing a button.",de:"Routinen, die täglich ohne Knopfdruck laufen."},full:{pt:"A Automação Comercial conecta o seu ERP WinThor (Oracle) ao N8N e executa três rotinas agendadas. Todos os dias os dados de vendas são consolidados e o relatório de positivação é disponibilizado com filtros por vendedor, região e produto. As cobranças pendentes são identificadas e enviadas por WhatsApp com o boleto anexado. Novos clientes cadastrados entram automaticamente na fila de análise de crédito e o vendedor recebe a devolutiva. Nada disso exige que alguém abra planilha ou gere arquivo manualmente.",en:"Sales Automation connects your WinThor (Oracle) ERP to N8N and runs three scheduled routines. Every day sales data is consolidated and the coverage report is delivered with filters by rep, region and product. Pending invoices are detected and sent over WhatsApp with the billing slip attached. New customers automatically enter the credit analysis queue and the rep receives the result. None of this requires opening a spreadsheet or exporting files by hand.",de:"Die Vertriebsautomatisierung verbindet Ihr WinThor-ERP (Oracle) mit N8N und führt drei geplante Routinen aus: täglicher Vertriebsbericht mit Filtern, WhatsApp-Inkasso mit angehängter Rechnung und automatische Kreditanalyse neuer Kunden. Kein manuelles Exportieren von Tabellen."}},{icon:"integrations",label:{pt:"Integrações",en:"Integrations",de:"Integrationen"},summary:{pt:"WinThor/Oracle, N8N, WhatsApp e e-mail.",en:"WinThor/Oracle, N8N, WhatsApp and email.",de:"WinThor/Oracle, N8N, WhatsApp und E-Mail."},full:{pt:"Banco Oracle do WinThor, motor de automação n8n, WhatsApp (Uazapi) e e-mail (Brevo).",en:"WinThor Oracle database, n8n automation engine, WhatsApp (Uazapi) and email (Brevo).",de:"WinThor Oracle-Datenbank, n8n-Automatisierungs-Engine, WhatsApp (Uazapi) und E-Mail (Brevo)."}},{icon:"costs",label:{pt:"Custos",en:"Costs",de:"Kosten"},summary:{pt:"Além do projeto, há custos mensais de terceiros.",en:"Beyond the project, there are third-party monthly costs.",de:"Zusätzlich fallen monatliche Drittanbieterkosten an."},full:{pt:"Além do projeto, há custos mensais pagos direto aos fornecedores: VPS (R$ 40-55/mês) e WhatsApp API (R$ 29/mês). E-mail é grátis até 300/dia, depois R$ 27,50+/mês. Se contratar o módulo de Análise de Crédito, some-se Serasa (R$ 11 por consulta) e Infosimples (franquia mínima de R$ 100/mês).",en:"Beyond the project, there are monthly costs paid directly to providers: VPS (R$ 40-55/month) and WhatsApp API (R$ 29/month). Email is free up to 300/day, then R$ 27.50+/month. If you hire the Credit Analysis module, add Serasa (R$ 11 per query) and Infosimples (minimum franchise of R$ 100/month).",de:"Zusätzlich zum Projekt fallen monatliche Kosten direkt bei den Anbietern an: VPS (R$ 40-55/Monat) und WhatsApp-API (R$ 29/Monat). E-Mail ist bis zu 300/Tag kostenlos, danach ab R$ 27,50/Monat. Bei Buchung des Kreditanalyse-Moduls kommen Serasa (R$ 11 pro Abfrage) und Infosimples (Mindestumsatz R$ 100/Monat) hinzu."}},{icon:"signups",label:{pt:"Cadastros do cliente",en:"What the client provides",de:"Vom Kunden bereitzustellen"},summary:{pt:"Alguns acessos e contas precisam ser criados por você.",en:"A few accounts and accesses must be created by you.",de:"Einige Konten und Zugänge müssen Sie erstellen."},full:{pt:"Você libera a credencial Oracle do WinThor, contrata a VPS e cria as contas de WhatsApp (Uazapi) e e-mail (Brevo). Para o módulo de crédito, também é preciso contratar Serasa Experian e Infosimples.",en:"You release the WinThor Oracle credentials, hire the VPS, and create the WhatsApp (Uazapi) and email (Brevo) accounts. For the credit module, you also need to hire Serasa Experian and Infosimples.",de:"Sie geben die WinThor Oracle-Zugangsdaten frei, mieten den VPS und erstellen die WhatsApp (Uazapi) und E-Mail (Brevo) Konten. Für das Kreditmodul müssen Sie auch Serasa Experian und Infosimples beauftragen."}},{icon:"delivery",label:{pt:"Prazo de entrega",en:"Delivery time",de:"Lieferzeit"},summary:{pt:"De 2 a 4 semanas para os três módulos.",en:"2 to 4 weeks for all three modules.",de:"2 bis 4 Wochen für alle drei Module."},full:{pt:"De 10 a 20 dias úteis por módulo, contados a partir da entrega completa dos acessos e dados.",en:"From 10 to 20 business days per module, counting from the complete delivery of access and data.",de:"Von 10 bis 20 Werktagen pro Modul, ab der vollständigen Bereitstellung von Zugängen und Daten."}},{icon:"support",label:{pt:"Suporte",en:"Support",de:"Support"},summary:{pt:"90 dias de garantia e monitoramento das rotinas.",en:"90-day warranty with routine monitoring.",de:"90 Tage Garantie mit Überwachung."},full:{pt:"3 meses de garantia após a entrega de cada módulo, bug fix, ajuste fino e suporte inclusos, sem custo. Depois disso, suporte avulso a R$ 130/hora, sem mensalidade fixa.",en:"3 months of warranty after the delivery of each module, bug fixes, fine-tuning, and support included at no cost. After that, on-demand support at R$ 130/hour, no fixed monthly fee.",de:"3 Monate Garantie nach Lieferung jedes Moduls, Fehlerbehebungen, Feinabstimmung und Support inklusive, kostenlos. Danach On-Demand-Support für R$ 130/Stunde, keine feste monatliche Gebühr."}}]}];

export const servicesPage: Record<"title" | "subtitle" | "total" | "modules" | "cta" | "more", L> = {title:{pt:"Serviços e produtos prontos",en:"Ready-made services and products",de:"Fertige Services und Produkte"},subtitle:{pt:"Soluções já construídas, testadas e prontas para implantar na sua operação. Clique em cada ícone para ver todos os detalhes.",en:"Solutions already built, tested and ready to deploy in your operation. Click each icon to see the full details.",de:"Bereits entwickelte, getestete Lösungen, bereit für Ihren Betrieb. Klicken Sie auf jedes Symbol für Details."},total:{pt:"Valor total",en:"Total price",de:"Gesamtpreis"},modules:{pt:"ADICIONE MÓDULOS ( 1 INCLUSO NO VALOR INICIAL)",en:"ADD MODULES ( 1 INCLUDED IN INITIAL PRICE )",de:"MODULE HINZUFÜGEN ( 1 IM ANFANGSPREIS ENTHALTEN )"},cta:{pt:"Falar sobre este produto",en:"Talk about this product",de:"Über dieses Produkt sprechen"},more:{pt:"Ver detalhes",en:"See details",de:"Details ansehen"}};
