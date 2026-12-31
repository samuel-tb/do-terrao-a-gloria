<h1 align="center">
  <img src="img/favicon-pes2012.svg" alt="Logo do Do Terrão à Glória" width="48" valign="middle">
  Do Terrão à Glória
</h1>

<p align="center">
  Simulador de carreira de jogador de futebol feito em HTML, CSS e JavaScript puro.
</p>

Você cria um jogador entre 15 e 30 anos, começa em um time pequeno e tenta construir a carreira até a seleção e os maiores títulos do mundo. No meio do caminho tem renovação de contrato, treino, lesão, proposta de esquema, grana pra administrar e gente tentando te derrubar. A carreira vai até a aposentadoria — ou acaba antes se você fizer besteira demais.

Não precisa instalar nada: é só abrir no navegador que roda direto e salva sozinho.

## O que dá pra fazer

- **16 países, 478 clubes com escudo e 39 seleções** — no Brasil tem Série A, B, C, o **Capixabão** fazendo papel de Série D (com os times do Espírito Santo), além dos campeonatos estaduais com os times de cada estado. Onde tem mais de uma divisão, rola acesso e rebaixamento.
- **Competições completas:** ligas, copas nacionais, supercopas, estaduais, Libertadores, Sul-Americana, Champions, Europa League, Copa do Mundo, Olimpíadas, Intercontinental e Mundial de Clubes.
- **Evolução de verdade:** seu overall muda conforme idade, potencial, treino e minutos jogados. Pular cedo demais pra um gigante geralmente te coloca no banco.
- **Estatísticas e sala de troféus:** números separados por competição e todos os títulos e prêmios individuais (artilharia, Bola de Prata, Bola de Ouro, etc.).
- **Bastidores e esquemas:** mais de 100 situações fora de campo que mexem com vestiário, treinador e mídia. Tem desde proposta de pirâmide feita por colega de elenco até esquema de apostas — paga bem, mas pode render gancho, título cassado ou banimento.
- **Rede social e Lei do Ex:** aba própria com a torcida elogiando ou pegando no seu pé depois dos jogos, comentários sobre a fase do time e notícias e fofocas de transferências e bastidores do mundo da bola. Marcar contra um ex-clube também tem peso: provocar ou respeitar muda o clima nas duas torcidas e pode até fechar as portas pra uma volta.
- **Vida fora de campo:** staff particular, imóveis, negócios (dá pra comprar vários de uma vez) e projetos no bairro onde você começou. Se a conta ficar negativa, entra dívida bancária (15% ao ano) e até agiota (30% por semestre), que pode acabar bem mal.
- **11 idiomas, tema claro/escuro e pôster final** pra baixar o resumo da carreira em PNG.

## Modos de velocidade

Dá pra escolher na hora de criar o jogador e mudar quando quiser:

| Modo | Avança por clique |
| --- | --- |
| **Geração Tik Tok** (acha Red Dead 2 lento) | A carreira inteira |
| **Geração Zap-Zap** | Uma temporada |
| **Geração Orkut** (padrão) | Meia temporada |
| **Geração Locadora** | Um mês |
| **Geração Radinho de Pilha** | Jogo a jogo |

No **Radinho de Pilha** dá pra assistir à partida com os jogadores se mexendo no campo, impedimentos, gols anulados pelo VAR e o relógio correndo de 0' a 90' (5 min no padrão, 3 min no rápido, ou só o resultado direto). Também entram jogo a jogo as convocações de seleção, Supercopas, Recopa, Copa Intercontinental e Copa do Mundo de Clubes.

## Salvamento

Tudo fica no `localStorage` do navegador. Se fechar no meio de um jogo ao vivo, ele volta pausado no mesmo minuto e placar. Como é salvo localmente, limpar os dados do site ou usar aba anônima apaga o save.

## Como rodar

Só baixar o repositório e abrir o `index.html` no navegador.

Se quiser abrir no celular pela mesma rede Wi-Fi:

```bash
python -m http.server 8000
```

Pra subir no **GitHub Pages**, basta ir em **Settings > Pages**, escolher a branch `main` e a pasta `/ (root)`.

## Estrutura

```text
index.html
css/         estilos separados por tela
js/dados/    clubes, jogadores reais, eventos, finanças e mapas de imagens
js/i18n/     traduções e moedas
js/motor/    regras, simulação, mercado, seleção e agenda
js/ui/       telas, campo ao vivo e pôster de resumo
imagens/     escudos, bandeiras e taças
img/         logo / favicon do jogo
fontes/      fontes locais e licença
```

Os scripts são carregados na ordem do `index.html`, sempre com `js/iniciar.js` por último. Qualquer arquivo novo precisa ser adicionado lá, e todos os arquivos de `js/` e `css/` ficam abaixo de 500 linhas.

---

Projeto feito por fã, sem vínculo oficial com clubes, ligas ou federações.
