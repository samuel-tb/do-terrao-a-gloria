# Do Terrão à Glória

Jogo de carreira de jogador de futebol feito em HTML, CSS e JS puro. Não tem build, não tem dependência: abre o `index.html` no navegador e joga.

Você cria um jogador (15 a 30 anos), começa em time pequeno e tenta chegar na seleção e nos títulos grandes. No caminho tem contrato, treino, lesão, proposta duvidosa, finanças, vestiário e imprensa. A carreira vai até aposentar, ou acaba antes se você se envolver em rolo pesado.

## O que tem no jogo

- 16 países, 478 clubes com escudo e 39 seleções. No Brasil tem Séries A, B, C, o Capixabão no lugar da Série D (com os times do Espírito Santo) e os estaduais, com acesso e rebaixamento onde existe mais de uma divisão.
- Ligas, copas nacionais, supercopas, estaduais, Libertadores, Sul-Americana, Champions, Europa League, Copa do Mundo, Olimpíadas, Intercontinental e Mundial de Clubes.
- Evolução de overall baseada em idade, potencial, treino e minutos em campo. Ir cedo demais pra time grande costuma te deixar no banco.
- Estatísticas por competição, sala de troféus, prêmios individuais (artilharia, Bola de Prata, Bola de Ouro, etc.) e pedido de camisa (ao mudar de clube você pega um número novo até conquistar a sua).
- Mais de 100 eventos fora de campo que mexem com elenco, técnico e mídia, de pirâmide oferecida por companheiro até esquema de apostas (dá dinheiro, mas pode acabar em suspensão, título cassado ou banimento).
- Aba de rede social com reação da torcida, notícias de transferência, fofocas e Lei do Ex (marcar contra ex-clube e escolher se provoca ou respeita muda a relação com as torcidas).
- Finanças pessoais com staff, imóveis, negócios e projetos no bairro. Ficar no vermelho puxa dívida no banco (15% ao ano) e, se piorar, agiota (30% por semestre).
- 11 idiomas, tema claro/escuro e pôster de resumo da carreira pra baixar em PNG.

## Velocidade da carreira

Você escolhe na criação do jogador e pode trocar quando quiser:

| Modo | Avança por clique |
| --- | --- |
| Geração Tik Tok (acha Red Dead 2 lento) | Carreira inteira |
| Geração Zap-Zap | Uma temporada |
| Geração Orkut (padrão) | Meia temporada |
| Geração Locadora | Um mês |
| Geração Radinho de Pilha | Jogo a jogo |

No Radinho de Pilha você pode ir direto pro resultado, assistir à partida no campo 2D (com VAR, impedimento, clima/altitude e contagem nas saídas de bola) ou jogar controlando seu jogador em campo, com sorteio de moeda antes do jogo. Convocações de seleção, Supercopas, Recopa, Intercontinental e Mundial de Clubes também rodam jogo a jogo.

## Save

O jogo salva sozinho no `localStorage`. Se fechar no meio de uma partida ao vivo, ao abrir de novo ela volta pausada no mesmo minuto e placar. Também dá pra exportar e importar o save (por texto/JSON) se quiser levar pra outro navegador ou guardar backup. Como o save é local, limpar os dados do navegador ou jogar em aba anônima apaga tudo.

## Como rodar

Baixe o repositório e abra o `index.html` direto no navegador.

Pra testar no celular pela mesma rede Wi-Fi:

```bash
python -m http.server 8000
```

Se quiser hospedar no GitHub Pages, é só ativar em Settings > Pages apontando pra branch `main` e pasta `/ (root)`.

## Pastas

```text
index.html   entrada do jogo (carrega os scripts com defer)
css/         estilos separados por tela
js/dados/    clubes, jogadores reais, eventos, finanças e mapas de imagens
js/i18n/     traduções e moedas
js/motor/    regras, simulação, mercado, seleção e agenda
js/ui/       telas, campo ao vivo, modo jogar e pôster
imagens/     escudos, bandeiras e taças
img/         logo e favicon
fontes/      fontes locais e licença
```

Os scripts são carregados na ordem listada no `index.html`, sempre com `js/iniciar.js` por último. Qualquer arquivo novo precisa entrar lá, e os arquivos de `js/` e `css/` ficam no limite de 500 linhas.

Projeto feito por fã, sem vínculo oficial com clubes, ligas ou federações.
