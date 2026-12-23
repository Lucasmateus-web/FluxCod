# FluxCode

Home flutuante para Smart TVs LG webOS, com os aplicativos, entradas, canais e volume reais da TV. É um aplicativo comum: não substitui a Home original da LG.

## Como ele lê a TV

- **API pública da LG (Luna):** modelo, rede, abrir aplicativos e conferir se um app está instalado.
- **Serviço de controle remoto da LG (SSAP), dentro da própria TV:** lista completa de aplicativos com ícones, entradas, canais e volume. Na primeira vez, a TV pergunta se você permite. A chave fica salva só no app, e nada sai da TV.
- **Sem permissão:** aparecem só apps conhecidos que a TV confirma como instalados.

Não dá para ler o conteúdo interno de outros apps (como a lista "Continuar assistindo" da Netflix): a LG não libera isso para aplicativos comuns.

## Compatibilidade

| TV | Motor web |
|---|---|
| webOS 6.0 | Chromium 79 |
| webOS 22 | Chromium 87 |

Sem `backdrop-filter`, `gap` em flexbox, `inset`, `aspect-ratio`, `?.` ou `??`. Elementos focáveis são `<div role="button">` porque o Chromium 79 ignora `display: grid` em `<button>`.

## Estrutura

- `css/tokens.css`: raios, sombras, tempos e os oito temas de cor
- `js/fx.js`: cenas por tema, efeitos de ambiente e transições do slide
- `css/app.css`: componentes
- `js/tv.js`: ponte com a TV
- `js/data.js`: classificação dos apps e cenas do destaque
- `js/focus.js`: mapa de zonas do controle remoto
- `js/panels.js`: aplicativos, som e tela, configurações, busca e permissão
- `js/app.js`: montagem da Home, ações e teclas (Voltar = 461)
- `preview/`: controle na tela e nomes de exemplo, usados só na prévia
- `tests/tv-simulada.js`: TV de mentira para os testes

## Comandos

    npm install
    npm run preview   # gera dist/preview.html
    npm test          # percorre a Home pelo controle remoto
    npm run package   # gera o .ipk (requer: npm i -g @webos-tools/cli)

Para testar em outro motor: `CHROME=/caminho/do/chrome npm test`.

## Instalar na TV LG

Você precisa de um computador com Node.js na mesma rede da TV e de uma conta gratuita em https://webostv.developer.lge.com.

**Na TV**

1. Na loja de apps da LG, instale o **Developer Mode**.
2. Abra o app, entre com a conta de desenvolvedor e ative **Dev Mode Status**. A TV reinicia.
3. Abra o Developer Mode de novo e ligue **Key Server**. Anote o IP e a senha de 6 caracteres (Passphrase).

**No computador**

    npm install -g @webos-tools/cli
    ares-config --profile tv
    ares-setup-device

No último comando, escolha `add` e informe: nome `minhatv`, o IP da TV, porta `9922`, usuário `prisoner`. Não há senha nesta etapa. Depois:

    ares-novacom --device minhatv --getkey
    ares-install --device minhatv com.fluxcode.tv_3.0.0_all.ipk
    ares-launch --device minhatv com.fluxcode.tv

O `--getkey` pede a Passphrase, com maiúsculas e minúsculas iguais às da TV. Rode o `ares-install` na pasta onde está o `.ipk`.

**Mantendo o app instalado**

O Modo Desenvolvedor tem prazo. Abra o app Developer Mode e use **EXTEND** antes que o tempo acabe: quando a sessão expira, a TV remove os apps instalados por ele.

## Atualizar na TV

    git pull
    npm install
    npm run package
    ares-install --device minhatv dist/com.fluxcode.tv_3.0.0_all.ipk
    ares-launch --device minhatv com.fluxcode.tv

As artes foram criadas para este projeto. As fontes Unbounded e Figtree usam a licença OFL, incluída em `assets/fonts`.
