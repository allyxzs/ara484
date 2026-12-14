![ARA 484 Ditado em ação](assets/demo.gif)

# ARA 484 · Ditado

<img src="assets/logo.svg" width="96" align="right" alt="Fita cassete do Ditado">

**Aperte o play, ouça a fita, escreva de ouvido.**

Treino de ditado e transcrição **local e privado**, da família ARA 4xx:
ferramentas que rodam na sua máquina, sem mandar nada para a nuvem.
O Ditado sorteia uma frase em pt-BR, dita com a **síntese de voz do seu
próprio navegador**, e corrige a sua transcrição **palavra a palavra** —
mostrando o que você trocou, o que faltou e o que sobrou, com nota, WER
(taxa de erro de palavra) e estatísticas da sessão.

![Gravador cassete do Ditado](assets/print.png)

## Como funciona o treino

1. **▶ OUVIR** — a frase é ditada (voz pt-BR do navegador, de preferência
   local; velocidade da fita ajustável). A frase fica **oculta na tela**.
2. Você transcreve de ouvido na etiqueta pautada. **◀◀ REPETIR** ouve de
   novo, **■ PARAR** cala a voz.
3. **● CORRIGIR** — cada palavra ganha cor: verde certa, vermelho trocada
   (`escrito → ditado`), amarelo tracejado faltou, roxo riscado sobrou.
4. **▶▶ PRÓXIMA** sorteia outra frase sem repetir as já ouvidas.

O banco tem **18 frases** em 6 categorias (cotidiano, trabalho, natureza,
culinária, cidade, música) e 3 níveis. Dá para cobrar ou ignorar acentos
(`estação` × `estacao`) com um interruptor no painel.

## Demo

Sessão fixa de 5 fitas, determinística em qualquer máquina:

```console
$ ./bin/ara484 demo
ARA 484 DITADO — sessão demo (5 fitas fixas)
Aperte o play, ouça a fita, escreva de ouvido

fita 1 · nota 100,0 · WER 0,0% · 9/9 palavras
  ditado:     O trem chegou à estação antes do meio-dia.
  transcrito: o trem chegou à estação antes do meio-dia
  correção:   o trem chegou à estação antes do meio dia
fita 2 · nota 75,0 · WER 25,0% · 6/8 palavras
  ditado:     A biblioteca municipal abre aos sábados pela manhã.
  transcrito: a biblioteca municipal abre no sábado pela manhã
  correção:   a biblioteca municipal abre [no→aos] [sábado→sábados] pela manhã
fita 3 · nota 91,7 · WER 8,3% · 11/12 palavras
  ditado:     A receita pede duas xícaras de farinha e uma pitada de sal.
  transcrito: a receita pede duas xícaras de farinha e pitada de sal
  correção:   a receita pede duas xícaras de farinha e [faltou:uma] pitada de sal
fita 4 · nota 92,3 · WER 7,7% · 12/13 palavras
  ditado:     O maestro pediu silêncio, ergueu a batuta e a orquestra começou a tocar.
  transcrito: o maestro pediu silêncio ergueu a batuta e a orquestra começou tocar
  correção:   o maestro pediu silêncio ergueu a batuta e a orquestra começou [faltou:a] tocar
fita 5 · nota 87,5 · WER 25,0% · 7/8 palavras
  ditado:     O relatório precisa de revisão antes do envio.
  transcrito: o relatório precisa revisão antes do envio final
  correção:   o relatório precisa [faltou:de] revisão antes do envio [sobrou:final]

Tentativas: 5 (1 perfeita)
Nota média: 89,3 · melhor: 100,0
WER médio: 12,0% (2 substituições, 3 omissões, 1 inserção)
Palavras certas: 45/50
Ritmo: 19,7 palavras/min
Por categoria: cidade 75,0 (1×) · cotidiano 100,0 (1×) · culinária 91,7 (1×) · música 92,3 (1×) · trabalho 87,5 (1×)
Mais erradas: a (1×), aos (1×), de (1×), sábados (1×), uma (1×)
```

![Gráfico da sessão demo](assets/grafico.svg)

A mesma sessão está em [`exemplo/tentativas.json`](exemplo/tentativas.json):
`./bin/ara484 analise exemplo/tentativas.json` reproduz os mesmos números.

## Como rodar

Requer **Node ≥ 22.18** (TypeScript com *type stripping* nativo — sem
build e sem nenhuma dependência).

```console
./bin/ara484 demo            # sessão demo corrigida
./bin/ara484 serve           # gravador web em http://127.0.0.1:4840
./bin/ara484 grafico         # SVG da demo no stdout (ou: grafico arquivo.svg)
./bin/ara484 corrigir "O gato dorme no sofá." "o gato dorme no sofa"
./bin/ara484 corrigir "A estação fica longe." "a estacao fica longe" --sem-acentos
./bin/ara484 frases --nivel 3
./bin/ara484 analise exemplo/tentativas.json
./bin/ara484 help
```

`corrigir` sai com código 0 se a transcrição for perfeita e 1 se houver
qualquer erro — dá para usar em script de treino.

## A correção, por dentro

- **Tokenização**: minúsculas, pontuação removida, hífen vira espaço
  (`meio-dia` = `meio dia`). Acentos contam, salvo `--sem-acentos`.
- **Alinhamento ótimo** (distância de edição em palavras, programação
  dinâmica): cada palavra vira *igual*, *substituição*, *omissão* ou
  *inserção* — o mesmo modelo do WER usado para avaliar reconhecimento
  de fala.
- **Nota** = acertos ÷ max(palavras ditadas, palavras escritas).
  **WER** = (substituições + omissões + inserções) ÷ palavras ditadas.
  Também saem precisão e revocação.
- **Estatísticas da sessão**: nota média, frases perfeitas, sequência de
  perfeitas, ritmo em palavras/min (quando há tempos), nota por categoria
  e as palavras que mais escapam.
- **Sorteio determinístico** por semente (mulberry32): mesma semente,
  mesma frase; a web exclui as já ouvidas na sessão.

## Web e API

`./bin/ara484 serve` sobe **só em `127.0.0.1:4840`** um gravador de fita
cassete: janela com dois carretéis que giram enquanto a voz dita, contador
mecânico de tentativas, medidor VU, etiqueta pautada para transcrever e
cinco teclas grandes de piano. Sem fontes nem CDN externos — funciona
offline.

| Rota | Método | O que faz |
| --- | --- | --- |
| `/` | GET | o gravador cassete |
| `/api/saude` | GET | `{ok, agente, frases, porta}` |
| `/api/frases?nivel=&categoria=` | GET | catálogo (sem o texto das frases) |
| `/api/sorteio?seed=&nivel=&categoria=&excluir=id1,id2` | GET | frase sorteada (o texto vai ao navegador local para ditar e fica oculto até corrigir) |
| `/api/corrigir` | POST | `{id}` ou `{referencia}`, mais `transcricao` e `acentos` opcional |
| `/api/estatisticas` | POST | `{tentativas: [{referencia, transcricao, categoria?, tempoSegundos?}]}` |
| `/api/demo` | GET | estatísticas da sessão demo |

Respostas JSON com 200, 400 (entrada inválida), 404 (rota desconhecida)
e 405 (método errado). Corpo limitado a 64 KiB.

## Privacidade

- **Nenhuma chamada de rede** do servidor ou da CLI; o servidor escuta só
  em `127.0.0.1`.
- A voz é a síntese do navegador (`speechSynthesis`); preferimos vozes
  pt-BR marcadas como locais (`localService`). Atenção honesta: alguns
  navegadores oferecem vozes "online" que sintetizam em servidor do
  fornecedor — se isso importa para você, escolha uma voz local nas
  configurações do sistema. Sem voz disponível, o botão OUVIR revela a
  frase para treino de leitura.
- Suas transcrições ficam na memória da página e nas requisições ao
  servidor local; nada é gravado em disco.

## Testes

```console
make test    # node --test tests/*.test.ts
make check   # testes + gráfico byte a byte + demo
```

23 testes: tokenização, alinhamento (substituição/omissão/inserção),
acentos, valores-âncora da demo (média 89,3, WER 12,0%, 45/50 palavras,
19,7 palavras/min), sorteio determinístico, CLI (códigos de saída) e API
(200/400/404/405) em porta efêmera.

## Estrutura

```
bin/ara484              lançador (sh → node src/main.ts)
src/ditado.ts           banco de frases, correção, estatísticas, sorteio, demo
src/grafico.ts          gráfico SVG determinístico da demo
src/pagina.ts           gravador cassete (HTML/CSS/JS, sem recursos externos)
src/servidor.ts         servidor 127.0.0.1:4840 e API JSON
src/main.ts             CLI: demo, serve, grafico, corrigir, frases, analise, help
tests/                  ditado, servidor e CLI (node:test)
exemplo/tentativas.json a sessão demo como arquivo de análise
tools/gerar_assets.py   gera print.png e demo.gif (PIL, 820×460)
assets/                 logo.svg, demo.gif, print.png, grafico.svg
```

## Limitações honestas

- O banco tem 18 frases; é um treino curto, não um curso. Frases próprias
  entram pela API/CLI (`corrigir`, `analise`), mas ainda não há editor na web.
- A qualidade do ditado depende da voz instalada no seu sistema; vozes
  robóticas podem pronunciar mal palavras raras.
- A correção compara palavras exatas (com ou sem acento): sinônimos e
  grafias alternativas contam como erro, de propósito — é ditado.
- Estatísticas vivem só na sessão da página; feche a aba e elas somem
  (exporte via `analise` com um JSON seu, se quiser histórico).

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
