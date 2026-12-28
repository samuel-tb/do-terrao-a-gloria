// ===== DADOS: PRENOMES DE CULTURA POP PARA OS CRAQUES GERADOS (REGENS) =====
// Pais "criativos" batizam os filhos em homenagem a heróis de filmes, animes, séries, games e lendas do futebol.
const NOMES_CULTURA_POP = {
  filmes: [
    'Rocky', 'Neo', 'Maverick', 'Rambo', 'Indiana', 'Vito', 'Django', 'Forrest', 'Anakin', 'Thor',
    'Tony', 'Logan', 'Bruce', 'Marty', 'Luke', 'Han', 'Morpheus', 'Bane', 'Rick', 'Optimus',
    'Shrek', 'Simba', 'Aragorn', 'Legolas', 'Frodo', 'Gandalf', 'Harry', 'Hagrid', 'Jack Sparrow', 'Ethan',
    'Dominic', 'Rocco', 'Maximus', 'Leonidas', 'Wolverine', 'Groot', 'Peter Parker', 'Clark', 'Obi-Wan', 'Yoda'
  ],
  animes: [
    'Goku', 'Naruto', 'Luffy', 'Zoro', 'Itachi', 'Tanjiro', 'Eren', 'Levi', 'Gojo', 'Vegeta',
    'Kakashi', 'Sasuke', 'Ichigo', 'Light', 'Tsubasa', 'Hyuga', 'Gohan', 'Trunks', 'Sanji', 'Killua',
    'Gon', 'Seiya', 'Shiryu', 'Ikki', 'Yusuke', 'Kenshin', 'Saitama', 'Deku', 'Bakugo', 'Todoroki',
    'Inuyasha', 'Piccolo', 'Kurama', 'Isagi', 'Bachira', 'Nagi', 'Rin', 'Hinata', 'Kageyama', 'Edward',
    'Meliodas', 'Asta', 'Yuji', 'Megumi', 'Ace'
  ],
  series: [
    'Walter', 'Jesse', 'Tyrion', 'Jon Snow', 'Eleven', 'Dustin', 'Thomas Shelby', 'Arthur Shelby', 'Ragnar', 'Bjorn',
    'Uhtred', 'Dexter', 'Sheldon', 'Joey', 'Chandler', 'Ross', 'Barney', 'Ted', 'Michael Scofield', 'Saul',
    'Daryl', 'Negan', 'Geralt', 'Mando', 'Tokyo', 'Berlim', 'Rio', 'Denver', 'Gumball', 'Finn',
    'Ben 10', 'Homer', 'Bart', 'Chaves', 'Kiko', 'Seu Madruga', 'Ted Lasso', 'Roy Kent'
  ],
  games: [
    'Sonic', 'Mario', 'Kratos', 'Link', 'Luigi', 'Zelda', 'Cloud', 'Sephiroth', 'Ryu', 'Ken',
    'Chun', 'Dante', 'Leon', 'Chris Redfield', 'Solid Snake', 'Pac', 'Crash', 'Spyro', 'Master Chief', 'Ezio',
    'Altair', 'Arthur Morgan', 'Joel', 'Ellie', 'Nathan Drake', 'Lara', 'Steve', 'Pikachu', 'Ash', 'Atreus',
    'Scorpion', 'Sub-Zero', 'Liu Kang', 'Raiden', 'Trevor', 'Franklin', 'CJ', 'Kirby'
  ],
  lendas: [
    'Pelé', 'Zico', 'Maradona', 'Ronaldo', 'Ronaldinho', 'Romário', 'Kaká', 'Messi', 'Cristiano', 'Zidane',
    'Garrincha', 'Sócrates', 'Cruyff', 'Beckenbauer', 'Neymar', 'Rivaldo', 'Adriano', 'Bebeto', 'Cafu', 'Roberto Carlos',
    'Raí', 'Tostão', 'Rivelino', 'Falcão', 'Didi', 'Puskás', 'Eusébio', 'Platini', 'Baggio', 'Maldini',
    'Totti', 'Pirlo', 'Iniesta', 'Xavi', 'Henry', 'Ibrahimović', 'Batistuta', 'Riquelme', 'Francescoli', 'Valderrama',
    'Drogba', 'Eto\'o', 'Weah', 'Mbappé', 'Haaland', 'Vini Jr', 'Modrić', 'Beckham', 'Gerrard', 'Lampard'
  ]
};

// Peso de cada categoria por país (as que faltam valem 1). Países ausentes usam pesos iguais.
const PREFERENCIA_CULTURA_POP = {
  BRA: { animes: 2.2, lendas: 2.2, series: 1.2, filmes: 1, games: 1 },
  JAP: { animes: 4, games: 2, filmes: 0.6, series: 0.5, lendas: 0.6 },
  COR: { animes: 2, games: 2.5, series: 1, filmes: 0.8, lendas: 0.6 },
  ING: { filmes: 2.5, series: 2, games: 1, animes: 0.6, lendas: 1 },
  EUA: { filmes: 3, series: 2, games: 1.5, animes: 0.8, lendas: 0.5 },
  CAN: { filmes: 2.5, series: 2, games: 1.3, animes: 0.8, lendas: 0.5 },
  AUS: { filmes: 2.2, series: 1.8, games: 1.2, animes: 0.7, lendas: 0.6 },
  ARG: { lendas: 3, filmes: 1, series: 1, animes: 1, games: 0.8 },
  URU: { lendas: 2.5, filmes: 1, series: 1, animes: 0.9, games: 0.8 },
  MEX: { series: 1.8, filmes: 1.5, animes: 1.4, lendas: 1.2, games: 1 },
  ESP: { lendas: 1.8, series: 1.6, filmes: 1.2, animes: 1, games: 1 },
  ITA: { lendas: 2, filmes: 1.5, series: 1, animes: 1, games: 0.8 },
  FRA: { animes: 1.8, lendas: 1.5, filmes: 1.2, series: 1, games: 1 },
  POR: { lendas: 2, series: 1.2, filmes: 1, animes: 1, games: 1 },
  NOR: { series: 2, filmes: 1.5, games: 1.4, lendas: 0.8, animes: 0.8 },
  SUE: { series: 2, filmes: 1.5, games: 1.4, lendas: 0.8, animes: 0.8 }
};
