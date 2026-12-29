# GoodSpot | More Than Words

Site institucional multilíngue para serviços de tradução, revisão, localização e serviços audiovisuais. Inclui solicitação de orçamento com anexos, validação de formulário e proteção contra abuso.

**Domínio previsto:** https://mtwgoodspot.com  
**Status:** desenvolvimento local funcional; publicação em homologação pendente de confirmação da hospedagem.

## Sumário

- [Tecnologias](#1-tecnologias)
- [Pré-requisitos](#2-pré-requisitos)
- [Instalação](#3-instalação)
- [Supabase](#4-supabase)
- [Cloudflare Turnstile](#5-cloudflare-turnstile)
- [Variáveis de ambiente](#6-variáveis-de-ambiente)
- [Execução local](#7-execução-local)
- [Estrutura e traduções](#8-estrutura-e-traduções)
- [Testes](#9-testes)
- [Build e publicação](#10-build-e-publicação)
- [Solução de problemas](#11-solução-de-problemas)
- [Segurança e manutenção](#12-segurança-e-manutenção)

## 1. Tecnologias

| Tecnologia | Finalidade |
|---|---|
| Next.js 16.1.6 / React | Interface, renderização e APIs |
| TypeScript | Tipagem do código |
| Tailwind CSS | Estilos e responsividade |
| next-intl | Internacionalização (PT, EN, ES) |
| React Hook Form / Zod | Formulários e validação |
| react-dropzone | Seleção e envio de anexos |
| Supabase / PostgreSQL | Persistência dos orçamentos |
| Supabase Storage | Armazenamento de anexos |
| Cloudflare Turnstile | Verificação anti-bot |
| Git / npm | Versionamento e dependências |

Fluxo: navegador → aplicação Next.js → validação no servidor e Turnstile → banco e Storage do Supabase. As credenciais administrativas permanecem no servidor.

## 2. Pré-requisitos

Instale os seguintes programas:

1. [Git](https://git-scm.com/downloads): para clonar e atualizar o repositório.
2. [Node.js](https://nodejs.org/): use Node.js 24 LTS, ou a versão definida pelo repositório. O Next.js 16 exige no mínimo 20.9; prefira uma versão LTS ainda suportada. O npm acompanha o Node.js.
3. [Visual Studio Code](https://code.visualstudio.com/): editor recomendado, opcional.
4. Navegador atualizado (Chrome, Edge ou Firefox).

Também são necessários acesso ao repositório Git e a projetos autorizados no [Supabase](https://supabase.com/dashboard) e [Cloudflare](https://dash.cloudflare.com/). Não é necessário instalar PostgreSQL ou Docker para usar o Supabase hospedado.

Após instalar, abra um novo PowerShell (Windows) ou Terminal (macOS/Linux) e confira:

```bash
	git --version
	node --version
	npm --version
```

## 3. Instalação

### 3.1 Clonar o repositório

Escolha uma pasta de trabalho. No Windows, por exemplo:

```powershell
	New-Item -ItemType Directory -Force C:\Projectos
	cd C:\Projectos
```

No macOS/Linux, por exemplo:

```bash
	mkdir -p ~/Projetos
	cd ~/Projetos
```

Copie a URL de clonagem no provedor Git. Substitua `URL_DO_REPOSITORIO` pela URL real:

```bash
	git clone URL_DO_REPOSITORIO landing-multilang
	cd landing-multilang
```

Se já tiver o projeto, entre diretamente na pasta existente. Para repositório privado, solicite acesso e utilize o método de autenticação autorizado pelo provedor.

### 3.2 Instalar dependências

Na raiz, onde está o `package.json`:

```bash
	npm ci
```

Esse comando utiliza o `package-lock.json` e instala versões reproduzíveis. Caso o repositório ainda não possua esse arquivo, use `npm install` e versione o lockfile após revisão. Não instale cada biblioteca manualmente.

Para abrir no VS Code, se o comando estiver disponível:

```bash
	code .
```

## 4. Supabase

### 4.1 Usar um ambiente existente

Solicite ao responsável acesso ao projeto de desenvolvimento/homologação. Obtenha a Project URL e a chave secreta de servidor em Project Settings / API Keys (os nomes da interface podem variar). Não copie dados reais de clientes para testes.

### 4.2 Criar um ambiente do zero

1. Crie um projeto no dashboard do Supabase, em uma organização controlada pelo cliente.
2. Defina uma senha forte para o banco e guarde-a em um gerenciador de senhas.
3. Aplique as migrations SQL oficiais do projeto, na ordem, pelo SQL Editor ou pelo fluxo de migrations adotado no repositório.
4. Se não houver migrations versionadas, obtenha um export **somente do esquema** do ambiente existente, incluindo constraints, índices, funções e políticas RLS. Revise antes de aplicar. Não copie dados pessoais.
5. Confirme as tabelas e o bucket descritos abaixo.

**Pendência de documentação:** o esquema SQL integral não foi disponibilizado para esta revisão. Não execute um esquema improvisado em produção. Os campos abaixo foram identificados em uma versão do código da API e devem ser conferidos com o código atual e o banco.

| Tabela | Campos identificados |
|---|---|
| `quote_requests` | `id`, `name`, `email`, `company`, `language_pair`, `service`, `deadline`, `description`, `status`, `idempotency_key`, `request_hash`, `processing_status`, `updated_at` |
| `quote_attachments` | `quote_id`, `original_name`, `storage_path`, `mime_type`, `file_size` |

Confirme chave primária, relacionamento entre anexos e orçamento, unicidade de `idempotency_key`, tipos, valores padrão, constraints e eventuais tabelas/funções usadas pelo rate limit. A unicidade é essencial para impedir duplicidade concorrente.

### 4.3 Storage

No menu Storage, crie ou confirme o bucket privado `quote-attachments` (nome identificado na API; confira a constante `BUCKET` na versão atual). Configure:

- Public bucket: desabilitado.
- Limite por arquivo: 10 MiB, conforme a versão analisada.
- Até três anexos por solicitação, validados pela aplicação.
- MIME types: `application/pdf`, `text/plain`, `application/vnd.openxmlformats-officedocument.wordprocessingml.document`, conforme a versão analisada. Outros formatos só devem ser habilitados se o frontend e backend atuais os aceitarem.

Ative RLS nas tabelas expostas e revise as políticas de Storage. Não permita leitura ou gravação anônima irrestrita. A chave administrativa do servidor pode ignorar RLS; a API deve validar todas as solicitações.

## 5. Cloudflare Turnstile

1. Acesse o dashboard Cloudflare e abra Turnstile.
2. Crie um widget para o ambiente desejado (Managed é uma opção recomendada).
3. Para desenvolvimento local, use as [chaves oficiais de teste](https://developers.cloudflare.com/turnstile/troubleshooting/testing/) em par compatível, ou um widget real configurado para o hostname local, se permitido.
4. Para homologação/produção, crie um widget real e autorize os hostnames efetivamente utilizados, como `teste.mtwgoodspot.com` e `mtwgoodspot.com`, conforme o ambiente.
5. Copie a Site Key e a Secret Key para as variáveis de ambiente correspondentes.

Nunca use chaves de teste em produção. O token deve ser validado no servidor, é temporário e de uso único. Após falha ou expiração, gere um novo token. Não é necessário transferir o DNS para a Cloudflare apenas para usar Turnstile.

## 6. Variáveis de ambiente

Crie `.env.local` na raiz, ao lado de `package.json`. No PowerShell, para abrir/criar o arquivo:

```powershell
	notepad .env.local
```

Preencha com os valores do ambiente autorizado:

```dotenv
NEXT_PUBLIC_TURNSTILE_SITE_KEY=SUBSTITUIR_SITE_KEY
TURNSTILE_SECRET_KEY=SUBSTITUIR_SECRET_KEY
SUPABASE_URL=https://SEU_PROJETO.supabase.co
SUPABASE_SECRET_KEY=SUBSTITUIR_CHAVE_SECRETA
```

| Variável | Visibilidade |
|---|---|
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Pública, disponível no navegador |
| `TURNSTILE_SECRET_KEY` | Privada, somente servidor |
| `SUPABASE_URL` | Endereço do projeto |
| `SUPABASE_SECRET_KEY` | Privada, somente servidor |

Confira os nomes em `process.env` no código atual, inclusive configurações adicionais de rate limit ou origem permitida, caso existam. Reinicie o servidor após alterar o arquivo. Variáveis `NEXT_PUBLIC_` são incorporadas ao build de produção; gere novo build ao alterá-las.

Verifique se `.env.local` está ignorado pelo Git:

```bash
	git check-ignore .env.local
```

Se não estiver, corrija `.gitignore` antes de fazer commit. Mantenha apenas um `.env.example` com placeholders versionado, nunca valores reais.

## 7. Execução local

```bash
	npm run dev
```

Aguarde o servidor iniciar e acesse:

| Idioma | URL |
|---|---|
| Português | http://localhost:3000/pt |
| Inglês | http://localhost:3000/en |
| Espanhol | http://localhost:3000/es |

Use a porta indicada no terminal se 3000 estiver ocupada. Para encerrar, pressione `Ctrl+C`.

Para atualizar uma cópia existente, salve ou faça commit das alterações locais antes de executar:

```bash
	git pull --ff-only
	npm ci
	npm run dev
```

## 8. Estrutura e traduções

Estrutura de referência (confira os nomes na versão atual):

```text
landing-multilang/
├── app/
│   ├── [locale]/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── about/page.tsx
│   │   ├── privacy/page.tsx
│   │   └── terms/page.tsx
│   ├── api/                 # Route Handlers do servidor
│   └── globals.css
├── components/              # Header, Footer, Hero, Services, etc.
├── lib/                     # Validação e integrações
├── messages/
│   ├── pt.json
│   ├── en.json
│   └── es.json
├── public/                  # Imagens e logotipos
├── package.json
├── package-lock.json
├── next.config.ts
├── .env.local               # Local, não versionar
└── README.md
```

Para alterar textos, atualize as mesmas chaves nos três arquivos JSON. Preserve a estrutura e valide a sintaxe. Não remova a importação de `globals.css` do layout responsável pelos estilos. Para páginas legais, utilize conteúdo aprovado pelo cliente e mantenha as três traduções sincronizadas.

## 9. Testes

Use dados fictícios e ambiente separado. Abra DevTools (F12), abas Console e Network, para verificar erros e respostas.

| Cenário | Resultado esperado |
|---|---|
| Navegar PT/EN/ES | Textos e links no idioma correto |
| Mobile e desktop | Layout legível, sem rolagem horizontal indevida |
| Header e Footer | Links e seleção de idioma funcionais |
| Formulário válido sem anexos | Sucesso e um orçamento registrado |
| Formulário válido com PDF | Registro, metadados e objeto no Storage |
| Campos obrigatórios ausentes | Validação, sem novo registro |
| Quatro anexos ou arquivo acima de 10 MiB | Rejeição |
| Extensão/MIME inválido ou conteúdo incompatível | Rejeição conforme validação implementada |
| CAPTCHA ausente, inválido ou expirado | Rejeição, sem persistência |
| Duplo clique / reenvio concorrente | Sem orçamento duplicado |
| Mesma chave com conteúdo diferente | Conflito, sem sobrescrever registro |
| Limite de requisições excedido | HTTP 429 conforme regra configurada |
| Acesso anônimo aos anexos | Negado |
| Falha de upload ou banco | Mensagem de erro e tratamento de registros incompletos |

Na API, confira o endpoint real em `app/api/`. O envio de orçamento usa `multipart/form-data`, incluindo campos do formulário, `files`, `captchaToken` e `idempotencyKey`. Para Postman, utilize token novo e UUID válido; não desabilite a segurança para facilitar testes. Não simule falhas em produção.

Respostas esperadas na versão analisada: 201 (criado), 200 (reenvio idempotente concluído), 400 (dados inválidos), 403 (CAPTCHA inválido), 409 (conflito), 429 (rate limit, quando habilitado), 500/503 (falha interna/indisponibilidade). Confirme no código atual.

Verifique os scripts disponíveis com `npm run`. Se houver lint ou testes automatizados configurados, execute os scripts correspondentes. Para checar tipos:

```bash
	npx tsc --noEmit
```

## 10. Build e publicação

### 10.1 Testar o build local

Encerre o servidor de desenvolvimento antes de executar:

```bash
	npm run build
	npm run start
```

Acesse o site novamente e repita os testes críticos. `npm run start` exige um build bem-sucedido e o script correspondente no `package.json`.

### 10.2 Homologação

Sugestão: `https://teste.mtwgoodspot.com`, com acesso restrito por autenticação na hospedagem ou mecanismo equivalente. `noindex` ajuda a evitar indexação, mas não protege o acesso. Use banco, Storage e credenciais separados de produção.

### 10.3 HostGator — situação atual

O cliente possui Plano P, cPanel e gerenciador de aplicações Phusion Passenger. A chave SSH foi configurada, mas o servidor informou que o acesso ao shell está desabilitado. Ainda é necessário confirmar com o suporte:

- Acesso SSH e versão do Node.js/npm compatíveis.
- Execução de build e servidor Next.js via Passenger (incluindo entrypoint e reinicialização).
- Limites de memória, tempo e tamanho de requisição, suficientes para os anexos (até 30 MiB mais overhead).
- HTTPS, variáveis de ambiente e proteção da homologação.

Não copie o projeto inteiro para `public_html`: a aplicação depende de APIs e runtime Node.js. Não publique `.env.local`, chaves SSH ou código privado em diretório público. O procedimento definitivo de Passenger depende da confirmação do provedor.

Se o plano não for compatível, avalie hospedagem Next.js gerenciada ou VPS. Antes de escolher uma plataforma serverless, verifique limites de payload: uploads multipart de até 30 MiB podem exigir alteração de arquitetura (por exemplo, upload direto autorizado para Storage). Verifique também custo e permissão de uso comercial.

### 10.4 Checklist antes de divulgar

- [ ] Build e testes de homologação aprovados pelo cliente.
- [ ] Chaves reais do Turnstile e hostname correto.
- [ ] Banco e Storage de produção configurados com acesso restrito.
- [ ] HTTPS ativo e limites de upload verificados.
- [ ] Políticas legais revisadas pelo cliente.
- [ ] Backup e procedimento de rollback disponíveis.
- [ ] DNS revisado: preservar MX, SPF, DKIM e DMARC dos e-mails existentes.
- [ ] Monitoramento de erros e procedimento de atendimento definidos.
- [ ] Remover bloqueio de acesso/noindex apenas após aprovação para lançamento.

## 11. Solução de problemas

| Problema | Ação |
|---|---|
| `node` ou `npm` não reconhecido | Reabra terminal e confira instalação/PATH |
| `npm.ps1` bloqueado no Windows | Use `npm.cmd ci` ou `npm.cmd run dev`, sem desabilitar a política global |
| `npm ci` falha | Confira lockfile, versão do Node e diretório atual |
| Porta 3000 ocupada | Use a porta indicada ou `npm run dev -- --port 3001` |
| Página sem estilos | Confira importação de `globals.css` e erros de build |
| Texto em idioma errado | Confira chaves nos JSON e textos fixos nos componentes |
| CAPTCHA 403 | Confira par de chaves, hostname e token novo; reinicie após mudar env |
| Erro de banco/Storage | Confira URL, chave de servidor, schema, bucket e logs |
| HTTP 413 | Confira limite de tamanho do proxy/hospedagem |
| HTTP 429 | Aguarde a janela do rate limit; revise configuração se ocorrer indevidamente |
| Shell access is not enabled | Solicite habilitação ao suporte da HostGator |

## 12. Segurança e manutenção

- Nunca versione senhas, tokens, chaves privadas, arquivos de clientes ou `.env.local`.
- Não utilize chaves administrativas em componentes client-side nem com prefixo `NEXT_PUBLIC_`.
- Revise validação de entrada, conteúdo dos arquivos, CAPTCHA, origem das requisições e rate limit no servidor. Em produção distribuída, confirme que o rate limit não depende apenas de memória local.
- Mantenha anexos privados e controle acesso, retenção e exclusão conforme a política aprovada. Validação de MIME/extensão não substitui análise antimalware.
- Revise registros `processing`/`failed` e objetos órfãos antes de qualquer limpeza; não apague registros indiscriminadamente.
- Não registre dados pessoais ou segredos nos logs. Faça backups e teste restauração.
- Atualize dependências com revisão e testes; use `npm audit` para investigar alertas, evitando correções forçadas sem análise.
- Versione migrations SQL, `.env.example` e instruções de deploy junto ao código.

## Referências

- [Next.js](https://nextjs.org/docs)
- [next-intl](https://next-intl.dev/docs)
- [Supabase](https://supabase.com/docs)
- [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/)
- [HostGator — suporte](https://www.hostgator.com.br/)

## Propriedade e manutenção

Projeto desenvolvido para GoodSpot | More Than Words. Acesso, distribuição e licenciamento devem seguir o contrato e as autorizações do cliente. Contato institucional: contact@mtwgoodspot.com.

> Nota de revisão: este README foi elaborado a partir do histórico do desenvolvimento e de versões disponíveis da API. Antes de considerá-lo definitivo, valide a URL Git, os scripts do package.json, as variáveis, as migrations, os formatos aceitos e o procedimento de deploy contra o repositório atual. Não foi executado um clone limpo nem um build nesta revisão.
