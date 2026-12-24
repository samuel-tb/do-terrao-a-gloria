<h1 align="center">
  <img src="imagens/icone.svg" alt="Ícone do Do Terrão à Glória" width="48" valign="middle">
  Do Terrão à Glória
</h1>

<p align="center">
  Simulador de carreira de jogador de futebol feito em HTML, CSS e JavaScript puro, sem frameworks nem etapa de build.
</p>

Você cria um atleta jovem, começa em um clube pequeno e conduz a carreira temporada por temporada, do terrão até clubes gigantes e seleções, até decidir pendurar as chuteiras. Todo o progresso fica salvo no navegador.

## O que tem no jogo

- 16 países jogáveis, mais de 300 clubes (com acesso e rebaixamento onde há mais de uma divisão) e 38 seleções.
- Competições nacionais (ligas, copas, supercopas e estaduais no Brasil), continentais (Libertadores, Sul-Americana, Liga dos Campeões, Liga Europa, Liga Conferência, Concacaf e Ásia) e mundiais (Mundial de Clubes, Intercontinental, Copa do Mundo, Jogos Olímpicos e torneios continentais de seleções).
- Histórico completo nos mata-matas, registrando até qual fase seu time chegou e quem eliminou você.
- Evolução de overall ligada à idade, potencial, foco de treino e minutos jogados. Ir cedo demais para um clube muito forte pode render banco ou arquibancada.
- Estatísticas separadas por competição (jogos, gols, assistências, desarmes, defesas e jogos sem sofrer gol) e galeria de prêmios coletivos e individuais (Bola de Ouro, Golden Boy, Puskás, Chuteira de Ouro, FIFPRO World 11, artilharias) com imagens reais das taças, escudos e bandeiras.
- Decisões fora de campo que afetam vestiário, treinador, mídia e moral. Na janela, dá para renovar, pedir aumento, mudar de clube ou sair emprestado. Também existem atalhos sujos que podem acabar em investigação, suspensão, título cassado ou banimento.
- Finanças e vida fora das quatro linhas: administre o dinheiro de salário e publicidade contratando staff particular (fisioterapeuta, nutricionista, psicólogo, personal, assessoria, empresário e câmara hiperbárica), comprando e revendendo patrimônio (da casa para a família até mansão, iate e jatinho), aplicando em negócios e investimentos (renda fixa, imóveis, franquias, startups, marca própria ou compra de um clube SAF) e criando legado no bairro, como patrocinar a várzea, reformar o campinho do terrão ou abrir um instituto social.

## Como jogar

1. Escolha nome, nacionalidade, idade inicial, posição e o país de estreia.
2. Assine com um dos três clubes modestos sorteados no início.
3. Defina o foco do treino, cuide do caixa e resolva as situações da temporada.
4. Na janela de transferências, decida se renova, pede aumento, sai emprestado ou muda de clube.
5. Repita ano após ano até encerrar a carreira.

## Como abrir localmente

O projeto é 100% estático. Baixe ou clone o repositório e abra o `index.html` direto no navegador. Não precisa instalar nada.

Se preferir abrir em `localhost` (por exemplo, para testar no celular pela rede local), qualquer servidor estático simples serve:

```bash
python -m http.server 8000
```

## Publicar no GitHub Pages

O `index.html` já está na raiz e todos os arquivos usam caminhos relativos, então não há build para configurar:

1. Suba o repositório para o GitHub.
2. Acesse **Settings > Pages**.
3. Em **Build and deployment**, escolha **Deploy from a branch**.
4. Selecione a branch principal (`main`) e a pasta raiz (`/ (root)`), depois salve.

Em poucos instantes o jogo fica disponível na URL do GitHub Pages.

## Organização do projeto

```
├── index.html   # entrada do jogo
├── css/         # estilos das telas e do layout
├── js/          # dados, simulação, eventos, finanças e interface
├── imagens/     # ícone, escudos, bandeiras e taças
└── fontes/      # fontes locais e licença
```

Projeto de fã, sem ligação com clubes, ligas ou federações. As situações e eventos da carreira são fictícios.
