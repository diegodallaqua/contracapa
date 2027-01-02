---
name: "Contracapa"
description: "Sistema de design acolhedor, calmo e literário para o clube do livro à prova de spoiler Contracapa, com modos claro e escuro."
---

## Overview

O **Contracapa** é um clube do livro à prova de spoiler, pensado para leitura calma, acolhedora e sem pressa. A interface evoca a sensação tátil de papel de livro, margens generosas e marcadores de página discretos, evitando qualquer estética de rede social agitada ou painel corporativo.

O estilo visual combina **minimalismo editorial** com **referências sutis a marcadores de página**: tipografia serifada expressiva nos títulos, fonte sem serifa humanista na interface, bastante espaço em branco, cantos levemente arredondados e hierarquia clara entre comentários liberados e cartões bloqueados por progresso de leitura.

## Colors

A paleta une tons botânicos e terrosos que garantem conforto em leituras longas nos temas claro e escuro.

- **Fundo e Superfície:** Papel claro quente (`#F6F7F2`) com cartões brancos (`#FFFFFF`) no tema claro; verde-musgo profundo (`#111713`) com superfícies elevadas (`#1A231D`) no tema escuro. Abaixo da parede de capas, a página inicial inteira usa a cor de fundo, sem faixas nem bordas entre as seções.
- **Principal:** Verde floresta (`#2F5D46` no claro; `#7FBF9A` no escuro) para botões principais, links e ações de confirmação. No tema escuro, o texto dos botões principais usa exatamente a cor de fundo (`#111713`).
- **Destaque:** Terracota (`#C4622D` no claro; `#E8935F` no escuro) reservado exclusivamente para barra de progresso, ícone de cadeado, marcador de página e pequenos detalhes visuais - nunca em texto pequeno.
- **Capa de tecido:** Verde encadernação (`#2F5D46` no claro; `#204C37` no escuro) com ramos dourados nos cantos. É a capa do livro que conta a história do projeto: fechado no fim da página inicial, aberto na página da história. Também encaderna, com o título impresso, os livros da estante que não têm capa.
- **Acessibilidade:** Nunca depender apenas de cor; toda informação crítica (como comentário bloqueado, progresso ou erro) combina ícone, rótulo visível e texto claro.

```yaml
colors:
  light:
    background: "#F6F7F2"
    surface: "#FFFFFF"
    surface-container: "#EEF1E8"
    on-surface: "#1F2A24"
    on-surface-muted: "#414943"
    primary: "#2F5D46"
    on-primary: "#FFFFFF"
    primary-container: "#D9E6DC"
    on-primary-container: "#131E18"
    accent: "#C4622D"
    accent-surface: "#FFEDE6"
    on-accent-surface: "#561F00"
    outline: "#87948B"
    outline-variant: "#DCE5DD"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    cover: "#2F5D46"
    on-cover: "#FFFFFF"
  dark:
    background: "#111713"
    surface: "#1A231D"
    surface-container: "#222D26"
    on-surface: "#E6EDE7"
    on-surface-muted: "#A5ADA6"
    primary: "#7FBF9A"
    on-primary: "#111713"
    primary-container: "#214F39"
    on-primary-container: "#E6EDE7"
    accent: "#E8935F"
    accent-surface: "#351000"
    on-accent-surface: "#FFDBCC"
    outline: "#55615A"
    outline-variant: "#2B322D"
    error: "#FFB4AB"
    on-error: "#690004"
    cover: "#204C37"
    on-cover: "#E6EDE7"
```

## Typography

A tipografia combina **Alegreya** (serifada humanista literária) para títulos de livros, cabeçalhos de página e marca, com **Lato** (sem serifa aberta e confortável) para textos de interface, comentários e formulários, e **Source Code Pro** para números de página e contadores tabulares. Os dois tamanhos maiores e o texto corrido em Alegreya (`story`) existem para as páginas públicas, lidas como as páginas de um livro. No livro da história, as letras acompanham a largura da página: títulos de 28 a 44px e texto de 17 a 22px.

```yaml
typography:
  display-2xl:
    fontFamily: "Alegreya"
    fontSize: 60px
    fontWeight: 700
    lineHeight: 64px
    letterSpacing: -1px
  display-xl:
    fontFamily: "Alegreya"
    fontSize: 44px
    fontWeight: 700
    lineHeight: 50px
    letterSpacing: -0.75px
  display-lg:
    fontFamily: "Alegreya"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Alegreya"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Alegreya"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Alegreya"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Alegreya"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  story:
    fontFamily: "Alegreya"
    fontSize: 22px
    fontWeight: 400
    lineHeight: 33px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Lato"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Lato"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 23px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Lato"
    fontSize: 15px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Lato"
    fontSize: 13px
    fontWeight: 700
    lineHeight: 18px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Lato"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

O aplicativo é **mobile-first** (390px) e se adapta de forma fluida para **desktop** (até 1040px de largura máxima centrada, preservando largura de leitura confortável de 45–75 caracteres para comentários). Usa uma grade fluida baseada em múltiplos de 4px e 8px, com áreas de toque mínimas de 44px de altura.

**Estante:** Os livros ficam em pé, lado a lado, em uma prateleira de madeira: 2 por fileira no celular, 3 no tablet, 4 e 5 em telas maiores. A madeira ocupa a fileira inteira, mesmo onde faltam livros, e no celular vai até as bordas da tela. O livro todo abre as discussões, e só o botão de progresso tem outra função.

**Uma ação principal por tela:** Na área logada, o botão verde cheio aparece no máximo uma vez. Ações repetidas em cada livro ou resultado usam o botão de contorno, assim como excluir a conta. O vermelho cheio fica para a janela que confirma a exclusão.

**Resenha antes da conversa:** O cartão da resenha fica acima dos comentários, mesmo quando ainda não há nenhum, e mostra só as cinco primeiras linhas. O resto do texto abre no próprio cartão, para que a conversa continue na primeira tela de quem volta ao livro. Ao fechar, a página fica no cartão, sem deixar o leitor perdido entre os comentários. No painel, as ações da resenha ficam fixas na borda de baixo da janela enquanto o texto rola.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 20px
```

## Elevation & Depth

A hierarquia visual usa **camadas tonais** e **contornos sutis de baixo contraste** (`outline-variant`), sem sombras pesadas ou efeitos de vidro fosco (`backdrop-blur`). Cartões de busca e de comentários pousam sobre o fundo de papel com bordas suaves de 1px, e os livros da estante se apoiam na madeira, sem cartão em volta; o cartão de comentário bloqueado usa `surface-container` com borda tracejada sutil para comunicar conteúdo trancado sem revelar texto ou autor. O cartão da resenha usa o mesmo tom, com borda contínua e o símbolo do clube, para não se confundir com o que os leitores escreveram.

A exceção é o livro da história, que pousa sobre a página com uma sombra larga e baixa. A luz muda na folha que vira: ela escurece perto da lombada e, no tema escuro, clareia na borda, para se destacar da página de baixo.

## Shapes

Cantos levemente arredondados evocam páginas aparadas e marcadores de livro. Referências sutis a marcadores de página aparecem como pequenas fitas verticais ou chanfros discretos no topo de cartões de leitura. O mesmo marcador se arrasta para atualizar o progresso e, na discussão, mostra a página em que o leitor está: antes dele fica o que já foi lido, e depois, o que ainda está por vir.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Transições são calmas e breves. Mudanças de estado em botões e abas ocorrem em 120ms; abertura de janelas modais (atualizar progresso, novo comentário, confirmação de denúncia) desacelera suavemente em 220ms, assim como a chegada de um comentário à discussão. Respeita `prefers-reduced-motion` e anima apenas `transform`, `opacity` e cores.

As páginas públicas têm um efeito forte por seção, e o resto fica quieto:

- **Parede de capas:** Inclinada em -10°, com colunas que alternam entre subir e descer em voltas de 46, 55 e 64 segundos. As mais rápidas são maiores e mais nítidas, o que dá profundidade. O título fica no centro, e as capas somem em volta dele, na medida do texto. Ela descansa quando sai da tela, quando o visitante pede ou quando o sistema pede menos movimento.
- **Cenas sobre um fundo parado:** Abaixo da parede de capas, o fundo não se move. Títulos, textos, livros e cartões entram por baixo, um depois do outro, param no lugar e saem por cima, no ritmo da rolagem. No celular e em telas baixas, a página rola normalmente, e cada elemento chega e sai com um movimento curto. Para quem prefere menos movimento, nada se anima.
- **Livro que se folheia:** Na história, cada gesto da roda do mouse vira uma folha em 900ms, em torno da lombada. No toque, a folha acompanha o dedo e a rolagem só para com o livro assentado. Telas largas mostram duas páginas, e as estreitas, uma. Em telas baixas ou com menos movimento, as páginas ficam uma abaixo da outra.
- **Livro que chega:** O livro fechado do fim da página inicial cresce até virar o da história em 420ms.

Na área logada, que é de uso diário, nada se move sozinho. Todo movimento responde a uma ação ou mostra o que mudou:

- **Troca de tela:** O conteúdo antigo se dissolve no novo em 180ms, e o cabeçalho fica parado.
- **Livro na estante:** A capa sobe 6px quando o mouse ou o teclado está sobre o livro.
- **Progresso salvo:** A janela sai primeiro. Só então a barra anda até a nova página, em 500ms, e o botão mostra "Progresso salvo" por 2,5 segundos.
- **Comentário liberado:** É o único momento com destaque. A página vai até o primeiro comentário novo, o cadeado se abre, o cartão bloqueado some e o comentário aparece sobre um terracota claro, que esfria em 900ms. No máximo cinco se abrem assim, um depois do outro, a cada 150ms, e só quando estão na tela. O que outro leitor acabou de escrever chega sem cadeado.
- **Carregamento:** Blocos claros ocupam o lugar do que está por vir e pulsam. A madeira da estante já está lá, parada.

Com menos movimento, a informação continua à vista: a marca que conta os comentários liberados e o aviso de progresso salvo aparecem sem nenhum deslocamento.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
  screen-change:
    duration: 180ms
    delay: 0ms
    timingFunction: ease
  progress:
    duration: 500ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  lock-open:
    duration: 220ms
    delay: 300ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  page-turn:
    duration: 900ms
    delay: 0ms
    timingFunction: ease-out
```

## Voice & Content Strategy

- **Tom de voz:** Acolhedor, claro e literário, em português do Brasil natural. Sem gírias de rede social ("engajar", "bombar", "feed") nem termos corporativos.
- **Capitalização:** Frases em *sentence case* nos títulos, botões e rótulos.
- **Ações:** Verbos claros que descrevem o resultado (`Atualizar progresso`, `Publicar comentário`, `Confirmar denúncia`, `Adicionar à estante`).
- **Estados vazios:** Acolhedores e instrutivos, oferecendo a próxima ação óbvia (`Sua estante ainda está vazia. Que tal escolher sua primeira leitura?`). O desenho mostra um lugar à espera do leitor: o contorno do primeiro livro na prateleira ou as poltronas da história em uma discussão sem comentários.
- **Texto de IA:** Sempre identificado no título do cartão (`Resenha escrita por IA`), com o aviso de que pode conter imprecisões, e fora da contagem de comentários.
- **Números e datas:** Porcentagens e números de página usam algarismos tabulares (`p. 142 de 256 · 55%`), datas no formato curto brasileiro (`12 out. 2026`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` - `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` - `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` - `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` - `modal-standard`, `modal-alert`, `modal-drawer`
- **Typography** → `@components/typography.html` - `typography-display`, `typography-body`, `typography-label`
