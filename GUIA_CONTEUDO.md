# Guia de Conteúdo — Vinícius Hermes

Este guia explica passo a passo como publicar novas **Edições (Jornal)**, atualizar e arquivar a página **`/now`**, adicionar **Livros/Resenhas**, configurar **Projetos do GitHub** e publicar fotos na **Galeria**.

> **Modelos prontos no repositório**: a pasta [`modelos/`](./modelos) contém arquivos prontos para copiar e colar (`post.exemplo.md`, `now.exemplo.md`, `livro.exemplo.md`, `projeto.exemplo.md` e `galeria.exemplo.json`).
>
> **Nota sobre imagens**: fotos de Edições e da Galeria preservam exatamente as cores que você editar; capas de livros recebem automaticamente o filtro editorial preto e branco.

---

## 1. Como publicar uma nova Edição (`/posts`)

1. Crie um arquivo Markdown em `src/content/posts/pt-br/minha-edicao.md` (copiando `modelos/post.exemplo.md`):

```markdown
---
title: "Manchete da Edição"
subtitle: "Linha-fina opcional exibida abaixo da manchete."
date: 2026-12-05
category: "Ensaios"
edition: "Ed. 02"
excerpt: "Resumo curto exibido na Primeira Página."
# cover: "../../../assets/posts/minha-foto.jpg"   # opcional!
# coverAlt: "Descrição da imagem"                 # opcional!
# coverCaption: "Legenda jornalística da foto."   # opcional!
featured: false
tags: ["notas"]
---

Escreva sua matéria aqui em Markdown. O primeiro parágrafo recebe capitular automática.
```

2. A imagem de capa é **opcional**: se omitida, a matéria é composta como coluna puramente tipográfica.
3. *(Opcional — versão em Inglês)*: crie `src/content/posts/en/minha-edicao.md` com o **mesmo nome de arquivo**. Sem tradução, o site usa automaticamente a versão em PT-BR com um aviso discreto.

---

## 2. Como atualizar o `/now` mantendo o histórico permanente

Cada atualização do `/now` é um arquivo Markdown próprio em **`src/content/now/pt-br/`** — você **nunca sobrescreve** o arquivo anterior!

1. Crie um novo arquivo datado, por exemplo `src/content/now/pt-br/2027-01.md` (copiando `modelos/now.exemplo.md`):

```markdown
---
title: "Janeiro de 2027"
date: 2027-01-05
location: "Brasil"
summary: "Resumo curto desta fase."
currentBook: "o-estrangeiro"    # opcional: puxa capa P&B e link direto de src/content/books/
currentBookNote: "Anotação curta sobre o livro."
sections:
  - kicker: "Construindo"
    heading: "Fazendo"
    items:
      - title: "Algo em que estou trabalhando"
        tag: "em andamento"
        text: "Descrição breve."
  - kicker: "Fora das telas"
    heading: "Lendo & Ouvindo"
    includeCurrentBook: true
    items:
      - kind: "Ouvindo"
        title: "Nome do disco ou podcast"
---

Texto introdutório opcional em Markdown livre.
```

2. O que acontece automaticamente no build:
   - **`/now`** passa a exibir o arquivo com a `date` mais recente.
   - O arquivo antigo (ex.: `2026-12.md`) continua acessível permanentemente em **`/now/2026-12`** e aparece na seção **Edições anteriores do Now** no rodapé da página `/now`.
   - A **Primeira Página (`/`)** atualiza sozinha o cartão de destaque do `/now`.

---

## 3. Como adicionar um Livro / Resenha (`/livros`)

1. Salve a capa vertical (`2:3`) em `src/assets/books/` (ex.: `dom-casmurro.jpg`).
2. Crie `src/content/books/pt-br/dom-casmurro.md` (e opcionalmente `src/content/books/en/dom-casmurro.md`):

```markdown
---
title: "Dom Casmurro"
author: "Machado de Assis"
yearRead: 2026
completedDate: 2026-12-05
status: "lido"        # "lido" ou "lendo"
category: "Romance"
pages: 256
favorite: true
rating: "★★★★★"
excerpt: "Uma linha sobre o livro."
cover: "../../../assets/books/dom-casmurro.jpg"
coverAlt: "Capa de Dom Casmurro"
quote: "Citação marcante opcional exibida no topo da resenha."
---

Sua resenha e anotações de leitura aqui...
```

---

## 4. Como configurar Projetos puxados do GitHub (`/projetos`)

Os projetos são buscados automaticamente de **`github.com/vinihrms`** durante o build.

- Para **ocultar repositórios**, **destacar favoritos no topo** ou **personalizar descrições**, edite **`src/data/projects.ts`**:
  - `excludeRepos`: lista de nomes de repositórios que não devem aparecer.
  - `featuredRepos`: repositórios destacados em cards no topo de `/projetos` e priorizados na Primeira Página.
  - `customDescriptions`: descrições em PT/EN para repositórios sem descrição no GitHub.
- *(Opcional)* Se quiser escrever um estudo de caso completo sobre um projeto específico, você ainda pode criar um `.md` em `src/content/projects/pt-br/`.

---

## 5. Como adicionar Fotos na Galeria (`/galeria`)

1. Coloque a foto editada em `src/assets/gallery/` (ex.: `rua-04.jpg`).
2. Adicione um item em **`src/content/gallery/items.json`**:

```json
{
  "id": "rua-04",
  "image": "../../assets/gallery/rua-04.jpg",
  "orientation": "vertical",
  "titlePt": "Título em Português",
  "titleEn": "Title in English",
  "locationPt": "Cascavel",
  "locationEn": "Cascavel",
  "date": "2026",
  "camera": "35mm"
}
```

---

## 6. Curadoria da Primeira Página (`/`), Sobre (`/sobre`) e Links

- **Limites ou manchete fixada na Primeira Página**: edite `src/data/home.ts`.
- **Links de contato (GitHub, LinkedIn, E-mail)**: edite `src/data/site.ts`.
- **Textos da página Sobre e da interface (PT-BR e EN)**: edite `src/i18n/ui.ts`.

---

## 7. Comandos úteis

- Servidor local em background: `npx astro dev --background`
- Status / logs / parar servidor: `npx astro dev status`, `npx astro dev logs`, `npx astro dev stop`
- Gerar build de produção: `npm run build`
