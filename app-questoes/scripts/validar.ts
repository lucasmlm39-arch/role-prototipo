/**
 * npm run validar [caminho-do-arquivo]
 * Confere o questoes.json com as mesmas regras do app e mostra as contagens.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { contarPorCategoriaENivel, validarBanco } from '../src/lib/validacao';
import { CATEGORIAS_VALIDAS, NIVEIS_VALIDOS, NOMES_CATEGORIA, NOMES_NIVEL } from '../src/lib/tipos';

const caminho = resolve(process.argv[2] ?? 'public/questoes.json');

let dados: unknown;
try {
  dados = JSON.parse(readFileSync(caminho, 'utf8'));
} catch (e) {
  console.error(`\n✖ Não consegui ler ${caminho}:\n  ${(e as Error).message}\n`);
  console.error('  Dica: confira vírgulas, aspas e chaves perto da linha indicada.');
  process.exit(1);
}

const { banco, errosGerais, errosQuestoes } = validarBanco(dados);

console.log(`\nArquivo: ${caminho}`);
console.log(`Versão ${banco.versao} · atualizado em ${banco.atualizado_em}\n`);

for (const e of errosGerais) console.error(`✖ ${e}`);
for (const e of errosQuestoes) {
  console.error(`✖ Questão nº ${e.posicao} (${e.id}):`);
  for (const m of e.mensagens) console.error(`    - ${m}`);
}

const tabela = contarPorCategoriaENivel(banco.questoes);
const col = (s: string | number, n: number) => String(s).padEnd(n);
const larg = 22;
console.log(col('Matéria', larg) + NIVEIS_VALIDOS.map((n) => col(NOMES_NIVEL[n], 15)).join('') + 'Total');
const totNivel = Object.fromEntries(NIVEIS_VALIDOS.map((n) => [n, 0])) as Record<string, number>;
for (const c of CATEGORIAS_VALIDAS) {
  const linha = tabela[c];
  const total = NIVEIS_VALIDOS.reduce((s, n) => s + linha[n], 0);
  NIVEIS_VALIDOS.forEach((n) => (totNivel[n] += linha[n]));
  console.log(col(NOMES_CATEGORIA[c], larg) + NIVEIS_VALIDOS.map((n) => col(linha[n], 15)).join('') + total);
}
console.log(col('Total', larg) + NIVEIS_VALIDOS.map((n) => col(totNivel[n], 15)).join('') + banco.questoes.length);

const comProblema = errosGerais.length + errosQuestoes.length;
if (comProblema) {
  console.error(`\n✖ ${errosQuestoes.length} questão(ões) com problema e ${errosGerais.length} erro(s) gerais. No app, as questões com problema são ignoradas.\n`);
  process.exit(1);
}
console.log(`\n✔ Tudo certo: ${banco.questoes.length} questões válidas.\n`);
