# FluxCode

Home flutuante para Smart TVs LG webOS. É um aplicativo comum: não substitui a Home original da LG.

## Compatibilidade

| TV | Motor web |
|---|---|
| webOS 6.0 | Chromium 79 |
| webOS 22 | Chromium 87 |

Sem `backdrop-filter`, `gap` em flexbox, `inset`, `aspect-ratio`, `?.` ou `??`. Elementos focáveis são `<div role="button">` porque o Chromium 79 ignora `display: grid` em `<button>`.

## Estrutura

- `css/tokens.css`: cores, raios, sombras, tempos e os temas Grafite e Azul profundo
- `css/app.css`: componentes
- `js/data.js`: títulos, apps, perfis e avisos (conteúdo de exemplo)
- `js/focus.js`: mapa de zonas do controle remoto
- `js/panels.js`: painéis flutuantes e busca
- `js/app.js`: montagem da Home, ações e teclas (Voltar = 461)
- `preview/`: controle na tela, usado só na prévia

## Comandos

    npm install
    npm run preview   # gera dist/preview.html
    npm test          # percorre a Home pelo controle remoto
    npm run package   # gera o .ipk (requer: npm i -g @webos-tools/cli)

Para testar em outro motor: `CHROME=/caminho/do/chrome npm test`.

## Falta conectar

- Abertura real de aplicativos e entradas HDMI
- Player de vídeo
- Lembretes e temporizador (hoje só a interface)
- Catálogo, perfis e notificações reais

Os pontos de integração estão marcados com `INTEGRACAO` em `js/app.js`.

As artes foram criadas para este projeto. As fontes Unbounded e Figtree usam a licença OFL, incluída em `assets/fonts`.
