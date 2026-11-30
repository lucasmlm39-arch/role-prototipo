# Questões: Reforma Tributária, IRPJ/CSLL e Contabilidade

App de estudo com questões de múltipla escolha (A a E), organizadas por matéria e nível. Foi feito para o celular: abre rápido, funciona sem internet depois do primeiro acesso e pode ser instalado na tela inicial.

- **Sem login e sem servidor.** O progresso fica salvo no próprio aparelho, e dá para exportar e importar em arquivo `.json`.
- **Conteúdo em um único arquivo:** `public/questoes.json`. Para adicionar questões, basta editar esse arquivo.

## O que o app faz

| Tela | O que tem |
|---|---|
| Início | Escolha de matéria, nível (um ou vários), quantidade (5, 10, 20 ou todas) e modo; % de acerto geral; "Continuar de onde parei" |
| Treino | Uma questão por tela → Confirmar → certo/errado, alternativa correta destacada, explicação e base legal → Próxima |
| Simulado | Cronômetro opcional; a resposta só aparece no fim, com nota, tempo e revisão de cada questão |
| Progressivo | Começa no Fácil; a cada bloco de 5, sobe de nível com 80% ou mais de acerto e desce com menos de 50% |
| Caderno de erros | Guarda as questões erradas; cada uma sai depois de 2 acertos seguidos |
| Desempenho | % de acerto geral, por matéria, por nível e por tema; últimas sessões; 3 temas mais fracos com "Treinar este tema" |
| Buscar | Por palavra no enunciado, tema, matéria, nível e favoritas; estrela para marcar favoritas |
| Ajustes | Tamanho da letra, tema claro/escuro, exportar, importar e zerar o progresso |
| Sobre | Versão e data do banco, aviso de conteúdo e explicação do selo "Tema em atualização" |

Outras regras: as questões são sorteadas sem repetição em cada sessão. As alternativas só são embaralhadas quando `embaralhar_alternativas` é `true`; nesse caso as letras são renomeadas e a resposta é recalculada. O botão "voltar" do celular volta para a tela anterior.

## Como rodar no computador

Precisa do [Node.js](https://nodejs.org) 18 ou mais novo.

```bash
cd app-questoes
npm install        # só na primeira vez
npm run dev        # abre em http://localhost:5173
```

Para ver no celular na mesma rede Wi-Fi: `npm run dev -- --host` e abra o endereço "Network" que aparece no terminal.

Outros comandos:

| Comando | O que faz |
|---|---|
| `npm run validar` | Confere o `questoes.json` e mostra a contagem por matéria e nível |
| `npm test` | Roda os testes automáticos |
| `npm run build` | Gera a versão final em `dist/` |
| `npm run preview` | Abre a versão final localmente (bom para testar o modo offline) |
| `npm run publicar` | Valida, testa e gera a versão final na pasta `../questoes/` (veja abaixo) |

## Como publicar (grátis)

### Opção 1: GitHub Pages neste repositório (já configurado)

Este repositório já publica o GitHub Pages a partir da raiz do branch principal. O app vai para a pasta `questoes/`:

1. Rode `npm run publicar` dentro de `app-questoes/`. Isso valida o banco, roda os testes e gera o site em `questoes/`, na raiz do repositório.
2. Faça commit da pasta `questoes/` e leve as mudanças para o branch publicado (`main`).
3. Em alguns minutos o app fica em `https://<seu-usuario>.github.io/<nome-do-repositorio>/questoes/`.

Se o Pages ainda não estiver ligado: no GitHub, **Settings → Pages → Build and deployment → Deploy from a branch**, branch `main`, pasta `/ (root)`.

### Opção 2: Vercel

1. Entre em [vercel.com](https://vercel.com) com a conta do GitHub e clique em **Add New → Project**.
2. Escolha este repositório e, em **Root Directory**, selecione `app-questoes`.
3. A Vercel reconhece o Vite sozinha (build `npm run build`, pasta `dist`). Clique em **Deploy**.

A cada mudança enviada ao GitHub, a Vercel publica de novo automaticamente.

### Instalar no celular

Abra o endereço publicado no celular e use **Adicionar à tela inicial** (Safari no iPhone: botão Compartilhar; Chrome no Android: menu ⋮ → Instalar app). Depois do primeiro acesso, o app funciona sem internet.

Quando você publicar uma versão nova (por exemplo, com mais questões), o app se atualiza sozinho na próxima vez que for aberto com internet.

## Como adicionar uma questão

1. Abra `app-questoes/public/questoes.json` em um editor de texto (o VS Code é uma boa opção, porque aponta erros de vírgula).
2. Vá até o fim da lista `"questoes"`, copie uma questão inteira (de `{` até `}`) e cole depois da última. **Ponha uma vírgula** entre a questão anterior e a nova.
3. Troque os campos:

```json
{
  "id": "RT-052",
  "categoria": "reforma",
  "tema": "Créditos",
  "nivel": "media",
  "enunciado": "Texto da pergunta",
  "alternativas": {
    "A": "Primeira opção",
    "B": "Segunda opção",
    "C": "Terceira opção",
    "D": "Quarta opção",
    "E": "Quinta opção"
  },
  "resposta": "C",
  "explicacao": "Comentário que aparece depois da resposta.",
  "base_legal": "LC 214/2025, art. 47",
  "pode_mudar": false,
  "embaralhar_alternativas": true
}
```

Regras de cada campo:

| Campo | Regra |
|---|---|
| `id` | Único. Sugestão: `RT-` (Reforma), `IR-` (IRPJ/CSLL), `CG-` (Contabilidade) + número |
| `categoria` | `reforma`, `irpj_csll` ou `contabilidade` |
| `nivel` | `facil`, `media`, `dificil` ou `muito_dificil` |
| `tema` | Texto livre. Use o mesmo nome em questões do mesmo assunto, porque as estatísticas agrupam por ele |
| `alternativas` | Exatamente 5, com as letras A, B, C, D e E |
| `resposta` | A letra correta (tem de existir nas alternativas) |
| `pode_mudar` | `true` mostra o selo "Tema em atualização" e a nota com a data de `atualizado_em` |
| `embaralhar_alternativas` | `true` deixa o app trocar a ordem. Use `false` quando a ordem importa (por exemplo, valores em ordem crescente) ou quando o comentário cita letras |

4. Se mudou o conteúdo, atualize `"atualizado_em"` (formato `AAAA-MM-DD`) e, se quiser, `"versao"` no topo do arquivo.
5. Rode `npm run validar`. Ele aponta qualquer erro, por exemplo "Questão nº 104 (RT-052): a resposta "F" não existe entre as alternativas", e mostra as novas contagens.
6. Publique de novo (veja acima).

Se uma questão estiver com erro, o app não quebra: ele avisa na tela inicial qual questão tem problema e ignora só ela.

## Estrutura do projeto

```
app-questoes/
├── public/
│   ├── questoes.json        ← banco de questões (única fonte do conteúdo)
│   └── icons/               ← ícones do app instalado
├── scripts/validar.ts       ← npm run validar
├── src/
│   ├── lib/                 ← regras, sem interface (testadas)
│   │   ├── validacao.ts     ← validação do JSON (app e npm run validar)
│   │   ├── embaralhar.ts    ← embaralhamento com recálculo da resposta
│   │   ├── sessao.ts        ← criar sessão, responder, avançar, simulado
│   │   ├── progressivo.ts   ← regras do modo Progressivo
│   │   ├── progresso.ts     ← acertos, caderno de erros, estatísticas
│   │   └── armazenamento.ts ← localStorage, exportar e importar
│   ├── telas/               ← Início, Estudo, Resultado, Busca, Desempenho, Ajustes, Sobre
│   └── componentes/         ← cartão da questão, navegação, ícones
└── tests/                   ← testes (Vitest)
```

Tecnologia: Vite, React, TypeScript e `vite-plugin-pwa` (instalação e funcionamento offline).
