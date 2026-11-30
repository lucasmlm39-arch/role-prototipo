# Rolê: protótipo

Protótipo clicável de um app de ingressos para festas e rolês, com uma rede social que só quem comprou o ingresso acessa.

## O que dá pra testar

- **Mapa da cidade:** escolha a cidade ou use o GPS. Cada rolê aparece no local onde acontece.
- **Sala da festa:** o conteúdo muda com a hora da noite (esquenta, pista e depois). Tem match com quem vai, mural com fotos, vídeos e visualização única, stories ao vivo e lotação de cada área.
- **Carteira:** ingressos com QR que muda a cada 30 segundos.
- **Rolê privado:** churrasco, aniversário ou festa em casa, com convite e conta dividida no Pix. Quem não bebe não paga a bebida.
- **Área do produtor:** painel de vendas, lotes, público, regras da sala, repasses, criação de evento no mapa e check-in na porta.

## Como abrir

É um arquivo HTML só, sem instalação. Abra o `index.html` no navegador ou acesse a versão publicada no GitHub Pages.

O mapa usa o OpenStreetMap. Pagamentos, logins e dados são simulados: nada é cobrado de verdade.

## Versões

- **E** (`/e/`): o mapa da cidade à noite, com cada rolê aceso como uma luz.
- **F** (`/f/`): a versão E com o visual revisto pela skill [unslop](https://heydamir.design/unslop), de Damir Sokolovsky (CC BY 4.0). Tons escuros neutros, uma luz âmbar só no que está aberto agora, e a cor guardada para os cartazes no mapa e os ingressos de papel.

## Desafio Fiscal e Contábil (`/quiz/`)

Jogo de perguntas de múltipla escolha sobre Reforma Tributária, IRPJ e CSLL e Contabilidade Geral, em quatro níveis: fácil, média, difícil e muito difícil. Tem escolha de tema, vidas, cronômetro, ajudas (50:50, pular e mais tempo), estrelas por nível, o modo Escalada e, depois de cada resposta, a explicação e a base legal.

- `quiz/questoes.json`: as questões, no formato original (categorias, níveis, alternativas de A a E, resposta, explicação, base legal, `pode_mudar` e `embaralhar_alternativas`). Para atualizar as questões, basta trocar este arquivo.
- `quiz/config.js`: as regras do jogo (nome, tempo e pontos de cada nível, vidas, perguntas por partida).

O jogo lê o `questoes.json` pela rede, então precisa ser aberto pelo GitHub Pages ou por um servidor local; aberto direto do computador, ele avisa isso na tela.
