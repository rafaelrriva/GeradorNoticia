# Gerador de artes

Gerador de artes e rodapés de logos (TribeMD · Oncologia Brasil · Hemomeeting).

## Arquivos

```
index.html            página
style.css             visual
script.js             funcionamento (rodapé, notícias, banco, exportação)
importar-rodape.js    “Importar rodapé”: recria um rodapé a partir de uma imagem
logos/logos.json      lista de logos e templates
logos/grupo/          PNGs dos logos do grupo
logos/farmaceuticas/  PNGs dos logos das farmacêuticas
dados/banco.json      cores, sombra das fotos, doutores e rodapés salvos
dados/medicos/        fotos dos doutores (JPG 800 × 800)
dados/rodapes/        PNG de cada rodapé salvo
```

## Notícias em vários idiomas

Em **Conteúdo › Importar notícia (.docx)**, com o idioma em **Todos (PT, EN, ES)**, cada bloco “Título:/Subtítulo:” do documento vira uma versão da arte (na ordem PT, EN, ES). Os botões **PT / EN / ES** (em Conteúdo e em Gerar notícia) trocam o idioma aberto.

- Cada idioma tem os próprios textos (tag, tag do evento, texto, subtítulo, botão, disclaimer) e os próprios ajustes de posição e tamanho.
- Marca, imagem de fundo, doutores, rodapé e formatos valem para todos.
- A tag da marca e textos comuns do botão são traduzidos sozinhos (ex.: Oncologia → Oncology / Oncología; ASSISTA AGORA → WATCH NOW / MIRA AHORA).
- **Baixar PNGs** gera uma pasta por idioma; **Baixar PSD** gera um PSD por idioma (no mesmo .zip). O PNG avulso leva o código do idioma no nome.

## Últimas notícias

O botão **Últimas notícias** (no topo) guarda as 5 notícias editadas por último neste navegador, com todos os idiomas, imagem, doutores e ajustes. Dali dá para abrir uma notícia anterior, tirar uma da lista ou começar uma nova (mantendo marca, rodapé e formatos). Importar um .docx também começa uma notícia nova; a anterior continua na lista.

## Testar no computador

Abra por http, não com duplo clique. Na pasta: `python -m http.server` e acesse http://localhost:8000

## Publicar no GitHub Pages

Envie o conteúdo desta pasta para a raiz do repositório e ative em Settings → Pages → Deploy from a branch → `main` / `(root)`.
