<h1 align="center">
  <img src="imagens/icone.svg" alt="Ícone do Do Terrão à Glória" width="48" valign="middle">
  Do Terrão à Glória
</h1>

<p align="center">
  Jogo de carreira de jogador de futebol, feito em HTML, CSS e JavaScript puro.
</p>

Você cria um jogador de 15 a 30 anos, assina com um clube pequeno e tenta chegar na seleção. No caminho tem contrato, treino, lesão, proposta suja, dinheiro pra cuidar e gente querendo te passar a perna. A carreira acaba quando você se aposenta, ou antes, se der muito errado.

Roda no navegador, sem instalar nada, e salva sozinho.

## O que tem

- 16 países, 404 clubes e 39 seleções. Onde existe mais de uma divisão, tem acesso e rebaixamento.
- Ligas, copas, supercopas e estaduais no Brasil, mais Libertadores, Champions, Copa do Mundo, Olimpíadas e os outros torneios continentais.
- Overall que sobe e desce com idade, potencial, treino e minutos em campo. Ir cedo demais pra um clube grande costuma dar em banco.
- Estatísticas por competição e uma galeria com as taças e os prêmios, da artilharia à Bola de Ouro.
- Mais de 100 situações fora de campo, que mexem com vestiário, treinador, mídia e moral. Algumas são esquema: pagam bem, mas podem dar em suspensão, título cassado ou banimento.
- Staff particular, imóveis, investimentos e projetos no bairro onde você começou.
- Interface em 11 idiomas (as situações da carreira ainda estão quase todas só em português) e tema claro ou escuro.
- Um pôster da carreira pra baixar no final.

## Velocidade de jogo

Você escolhe na criação do jogador e pode trocar no meio da carreira.

| Modo | Cada clique joga |
| --- | --- |
| **Geração Tik Tok** (acha Red Dead 2 ruim porque é lento) | A carreira inteira |
| **Geração Zap-Zap** | Uma temporada |
| **Geração Orkut** (padrão) | Meia temporada |
| **Geração Locadora** | Um mês |
| **Geração Radinho de Pilha** | Um jogo |

No Tik Tok o jogo decide tudo por você, até a hora de parar. Não tem volta, por isso ele pede um segundo clique.

### Assistindo aos jogos

No Radinho de Pilha dá pra ver a partida, com os jogadores se mexendo no campo e o relógio indo de 0 a 90:

- **Padrão:** 5 minutos, 2min30 cada tempo.
- **Rápido:** 3 minutos, 1min30 cada tempo.
- **Sem assistir:** só o resultado.

Dá pra pausar, trocar o ritmo ou pular pro fim. Jogo da seleção também entra, desde que você esteja em boa fase pra ser convocado. Só supercopas, Intercontinental e Mundial de Clubes ainda não dá pra assistir; eles aparecem direto no resumo da temporada.

## Dívida e agiota

Dá pra ficar devendo. Se um esquema dá errado e o saldo não cobre, vão os bens e o resto vira dívida com o banco, a 15% ao ano.

Com o nome sujo, aparece um agiota emprestando a 30% por semestre. Ele cobra, depois ameaça e depois dá o último prazo. Dá pra pagar, vender o que tem, entregar um jogo ou ir na polícia. Se der ruim, você apanha, perde alguém da família ou morre, e aí a carreira acaba ali.

## Salvamento

A carreira fica no `localStorage` do navegador. Pode fechar no meio de uma partida: quando voltar, ela está pausada no mesmo minuto e com o mesmo placar.

Ela não passa de um navegador pra outro. Se você limpar os dados do site ou jogar em aba anônima, perde tudo.

## Rodando no computador

Baixe o projeto e abra o `index.html`. É só isso.

Pra testar no celular pela rede local, suba um servidor simples:

```bash
python -m http.server 8000
```

## GitHub Pages

Em **Settings > Pages**, escolha **Deploy from a branch**, a branch `main` e a pasta `/ (root)`. O `index.html` precisa continuar na raiz.

## Pastas

```
index.html
css/         estilos, separados por tela
js/dados/    clubes, eventos, finanças e caminhos das imagens
js/i18n/     traduções e moedas
js/motor/    regras do jogo
js/ui/       telas, campo animado e pôster
imagens/     escudos, bandeiras e taças
img/         ícone da aba do navegador
fontes/      fontes usadas no jogo e a licença delas
```

Os scripts carregam na ordem em que estão no `index.html`, com o `js/iniciar.js` por último. Arquivo novo precisa entrar lá. Nenhum arquivo de `js/` ou `css/` passa de 500 linhas.

---

Projeto de fã, sem ligação com clubes, ligas ou federações. As histórias são inventadas.
