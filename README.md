# Contracapa

Clube do livro à prova de spoiler. Cada leitor informa em que página está e só vê os comentários feitos até o ponto do livro que já alcançou.

Este repositório contém o front end. A API fica no repositório `api-contracapa`.

> [!IMPORTANT]
> **Este projeto não é open source.** O repositório é público somente para fins de portfólio, e o código é propriedade intelectual do autor. Veja [Direitos autorais](#direitos-autorais).

## Tecnologias

React 19, TypeScript em modo strict, Vite, React Router, Tailwind CSS e Zod. Testes com Vitest, React Testing Library e Mock Service Worker (MSW).

## Como rodar

Requisitos: Node.js 24 ou mais recente e a API em execução na porta 3333. O README do repositório `api-contracapa` explica como iniciá-la.

```bash
npm ci
npm run dev
```

O site abre em `http://localhost:5173`. Para conhecer o clube sem criar uma conta, use o link **Explorar estante de demonstração**.

O servidor de desenvolvimento encaminha as chamadas a `/api` para a API, então nenhuma configuração é necessária. Se a API estiver em outro endereço, copie `.env.example` para `.env` e ajuste os valores.

| Variável           | O que define                                            | Padrão                  |
| ------------------ | ------------------------------------------------------- | ----------------------- |
| `VITE_API_URL`     | Endereço da API usado pelo navegador                    | `/api`                  |
| `API_PROXY_TARGET` | API para a qual o servidor de desenvolvimento encaminha | `http://localhost:3333` |

Tudo que começa com `VITE_` fica visível no navegador. Não coloque segredos nessas variáveis.

## Scripts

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

## Organização

```text
src/
├── main.tsx              inicia o site
├── app/                  rotas, cabeçalho e páginas de aviso
├── modules/              um diretório por domínio
│   ├── auth/             cadastro, login, demonstração e sessão
│   ├── books/            busca e cadastro de livros
│   ├── readings/         estante, página do livro e progresso
│   ├── comments/         discussão, publicação e denúncia
│   ├── account/          dados e exclusão da conta
│   └── admin/            painel administrativo
├── shared/               cliente HTTP, componentes, hooks e formatação
└── styles/               cores, fontes e tamanhos
tests/
├── integration/          fluxos completos, da tela à API simulada
└── support/              API simulada e recursos que faltam ao jsdom
```

Em cada módulo:

- `*.api.ts` reúne as chamadas à API e os tipos das respostas. Componentes não usam `fetch` diretamente.
- `*.schemas.ts` valida os formulários com Zod.
- `*-page.tsx` são as telas, e `components/`, as partes delas.

### Interface

As telas seguem os esboços de `stitch_contra_capa_clube_do_livro/` e as regras de [`DESIGN.md`](DESIGN.md). As cores ficam em [`src/styles/index.css`](src/styles/index.css) com nomes semânticos, como `surface` e `primary`, que mudam de valor no tema escuro. Por isso, os componentes não precisam conhecer o tema.

A fonte Lato está fixada na versão 5.3.1 do pacote `@fontsource/lato`, que traz os mesmos arquivos usados nos esboços. A versão 6 tem letras um pouco mais largas, o que mudaria quebras de linha.

O tema escolhido fica salvo no navegador e é aplicado por `public/apply-theme.js` antes da primeira pintura da página.

### Capas

No cadastro manual e no painel administrativo, a capa é uma imagem escolhida nos arquivos do computador ou na galeria do celular, em JPEG, PNG ou WebP de até 10 MB. O site envia a imagem à API, recebe o endereço dela e o usa ao salvar o livro.

O envio só funciona com as variáveis `R2_*` da API preenchidas. O README do repositório `api-contracapa` explica como. Sem elas, os livros podem ser cadastrados sem capa.

### Spoilers

A API decide o que cada leitor pode ver. O navegador recebe somente os comentários liberados e a quantidade dos bloqueados, sem autor, texto ou página. Ao salvar o progresso, a discussão é consultada de novo.

## Integração contínua

O workflow [`ci.yml`](.github/workflows/ci.yml) roda a cada pull request e a cada push na `main`: ESLint, Prettier, tipos, testes unitários, testes de integração e build. Para impedir a incorporação de um pull request com falhas, exija a verificação **Checks** nas regras de proteção da branch `main`, no GitHub.

## Direitos autorais

Copyright © 2026 Diego Dallaqua. Todos os direitos reservados.

Este repositório é público somente para fins de portfólio. **O código não é open source** e continua sendo propriedade intelectual do autor. Ele não pode ser usado, copiado, modificado, distribuído ou vendido, no todo ou em parte, sem autorização prévia e por escrito.

As únicas permissões são as previstas nos [Termos de Serviço do GitHub](https://docs.github.com/pt/site-policy/github-terms/github-terms-of-service) para repositórios públicos: ver o código e criar um fork dentro da plataforma. As bibliotecas, as fontes e os ícones de terceiros mantêm as próprias licenças.
