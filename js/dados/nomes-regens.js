// ===== DADOS: BANCO DE NOMES DOS CRAQUES GERADOS (REGENS) =====
const BRA_NOMES_ANIME = [
  'Goku', 'Naruto', 'Luffy', 'Vegeta', 'Gohan', 'Sasuke', 'Kakashi', 'Zoro', 'Sanji',
  'Ichigo', 'Tanjiro', 'Gojo', 'Levi', 'Killua', 'Seiya', 'Shiryu', 'Yusuke', 'Ash',
  'Finn', 'Gumball', 'Dexter', 'Ben', 'Benício', 'Trunks', 'Itachi', 'Saitama', 'Eren',
  'Gon', 'Kurama', 'Inuyasha', 'Deku', 'Piccolo'
];

const BRA_SOBRENOMES = [
  'da Silva', 'Santos', 'Oliveira', 'Ferreira', 'Costa', 'Pereira', 'Souza', 'Lima',
  'Almeida', 'Ribeiro', 'Nascimento', 'Carvalho', 'Rodrigues', 'Alves', 'Martins',
  'Araújo', 'Mendes', 'Teixeira', 'Santana', 'Barbosa', 'Nogueira', 'Moreira', 'Gomes', 'Rocha', 'Cardoso'
];

const BANCO_NOMES_REGENS = {
  BRA: {
    p: ['Gabriel', 'Lucas', 'Matheus', 'Cauã', 'João Pedro', 'Enzo', 'Rafael', 'Kauan', 'Vinícius', 'Pedro Henrique', 'Breno', 'Thiago', 'Gustavo', 'Murilo', 'Heitor', 'Davi', 'Bernardo', 'Luan', 'Yuri', 'Vitor', 'Guilherme', 'Arthur', 'Danilo', 'Igor', 'Caio', 'Ruan', 'Ryan', 'Samuel', 'Felipe', 'Nicolas'],
    s: BRA_SOBRENOMES
  },
  ARG: {
    p: ['Thiago', 'Mateo', 'Bautista', 'Valentín', 'Santiago', 'Benjamín', 'Julián', 'Lautaro', 'Joaquín', 'Tomás', 'Santino', 'Franco', 'Agustín', 'Facundo', 'Nicolás', 'Bruno', 'Ramiro', 'Ignacio', 'Lorenzo', 'Nahuel'],
    s: ['Fernández', 'Romero', 'Gómez', 'Álvarez', 'Paredes', 'Echeverri', 'Sosa', 'Domínguez', 'Acuña', 'Riquelme', 'Martínez', 'López', 'González', 'Rodríguez', 'Díaz', 'Sánchez', 'Pereyra', 'Molina', 'Castro', 'Medina']
  },
  URU: {
    p: ['Facundo', 'Agustín', 'Matías', 'Rodrigo', 'Sebastián', 'Emiliano', 'Nicolás', 'Bruno', 'Maximiliano', 'Santiago', 'Joaquín', 'Luciano', 'Ignacio', 'Federico', 'Guillermo', 'Diego'],
    s: ['Bentancur', 'Araújo', 'Olivera', 'Pereyra', 'Sánchez', 'Suárez', 'Núñez', 'Cabrera', 'Giménez', 'Valverde', 'De Arrascaeta', 'Silva', 'Rodríguez', 'Fernández', 'Martínez', 'Gómez']
  },
  COL: {
    p: ['Jhon', 'Luis', 'Camilo', 'Sebastián', 'Andrés', 'Mateo', 'Juan', 'Yaser', 'Kevin', 'Brayan', 'Santiago', 'Esteban', 'Daniel', 'Carlos', 'Miguel', 'Cristian'],
    s: ['Díaz', 'Córdoba', 'Ríos', 'Asprilla', 'Mosquera', 'Quintero', 'Arias', 'Valdez', 'Muñoz', 'Cuesta', 'Mina', 'Sánchez', 'Ramírez', 'Gómez', 'Vargas', 'Moreno']
  },
  EQU: {
    p: ['Moisés', 'Piero', 'Kendry', 'Gonzalo', 'Jeremy', 'Enner', 'Pervis', 'Ángel', 'Félix', 'Alan', 'Carlos', 'Jordy'],
    s: ['Caicedo', 'Hincapié', 'Páez', 'Plata', 'Sarmiento', 'Valencia', 'Estupiñán', 'Mena', 'Torres', 'Franco', 'Preciado', 'Méndez']
  },
  PAR: {
    p: ['Julio', 'Miguel', 'Gustavo', 'Diego', 'Ramón', 'Mathías', 'Omar', 'Fabián', 'Matías', 'Andrés', 'Derlis', 'Ángel'],
    s: ['Enciso', 'Almirón', 'Gómez', 'Sosa', 'Villasanti', 'Alderete', 'Balbuena', 'Bobadilla', 'Romero', 'Sanabria', 'Cáceres', 'Benítez']
  },
  CHI: {
    p: ['Darío', 'Lucas', 'Benjamín', 'Vicente', 'Marcelino', 'Felipe', 'Maximiliano', 'Rodrigo', 'Bastián', 'Ignacio', 'Matías', 'Gabriel'],
    s: ['Osorio', 'Assadi', 'Pizarro', 'Núñez', 'Loyola', 'Suazo', 'Maripán', 'Vargas', 'Rojas', 'Muñoz', 'Contreras', 'Silva']
  },
  PER: {
    p: ['Piero', 'Joao', 'Bryan', 'Marcos', 'Renato', 'Luis', 'Sergio', 'Gianluca', 'Jesús', 'Edison', 'André', 'César'],
    s: ['Quispe', 'Grimaldo', 'Reyna', 'López', 'Tapia', 'Advíncula', 'Peña', 'Flores', 'Carrillo', 'Castillo', 'Ramos', 'Vargas']
  },
  VEN: {
    p: ['Yeferson', 'Telasco', 'Jon', 'Jefferson', 'Salomón', 'Yangel', 'Cristian', 'Eduard', 'José', 'Nahuel', 'Matías', 'Kervin'],
    s: ['Soteldo', 'Segovia', 'Aramburu', 'Savarino', 'Rondón', 'Herrera', 'Cásseres', 'Bello', 'Martínez', 'Ferraresi', 'Andrade', 'Rojas']
  },
  BOL: {
    p: ['Miguel', 'Ramiro', 'Roberto', 'Gabriel', 'Carmelo', 'Boris', 'Diego', 'Moisés', 'Lucas', 'Héctor', 'Erwin', 'José'],
    s: ['Terceros', 'Vaca', 'Fernández', 'Villamíl', 'Algarañaz', 'Céspedes', 'Medina', 'Chávez', 'Justiniano', 'Cuéllar', 'Saavedra', 'Rojas']
  },
  MEX: {
    p: ['Santiago', 'Diego', 'Emilio', 'Mateo', 'César', 'Roberto', 'Jesús', 'Luis', 'Jorge', 'Alexis', 'Sebastián', 'Erick', 'Andrés', 'Rodrigo', 'Iker', 'Gilberto'],
    s: ['Giménez', 'Lainez', 'Huerta', 'Alvarado', 'Vega', 'Chávez', 'Montes', 'Vásquez', 'Sánchez', 'Hernández', 'Martínez', 'González', 'López', 'Ramírez', 'Reyes', 'Morales']
  },
  EUA: {
    p: ['Christian', 'Weston', 'Tyler', 'Giovanni', 'Ricardo', 'Yunus', 'Folarin', 'Brenden', 'Tanner', 'Caleb', 'Malik', 'Cavan', 'Owen', 'Mason', 'Cole', 'Ethan'],
    s: ['Pulisic', 'McKennie', 'Adams', 'Reyna', 'Pepi', 'Musah', 'Balogun', 'Aaronson', 'Tessmann', 'Wiley', 'Tillman', 'Sullivan', 'Robinson', 'Carter', 'Brooks', 'Turner']
  },
  CAN: {
    p: ['Alphonso', 'Jonathan', 'Stephen', 'Tajon', 'Ismaël', 'Alistair', 'Cyle', 'Liam', 'Jacob', 'Derek', 'Theo', 'Noah'],
    s: ['Davies', 'David', 'Eustáquio', 'Buchanan', 'Koné', 'Johnston', 'Larin', 'Millar', 'Shaffelburg', 'Cornelius', 'Bair', 'Ahmed']
  },
  ING: {
    p: ['Oliver', 'Harry', 'Jack', 'Charlie', 'Alfie', 'Jude', 'Ethan', 'Mason', 'Leo', 'Callum', 'George', 'Oscar', 'Noah', 'Theo', 'Harvey', 'Lewis', 'Reece', 'Marcus', 'Cole', 'Elliot'],
    s: ['Sterling', 'Bennett', 'Harrison', 'Cole', 'Walker', 'Palmer', 'Barker', 'Knight', 'Fletcher', 'Ward', 'Bell', 'Turner', 'Shaw', 'Brooks', 'Cooper', 'Edwards', 'Morgan', 'Taylor', 'Clarke', 'Mitchell']
  },
  ESP: {
    p: ['Hugo', 'Martín', 'Alejandro', 'Pablo', 'Adrián', 'Iker', 'Álvaro', 'Diego', 'Marc', 'Nicolás', 'Daniel', 'Mateo', 'Lucas', 'Sergio', 'Gavi', 'Pau', 'Fermín', 'Unai', 'Gonzalo', 'Javier'],
    s: ['Navarro', 'Serrano', 'Morales', 'Vázquez', 'Castillo', 'Ortega', 'Molina', 'Delgado', 'Domínguez', 'Ramos', 'García', 'Fernández', 'López', 'Martínez', 'Sánchez', 'Ruiz', 'Jiménez', 'Torres', 'Blanco', 'Gutiérrez']
  },
  FRA: {
    p: ['Léo', 'Hugo', 'Théo', 'Mathis', 'Sacha', 'Enzo', 'Malo', 'Noah', 'Kylian', 'Ibrahim', 'Lucas', 'Raphaël', 'Louis', 'Jules', 'Arthur', 'Warren', 'Bradley', 'Rayan', 'Amine', 'Moussa'],
    s: ['Moreau', 'Laurent', 'Diallo', 'Camara', 'Mercier', 'Lefèvre', 'Konaté', 'Dupont', 'Chevalier', 'Bamba', 'Bernard', 'Thomas', 'Robert', 'Petit', 'Durand', 'Dubois', 'Traoré', 'Fofana', 'Kone', 'Gauthier']
  },
  ALE: {
    p: ['Lukas', 'Leon', 'Jonas', 'Felix', 'Maximilian', 'Noah', 'Elias', 'Florian', 'Tim', 'Julian', 'Paul', 'Ben', 'Luca', 'Finn', 'Niklas', 'Moritz', 'Jan', 'Lennart', 'Tom', 'Emil'],
    s: ['Weber', 'Wagner', 'Becker', 'Hoffmann', 'Schäfer', 'Koch', 'Bauer', 'Richter', 'Klein', 'Brandt', 'Müller', 'Schmidt', 'Schneider', 'Fischer', 'Meyer', 'Schulz', 'Keller', 'Wolf', 'Neumann', 'Zimmermann']
  },
  ITA: {
    p: ['Lorenzo', 'Matteo', 'Alessandro', 'Riccardo', 'Edoardo', 'Niccolò', 'Davide', 'Simone', 'Filippo', 'Tommaso', 'Leonardo', 'Francesco', 'Gabriele', 'Andrea', 'Federico', 'Giacomo', 'Marco', 'Pietro', 'Samuele', 'Luca'],
    s: ['Conti', 'Ricci', 'Esposito', 'Moretti', 'Bellini', 'Ferrara', 'Lombardi', 'Gallo', 'Greco', 'Marchetti', 'Rossi', 'Russo', 'Ferrari', 'Bianchi', 'Romano', 'Colombo', 'Bruno', 'De Luca', 'Mancini', 'Santoro']
  },
  POR: {
    p: ['Diogo', 'Gonçalo', 'Tiago', 'Afonso', 'Martim', 'Rodrigo', 'João', 'Rafael', 'Duarte', 'Tomás', 'Francisco', 'Miguel', 'Pedro', 'Bernardo', 'Vasco', 'Nuno', 'André', 'Rúben', 'Henrique', 'Lourenço'],
    s: ['Mendes', 'Ferreira', 'Pereira', 'Oliveira', 'Cardoso', 'Ribeiro', 'Teixeira', 'Sousa', 'Neves', 'Lopes', 'Silva', 'Santos', 'Costa', 'Martins', 'Rocha', 'Almeida', 'Pinto', 'Gomes', 'Marques', 'Correia']
  },
  HOL: {
    p: ['Daan', 'Sem', 'Lucas', 'Milan', 'Bram', 'Finn', 'Thijs', 'Jesse', 'Luuk', 'Tijjani', 'Noah', 'Levi', 'Stijn', 'Sven', 'Ruben', 'Mats', 'Jurre', 'Koen', 'Xavi', 'Jorrel'],
    s: ['de Jong', 'van Dijk', 'Bakker', 'Jansen', 'Visser', 'Smit', 'Meijer', 'Vermeer', 'Kramer', 'de Vries', 'van den Berg', 'van Leeuwen', 'Brouwer', 'de Wit', 'Hendriks', 'Bos', 'van der Meer', 'Kuiper', 'Hato', 'Timber']
  },
  BEL: {
    p: ['Arthur', 'Noah', 'Lucas', 'Liam', 'Jules', 'Mathéo', 'Stan', 'Yari', 'Victor', 'Louis', 'Kobe', 'Nathan', 'Wout', 'Arne', 'Johan', 'Zeno'],
    s: ['De Bruyne', 'Peeters', 'Mertens', 'Vermeulen', 'Claes', 'Maes', 'Jacobs', 'Willems', 'Janssens', 'De Smet', 'Goossens', 'Wouters', 'Bakayoko', 'Debast', 'Onana', 'Trossard']
  },
  CRO: {
    p: ['Luka', 'Ivan', 'Mateo', 'Josip', 'Marko', 'Ante', 'Lovro', 'Martin', 'Petar', 'Bruno', 'Filip', 'Borna', 'Dominik', 'Nikola'],
    s: ['Modrić', 'Kovačić', 'Gvardiol', 'Sučić', 'Baturina', 'Šutalo', 'Perišić', 'Brozović', 'Kramarić', 'Pašalić', 'Majer', 'Vlašić', 'Stanišić', 'Erlić']
  },
  NOR: {
    p: ['Sander', 'Magnus', 'Tobias', 'Kristian', 'Henrik', 'Oskar', 'Filip', 'Kasper', 'Jakob', 'Emil', 'Andreas', 'Antonio', 'Sverre', 'Marius'],
    s: ['Solberg', 'Ødegaard', 'Lindholm', 'Berge', 'Nilsen', 'Haugen', 'Bakke', 'Eriksen', 'Hansen', 'Johansen', 'Olsen', 'Larsen', 'Nusa', 'Bobb']
  },
  SUE: {
    p: ['Lucas', 'Hugo', 'William', 'Liam', 'Alexander', 'Viktor', 'Emil', 'Oscar', 'Isak', 'Filip', 'Elias', 'Oliver', 'Roony', 'Yasin'],
    s: ['Bergvall', 'Larsson', 'Lindström', 'Karlsson', 'Andersson', 'Johansson', 'Nilsson', 'Eriksson', 'Svensson', 'Gustafsson', 'Olsson', 'Holm', 'Ekdal', 'Ayari']
  },
  SUI: {
    p: ['Noah', 'Liam', 'Luca', 'Matteo', 'Leon', 'Nico', 'Fabian', 'Dan', 'Ardon', 'Ruben', 'Zeki', 'Denis', 'Manuel', 'Gregor'],
    s: ['Müller', 'Meier', 'Schmid', 'Keller', 'Weber', 'Huber', 'Schneider', 'Ndoye', 'Jashari', 'Rieder', 'Amdouni', 'Vargas', 'Akanji', 'Kobel']
  },
  TUR: {
    p: ['Arda', 'Kenan', 'Semih', 'Can', 'Kerem', 'Orkun', 'Ferdi', 'Barış', 'Yusuf', 'Emre', 'Mert', 'Kaan', 'Hakan', 'Yunus'],
    s: ['Yılmaz', 'Kaya', 'Demir', 'Çelik', 'Şahin', 'Yıldız', 'Aydın', 'Öztürk', 'Arslan', 'Kılıç', 'Kökçü', 'Aktürkoğlu', 'Uzun', 'Kadıoğlu']
  },
  POL: {
    p: ['Jakub', 'Kacper', 'Mikołaj', 'Szymon', 'Filip', 'Jan', 'Piotr', 'Michał', 'Krzysztof', 'Mateusz', 'Karol', 'Nicola', 'Sebastian', 'Bartosz'],
    s: ['Kowalski', 'Nowak', 'Wiśniewski', 'Wójcik', 'Kamiński', 'Lewandowski', 'Zieliński', 'Szymański', 'Zalewski', 'Urbański', 'Kiwior', 'Moder', 'Frankowski', 'Buksa']
  },
  UCR: {
    p: ['Mykhailo', 'Heorhii', 'Illia', 'Artem', 'Viktor', 'Oleksandr', 'Volodymyr', 'Vladyslav', 'Anatolii', 'Nazar', 'Maksym', 'Taras'],
    s: ['Mudryk', 'Sudakov', 'Zabarnyi', 'Dovbyk', 'Tsygankov', 'Zinchenko', 'Brazhko', 'Vanat', 'Trubin', 'Mykolenko', 'Matviienko', 'Shaparenko']
  },
  JAP: {
    p: ['Haruto', 'Ren', 'Sora', 'Yuto', 'Kaito', 'Riku', 'Takumi', 'Daichi', 'Minato', 'Aoi', 'Yuma', 'Shota', 'Keita', 'Ayase', 'Ritsu', 'Takefusa'],
    s: ['Tanaka', 'Sato', 'Kubo', 'Mitoma', 'Endo', 'Nakamura', 'Kobayashi', 'Watanabe', 'Takahashi', 'Ito', 'Yamamoto', 'Suzuki', 'Yoshida', 'Kamada', 'Doan', 'Ueda']
  },
  COR: {
    p: ['Min-jae', 'Kang-in', 'Jae-sung', 'Hyun-woo', 'Ji-hoon', 'Do-hyun', 'Min-seo', 'Seung-ho', 'Jun-ho', 'Hyeok-kyu', 'Tae-seok', 'Young-woo', 'Hee-chan', 'In-beom'],
    s: ['Kim', 'Lee', 'Park', 'Choi', 'Jung', 'Kang', 'Cho', 'Yoon', 'Jang', 'Lim', 'Han', 'Shin', 'Hwang', 'Son']
  },
  ARA: {
    p: ['Salem', 'Firas', 'Mohammed', 'Abdulrahman', 'Faisal', 'Khalid', 'Nasser', 'Tariq', 'Saud', 'Sultan', 'Abdullah', 'Musab', 'Marwan', 'Turki'],
    s: ['Al-Dawsari', 'Al-Buraikan', 'Al-Qahtani', 'Al-Harbi', 'Al-Ghamdi', 'Al-Zahrani', 'Al-Shehri', 'Al-Otaibi', 'Al-Shahrani', 'Al-Tambakti', 'Al-Juwayr', 'Al-Sahafi', 'Al-Malki', 'Al-Najei']
  },
  AUS: {
    p: ['Nestory', 'Garang', 'Harry', 'Riley', 'Connor', 'Jordan', 'Jackson', 'Aiden', 'Cameron', 'Lachlan', 'Mitchell', 'Alessandro'],
    s: ['Irankunda', 'Kuol', 'Souttar', 'McGree', 'Metcalfe', 'Bos', 'Irvine', 'O\'Neill', 'Burgess', 'Circati', 'Goodwin', 'Duke']
  },
  MAR: {
    p: ['Achraf', 'Youssef', 'Bilal', 'Ilias', 'Amine', 'Sofyan', 'Azzedine', 'Adam', 'Brahim', 'Eliesse', 'Ismael', 'Abde', 'Chadi', 'Oussama'],
    s: ['El Khannouss', 'Benali', 'Ziyech', 'Rahimi', 'Ounahi', 'Amrabat', 'Bounou', 'Tazi', 'Ben Seghir', 'Hakimi', 'En-Nesyri', 'Saibari', 'Ezzalzouli', 'Riad']
  },
  SEN: {
    p: ['Pape', 'Ismaïla', 'Iliman', 'Nicolas', 'Lamine', 'Habib', 'Boulaye', 'Moussa', 'Krépin', 'Abdou', 'Cheikh', 'Assane'],
    s: ['Sarr', 'Ndiaye', 'Jackson', 'Camara', 'Diarra', 'Dia', 'Niakhaté', 'Diatta', 'Diallo', 'Gueye', 'Mendy', 'Koulibaly']
  },
  NGA: {
    p: ['Victor', 'Ademola', 'Alex', 'Samuel', 'Raphael', 'Wilfred', 'Calvin', 'Frank', 'Taiwo', 'Tolu', 'Fisayo', 'Kelechi'],
    s: ['Osimhen', 'Lookman', 'Iwobi', 'Chukwueze', 'Onyedika', 'Ndidi', 'Bassey', 'Onyeka', 'Awoniyi', 'Arokodare', 'Boniface', 'Iheanacho']
  },
  CMR: {
    p: ['Bryan', 'Carlos', 'André', 'Vincent', 'Christian', 'Karl', 'Frank', 'Nouhou', 'Jean', 'Martin', 'Georges', 'Yvan'],
    s: ['Mbeumo', 'Baleba', 'Onana', 'Aboubakar', 'Bassogog', 'Toko Ekambi', 'Anguissa', 'Tolo', 'Castelletto', 'Hongla', 'Nkoudou', 'Neyou']
  },
  EGI: {
    p: ['Omar', 'Mostafa', 'Trezeguet', 'Emam', 'Ibrahim', 'Ahmed', 'Mohamed', 'Hamdi', 'Marwan', 'Karim', 'Zizo', 'Osama'],
    s: ['Marmoush', 'Mohamed', 'Hassan', 'Ashour', 'Adel', 'Sayed', 'Abdelmonem', 'Fathy', 'Attia', 'Hafez', 'El-Shenawy', 'Faisal']
  },
  CIV: {
    p: ['Simon', 'Amad', 'Oumar', 'Seko', 'Franck', 'Karim', 'Odilon', 'Evan', 'Ibrahim', 'Yahia', 'Jean', 'Wilfried'],
    s: ['Adingra', 'Diallo', 'Diakité', 'Fofana', 'Kessié', 'Konaté', 'Kossounou', 'Ndicka', 'Sangaré', 'Gradel', 'Seri', 'Singo']
  },
  ANG: {
    p: ['Gelson', 'Zito', 'Mabululu', 'Fredy', 'Show', 'Kialonda', 'Bastos', 'Manuel', 'Milson', 'Chico', 'Randy', 'Pedro'],
    s: ['Dala', 'Luvumbo', 'Gaspar', 'Quissanga', 'Banza', 'Nteka', 'Carneiro', 'Balbúrdia', 'Ribeiro', 'Fortuna', 'Estrela', 'Benson']
  }
};

const PESOS_PAIS_REGEN = {
  BRA: 12, FRA: 11, ESP: 11, ING: 10, ARG: 10, ALE: 9, ITA: 8, POR: 8, HOL: 7,
  URU: 4.5, COL: 4.5, BEL: 4, CRO: 3.5, NOR: 3.5, TUR: 3.5, MAR: 3.5, JAP: 3.5, COR: 3,
  MEX: 3, EUA: 3.5, SEN: 3, NGA: 3, SUE: 2.5, SUI: 2.5, POL: 2.5, UCR: 2.5,
  EGI: 2.5, CIV: 2.5, CMR: 2, EQU: 2.5, ARA: 2, CAN: 2, AUS: 1.8,
  PAR: 1.8, CHI: 1.8, PER: 1.4, VEN: 1.4, BOL: 1, ANG: 1.2
};
