# Pesquisa: integração SAP + RDO Web + Pipefy (cliente em prospecção)

Anotações da Erica para uma conversa comercial com um cliente industrial de
grande porte (milhares de funcionários). **Cliente anônimo de propósito: este
repositório é público. Não escreva aqui nome de empresa, de pessoa, link de
reunião, nem dado do cliente.** O que está marcado como *hipótese* não foi
confirmado pelo cliente.

## Contexto (dito pelo cliente)

- Sistemas citados: SAP, RDO Web, Pipefy, Totvs e Cervello. SAP é o carro-chefe
  de todos os departamentos.
- RDO Web: fornecedores enviam Boletins de Medição (BM). O núcleo de contratos
  confere valores, vigência e serviços e acompanha do BM até o pagamento da NF.
- Compra: RC (gerente aprova) → comprador cota com 3 empresas → PO (diretoria
  aprova) → fornecedor emite NF → almoxarifado central → regionais.
- Dores: provisão mensal (copia e cola do RDO para a planilha de provisão);
  criação de "contratos 45" (provável documento de compra do SAP, que começa
  com 45; a confirmar); fiscal devolve chamados de NF por engano (retrabalho e
  atraso de pagamento); pergunta recorrente "a nota do fornecedor foi paga?".
- O cliente já constrói um "robô" interno para a parte operacional e usa IA
  (ChatGPT). Nosso ângulo: camada de **análise**, não concorrer com o robô.
- Decidem: coordenadora, gerente e diretor da área.

## SAP

- Integrar de verdade exige o TI do cliente liberar acesso no ambiente deles;
  pode haver questão de **licença** (acesso por sistema externo). Confirmar.
- Sandbox da SAP (https://api.sap.com): só leitura de dados de amostra. Serve
  para estudar e montar protótipo ou demo. Para testar alteração, precisa de um
  sistema SAP de teste (o do cliente). **Projeto fechado: ambiente de teste do
  cliente é obrigatório.**
- "Webhook" no SAP se chama **evento**; normalmente passa pelo **Event Mesh**,
  que o cliente precisa ter ativado. Não existe evento padrão de "nota paga".
  Dois caminhos: (1) **polling**, ex.: a cada hora rodar o GET e ver o que
  mudou (mais simples, começar por ele); (2) evento sob medida criado pelo time
  SAP deles.
- Pagamento acontece no SAP. Nota paga = nota **compensada**: ganha data
  (`ClearingDate`) e documento de compensação.
- API testada no sandbox para a consulta de pagamento:
  `API_OPLACCTGDOCITEMCUBE_SRV`
  https://api.sap.com/api/API_OPLACCTGDOCITEMCUBE_SRV/tryout

## RDO Web

- Suposição: é o RDO Web. A API **só lê**, não grava nada lá dentro.
- Exige contrato ativo, pedido formal e aprovação; o acesso depende do tipo de
  licença.
- Consequência: leitura basta para a provisão e para status/alertas. Aprovar ou
  devolver BM por automação não é possível por essa API.

## Pipefy

- Uso provável (*hipótese*): operação pede a compra = formulário simples;
  comprador faz 3 orçamentos = cartão com as 3 propostas anexadas; almoxarifado
  = cartão "recebido → enviado → regional confirmou". Também pode ser o fluxo de
  chamados de NF para o fiscal.
- Fluxo proposto: consulta o SAP → achou `ClearingDate` → chama a mutation
  `moveCardToPhase` no Pipefy. **Webhook não é necessário aqui**; serve para o
  caminho contrário (Pipefy → fora).
  https://developers.pipefy.com/reference/pipe-table-webhooks#card-and-record-management-webhooks
- Precisamos saber: o **plano** do cliente (limite de chamadas) e criar uma
  **Service Account** só para a integração. O token gerado vale **no máximo 30
  dias**, então a integração precisa renovar sozinha.
- Não há sandbox. Improvisar um pipe de teste com pedidos inventados, numa conta
  nossa ou numa cópia que o cliente liberar.

## Cervello e Totvs

- Cervello: não sabemos para que o cliente usa e não há API visível. *Hipótese*:
  local onde se recebem todas as mensagens. Perguntar o papel e se tem API ou
  exportação.
- Totvs: qual é (Protheus, RM ou Datasul)? Em aberto.

## Perguntas a confirmar com o cliente

1. SAP: S/4HANA na nuvem, S/4HANA privado ou ECC? (muda quais APIs existem)
2. O TI libera ambiente de teste (homologação)?
3. A licença cobre acesso por API de um sistema externo? Quem cuida e quanto
   demora?
4. Já usam SAP Integration Suite ou Event Mesh?
5. Como é o processo interno para liberar um acesso novo?
6. RDO Web: fornecedor, API só leitura, existe importação em lote?
7. Plano do Pipefy e Service Account.
8. Papel do Cervello e do Totvs.
9. O que é o "robô" interno e o que ele cobre?
10. Como é montada a provisão (exemplo de planilha)? Por que o fiscal devolve
    chamados?
11. O que são os "contratos 45"?

## Em aberto

Qual Totvs; o que é o Cervello; versão do SAP; licença de API; contratos 45.
