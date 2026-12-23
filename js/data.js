/* Catalogo de apoio: so diz como classificar e procurar apps. Nada daqui aparece sem a TV confirmar que esta instalado. */
window.Flux=window.Flux||{};
Flux.art=function(k){return(window.FLUX_ART&&window.FLUX_ART[k])||'assets/art/'+k+'.jpg'};
Flux.scenes=['mare','sinal','orbita','gelo','vidro','aurora','farol','cidade','tunel'];
/* id, nome, tipo: s streaming, t da TV */
Flux.catalog=[['netflix','Netflix','s'],['youtube.leanback.v4','YouTube','s'],['amazon','Prime Video','s'],['com.disney.disneyplus-prod','Disney+','s'],['com.wbd.stream','HBO Max','s'],['com.apple.appletv','Apple TV','s'],['spotify-beehive','Spotify','s'],['cdp-30','Plex','s'],['hulu','Hulu','s'],['com.webos.app.livetv','TV ao vivo','t'],['com.webos.app.browser','Navegador','t'],['com.webos.app.discovery','Loja de apps','t'],['com.webos.app.photovideo','Fotos e vídeos','t'],['com.webos.app.music','Música','t']];
Flux.streaming=/netflix|youtube|amazon|primevideo|disney|wbd|hbo|max\.|appletv|spotify|plex|cdp-30|hulu|globo|paramount|cbs|crunchyroll|pluto|deezer|tidal|twitch|starplus|telecine|looke|mubi|dazn|stremio|jellyfin|tiktok|viki|rakuten|lgchannels|lg-channels/i;
