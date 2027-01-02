<div align="center">

# Contracapa

### Converse sobre o livro sem medo da próxima página.

Um clube do livro à prova de spoiler: você informa em que página está<br />e só vê os comentários feitos até esse ponto da história.

[![CI](https://github.com/diegodallaqua/contracapa/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/diegodallaqua/contracapa/actions/workflows/ci.yml)
![React 19](https://img.shields.io/badge/React-19-2F5D46?logo=react&logoColor=white)
![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-2F5D46?logo=typescript&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-2F5D46?logo=tailwindcss&logoColor=white)
![Acessibilidade WCAG AA](https://img.shields.io/badge/meta-WCAG_AA-C4622D)

**[Acessar o site](https://clubecontracapa.vercel.app)** · **[Repositório da API](https://github.com/diegodallaqua/api-contracapa)** · **[Documentação da API](https://api-contracapa.onrender.com/docs/)**

<img src="docs/images/liberando-comentarios.gif" width="820" alt="Na página de Dom Casmurro, o leitor arrasta o marcador da página 142 para a 180, o cadeado de um comentário bloqueado se abre e o texto aparece." />

</div>

> [!TIP]
> Para conhecer o site sem criar conta, clique em **Explorar estante de demonstração** na página inicial. Mais abaixo, na mesma página, dá para arrastar um marcador e ver os comentários se abrirem. A API usa um plano gratuito, por isso o primeiro acesso pode demorar cerca de um minuto.

**Este projeto não é open source.** O repositório é público somente para fins de portfólio. Veja [Direitos autorais](#direitos-autorais).

## O problema

Conversar sobre um livro enquanto se lê é ótimo, até alguém contar o que acontece no capítulo seguinte. E combinar o ritmo não resolve: cada pessoa lê no seu tempo, em edições com números de página diferentes.

O Contracapa compara leitores e comentários pela **posição no livro**, em porcentagem. Conforme você avança, a conversa se abre.

A ideia nasceu de um spoiler. Ela está contada na página [A história por trás do Contracapa](https://clubecontracapa.vercel.app/historia).

## O que dá para fazer

- **Acompanhar a leitura** em uma estante com o progresso de cada livro.
- **Comentar por página** e ler só o que outros leitores escreveram até onde você chegou.
- **Ler uma resenha sem spoilers** de cada livro, com contexto, análise e opinião, escrita por IA e identificada como tal.
- **Acompanhar a conversa em tempo real**, sem recarregar a página e sem receber spoiler.
- **Encontrar livros** na Open Library ou cadastrá-los manualmente, com foto de capa do computador ou do celular.
- **Denunciar spoilers**, que somem na hora para quem denunciou.
- **Administrar** usuários, livros, resenhas e comentários em um painel próprio.
- **Ler com conforto** no celular ou no computador, em tema claro ou escuro.

## Tempo real, sem spoiler

Pedro e Júlia estão com o mesmo livro aberto. O primeiro comentário dele é sobre a página 120, que ela já leu, e aparece sozinho na tela dela. O segundo é sobre a página 226, e Júlia só fica sabendo que há mais um comentário bloqueado.

<div align="center">

<img src="docs/images/comentarios-em-tempo-real.gif" width="820" alt="Duas janelas lado a lado. Pedro publica um comentário, que aparece sozinho na janela de Júlia. O comentário seguinte, de uma página à frente da dela, surge apenas como bloqueado." />

</div>

Para testar no site, use duas contas, uma delas em uma janela anônima.

## Telas

As imagens acompanham o tema do seu GitHub.

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/inicio-escuro.webp" />
  <img src="docs/images/inicio-claro.webp" width="820" alt="Página inicial, com o título no centro de uma parede inclinada de capas ilustradas de clássicos." />
</picture>

<br /><br />

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/estante-escuro.webp" />
  <img src="docs/images/estante-claro.webp" width="820" alt="Estante de madeira com quatro livros de pé e, abaixo de cada um, a barra de progresso." />
</picture>

<br /><br />

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/celular-estante-escuro.webp" />
  <img src="docs/images/celular-estante-claro.webp" width="270" alt="Estante no celular, com dois livros lado a lado." />
</picture>
&nbsp;&nbsp;&nbsp;
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/celular-livro-escuro.webp" />
  <img src="docs/images/celular-livro-claro.webp" width="270" alt="Página do livro no celular, com progresso e discussão." />
</picture>

</div>

## Decisões de projeto

- **O spoiler nunca chega ao navegador.** A API decide o que cada leitor pode ver e envia apenas os comentários liberados e a quantidade dos bloqueados. Não há texto, autor ou página escondidos no HTML ou na resposta da rede.
- **O tempo real segue a mesma regra.** A API avisa que a discussão mudou, sem dizer o quê, e o navegador busca os comentários pela rota de sempre. O aviso usa Server-Sent Events, que bastam quando só o servidor precisa falar. Se a conexão cai, o site a refaz e recupera o que perdeu. Com a página escondida, ele não ouve nada.
- **A IA não se passa por leitor.** A resenha tem um cartão próprio, com título e aviso, e não entra na contagem de comentários. Só o começo do texto aparece, para que a conversa continue por perto. Quem administra pode ocultá-la ou pedir outra.
- **Cores com nomes de função.** Os componentes usam nomes como `surface` e `primary`, que mudam de valor no tema escuro. Nenhum componente precisa conhecer o tema.
- **Tema sem piscar.** A preferência é aplicada por `public/apply-theme.js` antes da primeira pintura da página.
- **A página inicial não espera a API.** As páginas públicas abrem enquanto o servidor ainda está acordando. Quem já entrou neste navegador vai direto para a estante, sem ver a página inicial piscar.
- **Movimento com limite.** As capas param quando saem da tela, quando o visitante pede ou quando o sistema pede menos movimento. Abaixo delas, o fundo fica parado, e só os textos, livros e cartões entram e saem com a rolagem, em CSS puro. A história é um livro que se folheia com a rolagem. Em telas baixas, ou para quem prefere menos movimento, as mesmas páginas ficam uma abaixo da outra.
- **Acessibilidade desde o início.** Navegação por teclado, rótulos visíveis, áreas de toque de 44 px e informação que não depende só de cor.
- **Testes do ponto de vista do usuário.** Mais de 200 testes verificam o que a pessoa vê e faz, com a API simulada pelo MSW.

## Tecnologias

| Área           | Ferramentas                                          |
| -------------- | ---------------------------------------------------- |
| Interface      | React 19, React Router, Tailwind CSS 4               |
| Linguagem      | TypeScript em modo strict, Zod nos formulários       |
| Testes         | Vitest, React Testing Library, Mock Service Worker   |
| Qualidade      | ESLint, Prettier, GitHub Actions a cada pull request |
| Build e deploy | Vite, Vercel                                         |

## Como rodar

Requisitos: Node.js 24 ou mais recente e a API em execução na porta 3333. O [README da API](https://github.com/diegodallaqua/api-contracapa#como-rodar) explica como iniciá-la.

```bash
npm ci
npm run dev
```

O site abre em `http://localhost:5173`. O servidor de desenvolvimento encaminha as chamadas a `/api` para a API, então nenhuma configuração é necessária.

<details>
<summary><strong>Variáveis de ambiente</strong></summary>

<br />

Se a API estiver em outro endereço, copie `.env.example` para `.env` e ajuste os valores.

| Variável           | O que define                                            | Padrão                  |
| ------------------ | ------------------------------------------------------- | ----------------------- |
| `VITE_API_URL`     | Endereço da API usado pelo navegador                    | `/api`                  |
| `API_PROXY_TARGET` | API para a qual o servidor de desenvolvimento encaminha | `http://localhost:3333` |

Tudo que começa com `VITE_` fica visível no navegador. Não coloque segredos nessas variáveis.

O envio de capas só funciona com as variáveis `R2_*` da API preenchidas. Sem elas, os livros podem ser cadastrados sem capa. As resenhas dependem das variáveis `LLM_*`, também da API. Sem elas, a página do livro mostra apenas os comentários.

</details>

<details>
<summary><strong>Scripts</strong></summary>

<br />

| Comando                    | O que faz                                           |
| -------------------------- | --------------------------------------------------- |
| `npm run dev`              | Inicia o site e atualiza a cada alteração           |
| `npm run build`            | Gera a versão de produção em `dist/`                |
| `npm run preview`          | Serve a versão de produção na porta 5173            |
| `npm run lint`             | Verifica o código com o ESLint                      |
| `npm run format`           | Formata o código com o Prettier                     |
| `npm run typecheck`        | Verifica os tipos                                   |
| `npm test`                 | Executa todos os testes                             |
| `npm run test:unit`        | Testa componentes e funções isoladas                |
| `npm run test:integration` | Testa os fluxos do site com uma API simulada no MSW |

Os testes não precisam da API nem de banco de dados. O jsdom está fixado na versão 31.2.0 porque, com a 31.3.0, o Vitest 5.1.2 não consegue enviar arquivos.

</details>

## Organização do código

```text
src/
├── main.tsx              inicia o site
├── app/                  rotas, cabeçalho e páginas de aviso
├── modules/              um diretório por domínio
│   ├── landing/          página inicial e capas ilustradas
│   ├── story/            história por trás do projeto
│   ├── auth/             cadastro, login, demonstração e sessão
│   ├── books/            busca e cadastro de livros
│   ├── readings/         estante, página do livro e progresso
│   ├── comments/         resenha, discussão em tempo real, publicação e denúncia
│   ├── account/          dados e exclusão da conta
│   └── admin/            painel administrativo
├── shared/               cliente HTTP, componentes, hooks e formatação
└── styles/               cores, fontes e tamanhos
tests/
├── integration/          fluxos completos, da tela à API simulada
└── support/              API simulada e recursos que faltam ao jsdom
```

Em cada módulo, `*.api.ts` reúne as chamadas à API e os tipos das respostas, `*.schemas.ts` valida os formulários, `*-page.tsx` são as telas e `components/`, as partes delas. Componentes não usam `fetch` diretamente.

As telas seguem os esboços de `stitch_contra_capa_clube_do_livro/` e as regras de [`DESIGN.md`](DESIGN.md). A página inicial e a da história foram criadas depois, com as mesmas regras, e a estante herdou delas a prateleira e o marcador que se arrasta. A fonte Lato está fixada na versão 5.3.1 do pacote `@fontsource/lato`, a mesma dos esboços, porque as letras da versão 6 são um pouco mais largas e mudariam quebras de linha.

## Direitos autorais

> [!IMPORTANT]
> **Este projeto não é open source.** O repositório é público somente para fins de portfólio, e o código é propriedade intelectual do autor.

Copyright © 2026 Diego Dallaqua. Todos os direitos reservados.

O código não pode ser usado, copiado, modificado, distribuído ou vendido, no todo ou em parte, sem autorização prévia e por escrito.

O mesmo vale para as ilustrações. As obras retratadas nas capas estão em domínio público, mas os desenhos foram criados para o Contracapa.

As únicas permissões são as previstas nos [Termos de Serviço do GitHub](https://docs.github.com/pt/site-policy/github-terms/github-terms-of-service) para repositórios públicos: ver o código e criar um fork dentro da plataforma. As bibliotecas, as fontes e os ícones de terceiros mantêm as próprias licenças.
