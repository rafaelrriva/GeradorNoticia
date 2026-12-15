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

## Banco de dados pelo GitHub (chave de API)

No site publicado (GitHub Pages), o banco (doutores, logos, cores, sombra e rodapés salvos) é editado com uma chave do GitHub, como no Gerador de rodapé:

1. No GitHub: **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. **Repository access → Only select repositories** → marque este repositório.
3. **Repository permissions → Contents → Read and write**.
4. No gerador, clique em **Conectar GitHub** (no topo ou na aba Banco de dados), cole a chave e conecte.

Cada alteração vira **um commit** com as imagens e o `dados/banco.json` / `logos/logos.json` atualizados, e aparece para todos em 1 a 2 minutos. A chave fica só no navegador de quem conectou (marque “Lembrar neste navegador” para não precisar colar de novo); **Desconectar GitHub** apaga a chave. Nunca coloque a chave nos arquivos do site.

Dentro do artefato do Claude o GitHub fica bloqueado; lá as alterações ficam no banco do próprio artefato.

## Pedidos para o banco (quem não tem a chave)

Quem não tem a chave do GitHub também pode **incluir e alterar doutores** e **incluir ou trocar logos**:

1. As mudanças ficam salvas **só no navegador** dessa pessoa (marcadas “no pedido”) e já valem nas artes dela.
2. Em **Banco de dados › Ver e gerar pedido**, ela confere a lista, escreve o nome e clica em **Baixar pedido** (arquivo `.json` com as mudanças e as imagens).
3. Manda o arquivo para quem tem a chave (WhatsApp, e-mail…).
4. Quem tem a chave conecta o GitHub, clica em **Abrir pedido (.json)**, vê o que muda em cada item (antes → depois), marca o que aprovar e clica em **Aprovar e publicar**: os itens aprovados viram **um commit**. O que não for marcado fica de fora.
5. Quando o site publicado passa a ter a mudança, ela sai sozinha do pedido de quem pediu.

Excluir doutores ou logos, renomear logos, cores, sombra e rodapés salvos continuam só com a chave.

## Notícias em vários idiomas

Em **Conteúdo › Importar notícia (.docx)**, com o idioma em **Todos (PT, EN, ES)**, cada bloco “Título:/Subtítulo:” do documento vira uma versão da arte (na ordem PT, EN, ES). Os botões **PT / EN / ES** (em Conteúdo e em Gerar notícia) trocam o idioma aberto.

- Cada idioma tem os próprios textos (tag, tag do evento, texto, subtítulo, botão, disclaimer) e os próprios ajustes de posição e tamanho.
- Marca, imagem de fundo, doutores, rodapé e formatos valem para todos.
- A tag da marca e textos comuns do botão são traduzidos sozinhos (ex.: Oncologia → Oncology / Oncología; ASSISTA AGORA → WATCH NOW / MIRA AHORA).
- **Baixar PSD + PNGs** gera um .zip com uma pasta por idioma (PT/, EN/, ES/), cada uma com o PSD e a pasta PNGs/. O PNG avulso leva o código do idioma no nome.

## Últimas notícias

O botão **Últimas notícias** (no topo) guarda as 5 notícias editadas por último neste navegador, com todos os idiomas, imagem, doutores e ajustes. Dali dá para abrir uma notícia anterior, tirar uma da lista ou começar uma nova (mantendo marca, rodapé e formatos). Importar um .docx também começa uma notícia nova; a anterior continua na lista.

## Testar no computador

Abra por http, não com duplo clique. Na pasta: `python -m http.server` e acesse http://localhost:8000

## Publicar no GitHub Pages

Envie o conteúdo desta pasta para a raiz do repositório e ative em Settings → Pages → Deploy from a branch → `main` / `(root)`.
