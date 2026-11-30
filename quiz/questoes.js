/*
  DESAFIO ABCD: configurações e questões
  ======================================

  Este é o único arquivo que precisa mudar para trocar as questões.

  Cada questão segue este modelo:

    {
      pergunta: "Texto da pergunta",
      A: "Alternativa A",
      B: "Alternativa B",
      C: "Alternativa C",
      D: "Alternativa D",
      correta: "C",                       // a letra certa: A, B, C ou D
      explicacao: "Aparece depois que a pessoa responde"   // opcional
    },

  As questões ficam separadas por nível: facil, medio, dificil e muitoDificil.
  Pode colocar quantas quiser em cada nível. Em cada partida o jogo sorteia
  algumas delas (veja "perguntasPorPartida"), e as que sobram servem para a ajuda "Pular".
*/

window.CONFIG_JOGO = {
  titulo: "Desafio ABCD",
  subtitulo: "Responda, junte pontos e suba de nível",

  // Mostra um aviso na tela inicial dizendo que as questões ainda são de exemplo
  questoesDeExemplo: true,

  perguntasPorPartida: 10,   // por nível
  vidas: 3,                  // errar ou deixar o tempo acabar tira uma vida
  embaralharAlternativas: false, // deixe false se alguma alternativa citar outra ("A e B estão certas")
  liberarTodosOsNiveis: false,   // false: cada nível abre quando o anterior é concluído

  // tempo: segundos para responder (0 = sem cronômetro)
  // pontos: quanto vale um acerto (responder rápido dá até 50% a mais)
  niveis: {
    facil:        { nome: "Fácil",         tempo: 20, pontos: 100 },
    medio:        { nome: "Médio",         tempo: 25, pontos: 200 },
    dificil:      { nome: "Difícil",       tempo: 35, pontos: 300 },
    muitoDificil: { nome: "Muito difícil", tempo: 45, pontos: 500 }
  },

  // Modo Escalada: quantas perguntas de cada nível, sempre do mais fácil ao mais difícil
  escalada: { facil: 3, medio: 3, dificil: 2, muitoDificil: 2 }
};

window.QUESTOES = {

  // ---------------------------------------------------------------- FÁCIL
  facil: [
    {
      pergunta: "Qual é a capital do Brasil?",
      A: "São Paulo", B: "Rio de Janeiro", C: "Brasília", D: "Salvador",
      correta: "C",
      explicacao: "Brasília é a capital desde 1960, quando substituiu o Rio de Janeiro."
    },
    {
      pergunta: "Qual é o maior planeta do Sistema Solar?",
      A: "Júpiter", B: "Saturno", C: "Terra", D: "Netuno",
      correta: "A",
      explicacao: "Júpiter tem mais de 300 vezes a massa da Terra."
    },
    {
      pergunta: "Quantos lados tem um hexágono?",
      A: "5", B: "6", C: "7", D: "8",
      correta: "B",
      explicacao: "Hexa vem do grego e quer dizer seis."
    },
    {
      pergunta: "Qual é o maior oceano do planeta?",
      A: "Atlântico", B: "Índico", C: "Ártico", D: "Pacífico",
      correta: "D",
      explicacao: "O Pacífico cobre cerca de um terço da superfície da Terra."
    },
    {
      pergunta: "Na mistura de tintas, que cor se forma juntando azul e amarelo?",
      A: "Verde", B: "Roxo", C: "Laranja", D: "Marrom",
      correta: "A"
    },
    {
      pergunta: "Em que continente fica a maior parte do Egito?",
      A: "Ásia", B: "África", C: "Europa", D: "Oceania",
      correta: "B",
      explicacao: "O Egito fica no nordeste da África. Só a península do Sinai fica na Ásia."
    },
    {
      pergunta: "Quanto é 7 × 8?",
      A: "48", B: "54", C: "64", D: "56",
      correta: "D"
    },
    {
      pergunta: "Quantos estados tem o Brasil?",
      A: "24", B: "25", C: "26", D: "27",
      correta: "C",
      explicacao: "São 26 estados e mais o Distrito Federal, onde fica Brasília."
    }
  ],

  // ---------------------------------------------------------------- MÉDIO
  medio: [
    {
      pergunta: "Quem pintou a Mona Lisa?",
      A: "Michelangelo", B: "Leonardo da Vinci", C: "Rafael", D: "Van Gogh",
      correta: "B",
      explicacao: "O quadro está no Museu do Louvre, em Paris."
    },
    {
      pergunta: "Qual é o símbolo químico do ouro?",
      A: "Ag", B: "Fe", C: "Au", D: "Pb",
      correta: "C",
      explicacao: "Au vem de aurum, que quer dizer ouro em latim."
    },
    {
      pergunta: "Em que ano a esquadra de Pedro Álvares Cabral chegou ao Brasil?",
      A: "1492", B: "1500", C: "1530", D: "1822",
      correta: "B",
      explicacao: "A chegada foi em 22 de abril de 1500."
    },
    {
      pergunta: "Qual é o maior rio do mundo em volume de água?",
      A: "Nilo", B: "Yangtzé", C: "Mississippi", D: "Amazonas",
      correta: "D",
      explicacao: "O Amazonas lança no oceano mais água do que qualquer outro rio."
    },
    {
      pergunta: "Quantos ossos tem o corpo humano adulto?",
      A: "206", B: "186", C: "226", D: "256",
      correta: "A",
      explicacao: "Um bebê nasce com cerca de 300 ossos, que vão se juntando com o tempo."
    },
    {
      pergunta: "Qual é o menor país do mundo em área?",
      A: "Mônaco", B: "Malta", C: "Vaticano", D: "San Marino",
      correta: "C",
      explicacao: "O Vaticano tem menos de meio quilômetro quadrado."
    },
    {
      pergunta: "Quem escreveu Dom Casmurro?",
      A: "José de Alencar", B: "Jorge Amado", C: "Graciliano Ramos", D: "Machado de Assis",
      correta: "D",
      explicacao: "Machado de Assis publicou o livro em 1899."
    },
    {
      pergunta: "Que gás as plantas absorvem do ar para fazer a fotossíntese?",
      A: "Gás carbônico", B: "Oxigênio", C: "Nitrogênio", D: "Hélio",
      correta: "A",
      explicacao: "Elas absorvem gás carbônico e liberam oxigênio."
    }
  ],

  // ---------------------------------------------------------------- DIFÍCIL
  dificil: [
    {
      pergunta: "Qual é o elemento químico mais abundante no universo?",
      A: "Hélio", B: "Oxigênio", C: "Hidrogênio", D: "Carbono",
      correta: "C",
      explicacao: "O hidrogênio forma cerca de três quartos da matéria comum do universo."
    },
    {
      pergunta: "Em que ano caiu o Muro de Berlim?",
      A: "1987", B: "1989", C: "1991", D: "1993",
      correta: "B",
      explicacao: "O muro foi aberto em 9 de novembro de 1989."
    },
    {
      pergunta: "Qual é o ponto mais alto do Brasil?",
      A: "Pico da Bandeira", B: "Pico Paraná", C: "Monte Roraima", D: "Pico da Neblina",
      correta: "D",
      explicacao: "O Pico da Neblina, no Amazonas, tem cerca de 2.995 metros."
    },
    {
      pergunta: "Qual é a velocidade aproximada da luz no vácuo?",
      A: "300 mil km por segundo", B: "150 mil km por segundo", C: "30 mil km por segundo", D: "3 milhões de km por segundo",
      correta: "A",
      explicacao: "São cerca de 299.792 km por segundo."
    },
    {
      pergunta: "Qual é a capital da Austrália?",
      A: "Sydney", B: "Melbourne", C: "Canberra", D: "Perth",
      correta: "C",
      explicacao: "Canberra foi construída para ser a capital, como Brasília."
    },
    {
      pergunta: "Em qual planeta um dia dura mais do que um ano?",
      A: "Mercúrio", B: "Vênus", C: "Marte", D: "Netuno",
      correta: "B",
      explicacao: "Vênus leva cerca de 243 dias terrestres para girar uma vez e 225 para dar a volta no Sol."
    },
    {
      pergunta: "Em que ano começou a Revolução Francesa?",
      A: "1776", B: "1815", C: "1848", D: "1789",
      correta: "D",
      explicacao: "Ela começou com a tomada da Bastilha, em 14 de julho de 1789."
    },
    {
      pergunta: "Qual é o osso mais longo do corpo humano?",
      A: "Fêmur", B: "Tíbia", C: "Úmero", D: "Fíbula",
      correta: "A",
      explicacao: "O fêmur fica na coxa."
    }
  ],

  // ---------------------------------------------------------------- MUITO DIFÍCIL
  muitoDificil: [
    {
      pergunta: "Qual é o número atômico do carbono?",
      A: "4", B: "6", C: "8", D: "12",
      correta: "B",
      explicacao: "O carbono tem 6 prótons no núcleo."
    },
    {
      pergunta: "Quem foi o primeiro presidente do Brasil?",
      A: "Floriano Peixoto", B: "Prudente de Morais", C: "Deodoro da Fonseca", D: "Campos Sales",
      correta: "C",
      explicacao: "Deodoro proclamou a República em 1889 e governou até 1891."
    },
    {
      pergunta: "Qual é a raiz quadrada de 1.764?",
      A: "42", B: "38", C: "44", D: "48",
      correta: "A",
      explicacao: "42 × 42 = 1.764."
    },
    {
      pergunta: "Qual compositor já estava praticamente surdo quando estreou a sua Nona Sinfonia?",
      A: "Mozart", B: "Bach", C: "Chopin", D: "Beethoven",
      correta: "D",
      explicacao: "A Nona Sinfonia de Beethoven estreou em Viena, em 1824."
    },
    {
      pergunta: "Qual é a fórmula do ácido sulfúrico?",
      A: "H₂SO₃", B: "H₂SO₄", C: "HSO₄", D: "H₂S",
      correta: "B",
      explicacao: "São 2 átomos de hidrogênio, 1 de enxofre e 4 de oxigênio."
    },
    {
      pergunta: "Em que ano foi assinada a Lei Áurea?",
      A: "1822", B: "1871", C: "1888", D: "1889",
      correta: "C",
      explicacao: "A princesa Isabel assinou a lei em 13 de maio de 1888, abolindo a escravidão no Brasil."
    },
    {
      pergunta: "Onde fica o ponto mais profundo dos oceanos?",
      A: "Fossa das Marianas", B: "Fossa de Porto Rico", C: "Fossa de Java", D: "Fossa de Tonga",
      correta: "A",
      explicacao: "O Abismo Challenger, na Fossa das Marianas, passa de 10.900 metros de profundidade."
    },
    {
      pergunta: "Quantos corações tem um polvo?",
      A: "1", B: "2", C: "3", D: "4",
      correta: "C",
      explicacao: "Dois bombeiam o sangue para as brânquias e o terceiro, para o resto do corpo."
    }
  ]
};
