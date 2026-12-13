# Pesquisa: integração SAP, RDO Web, Pipefy, Cervello e Totvs

Anotações da Erica, do jeito que ela escreveu. Cliente em prospecção, anônimo de
propósito: **este repositório é público. Não escreva aqui nome de empresa, de
pessoa nem link de reunião.** Onde o texto original tinha o nome do cliente,
está "do cliente".

## SAP

SAP do cliente. Pra integrar de verdade, o TI deles precisa liberar o acesso no ambiente deles, e aí pode ter questão de licença. Confirma isso com eles.

Perguntas para o cliente:

- Qual SAP vocês usam: S/4HANA na nuvem, S/4HANA privado ou o ECC (o mais antigão, instalado em servidor)? Isso muda quais APIs existem.
- O TI libera acesso a um ambiente de teste (homologação)?
- Já usam o SAP Integration Suite (o "encanador" da SAP que liga sistemas) ou outra ferramenta do tipo?
- O RDO Web de vocês tem API? Qual é o fornecedor?
- Que informação hoje alguém digita duas vezes, uma em cada sistema?

O teste com dado fictício é praticamente só leitura. O sandbox dá acesso apenas pra consultar dados de amostra. Pra testar alteração, precisa de um sistema SAP de teste, o do cliente.
docs.lansweeper.com

"Webhook" no SAP se chama evento (o sistema avisa sozinho que algo mudou). Normalmente passa pelo Event Mesh, um "correio" da SAP que eles precisam ter ativado.
blogs.sap.com

Agora: sandbox, pra estudar e montar protótipo ou demo.
Projeto fechado: ambiente de teste do cliente. Esse é obrigatório.
pagamento é no SAP, pelo que ela descreveu. No jargão, nota paga é nota compensada: ganha data e documento de compensação.

Sobre o "evento": até onde eu sei, o SAP não tem um evento padrão de "nota paga". Aí tem dois caminhos:

- Perguntar de tempos em tempos (ex.: a cada hora, rodar esse GET e ver o que mudou). Mais simples, e eu começaria por ele.
- Evento sob medida, criado pelo time SAP deles.

https://api.sap.com/api/API_OPLACCTGDOCITEMCUBE_SRV/tryout
essa URL da chamada de pagamento foi feito na sap

## RDO Web

Único que não tem integração de editar.

RDO (supondo que seja o RDOWEB): a API só deixa ler, não grava nada lá dentro. Precisa de contrato ativo, pedido formal e aprovação, e o acesso depende do tipo de licença.

## Pipefy

Onde provavelmente é usado:

| Etapa | Como aparece no Pipefy |
|---|---|
| Operação pede a compra | Formulário simples |
| Comprador faz 3 orçamentos | Cartão com as 3 propostas anexadas |
| Almoxarifado recebe e manda pras regionais | Cartão: "recebido → enviado → regional confirmou" |

URL de webhook:
https://developers.pipefy.com/reference/pipe-table-webhooks#card-and-record-management-webhooks

Juntando tudo: consulta o SAP → achou ClearingDate → chama o moveCardToPhase. Aqui o webhook nem é necessário; ele serve pro caminho contrário, do Pipefy pra fora.

Precisamos saber:

- O plano deles, pra saber o limite de chamadas.
- Uma Service Account só pra integração. Ela gera credenciais, e o token tem prazo de validade, de no máximo 30 dias, então a integração precisa renovar sozinha.

Não tem sandbox. No Pipefy, o "sandbox" a gente improvisa: um pipe de teste com pedidos inventados, numa conta sua pra treinar ou numa cópia que o cliente liberar.

## Cervello

Essa ferramenta não sabemos pra que usaria e não tem API visível.

Ele poderia ser um local onde se recebe todas as mensagens.

## Totvs

Qual TOTVS é: Protheus, RM ou Datasul?
