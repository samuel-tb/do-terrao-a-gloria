// ===== DADOS: JOGADORES REAIS (PARA EVENTOS DE VESTIÁRIO E ESQUEMAS) =====
// Formato: "Nome|anoNascimento". Usados enquanto ainda estão em atividade no ano da carreira.
// Em anos distantes no futuro, quando todos já se aposentaram, o motor volta a gerar nomes fictícios.

const JOGADORES_REAIS_CLUBE = {
  // Brasil - Série A
  'Flamengo': ['Arrascaeta|1994', 'Bruno Henrique|1990', 'Pedro|1997', 'Gerson|1997', 'Léo Ortiz|1996', 'Léo Pereira|1996', 'Erick Pulgar|1994', 'Luiz Araújo|1996', 'Wesley|2003', 'Rossi|1995'],
  'Palmeiras': ['Gustavo Gómez|1993', 'Raphael Veiga|1995', 'Weverton|1987', 'Flaco López|2000', 'Maurício|2001', 'Joaquín Piquerez|1998', 'Murilo|1997', 'Richard Ríos|2000', 'Vitor Roque|2005', 'Paulinho|2000'],
  'Cruzeiro': ['Matheus Pereira|1996', 'Gabigol|1996', 'Cássio|1987', 'Lucas Romero|1994', 'Kaio Jorge|2002', 'Fabrício Bruno|1996', 'William|1995', 'Dudu|1992'],
  'Fluminense': ['Jhon Arias|1997', 'Germán Cano|1988', 'Paulo Henrique Ganso|1989', 'Fábio|1980', 'Martinelli|2001', 'Thiago Silva|1984', 'Keno|1989', 'Samuel Xavier|1990'],
  'Atlético-MG': ['Hulk|1986', 'Gustavo Scarpa|1994', 'Guilherme Arana|1997', 'Everson|1990', 'Alan Franco|1998', 'Júnior Alonso|1993', 'Lyanco|1997', 'Rony|1995'],
  'Corinthians': ['Yuri Alberto|2001', 'Rodrigo Garro|1998', 'Memphis Depay|1994', 'Hugo Souza|1999', 'André Carrillo|1991', 'Breno Bidon|2005', 'Félix Torres|1997', 'Matheuzinho|2000'],
  'São Paulo': ['Lucas Moura|1992', 'Jonathan Calleri|1993', 'Luciano|1993', 'Oscar|1991', 'Rafael|1989', 'Arboleda|1991', 'Alisson|1993', 'Pablo Maia|2002'],
  'Bahia': ['Éverton Ribeiro|1989', 'Cauly|1995', 'Jean Lucas|1998', 'Luciano Juba|1999', 'Caio Alexandre|1999', 'Erick Pulga|2000', 'Santiago Arias|1992'],
  'Grêmio': ['Franco Cristaldo|1996', 'Martin Braithwaite|1991', 'Mathías Villasanti|1997', 'Walter Kannemann|1991', 'Gustavo Cuéllar|1992', 'Edenílson|1989'],
  'Santos': ['Neymar|1992', 'Guilherme|1995', 'João Schmidt|1993', 'Diego Pituca|1992', 'Tiquinho Soares|1991', 'Gabriel Brazão|2000', 'Soteldo|1997'],
  'Vasco': ['Philippe Coutinho|1992', 'Pablo Vegetti|1988', 'Léo Jardim|1995', 'Lucas Piton|2000', 'Paulo Henrique|1996', 'Dimitri Payet|1987', 'Rayan|2006'],
  'Athletico-PR': ['Alan Kardec|1989', 'Bruno Zapelli|2002', 'Mycael|2004', 'Lucas Esquivel|2001', 'Felipinho|2001', 'Giuliano|1990'],
  'Bragantino': ['Eduardo Sasha|1992', 'Cleiton|1997', 'Juninho Capixaba|1997', 'Lucas Evangelista|1995', 'Jhon Jhon|2002', 'Thiago Borbas|2002'],
  'Mirassol': ['Reinaldo|1989', 'Alex Muralha|1989', 'Danielzinho|1994', 'Chico Kim|1991', 'Gabriel|1990', 'Iury Castilho|1995'],
  'Fortaleza': ['Juan Martín Lucero|1991', 'Yago Pikachu|1992', 'João Ricardo|1988', 'Tinga|1993', 'Moisés|1996', 'Tomás Pochettino|1996', 'David Luiz|1987'],
  'Vitória': ['Matheuzinho|1997', 'Wagner Leonardo|1999', 'Lucas Arcanjo|1998', 'Osvaldo|1987', 'Willian Oliveira|1993', 'Janderson|1999'],
  'Coritiba': ['Josué|1990', 'Sebastián Gómez|1996', 'Pedro Morisco|2004', 'Lucas Ronier|2004', 'Dellatorre|1992'],
  'Juventude': ['Nenê|1981', 'Alan Ruschel|1989', 'Jadson|1993', 'Erick Farias|1997', 'Mandaca|2001'],
  'Novorizontino': ['Jordi|1993', 'Marlon|1990', 'Waguininho|1990', 'Robson|1991', 'César Martins|1992'],
  'Vila Nova': ['Alesson|1999', 'Ralf|1984', 'Halls|1999', 'Tiago Pagnussat|1990', 'Gabriel Poveda|1998'],

  // Brasil - Série B e C
  'Botafogo': ['Igor Jesus|2001', 'Jefferson Savarino|1996', 'John|1996', 'Marlon Freitas|1995', 'Gregore|1994', 'Alex Telles|1992', 'Alexander Barboza|1995'],
  'Internacional': ['Alan Patrick|1991', 'Rafael Borré|1995', 'Enner Valencia|1989', 'Sergio Rochet|1993', 'Bruno Henrique|1989', 'Vitão|2000', 'Wesley|1999'],
  'Ceará': ['Erick Pulga|2000', 'Lucas Mugni|1992', 'Lourenço|1997', 'Pedro Raul|1996', 'Bruno Ferreira|1994'],
  'Sport': ['Lucas Lima|1990', 'Gustavo Coutinho|1999', 'Caíque França|1995', 'Chrystian Barletta|2001', 'Sérgio Oliveira|1992'],
  'Goiás': ['Tadeu|1992', 'Marcão|1991', 'Messias|1994', 'Juninho|1987', 'Anselmo Ramon|1988'],
  'Atlético-GO': ['Shaylon|1997', 'Luiz Fernando|1996', 'Ronaldo|1996', 'Alix Vinícius|1999', 'Guilherme Romão|1997'],
  'Chapecoense': ['Bruno Leonardo|1996', 'Giovanni Augusto|1989', 'Rafael Carvalheira|1999', 'Mário Sérgio|1995'],
  'Criciúma': ['Fellipe Mateus|1991', 'Rodrigo|1987', 'Marcelo Hermes|1995', 'Morelli|1997', 'Neto Pessoa|1994'],
  'Remo': ['Pedro Rocha|1994', 'Jaderson|2000', 'Marcelo Rangel|1988', 'Ytalo|1988', 'Felipe Vizeu|1997'],
  'Cuiabá': ['Walter|1987', 'Alan Empereur|1994', 'Denilson|2001', 'Derik Lacerda|1999', 'Lucas Mineiro|1996'],
  'CRB': ['Anselmo Ramon|1988', 'Gegê|1994', 'Matheus Albino|1995', 'Léo Pereira|2000', 'Hereda|1998'],
  'América-MG': ['Ricardo Silva|1992', 'Moisés|1991', 'Fabinho|1999', 'Cauã Barros|2004', 'Figueiredo|2001'],
  'Avaí': ['Giovanni|1994', 'Eduardo Brock|1991', 'Hygor|1992', 'Vagner Love|1984', 'Marcos Vinícius|1997'],
  'Ponte Preta': ['Elvis|1990', 'Jeh|1999', 'Diogo Silva|1986', 'Emerson Santos|1995'],
  'Guarani': ['João Victor|1999', 'Caio Dantas|1993', 'Matheus Bueno|1998', 'Anderson Leite|1993'],
  'Paysandu': ['Nicolas|1989', 'Leandro Vilela|1995', 'Matheus Nogueira|1997', 'Rossi|1993'],
  'Náutico': ['Paulo Sérgio|1989', 'Patrick Allan|1994', 'Marco Antônio|1997', 'Bruno Mezenga|1988'],
  'Santa Cruz': ['Thiago Galhardo|1989', 'Toty|1991', 'João Pedro|1998', 'Israel|1994'],

  // Espanha
  'Real Madrid': ['Vinícius Jr.|2000', 'Kylian Mbappé|1998', 'Jude Bellingham|2003', 'Rodrygo|2001', 'Federico Valverde|1998', 'Thibaut Courtois|1992', 'Eduardo Camavinga|2002', 'Aurélien Tchouaméni|2000', 'Antonio Rüdiger|1993', 'Endrick|2006'],
  'Barcelona': ['Lamine Yamal|2007', 'Pedri|2002', 'Raphinha|1996', 'Robert Lewandowski|1988', 'Gavi|2004', 'Frenkie de Jong|1997', 'Dani Olmo|1998', 'Jules Koundé|1998', 'Ronald Araújo|1999'],
  'Atlético de Madrid': ['Antoine Griezmann|1991', 'Julián Álvarez|2000', 'Jan Oblak|1993', 'Rodrigo De Paul|1994', 'Marcos Llorente|1995', 'Koke|1992', 'Alexander Sørloth|1995'],
  'Athletic Bilbao': ['Nico Williams|2002', 'Iñaki Williams|1994', 'Oihan Sancet|2000', 'Unai Simón|1997', 'Dani Vivian|1999'],
  'Villarreal': ['Álex Baena|2001', 'Gerard Moreno|1992', 'Dani Parejo|1989', 'Ayoze Pérez|1993', 'Yeremy Pino|2002'],
  'Real Betis': ['Isco|1992', 'Giovani Lo Celso|1996', 'Antony|2000', 'Johnny Cardoso|2001', 'Marc Bartra|1991'],
  'Real Sociedad': ['Mikel Oyarzabal|1997', 'Takefusa Kubo|2001', 'Martín Zubimendi|1999', 'Brais Méndez|1997'],
  'Sevilla': ['Dodi Lukébakio|1997', 'Saúl Ñíguez|1994', 'Nemanja Gudelj|1991', 'Loïc Badé|2000'],
  'Valencia': ['José Gayà|1995', 'Hugo Duro|1999', 'Javi Guerra|2003', 'Pepelu|1998'],

  // Inglaterra
  'Manchester City': ['Erling Haaland|2000', 'Rodri|1996', 'Phil Foden|2000', 'Bernardo Silva|1994', 'Rúben Dias|1997', 'Ederson|1993', 'Joško Gvardiol|2002', 'Savinho|2004', 'Omar Marmoush|1999'],
  'Arsenal': ['Bukayo Saka|2001', 'Martin Ødegaard|1998', 'Declan Rice|1999', 'William Saliba|2001', 'Gabriel Magalhães|1997', 'Gabriel Martinelli|2001', 'Kai Havertz|1999', 'David Raya|1995'],
  'Liverpool': ['Mohamed Salah|1992', 'Virgil van Dijk|1991', 'Alisson|1992', 'Alexis Mac Allister|1998', 'Luis Díaz|1997', 'Dominik Szoboszlai|2000', 'Cody Gakpo|1999', 'Ryan Gravenberch|2002'],
  'Chelsea': ['Cole Palmer|2002', 'Enzo Fernández|2001', 'Moisés Caicedo|2001', 'Reece James|1999', 'Pedro Neto|2000', 'Nicolas Jackson|2001', 'Estêvão|2007'],
  'Manchester United': ['Bruno Fernandes|1994', 'Casemiro|1992', 'Lisandro Martínez|1998', 'Kobbie Mainoo|2005', 'Alejandro Garnacho|2004', 'Amad Diallo|2002', 'Matthijs de Ligt|1999'],
  'Tottenham': ['Son Heung-min|1992', 'James Maddison|1996', 'Cristian Romero|1998', 'Dejan Kulusevski|2000', 'Richarlison|1997', 'Dominic Solanke|1997'],
  'Newcastle': ['Bruno Guimarães|1997', 'Alexander Isak|1999', 'Anthony Gordon|2001', 'Sandro Tonali|2000', 'Joelinton|1996'],
  'Aston Villa': ['Emiliano Martínez|1992', 'Ollie Watkins|1995', 'Morgan Rogers|2002', 'Youri Tielemans|1997', 'John McGinn|1994'],
  'West Ham': ['Lucas Paquetá|1997', 'Jarrod Bowen|1996', 'Mohammed Kudus|2000', 'Tomáš Souček|1995'],
  'Brighton': ['Kaoru Mitoma|1997', 'João Pedro|2001', 'Lewis Dunk|1991', 'Carlos Baleba|2004'],
  'Nottingham Forest': ['Murillo|2002', 'Morgan Gibbs-White|2000', 'Chris Wood|1991', 'Callum Hudson-Odoi|2000'],
  'Fulham': ['Andreas Pereira|1996', 'Rodrigo Muniz|2001', 'Antonee Robinson|1997', 'Bernd Leno|1992'],

  // Itália
  'Inter de Milão': ['Lautaro Martínez|1997', 'Nicolò Barella|1997', 'Marcus Thuram|1997', 'Alessandro Bastoni|1999', 'Hakan Çalhanoğlu|1994', 'Federico Dimarco|1997'],
  'Napoli': ['Romelu Lukaku|1993', 'Scott McTominay|1996', 'Giovanni Di Lorenzo|1993', 'Stanislav Lobotka|1994', 'David Neres|1997', 'Alessandro Buongiorno|1999'],
  'Juventus': ['Dušan Vlahović|2000', 'Kenan Yıldız|2005', 'Bremer|1997', 'Manuel Locatelli|1998', 'Teun Koopmeiners|1998', 'Andrea Cambiaso|2000'],
  'Milan': ['Rafael Leão|1999', 'Christian Pulisic|1998', 'Theo Hernández|1997', 'Mike Maignan|1995', 'Tijjani Reijnders|1998', 'Santiago Giménez|2001'],
  'Roma': ['Paulo Dybala|1993', 'Lorenzo Pellegrini|1996', 'Artem Dovbyk|1997', 'Gianluca Mancini|1996', 'Leandro Paredes|1994'],
  'Atalanta': ['Ademola Lookman|1997', 'Éderson|1999', 'Mateo Retegui|1999', 'Charles De Ketelaere|2001', 'Marten de Roon|1991'],
  'Lazio': ['Mattia Zaccagni|1995', 'Mattéo Guendouzi|1999', 'Valentín Castellanos|1998', 'Alessio Romagnoli|1995'],
  'Fiorentina': ['Moise Kean|2000', 'David de Gea|1990', 'Albert Guðmundsson|1997', 'Dodô|1998'],

  // Alemanha
  'Bayern de Munique': ['Harry Kane|1993', 'Jamal Musiala|2003', 'Joshua Kimmich|1995', 'Alphonso Davies|2000', 'Michael Olise|2001', 'Dayot Upamecano|1998', 'Leroy Sané|1996'],
  'Borussia Dortmund': ['Serhou Guirassy|1996', 'Julian Brandt|1996', 'Nico Schlotterbeck|1999', 'Gregor Kobel|1997', 'Karim Adeyemi|2002', 'Jamie Gittens|2004'],
  'Bayer Leverkusen': ['Florian Wirtz|2003', 'Granit Xhaka|1992', 'Alejandro Grimaldo|1995', 'Jeremie Frimpong|2000', 'Jonathan Tah|1996', 'Patrik Schick|1996'],
  'RB Leipzig': ['Xavi Simons|2003', 'Benjamin Šeško|2003', 'Loïs Openda|2000', 'David Raum|1998', 'Willi Orbán|1992'],
  'Stuttgart': ['Deniz Undav|1996', 'Angelo Stiller|2001', 'Maximilian Mittelstädt|1997', 'Enzo Millot|2002'],
  'Eintracht Frankfurt': ['Hugo Ekitike|2002', 'Mario Götze|1992', 'Robin Koch|1996', 'Kevin Trapp|1990'],

  // França
  'Paris Saint-Germain': ['Ousmane Dembélé|1997', 'Achraf Hakimi|1998', 'Marquinhos|1994', 'Vitinha|2000', 'Bradley Barcola|2002', 'Khvicha Kvaratskhelia|2001', 'Désiré Doué|2005', 'Gianluigi Donnarumma|1999'],
  'Olympique de Marseille': ['Mason Greenwood|2001', 'Adrien Rabiot|1995', 'Pierre-Emile Højbjerg|1995', 'Leonardo Balerdi|1999', 'Gerónimo Rulli|1992'],
  'Monaco': ['Aleksandr Golovin|1996', 'Denis Zakaria|1996', 'Maghnes Akliouche|2002', 'Vanderson|2001', 'Takumi Minamino|1995'],
  'Lyon': ['Alexandre Lacazette|1991', 'Rayan Cherki|2003', 'Corentin Tolisso|1994', 'Nicolás Tagliafico|1992', 'Thiago Almada|2001'],
  'Lille': ['Jonathan David|2000', 'Lucas Chevalier|2001', 'Benjamin André|1990', 'Edon Zhegrova|1999'],

  // Portugal, Holanda, Turquia
  'Porto': ['Diogo Costa|1999', 'Samu Aghehowa|2004', 'Pepê|1997', 'Alan Varela|2001', 'Rodrigo Mora|2007'],
  'Sporting': ['Viktor Gyökeres|1998', 'Pedro Gonçalves|1998', 'Morten Hjulmand|1999', 'Francisco Trincão|1999', 'Gonçalo Inácio|2001', 'Geovany Quenda|2007'],
  'Benfica': ['Ángel Di María|1988', 'Nicolás Otamendi|1988', 'Orkun Kökçü|2000', 'Vangelis Pavlidis|1998', 'Kerem Aktürkoğlu|1998', 'António Silva|2003'],
  'PSV': ['Luuk de Jong|1990', 'Joey Veerman|1998', 'Johan Bakayoko|2003', 'Noa Lang|1999', 'Malik Tillman|2002'],
  'Feyenoord': ['Quinten Timber|2001', 'Igor Paixão|2000', 'Dávid Hancko|1997', 'Antoni Milambo|2005'],
  'Ajax': ['Jordan Henderson|1990', 'Brian Brobbey|2002', 'Kenneth Taylor|2002', 'Jorrel Hato|2006'],
  'Galatasaray': ['Victor Osimhen|1998', 'Mauro Icardi|1993', 'Lucas Torreira|1996', 'Gabriel Sara|1999', 'Barış Alper Yılmaz|2000'],
  'Fenerbahçe': ['Edin Džeko|1986', 'Dušan Tadić|1988', 'Fred|1993', 'Youssef En-Nesyri|1997', 'Sebastian Szymański|1999'],
  'Beşiktaş': ['Ciro Immobile|1990', 'Rafa Silva|1993', 'Gedson Fernandes|1999', 'Semih Kılıçsoy|2005'],

  // Américas, Arábia e Japão
  'River Plate': ['Franco Armani|1986', 'Marcos Acuña|1991', 'Miguel Borja|1993', 'Franco Mastantuono|2007', 'Germán Pezzella|1991', 'Facundo Colidio|2000'],
  'Boca Juniors': ['Edinson Cavani|1987', 'Miguel Merentiel|1996', 'Marcos Rojo|1990', 'Kevin Zenón|2001', 'Ander Herrera|1989', 'Luis Advíncula|1990'],
  'Racing': ['Adrián Martínez|1992', 'Gabriel Arias|1987', 'Santiago Sosa|1999', 'Juan Nardoni|2002'],
  'Peñarol': ['Leonardo Fernández|1998', 'Maximiliano Silvera|1997', 'Nahuel Acosta|1999', 'Javier Cabrera|1992'],
  'Nacional': ['Nicolás López|1993', 'Sebastián Coates|1990', 'Luis Mejía|1991', 'Jeremía Recoba|2003'],
  'Inter Miami': ['Lionel Messi|1987', 'Luis Suárez|1987', 'Sergio Busquets|1988', 'Jordi Alba|1989', 'Federico Redondo|2003'],
  'LAFC': ['Denis Bouanga|1994', 'Hugo Lloris|1986', 'Olivier Giroud|1986', 'Timothy Tillman|1999'],
  'Al-Hilal': ['Aleksandar Mitrović|1994', 'Sergej Milinković-Savić|1995', 'Rúben Neves|1997', 'Malcom|1997', 'Salem Al-Dawsari|1991', 'João Cancelo|1994', 'Marcos Leonardo|2003'],
  'Al-Nassr': ['Cristiano Ronaldo|1985', 'Sadio Mané|1992', 'Marcelo Brozović|1992', 'Otávio|1995', 'Aymeric Laporte|1994', 'Jhon Durán|2003', 'Bento|1999'],
  'Al-Ittihad': ['Karim Benzema|1987', 'N\'Golo Kanté|1991', 'Fabinho|1993', 'Moussa Diaby|1999', 'Houssem Aouar|1998'],
  'Al-Ahli': ['Riyad Mahrez|1991', 'Roberto Firmino|1991', 'Franck Kessié|1996', 'Ivan Toney|1996', 'Édouard Mendy|1992', 'Galeno|1997'],
  'Club América': ['Henry Martín|1992', 'Álvaro Fidalgo|1997', 'Luis Malagón|1997', 'Alejandro Zendejas|1998'],
  'Vissel Kobe': ['Yuya Osako|1990', 'Yoshinori Muto|1992', 'Gotoku Sakai|1991', 'Hotaru Yamaguchi|1990']
};

// Fallback por país (usado em clubes menores ou quando o clube não está listado acima)
const JOGADORES_REAIS_PAIS = {
  BRA: ['Gabriel Barbosa|1996', 'Lucas Paquetá|1997', 'Bruno Henrique|1990', 'Yuri Alberto|2001', 'Raphael Veiga|1995', 'Pedro|1997', 'Gerson|1997', 'Lucas Moura|1992', 'Luciano|1993', 'Matheus Pereira|1996', 'Éverton Ribeiro|1989', 'Hulk|1986', 'Gustavo Scarpa|1994', 'Marlon Freitas|1995', 'Alan Patrick|1991', 'Yago Pikachu|1992', 'Tiquinho Soares|1991', 'Rony|1995', 'Eduardo Sasha|1992', 'Vitor Roque|2005', 'Endrick|2006', 'Estêvão|2007', 'Breno Bidon|2005', 'Rayan|2006', 'Kauã Elias|2006', 'Luiz Henrique|2001', 'Igor Jesus|2001', 'Murilo|1997', 'Danilo|2001', 'João Gomes|2001', 'André|2001', 'Savinho|2004'],
  ARG: ['Rodrigo De Paul|1994', 'Leandro Paredes|1994', 'Lautaro Martínez|1997', 'Julián Álvarez|2000', 'Enzo Fernández|2001', 'Alexis Mac Allister|1998', 'Cristian Romero|1998', 'Paulo Dybala|1993', 'Thiago Almada|2001', 'Alejandro Garnacho|2004', 'Claudio Echeverri|2006', 'Franco Mastantuono|2007', 'Nico Paz|2004', 'Valentín Barco|2004'],
  URU: ['Federico Valverde|1998', 'Darwin Núñez|1999', 'Ronald Araújo|1999', 'Manuel Ugarte|2001', 'Rodrigo Bentancur|1997', 'Arrascaeta|1994', 'Nicolás de la Cruz|1997', 'Facundo Pellistri|2001', 'Luciano Rodríguez|2003'],
  COL: ['Luis Díaz|1997', 'James Rodríguez|1991', 'Jhon Arias|1997', 'Richard Ríos|2000', 'Jhon Durán|2003', 'Daniel Muñoz|1996', 'Yaser Asprilla|2003', 'Rafael Borré|1995'],
  MEX: ['Santiago Giménez|2001', 'Edson Álvarez|1997', 'Raúl Jiménez|1991', 'Hirving Lozano|1995', 'César Montes|1997', 'Luis Chávez|1996', 'Alexis Vega|1997', 'Rodrigo Huescas|2003'],
  EUA: ['Christian Pulisic|1998', 'Weston McKennie|1998', 'Tyler Adams|1999', 'Giovanni Reyna|2002', 'Ricardo Pepi|2003', 'Yunus Musah|2002', 'Folarin Balogun|2001', 'Cavan Sullivan|2009'],
  POR: ['Bruno Fernandes|1994', 'Bernardo Silva|1994', 'Rafael Leão|1999', 'Vitinha|2000', 'João Neves|2004', 'Rúben Dias|1997', 'Diogo Costa|1999', 'Pedro Neto|2000', 'Francisco Conceição|2002', 'Geovany Quenda|2007', 'Rodrigo Mora|2007'],
  ESP: ['Pedri|2002', 'Lamine Yamal|2007', 'Rodri|1996', 'Gavi|2004', 'Nico Williams|2002', 'Dani Olmo|1998', 'Fermín López|2003', 'Pau Cubarsí|2007', 'Mikel Merino|1996', 'Álex Baena|2001'],
  ING: ['Jude Bellingham|2003', 'Bukayo Saka|2001', 'Phil Foden|2000', 'Cole Palmer|2002', 'Declan Rice|1999', 'Harry Kane|1993', 'Kobbie Mainoo|2005', 'Anthony Gordon|2001', 'Ethan Nwaneri|2007', 'Myles Lewis-Skelly|2006'],
  ITA: ['Nicolò Barella|1997', 'Alessandro Bastoni|1999', 'Federico Dimarco|1997', 'Sandro Tonali|2000', 'Gianluigi Donnarumma|1999', 'Mateo Retegui|1999', 'Andrea Cambiaso|2000', 'Francesco Camarda|2008'],
  ALE: ['Florian Wirtz|2003', 'Jamal Musiala|2003', 'Joshua Kimmich|1995', 'Kai Havertz|1999', 'Nico Schlotterbeck|1999', 'Aleksandar Pavlović|2004', 'Karim Adeyemi|2002', 'Paul Wanner|2005'],
  FRA: ['Kylian Mbappé|1998', 'Ousmane Dembélé|1997', 'Antoine Griezmann|1991', 'Eduardo Camavinga|2002', 'Aurélien Tchouaméni|2000', 'William Saliba|2001', 'Bradley Barcola|2002', 'Désiré Doué|2005', 'Warren Zaïre-Emery|2006', 'Rayan Cherki|2003'],
  HOL: ['Virgil van Dijk|1991', 'Frenkie de Jong|1997', 'Cody Gakpo|1999', 'Xavi Simons|2003', 'Tijjani Reijnders|1998', 'Ryan Gravenberch|2002', 'Jeremie Frimpong|2000', 'Jorrel Hato|2006'],
  TUR: ['Arda Güler|2005', 'Kenan Yıldız|2005', 'Hakan Çalhanoğlu|1994', 'Ferdi Kadıoğlu|1999', 'Orkun Kökçü|2000', 'Semih Kılıçsoy|2005', 'Can Uzun|2005'],
  ARA: ['Salem Al-Dawsari|1991', 'Firas Al-Buraikan|2000', 'Saud Abdulhamid|1999', 'Mohamed Kanno|1994', 'Musab Al-Juwayr|2003', 'Hassan Al-Tambakti|1999'],
  JAP: ['Takefusa Kubo|2001', 'Kaoru Mitoma|1997', 'Wataru Endo|1993', 'Takumi Minamino|1995', 'Ritsu Doan|1998', 'Ayase Ueda|1998', 'Zion Suzuki|2002', 'Kota Takai|2004']
};

function jogadorRealAtivoNoAno(nome, nasc, ano) {
  const idade = ano - nasc;
  if (idade < 17 || idade > 39) return false;
  if (typeof E !== 'undefined' && E?.j?.nome && E.j.nome.trim().toLowerCase() === nome.trim().toLowerCase()) return false;
  if (typeof E !== 'undefined' && E?.estrelasAposentadas && E.estrelasAposentadas[nome]) return false;
  return true;
}

function extrairJogadoresAtivos(lista, ano) {
  if (!Array.isArray(lista)) return [];
  const saida = [];
  for (const item of lista) {
    const [nome, nascStr] = String(item).split('|');
    const nasc = parseInt(nascStr, 10);
    if (nome && !isNaN(nasc) && jogadorRealAtivoNoAno(nome, nasc, ano)) saida.push(nome);
  }
  return saida;
}

// Sorteia um jogador real em atividade para eventos do elenco; retorna null em anos distantes (quando todos se aposentaram).
function sortearColegaReal(clubeObj, ano) {
  if (!clubeObj) return null;
  const doClube = extrairJogadoresAtivos(JOGADORES_REAIS_CLUBE[clubeObj.nome], ano);
  if (typeof ESTRELAS_MUNDIAIS !== 'undefined') {
    for (const s of ESTRELAS_MUNDIAIS) {
      if (s.clube === clubeObj.nome && jogadorRealAtivoNoAno(s.nome, s.nasc, ano) && !doClube.includes(s.nome)) {
        doClube.push(s.nome);
      }
    }
  }
  if (doClube.length) return sorteia(doClube);

  const doPais = extrairJogadoresAtivos(JOGADORES_REAIS_PAIS[clubeObj.pais], ano);
  if (doPais.length) return sorteia(doPais);

  return null;
}
