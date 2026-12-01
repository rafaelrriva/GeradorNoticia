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

## Testar no computador

Abra por http, não com duplo clique. Na pasta: `python -m http.server` e acesse http://localhost:8000

## Publicar no GitHub Pages

Envie o conteúdo desta pasta para a raiz do repositório e ative em Settings → Pages → Deploy from a branch → `main` / `(root)`.
