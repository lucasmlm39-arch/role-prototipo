/*
  Regras do jogo. As questões ficam em questoes.json, no formato que você enviou;
  este arquivo só muda o jeito de jogar.
*/
window.CONFIG_JOGO = {
  titulo: "Desafio Fiscal e Contábil",
  subtitulo: "Responda, junte pontos e suba de nível",

  arquivoQuestoes: "questoes.json",

  perguntasPorPartida: 10,   // por nível; se o nível tiver menos, usa todas
  vidas: 3,                  // errar ou deixar o tempo acabar tira uma vida
  tempoExtra: 30,            // segundos da ajuda "+ tempo"
  liberarTodosOsNiveis: false, // false: cada nível abre quando o anterior é concluído

  // Embaralhar as alternativas quando a questão não disser nada
  // (cada questão pode decidir com "embaralhar_alternativas")
  embaralharAlternativas: false,

  // Na ordem dos níveis do questoes.json (Fácil, Média, Difícil, Muito difícil)
  // tempo: segundos para responder (0 = sem cronômetro)
  // pontos: quanto vale um acerto (responder rápido dá até 50% a mais)
  niveis: [
    { tempo: 60,  pontos: 100 },
    { tempo: 75,  pontos: 200 },
    { tempo: 90,  pontos: 300 },
    { tempo: 120, pontos: 500 }
  ],

  // Modo Escalada: quantas perguntas de cada nível, na mesma ordem
  escalada: [3, 3, 2, 2]
};
