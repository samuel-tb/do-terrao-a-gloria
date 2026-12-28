// ===== DADOS DO JOGO =====
// Tudo que é lista fica aqui: países, clubes, seleções e nomes de prêmios.
// Clube: "Nome|força|cor 1|cor 2|estado (só Brasil)". Força = overall médio dos titulares.

const PAISES = {
  BRA: { nome: 'Brasil', conf: 'CONMEBOL', idioma: 'pt', moeda: { codigo: 'BRL', simbolo: 'R$', taxaPorEur: 6.0, taxaPorBrl: 1, casasDecimais: 2 }, sal: 0.8, vagas: [7, 6, 0], sobe: 4,
    copa: 'Copa do Brasil', supercopa: 'Supercopa do Brasil', jogador: 'Bola de Ouro do Brasileirão', time: 'Bola de Prata',
    ligas: [
      { nome: 'Brasileirão Série A', jogos: 38, artilheiro: 20, clubes: ['Flamengo|82|#c4122f|#111111|RJ','Palmeiras|81|#006437|#ffffff|SP','Cruzeiro|78|#0a3cc2|#ffffff|MG','Fluminense|77|#7a1737|#0a7a4b|RJ','Atlético-MG|76|#111111|#ffffff|MG','Corinthians|76|#ffffff|#111111|SP','São Paulo|75|#ffffff|#d3142a|SP','Bahia|76|#1553b5|#d3142a|BA','Grêmio|75|#1a9bd7|#111111|RS','Santos|74|#ffffff|#111111|SP','Vasco|75|#111111|#ffffff|RJ','Athletico-PR|74|#c8102e|#111111|PR','Bragantino|74|#ffffff|#d3142a|SP','Mirassol|73|#f5d000|#0c7a3d|SP','Fortaleza|72|#1449b0|#d3142a|CE','Vitória|72|#d3142a|#111111|BA','Coritiba|71|#ffffff|#00603a|PR','Juventude|70|#0c7a3d|#ffffff|RS','Novorizontino|70|#f5b800|#111111|SP','Vila Nova|68|#d3142a|#ffffff|GO'] },
      { nome: 'Brasileirão Série B', jogos: 38, artilheiro: 16, clubes: ['Botafogo|73|#111111|#ffffff|RJ','Internacional|73|#d3142a|#ffffff|RS','Ceará|70|#111111|#ffffff|CE','Sport|69|#d3142a|#111111|PE','Goiás|68|#0c7a3d|#ffffff|GO','Atlético-GO|68|#d3142a|#111111|GO','Chapecoense|68|#0c8a45|#ffffff|SC','Criciúma|68|#f5c400|#111111|SC','Remo|68|#0b2a66|#ffffff|PA','Cuiabá|67|#0c7a3d|#f5c400|MT','CRB|66|#d3142a|#ffffff|AL','Operário-PR|66|#111111|#ffffff|PR','Náutico|65|#d3142a|#ffffff|PE','Santa Cruz|64|#111111|#d3142a|PE','São Bernardo|64|#f5c400|#111111|SP','Botafogo-SP|64|#d3142a|#111111|SP','Athletic-MG|63|#111111|#ffffff|MG','Maringá|63|#111111|#d3142a|PR','Ferroviária|62|#7a1230|#ffffff|SP','Inter de Limeira|61|#111111|#ffffff|SP'] },
      { nome: 'Brasileirão Série C', jogos: 24, artilheiro: 11, clubes: ['América-MG|64|#0c7a3d|#111111|MG','Avaí|64|#1a6fc4|#ffffff|SC','Ponte Preta|62|#111111|#ffffff|SP','Londrina|62|#6cb8e6|#ffffff|PR','Paysandu|62|#1a9bd7|#ffffff|PA','Guarani|61|#0c7a3d|#ffffff|SP','Volta Redonda|60|#f5c400|#111111|RJ','Figueirense|60|#111111|#ffffff|SC','Ituano|59|#d3142a|#111111|SP','Botafogo-PB|59|#111111|#d3142a|PB','Caxias|59|#7a1230|#1a6fc4|RS','Brusque|58|#d3142a|#f5c400|SC','Confiança|57|#1553b5|#ffffff|SE','ASA|56|#111111|#ffffff|AL','Ypiranga-RS|57|#f5c400|#0c7a3d|RS','Floresta|56|#0c7a3d|#ffffff|CE'] },
      { nome: 'Capixabão (Série D)', jogos: 22, artilheiro: 11, clubes: ['Rio Branco-ES|55|#111111|#ffffff|ES','Desportiva Ferroviária|54|#7a1230|#ffffff|ES','Real Noroeste|54|#0c7a3d|#ffffff|ES','Porto Vitória|53|#0c7a3d|#f5c400|ES','Vitória-ES|53|#0b4fc2|#ffffff|ES','Serra|53|#d3142a|#111111|ES','Nova Venécia|52|#f5d000|#0b4fc2|ES','Rio Branco-VN|52|#0b4fc2|#ffffff|ES','Estrela do Norte|51|#111111|#ffffff|ES','Vilavelhense|51|#0b4fc2|#ffffff|ES','Jaguaré|51|#1553b5|#d3142a|ES','São Mateus|50|#0b4fc2|#ffffff|ES'] }
    ] },
  ARG: { nome: 'Argentina', conf: 'CONMEBOL', idioma: 'es', moeda: { codigo: 'ARS', simbolo: '$', taxaPorEur: 1080, taxaPorBrl: 180, casasDecimais: 0 }, sal: 0.45, vagas: [6, 6, 0], sobe: 2,
    copa: 'Copa Argentina', supercopa: 'Supercopa Argentina', jogador: 'Olimpia de Prata', time: 'Seleção do Campeonato Argentino',
    ligas: [
      { nome: 'Liga Profesional Argentina', jogos: 34, artilheiro: 17, clubes: ['River Plate|78|#ffffff|#d3142a','Boca Juniors|77|#0b2f7a|#f5c400','Racing|76|#7cc4ee|#ffffff','Estudiantes|75|#d3142a|#ffffff','Independiente|73|#d3142a|#ffffff','San Lorenzo|72|#0b2f7a|#d3142a','Vélez Sarsfield|73|#ffffff|#1553b5','Rosario Central|73|#1553b5|#f5c400','Lanús|73|#7a1230|#ffffff','Talleres|72|#0b2350|#ffffff','Argentinos Juniors|72|#d3142a|#ffffff','Huracán|70|#ffffff|#d3142a','Newell\'s Old Boys|69|#d3142a|#111111','Belgrano|70|#6cb8e6|#111111','Defensa y Justicia|69|#f5d000|#0c7a3d','Gimnasia La Plata|68|#0b2350|#ffffff','Platense|69|#6b4226|#ffffff','Banfield|67|#0c7a3d|#ffffff','Unión|68|#d3142a|#ffffff','Tigre|68|#1553b5|#d3142a'] },
      { nome: 'Primera Nacional', jogos: 34, artilheiro: 15, clubes: ['Colón|65|#d3142a|#111111','Quilmes|62|#ffffff|#0b2350','Ferro Carril Oeste|62|#0c7a3d|#ffffff','Chacarita Juniors|61|#d3142a|#111111','All Boys|60|#ffffff|#111111','Almirante Brown|60|#f5c400|#111111','San Martín de Tucumán|62|#d3142a|#ffffff','Atlanta|60|#1553b5|#f5c400'] }
    ] },
  URU: { nome: 'Uruguai', conf: 'CONMEBOL', idioma: 'es', moeda: { codigo: 'UYU', simbolo: '$U', taxaPorEur: 44, taxaPorBrl: 7.33, casasDecimais: 0 }, sal: 0.25, vagas: [3, 2, 0], sobe: 0,
    copa: 'Copa AUF Uruguay', supercopa: 'Supercopa Uruguaya', jogador: 'Craque do Campeonato Uruguaio', time: 'Seleção do Campeonato Uruguaio',
    ligas: [{ nome: 'Campeonato Uruguaio', jogos: 37, artilheiro: 17, clubes: ['Peñarol|74|#111111|#f5c400','Nacional|74|#ffffff|#1553b5','Liverpool-URU|67|#111111|#1553b5','Defensor Sporting|67|#5b2a86|#ffffff','Montevideo Wanderers|64|#111111|#ffffff','Danubio|64|#ffffff|#111111','Racing-URU|64|#ffffff|#0c7a3d','Boston River|63|#0c7a3d|#d3142a','Cerro Largo|62|#1553b5|#ffffff','Progreso|60|#f5c400|#d3142a','Cerro|60|#7cc4ee|#ffffff','Juventud|60|#1553b5|#ffffff'] }] },
  COL: { nome: 'Colômbia', conf: 'CONMEBOL', idioma: 'es', moeda: { codigo: 'COP', simbolo: '$', taxaPorEur: 4400, taxaPorBrl: 733.33, casasDecimais: 0 }, sal: 0.3, vagas: [4, 2, 0], sobe: 0,
    copa: 'Copa Colômbia', supercopa: 'Superliga Colombiana', jogador: 'Craque da Liga Colombiana', time: 'Seleção da Liga Colombiana',
    ligas: [{ nome: 'Liga BetPlay', jogos: 40, artilheiro: 18, clubes: ['Atlético Nacional|73|#0c7a3d|#ffffff','Millonarios|71|#1553b5|#ffffff','Junior|71|#d3142a|#ffffff','América de Cali|70|#d3142a|#ffffff','Independiente Medellín|69|#d3142a|#0b2350','Santa Fe|69|#d3142a|#ffffff','Deportes Tolima|69|#7a1230|#f5c400','Once Caldas|67|#ffffff|#111111','Deportivo Cali|66|#0c7a3d|#ffffff','Bucaramanga|66|#f5c400|#0c7a3d','Deportivo Pasto|62|#d3142a|#1553b5','Envigado|61|#e8741a|#0c7a3d'] }] },
  MEX: { nome: 'México', conf: 'CONCACAF', idioma: 'es', moeda: { codigo: 'MXN', simbolo: 'MX$', taxaPorEur: 21, taxaPorBrl: 3.5, casasDecimais: 2 }, sal: 0.9, vagas: [6, 0, 0], sobe: 0,
    copa: 'Leagues Cup', supercopa: 'Campeón de Campeones', jogador: 'Balón de Oro da Liga MX', time: 'Seleção da Liga MX',
    ligas: [{ nome: 'Liga MX', jogos: 34, artilheiro: 18, clubes: ['Club América|76|#f5d000|#0b2350','Toluca|76|#d3142a|#ffffff','Tigres|76|#f5b800|#1553b5','Monterrey|76|#0b2350|#ffffff','Cruz Azul|76|#1553b5|#ffffff','Chivas|74|#d3142a|#ffffff','Pumas|72|#0b2350|#c9a14a','Pachuca|72|#0b2350|#ffffff','León|70|#0c7a3d|#ffffff','Santos Laguna|67|#0c7a3d|#ffffff','Atlas|67|#d3142a|#111111','Necaxa|67|#d3142a|#ffffff','Tijuana|68|#d3142a|#111111','Querétaro|65|#1553b5|#111111','Puebla|64|#ffffff|#1553b5','FC Juárez|66|#8bc53f|#111111'] }] },
  EUA: { nome: 'Estados Unidos', conf: 'CONCACAF', idioma: 'en', moeda: { codigo: 'USD', simbolo: 'US$', taxaPorEur: 1.08, taxaPorBrl: 0.18, casasDecimais: 2 }, sal: 1, vagas: [8, 0, 0], sobe: 0,
    copa: 'US Open Cup', supercopa: 'Supporters\' Shield', jogador: 'MVP da MLS', time: 'MLS Best XI',
    ligas: [{ nome: 'MLS', jogos: 34, artilheiro: 22, clubes: ['Inter Miami|77|#f7b5cd|#111111','LAFC|74|#111111|#c9a14a','Los Angeles Galaxy|71|#ffffff|#0b2350','Philadelphia Union|72|#0b2350|#c9a14a','FC Cincinnati|73|#1553b5|#e8741a','Seattle Sounders|73|#5d9732|#1553b5','Columbus Crew|72|#f5e000|#111111','Vancouver Whitecaps|73|#ffffff|#0b2350','San Diego FC|72|#5b6770|#c9a14a','Orlando City|71|#5b2a86|#ffffff','New York City FC|71|#6cb8e6|#0b2350','New York Red Bulls|69|#ffffff|#d3142a','Atlanta United|69|#7a1230|#111111','Portland Timbers|68|#0c4a2a|#c9a14a','Austin FC|68|#00b140|#111111','Chicago Fire|69|#d3142a|#0b2350','D.C. United|65|#111111|#d3142a','San Jose Earthquakes|66|#0b4fc2|#111111','CF Montréal|64|#0b2350|#ffffff','Sporting Kansas City|64|#91b0d5|#0b2350'] }] },
  POR: { nome: 'Portugal', conf: 'UEFA', idioma: 'pt', moeda: { codigo: 'EUR', simbolo: '€', taxaPorEur: 1, taxaPorBrl: 0.1667, casasDecimais: 2 }, sal: 0.9, vagas: [2, 2, 1], sobe: 2,
    copa: 'Taça de Portugal', supercopa: 'Supertaça Cândido de Oliveira', jogador: 'Jogador do Ano da Liga Portugal', time: 'Onze do Ano da Liga Portugal',
    ligas: [
      { nome: 'Liga Portugal', jogos: 34, artilheiro: 23, clubes: ['Porto|81|#0b4fc2|#ffffff','Sporting|81|#00704a|#ffffff','Benfica|81|#d3142a|#ffffff','Braga|77|#d3142a|#ffffff','Vitória de Guimarães|73|#ffffff|#111111','Famalicão|73|#ffffff|#1553b5','Gil Vicente|71|#d3142a|#1553b5','Moreirense|70|#0c7a3d|#ffffff','Estoril|70|#f5d000|#1553b5','Rio Ave|70|#0c7a3d|#ffffff','Santa Clara|70|#d3142a|#ffffff','Casa Pia|69|#111111|#ffffff','Arouca|69|#f5d000|#1553b5','Nacional da Madeira|68|#111111|#ffffff','Estrela da Amadora|68|#d3142a|#0c7a3d','Alverca|68|#d3142a|#1553b5','Marítimo|67|#0c7a3d|#d3142a','Académico de Viseu|66|#111111|#ffffff'] },
      { nome: 'Liga Portugal 2', jogos: 34, artilheiro: 17, clubes: ['Tondela|65|#0c7a3d|#f5c400','AFS|64|#d3142a|#ffffff','Torreense|65|#1a9bd7|#d3142a','Chaves|64|#1553b5|#d3142a','Leixões|62|#d3142a|#ffffff','Penafiel|61|#d3142a|#111111','Feirense|61|#1553b5|#ffffff','Académica|62|#111111|#ffffff'] }
    ] },
  ESP: { nome: 'Espanha', conf: 'UEFA', idioma: 'es', moeda: { codigo: 'EUR', simbolo: '€', taxaPorEur: 1, taxaPorBrl: 0.1667, casasDecimais: 2 }, sal: 1.8, vagas: [5, 2, 1], sobe: 3,
    copa: 'Copa do Rei', supercopa: 'Supercopa da Espanha', jogador: 'Jogador da Temporada da LaLiga', time: 'Time do Ano da LaLiga',
    ligas: [
      { nome: 'LaLiga', jogos: 38, artilheiro: 27, clubes: ['Real Madrid|88|#ffffff|#c9a14a','Barcelona|88|#a50044|#004d98','Atlético de Madrid|84|#d3142a|#ffffff','Athletic Bilbao|80|#d3142a|#ffffff','Villarreal|80|#f5e000|#1553b5','Real Betis|79|#0c7a3d|#ffffff','Real Sociedad|78|#0b4fc2|#ffffff','Celta|77|#8ac3ee|#d3142a','Valencia|76|#ffffff|#e8741a','Sevilla|76|#ffffff|#d3142a','Osasuna|75|#d3142a|#0b2350','Rayo Vallecano|76|#ffffff|#d3142a','Getafe|75|#0b4fc2|#ffffff','Espanyol|76|#0b6fd0|#ffffff','Alavés|74|#0b4fc2|#ffffff','Levante|73|#0b2f7a|#a50044','Elche|73|#ffffff|#0c7a3d','Racing Santander|71|#ffffff|#0c7a3d','Deportivo La Coruña|71|#0b4fc2|#ffffff','Málaga|70|#5fb3e6|#ffffff'] },
      { nome: 'LaLiga 2', jogos: 42, artilheiro: 20, clubes: ['Girona|74|#d3142a|#ffffff','Mallorca|74|#d3142a|#111111','Real Oviedo|70|#0b4fc2|#ffffff','Almería|70|#d3142a|#ffffff','Las Palmas|70|#f5e000|#0b4fc2','Castellón|68|#ffffff|#111111','Sporting Gijón|68|#d3142a|#ffffff','Granada|67|#d3142a|#ffffff','Cádiz|66|#f5e000|#0b4fc2','Leganés|68|#ffffff|#0b4fc2','Burgos|67|#ffffff|#111111','Eibar|67|#7a1230|#0b2f7a','Córdoba|66|#ffffff|#0c7a3d','Albacete|65|#ffffff|#111111'] }
    ] },
  ING: { nome: 'Inglaterra', conf: 'UEFA', idioma: 'en', moeda: { codigo: 'GBP', simbolo: '£', taxaPorEur: 0.85, taxaPorBrl: 0.1417, casasDecimais: 2 }, sal: 2.6, vagas: [5, 2, 1], sobe: 3,
    copa: 'Copa da Inglaterra (FA Cup)', supercopa: 'Community Shield', jogador: 'Jogador do Ano da PFA', time: 'Time do Ano da PFA',
    ligas: [
      { nome: 'Premier League', jogos: 38, artilheiro: 26, clubes: ['Manchester City|87|#6cabdd|#ffffff','Arsenal|88|#ef0107|#ffffff','Liverpool|86|#c8102e|#ffffff','Chelsea|84|#034694|#ffffff','Manchester United|84|#da291c|#111111','Tottenham|80|#ffffff|#132257','Newcastle|82|#111111|#ffffff','Aston Villa|83|#670e36|#95bfe5','Brighton|80|#0057b8|#ffffff','Nottingham Forest|79|#dd0000|#ffffff','Crystal Palace|80|#1b458f|#c4122e','Bournemouth|80|#da291c|#111111','Brentford|79|#e30613|#ffffff','Fulham|79|#ffffff|#111111','Everton|79|#003399|#ffffff','Sunderland|78|#eb172b|#ffffff','Leeds United|77|#ffffff|#1d428a','Ipswich Town|74|#1c4fa1|#ffffff','Coventry City|74|#59cbe8|#ffffff','Hull City|72|#f18a00|#111111'] },
      { nome: 'Championship', jogos: 46, artilheiro: 23, clubes: ['West Ham|77|#7a263a|#1bb1e7','Wolverhampton|75|#fdb913|#111111','Burnley|74|#6c1d45|#99d6ea','Southampton|73|#d71920|#ffffff','Middlesbrough|72|#e11b22|#ffffff','Sheffield United|71|#ee2737|#111111','Norwich City|71|#fff200|#00a650','Birmingham City|72|#0000cc|#ffffff','Wrexham|70|#d3142a|#ffffff','Millwall|70|#0b2350|#ffffff','Derby County|70|#ffffff|#111111','West Bromwich|70|#122f67|#ffffff','Swansea City|70|#ffffff|#111111','Stoke City|70|#e03a3e|#ffffff','Watford|70|#fbee23|#111111','Bristol City|69|#e30613|#ffffff','Preston|68|#ffffff|#0b2350','Queens Park Rangers|69|#1d5ba4|#ffffff'] }
    ] },
  ITA: { nome: 'Itália', conf: 'UEFA', idioma: 'it', moeda: { codigo: 'EUR', simbolo: '€', taxaPorEur: 1, taxaPorBrl: 0.1667, casasDecimais: 2 }, sal: 1.6, vagas: [4, 2, 1], sobe: 3,
    copa: 'Copa da Itália', supercopa: 'Supercopa da Itália', jogador: 'MVP da Serie A', time: 'Time do Ano da Serie A',
    ligas: [
      { nome: 'Serie A', jogos: 38, artilheiro: 23, clubes: ['Inter de Milão|85|#0068a8|#111111','Napoli|84|#12a0d7|#ffffff','Juventus|83|#ffffff|#111111','Milan|83|#fb090b|#111111','Roma|81|#8e1f2f|#f0bc42','Atalanta|80|#1e71b8|#111111','Como|80|#0b4fc2|#ffffff','Bologna|79|#a21c26|#1a2f48','Lazio|79|#87d8f7|#ffffff','Fiorentina|78|#5b2a86|#ffffff','Torino|76|#8a1e03|#ffffff','Udinese|76|#ffffff|#111111','Sassuolo|75|#00a752|#111111','Genoa|75|#ad1919|#002037','Cagliari|74|#a2122c|#0b2350','Parma|74|#ffffff|#f5c400','Lecce|73|#f5d000|#d3142a','Venezia|72|#111111|#e8741a','Monza|72|#e4002b|#ffffff','Frosinone|71|#f5d000|#0b4fc2'] },
      { nome: 'Serie B', jogos: 38, artilheiro: 18, clubes: ['Cremonese|72|#d3142a|#8a8d8f','Hellas Verona|72|#0b2f7a|#f5c400','Pisa|71|#111111|#0b4fc2','Palermo|71|#f7b5cd|#111111','Sampdoria|68|#1b5497|#ffffff','Empoli|69|#0b6fd0|#ffffff','Catanzaro|67|#f5c400|#d3142a','Cesena|67|#ffffff|#111111','Modena|67|#f5d000|#0b4fc2','Juve Stabia|65|#f5d000|#0b2350','Avellino|65|#0c7a3d|#ffffff','Padova|64|#ffffff|#d3142a','Mantova|64|#ffffff|#d3142a','Carrarese|64|#ffffff|#0b6fd0'] }
    ] },
  ALE: { nome: 'Alemanha', conf: 'UEFA', idioma: 'de', moeda: { codigo: 'EUR', simbolo: '€', taxaPorEur: 1, taxaPorBrl: 0.1667, casasDecimais: 2 }, sal: 1.6, vagas: [4, 2, 1], sobe: 3,
    copa: 'Copa da Alemanha (DFB-Pokal)', supercopa: 'Supercopa da Alemanha', jogador: 'Jogador do Ano na Alemanha', time: 'Time do Ano da Bundesliga',
    ligas: [
      { nome: 'Bundesliga', jogos: 34, artilheiro: 26, clubes: ['Bayern de Munique|88|#dc052d|#ffffff','Borussia Dortmund|82|#fde100|#111111','Bayer Leverkusen|82|#e32221|#111111','RB Leipzig|81|#ffffff|#dd0741','Stuttgart|80|#ffffff|#e32219','Eintracht Frankfurt|79|#e1000f|#111111','Freiburg|78|#d3142a|#111111','Hoffenheim|78|#1961b5|#ffffff','Mainz 05|77|#c3141e|#ffffff','Borussia M\'gladbach|76|#ffffff|#111111','Werder Bremen|76|#1d9053|#ffffff','Augsburg|76|#ba3733|#46714d','Union Berlin|76|#eb1923|#ffffff','Colônia|75|#ffffff|#ed1c24','Hamburgo|75|#0a3f86|#ffffff','Schalke 04|73|#004d9d|#ffffff','Elversberg|71|#111111|#ffffff','Paderborn|70|#005ca9|#111111'] },
      { nome: '2. Bundesliga', jogos: 34, artilheiro: 19, clubes: ['Wolfsburg|75|#65b32e|#ffffff','Heidenheim|72|#e2001a|#003b79','St. Pauli|73|#624738|#ffffff','Hannover 96|70|#d3142a|#111111','Hertha Berlin|70|#005ca9|#ffffff','Nürnberg|68|#aa1124|#111111','Kaiserslautern|69|#d3142a|#ffffff','Bochum|68|#005ca9|#ffffff','Karlsruher|68|#0b4fc2|#ffffff','Darmstadt|69|#004e9e|#ffffff','Holstein Kiel|68|#005ca9|#d3142a','Magdeburg|66|#0b4fc2|#ffffff','Dynamo Dresden|66|#f5d000|#111111','Osnabrück|64|#5b2a86|#ffffff'] }
    ] },
  FRA: { nome: 'França', conf: 'UEFA', idioma: 'fr', moeda: { codigo: 'EUR', simbolo: '€', taxaPorEur: 1, taxaPorBrl: 0.1667, casasDecimais: 2 }, sal: 1.4, vagas: [3, 2, 1], sobe: 2,
    copa: 'Copa da França', supercopa: 'Troféu dos Campeões', jogador: 'Jogador do Ano da UNFP', time: 'Time do Ano da UNFP',
    ligas: [
      { nome: 'Ligue 1', jogos: 34, artilheiro: 23, clubes: ['Paris Saint-Germain|89|#004170|#da291c','Olympique de Marseille|81|#ffffff|#2faee0','Monaco|80|#ffffff|#e51b22','Lille|79|#e01e13|#20325f','Lyon|79|#ffffff|#1b4a9c','Lens|80|#fff200|#ec1c24','Rennes|78|#e13327|#111111','Strasbourg|79|#009fe3|#ffffff','Nice|76|#d3142a|#111111','Toulouse|76|#5b2a86|#ffffff','Brest|75|#ed1c24|#ffffff','Paris FC|75|#0b2350|#ffffff','Auxerre|73|#ffffff|#0b4fc2','Angers|72|#111111|#ffffff','Le Havre|72|#8ac3ee|#0b2350','Lorient|73|#f58113|#111111','Troyes|70|#0b4fc2|#ffffff','Le Mans|69|#d3142a|#f5c400'] },
      { nome: 'Ligue 2', jogos: 34, artilheiro: 18, clubes: ['Saint-Étienne|71|#00965e|#ffffff','Nantes|72|#fcd405|#009036','Metz|70|#7a1230|#ffffff','Reims|70|#d3142a|#ffffff','Montpellier|69|#0b2350|#e8741a','Guingamp|67|#d3142a|#111111','Red Star|66|#0c7a3d|#ffffff','Dunkerque|65|#0b4fc2|#ffffff','Grenoble|64|#0b4fc2|#ffffff','Rodez|65|#d3142a|#f5c400','Sochaux|64|#f5d000|#0b2350','Annecy|64|#d3142a|#ffffff'] }
    ] },
  HOL: { nome: 'Holanda', conf: 'UEFA', idioma: 'nl', moeda: { codigo: 'EUR', simbolo: '€', taxaPorEur: 1, taxaPorBrl: 0.1667, casasDecimais: 2 }, sal: 0.9, vagas: [2, 2, 1], sobe: 2,
    copa: 'Copa da Holanda (KNVB)', supercopa: 'Supercopa Johan Cruijff', jogador: 'Jogador do Ano da Eredivisie', time: 'Time do Ano da Eredivisie',
    ligas: [
      { nome: 'Eredivisie', jogos: 34, artilheiro: 23, clubes: ['PSV|81|#ed1c24|#ffffff','Feyenoord|79|#ed1c24|#111111','Ajax|79|#ffffff|#d2122e','AZ|77|#db0021|#ffffff','Twente|76|#e4002b|#ffffff','Utrecht|75|#d3142a|#ffffff','NEC|74|#d3142a|#0c7a3d','Groningen|73|#009a44|#ffffff','Heerenveen|72|#0b4fc2|#ffffff','Sparta Rotterdam|71|#d3142a|#ffffff','Go Ahead Eagles|72|#d3142a|#f5d000','Fortuna Sittard|70|#f5d000|#0c7a3d','PEC Zwolle|69|#0b4fc2|#ffffff','Excelsior|68|#111111|#d3142a'] },
      { nome: 'Eerste Divisie', jogos: 38, artilheiro: 22, clubes: ['Willem II|67|#d3142a|#0b2350','NAC Breda|67|#f5d000|#111111','Heracles|67|#111111|#ffffff','Vitesse|63|#f5d000|#111111','Roda JC|64|#f5d000|#111111','De Graafschap|64|#0b4fc2|#ffffff','Den Bosch|62|#0b4fc2|#ffffff','VVV-Venlo|61|#f5d000|#111111'] }
    ] },
  TUR: { nome: 'Turquia', conf: 'UEFA', idioma: 'tr', moeda: { codigo: 'TRY', simbolo: '₺', taxaPorEur: 38, taxaPorBrl: 6.33, casasDecimais: 2 }, sal: 1.3, vagas: [1, 2, 1], sobe: 0,
    copa: 'Copa da Turquia', supercopa: 'Supercopa da Turquia', jogador: 'Jogador do Ano da Süper Lig', time: 'Time do Ano da Süper Lig',
    ligas: [{ nome: 'Süper Lig', jogos: 34, artilheiro: 23, clubes: ['Galatasaray|82|#a90432|#fdb912','Fenerbahçe|81|#0b2350|#ffed00','Beşiktaş|78|#111111|#ffffff','Trabzonspor|77|#7a1737|#4ab3e2','İstanbul Başakşehir|75|#e8741a|#0b2350','Samsunspor|74|#d3142a|#ffffff','Göztepe|74|#f5c400|#d3142a','Alanyaspor|70|#e8741a|#0c7a3d','Konyaspor|70|#0c7a3d|#ffffff','Rizespor|70|#0c7a3d|#0b4fc2','Kasımpaşa|68|#0b2f7a|#ffffff','Gaziantep|69|#d3142a|#111111','Gençlerbirliği|67|#d3142a|#111111','Eyüpspor|67|#5b2a86|#f5c400'] }] },
  ARA: { nome: 'Arábia Saudita', conf: 'AFC', idioma: 'ar', moeda: { codigo: 'SAR', simbolo: 'SAR', taxaPorEur: 4.05, taxaPorBrl: 0.675, casasDecimais: 2 }, sal: 4, vagas: [5, 0, 0], sobe: 0,
    copa: 'Copa do Rei Saudita', supercopa: 'Supercopa Saudita', jogador: 'Jogador do Ano da Liga Saudita', time: 'Time do Ano da Liga Saudita',
    ligas: [{ nome: 'Liga Profissional Saudita', jogos: 34, artilheiro: 26, clubes: ['Al-Hilal|82|#0b4fc2|#ffffff','Al-Nassr|80|#f5e000|#0b4fc2','Al-Ittihad|79|#f5d000|#111111','Al-Ahli|80|#0c7a3d|#ffffff','Al-Qadsiah|77|#d3142a|#f5c400','Al-Ettifaq|72|#0c7a3d|#d3142a','Al-Shabab|72|#ffffff|#111111','Al-Taawoun|71|#f5d000|#0b4fc2','Al-Fateh|69|#0b4fc2|#0c7a3d','Neom|73|#1a9bd7|#ffffff','Al-Fayha|67|#e8741a|#0b4fc2','Al-Khaleej|68|#f5d000|#0c7a3d','Al-Riyadh|65|#d3142a|#111111','Damac|66|#d3142a|#f5c400'] }] },
  JAP: { nome: 'Japão', conf: 'AFC', idioma: 'ja', moeda: { codigo: 'JPY', simbolo: '¥', taxaPorEur: 165, taxaPorBrl: 27.5, casasDecimais: 0 }, sal: 0.6, vagas: [5, 0, 0], sobe: 0,
    copa: 'Copa do Imperador', supercopa: 'Supercopa do Japão', jogador: 'MVP da J.League', time: 'J.League Best XI',
    ligas: [{ nome: 'J1 League', jogos: 38, artilheiro: 19, clubes: ['Vissel Kobe|73|#7a1230|#ffffff','Kashima Antlers|74|#b71940|#0b2350','Sanfrecce Hiroshima|73|#5b2a86|#ffffff','Machida Zelvia|72|#0b2f7a|#ffffff','Kawasaki Frontale|72|#23b7cd|#111111','Urawa Reds|71|#d3142a|#111111','Yokohama F. Marinos|70|#0b4fc2|#d3142a','Gamba Osaka|70|#0b4fc2|#111111','Cerezo Osaka|69|#e5007d|#0b2350','FC Tokyo|69|#0b4fc2|#d3142a','Nagoya Grampus|69|#d3142a|#e8741a','Kashiwa Reysol|72|#f5e000|#111111','Kyoto Sanga|70|#5b2a86|#ffffff','Avispa Fukuoka|67|#0b2350|#ffffff','Shimizu S-Pulse|67|#f58113|#0b4fc2','Fagiano Okayama|65|#7a1230|#0b2350'] }] }
};

// Clubes de outros países: só aparecem como adversários nos torneios continentais ("Nome|força|cor 1|cor 2|país")
const EXTRAS = {
  UEFA: ['Club Brugge|79|#0066b3|#111111|BEL','Celtic|76|#018749|#ffffff|ING','Rangers|75|#1b458f|#ffffff|ING','Olympiacos|77|#d3142a|#ffffff|ESP','Shakhtar Donetsk|76|#f58113|#111111|UCR','Copenhague|74|#ffffff|#0b4fc2|NOR','Red Bull Salzburg|75|#ffffff|#d3142a|ALE','Slavia Praga|75|#d3142a|#ffffff|POL'],
  CONMEBOL: ['Colo-Colo|70|#ffffff|#111111|CHI','Universidad de Chile|71|#0b4fc2|#d3142a|CHI','Universidad Católica|69|#ffffff|#0b4fc2|CHI','LDU Quito|73|#ffffff|#0b2f7a|EQU','Independiente del Valle|73|#111111|#1a6fc4|EQU','Barcelona de Guayaquil|69|#f5d000|#0b2f7a|EQU','Olimpia|70|#ffffff|#111111|PAR','Cerro Porteño|71|#d3142a|#0b2f7a|PAR','Libertad|70|#111111|#ffffff|PAR','Bolívar|70|#5eb5e0|#ffffff|BOL','Universitario|70|#f2e6c9|#7a1230|PER','Alianza Lima|69|#0b2350|#ffffff|PER'],
  CONCACAF: ['Alajuelense|65|#d3142a|#111111|MEX','Olimpia-HON|64|#ffffff|#0b4fc2|MEX'],
  AFC: ['Al-Sadd|74|#ffffff|#111111|ARA','Al-Duhail|72|#c8102e|#111111|ARA','Al-Ain|73|#5b2a86|#ffffff|ARA','Shabab Al-Ahli|72|#d3142a|#0c7a3d|ARA','Ulsan HD|70|#0b4fc2|#f5d000|COR','Jeonbuk|71|#0c7a3d|#ffffff|COR','Persepolis|69|#d3142a|#ffffff|ARA','Buriram United|68|#0b2350|#ffffff|JAP']
};

// Clubes africanos (CAF) para Copa Intercontinental e Copa do Mundo de Clubes
const EXTRAS_CAF = [
  'Al Ahly|78|#d3142a|#ffffff|EG',
  'Mamelodi Sundowns|76|#f5d000|#0c7a3d|ZA',
  'Wydad Casablanca|75|#d3142a|#ffffff|MA',
  'Espérance de Tunis|74|#d3142a|#f5c400|TN'
];

const CONTINENTAIS = {
  CONMEBOL: { A: 'Copa Libertadores', B: 'Copa Sul-Americana', S: 'Recopa Sul-Americana', tamA: 32, tamB: 16, craque: 'Rei da América' },
  UEFA: { A: 'Liga dos Campeões', B: 'Liga Europa', C: 'Liga Conferência', S: 'Supercopa da UEFA', tamA: 32, tamB: 16, tamC: 8, craque: 'Melhor Jogador da Liga dos Campeões' },
  CONCACAF: { A: 'Copa dos Campeões da Concacaf', tamA: 16, craque: 'Bola de Ouro da Concacaf' },
  AFC: { A: 'Liga dos Campeões da Ásia Elite', tamA: 16, craque: 'Jogador do Ano da Ásia' }
};

const ESTADUAIS = { SP: 'Campeonato Paulista', RJ: 'Campeonato Carioca', MG: 'Campeonato Mineiro', RS: 'Campeonato Gaúcho', PR: 'Campeonato Paranaense', BA: 'Campeonato Baiano', PE: 'Campeonato Pernambucano', CE: 'Campeonato Cearense', GO: 'Campeonato Goiano', SC: 'Campeonato Catarinense', PA: 'Campeonato Paraense', MT: 'Campeonato Mato-Grossense', AL: 'Campeonato Alagoano', PB: 'Campeonato Paraibano', SE: 'Campeonato Sergipano', ES: 'Campeonato Capixaba' };

// Seleções: nome | força | confederação | bandeira (v = listras verticais, h = horizontais, + detalhe)
const SELECOES = {
  BRA: 'Brasil|85|CONMEBOL|h:#009b3a+losango', ARG: 'Argentina|86|CONMEBOL|h:#74acdf,#ffffff,#74acdf+sol', URU: 'Uruguai|79|CONMEBOL|h:#ffffff,#0038a8,#ffffff,#0038a8,#ffffff', COL: 'Colômbia|80|CONMEBOL|h:#fcd116,#fcd116,#003893,#ce1126',
  EQU: 'Equador|78|CONMEBOL|h:#ffdd00,#ffdd00,#034ea2,#ed1c24', PAR: 'Paraguai|75|CONMEBOL|h:#d52b1e,#ffffff,#0038a8', CHI: 'Chile|72|CONMEBOL|h:#ffffff,#d52b1e', PER: 'Peru|70|CONMEBOL|v:#d91023,#ffffff,#d91023', VEN: 'Venezuela|71|CONMEBOL|h:#ffcc00,#00247d,#cf142b', BOL: 'Bolívia|67|CONMEBOL|h:#d52b1e,#f9e300,#007934',
  FRA: 'França|88|UEFA|v:#0055a4,#ffffff,#ef4135', ESP: 'Espanha|88|UEFA|h:#aa151b,#f1bf00,#f1bf00,#aa151b', ING: 'Inglaterra|86|UEFA|h:#ffffff+cruz', POR: 'Portugal|85|UEFA|v:#006600,#ff0000,#ff0000', ALE: 'Alemanha|84|UEFA|h:#000000,#dd0000,#ffce00', HOL: 'Holanda|84|UEFA|h:#ae1c28,#ffffff,#21468b', ITA: 'Itália|82|UEFA|v:#009246,#ffffff,#ce2b37', BEL: 'Bélgica|81|UEFA|v:#000000,#fdda24,#ef3340', CRO: 'Croácia|80|UEFA|h:#ff0000,#ffffff,#171796', NOR: 'Noruega|80|UEFA|h:#ba0c2f+nordica', SUE: 'Suécia|78|UEFA|h:#006aa7+nordicaS', SUI: 'Suíça|78|UEFA|h:#d52b1e+mais', TUR: 'Turquia|79|UEFA|h:#e30a17+lua', POL: 'Polônia|76|UEFA|h:#ffffff,#dc143c', UCR: 'Ucrânia|76|UEFA|h:#0057b7,#ffd700',
  MEX: 'México|77|CONCACAF|v:#006847,#ffffff,#ce1126', EUA: 'Estados Unidos|77|CONCACAF|h:#b22234,#ffffff,#b22234,#ffffff,#b22234,#ffffff,#b22234+cantao', CAN: 'Canadá|75|CONCACAF|v:#d80621,#ffffff,#ffffff,#d80621',
  MAR: 'Marrocos|81|CAF|h:#c1272d+estrela', SEN: 'Senegal|79|CAF|v:#00853f,#fdef42,#e31b23', NGA: 'Nigéria|77|CAF|v:#008751,#ffffff,#008751', CMR: 'Camarões|75|CAF|v:#007a5e,#ce1126,#fcd116', EGI: 'Egito|76|CAF|h:#ce1126,#ffffff,#000000', CIV: 'Costa do Marfim|77|CAF|v:#f77f00,#ffffff,#009e60', ANG: 'Angola|70|CAF|h:#ce1126,#000000',
  JAP: 'Japão|79|AFC|h:#ffffff+disco', COR: 'Coreia do Sul|77|AFC|h:#ffffff+disco2', ARA: 'Arábia Saudita|71|AFC|h:#006c35+faixa', AUS: 'Austrália|74|AFC|h:#00247d+estrela2'
};

const POSICOES = {
  GOL: { nome: 'Goleiro', g: 0, a: 0.01, d: 0, x: 50, y: 90 },
  LE: { nome: 'Lateral-esquerdo', g: 0.04, a: 0.14, d: 2.2, x: 14, y: 70 },
  ZAG: { nome: 'Zagueiro', g: 0.06, a: 0.02, d: 1.9, x: 50, y: 75 },
  LD: { nome: 'Lateral-direito', g: 0.04, a: 0.14, d: 2.2, x: 86, y: 70 },
  VOL: { nome: 'Volante', g: 0.05, a: 0.07, d: 2.8, x: 50, y: 58 },
  MC: { nome: 'Meio-campista', g: 0.11, a: 0.15, d: 1.8, x: 24, y: 47 },
  MEI: { nome: 'Meia-atacante', g: 0.22, a: 0.26, d: 0.9, x: 62, y: 39 },
  PE: { nome: 'Ponta-esquerda', g: 0.3, a: 0.23, d: 0.8, x: 15, y: 22 },
  PD: { nome: 'Ponta-direita', g: 0.3, a: 0.23, d: 0.8, x: 85, y: 22 },
  CA: { nome: 'Centroavante', g: 0.42, a: 0.11, d: 0.3, x: 50, y: 12 }
};

// Desenho da camisa: v = listras verticais, h = horizontais, d = faixa diagonal, m = metade a metade, x = faixa no peito. Sem nada aqui = lisa.
const CAMISAS = {
  h: ['Flamengo','Sporting','Vitória','Sport','Remo','Santa Cruz','CRB','Celtic','Vila Nova','Queens Park Rangers','Ponta Grossa','Ferroviário','Serra'],
  v: ['Atlético-MG','Grêmio','Botafogo','Coritiba','Fluminense','Athletico-PR','Paysandu','Avaí','Náutico','Barcelona','Juventus','Inter de Milão','Milan','Newcastle','Sunderland','Atlético de Madrid','Athletic Bilbao','Real Betis','Real Sociedad','Racing','Estudiantes','Porto','Brighton','Brentford','Udinese','Atalanta','Peñarol','Junior','Atlético Nacional','PSV','Figueirense','Operário-PR','Espanyol','Deportivo La Coruña','Málaga','Trabzonspor','Bayer Leverkusen','Chivas','Santos Laguna','Gamba Osaka','Bologna','Sheffield United','West Bromwich','Stoke City','San Lorenzo','Rio Branco-ES','Estrela do Norte','Mixto','Treze','Central','Atlético de Alagoinhas','CSA','Club Brugge','Olympiacos','Independiente del Valle','Cerro Porteño','Libertad','Alianza Lima','Alajuelense','Ulsan HD'],
  d: ['Vasco','River Plate','Ponte Preta','Rayo Vallecano','Bolívar'],
  m: ['Newell\'s Old Boys','Feyenoord','Cagliari','Genoa','Galatasaray','Juventude','América-MG','Blackburn','Slavia Praga'],
  x: ['São Paulo','Boca Juniors','Fortaleza','Bahia','Paris Saint-Germain','Ajax','Sampdoria','Vélez Sarsfield','Crystal Palace','Guarani','Vitória-ES','Olimpia']
};

// Catálogo de estrelas mundiais reais para a corrida da Bola de Ouro
const ESTRELAS_MUNDIAIS = [
  { nome: 'Vinícius Jr.', pais: 'BRA', nasc: 2000, clube: 'Real Madrid', forca: 92 },
  { nome: 'Kylian Mbappé', pais: 'FRA', nasc: 1998, clube: 'Real Madrid', forca: 93 },
  { nome: 'Jude Bellingham', pais: 'ING', nasc: 2003, clube: 'Real Madrid', forca: 91 },
  { nome: 'Erling Haaland', pais: 'NOR', nasc: 2000, clube: 'Manchester City', forca: 92 },
  { nome: 'Rodri', pais: 'ESP', nasc: 1996, clube: 'Manchester City', forca: 91 },
  { nome: 'Lamine Yamal', pais: 'ESP', nasc: 2007, clube: 'Barcelona', forca: 91 },
  { nome: 'Mohamed Salah', pais: 'EGI', nasc: 1992, clube: 'Liverpool', forca: 89 },
  { nome: 'Pedri', pais: 'ESP', nasc: 2002, clube: 'Barcelona', forca: 89 },
  { nome: 'Florian Wirtz', pais: 'ALE', nasc: 2003, clube: 'Bayer Leverkusen', forca: 90 },
  { nome: 'Jamal Musiala', pais: 'ALE', nasc: 2003, clube: 'Bayern de Munique', forca: 90 },
  { nome: 'Bukayo Saka', pais: 'ING', nasc: 2001, clube: 'Arsenal', forca: 89 },
  { nome: 'Cole Palmer', pais: 'ING', nasc: 2002, clube: 'Chelsea', forca: 89 },
  { nome: 'Lautaro Martínez', pais: 'ARG', nasc: 1997, clube: 'Inter de Milão', forca: 89 },
  { nome: 'Raphinha', pais: 'BRA', nasc: 1996, clube: 'Barcelona', forca: 88 },
  { nome: 'Federico Valverde', pais: 'URU', nasc: 1998, clube: 'Real Madrid', forca: 88 },
  { nome: 'Phil Foden', pais: 'ING', nasc: 2000, clube: 'Manchester City', forca: 88 },
  { nome: 'Viktor Gyökeres', pais: 'SUE', nasc: 1998, clube: 'Sporting', forca: 88 },
  { nome: 'Julián Álvarez', pais: 'ARG', nasc: 2000, clube: 'Atlético de Madrid', forca: 88 },
  { nome: 'Estêvão', pais: 'BRA', nasc: 2007, clube: 'Chelsea', forca: 89 },
  { nome: 'Endrick', pais: 'BRA', nasc: 2006, clube: 'Real Madrid', forca: 88 },
  { nome: 'Arda Güler', pais: 'TUR', nasc: 2005, clube: 'Real Madrid', forca: 88 },
  { nome: 'Kobbie Mainoo', pais: 'ING', nasc: 2005, clube: 'Manchester United', forca: 86 },
  { nome: 'Ousmane Dembélé', pais: 'FRA', nasc: 1997, clube: 'Paris Saint-Germain', forca: 88 },
  { nome: 'Désiré Doué', pais: 'FRA', nasc: 2005, clube: 'Paris Saint-Germain', forca: 88 },
  { nome: 'Vitinha', pais: 'POR', nasc: 2000, clube: 'Paris Saint-Germain', forca: 88 },
  { nome: 'Franco Mastantuono', pais: 'ARG', nasc: 2007, clube: 'River Plate', forca: 87 },
  { nome: 'Kenan Yıldız', pais: 'TUR', nasc: 2005, clube: 'Juventus', forca: 86 }
];

// Bancos de nomes para geração realista de futuros craques (regens) em anos avançados
const REGENS_NOMES = {
  BRA: { p: ['Gabriel', 'Lucas', 'Matheus', 'Cauã', 'João Pedro', 'Enzo', 'Rafael', 'Kauan', 'Vinícius', 'Pedro Henrique', 'Breno', 'Thiago'], s: ['Silva', 'Oliveira', 'Costa', 'Mendes', 'Teixeira', 'Ribeiro', 'Almeida', 'Santana', 'Barbosa', 'Nogueira', 'Ferreira', 'Moreira'] },
  ARG: { p: ['Thiago', 'Mateo', 'Bautista', 'Valentín', 'Santiago', 'Benjamín', 'Julián', 'Lautaro', 'Joaquín', 'Tomás'], s: ['Fernández', 'Romero', 'Gómez', 'Álvarez', 'Paredes', 'Echeverri', 'Sosa', 'Domínguez', 'Acuña', 'Riquelme'] },
  FRA: { p: ['Léo', 'Hugo', 'Théo', 'Mathis', 'Sacha', 'Enzo', 'Malo', 'Noah', 'Kylian', 'Ibrahim'], s: ['Moreau', 'Laurent', 'Diallo', 'Camara', 'Mercier', 'Lefèvre', 'Konaté', 'Dupont', 'Chevalier', 'Bamba'] },
  ESP: { p: ['Hugo', 'Martín', 'Alejandro', 'Pablo', 'Adrián', 'Iker', 'Álvaro', 'Diego', 'Marc', 'Nicolás'], s: ['Navarro', 'Serrano', 'Morales', 'Vázquez', 'Castillo', 'Ortega', 'Molina', 'Delgado', 'Domínguez', 'Ramos'] },
  ING: { p: ['Oliver', 'Harry', 'Jack', 'Charlie', 'Alfie', 'Jude', 'Ethan', 'Mason', 'Leo', 'Callum'], s: ['Sterling', 'Bennett', 'Harrison', 'Cole', 'Walker', 'Palmer', 'Barker', 'Knight', 'Fletcher', 'Ward'] },
  ALE: { p: ['Lukas', 'Leon', 'Jonas', 'Felix', 'Maximilian', 'Noah', 'Elias', 'Florian', 'Tim', 'Julian'], s: ['Weber', 'Wagner', 'Becker', 'Hoffmann', 'Schäfer', 'Koch', 'Bauer', 'Richter', 'Klein', 'Brandt'] },
  ITA: { p: ['Lorenzo', 'Matteo', 'Alessandro', 'Riccardo', 'Edoardo', 'Niccolò', 'Davide', 'Simone', 'Filippo', 'Tommaso'], s: ['Conti', 'Ricci', 'Esposito', 'Moretti', 'Bellini', 'Ferrara', 'Lombardi', 'Gallo', 'Greco', 'Marchetti'] },
  POR: { p: ['Diogo', 'Gonçalo', 'Tiago', 'Afonso', 'Martim', 'Rodrigo', 'João', 'Rafael', 'Duarte', 'Tomás'], s: ['Mendes', 'Ferreira', 'Pereira', 'Oliveira', 'Cardoso', 'Ribeiro', 'Teixeira', 'Sousa', 'Neves', 'Lopes'] },
  HOL: { p: ['Daan', 'Sem', 'Lucas', 'Milan', 'Bram', 'Finn', 'Thijs', 'Jesse', 'Luuk', 'Tijjani'], s: ['de Jong', 'van Dijk', 'Bakker', 'Jansen', 'Visser', 'Smit', 'Meijer', 'Vermeer', 'Kramer', 'de Vries'] },
  URU: { p: ['Facundo', 'Agustín', 'Matías', 'Rodrigo', 'Sebastián', 'Emiliano', 'Nicolás', 'Bruno'], s: ['Bentancur', 'Araújo', 'Olivera', 'Pereyra', 'Sánchez', 'Suárez', 'Núñez', 'Cabrera'] },
  COL: { p: ['Jhon', 'Luis', 'Camilo', 'Sebastián', 'Andrés', 'Mateo', 'Juan', 'Yaser'], s: ['Díaz', 'Córdoba', 'Ríos', 'Asprilla', 'Mosquera', 'Quintero', 'Arias', 'Valdez'] },
  BEL: { p: ['Arthur', 'Noah', 'Lucas', 'Liam', 'Jules', 'Mathéo', 'Stan', 'Yari'], s: ['De Bruyne', 'Peeters', 'Mertens', 'Vermeulen', 'Claes', 'Maes', 'Jacobs', 'Willems'] },
  NOR: { p: ['Sander', 'Magnus', 'Tobias', 'Kristian', 'Henrik', 'Oskar', 'Filip', 'Kasper'], s: ['Solberg', 'Ødegaard', 'Lindholm', 'Berge', 'Nilsen', 'Haugen', 'Bakke', 'Eriksen'] },
  MAR: { p: ['Achraf', 'Youssef', 'Bilal', 'Ilias', 'Amine', 'Sofyan', 'Azzedine', 'Adam'], s: ['El Khannouss', 'Benali', 'Ziyech', 'Rahimi', 'Ounahi', 'Amrabat', 'Bounou', 'Tazi'] },
  JAP: { p: ['Haruto', 'Ren', 'Sora', 'Yuto', 'Kaito', 'Riku', 'Takumi', 'Daichi'], s: ['Tanaka', 'Sato', 'Kubo', 'Mitoma', 'Endo', 'Nakamura', 'Kobayashi', 'Watanabe'] }
};
