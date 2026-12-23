/* Conteudo de exemplo. Troque por dados reais mantendo o formato. */
window.Flux=window.Flux||{};
Flux.art=function(k){return(window.FLUX_ART&&window.FLUX_ART[k])||'assets/art/'+k+'.jpg'};
/* t titulo, k tipo, g genero, d duracao, s sinopse, p enquadramento, soon estreia */
Flux.works={
 mare:{t:'Maré Zero',k:'filme',g:'Ficção científica',d:'2h 08min',p:'67% 45%',s:'Um anel surge no horizonte e o mar para de subir. Uma cartógrafa ainda ouve as ondas.'},
 sinal:{t:'Sinal Profundo',k:'serie',g:'Suspense',d:'6 episódios',p:'67% 50%',s:'Um submersível recebe uma mensagem do fundo, na voz do próprio capitão.'},
 orbita:{t:'Órbita Baixa',k:'doc',g:'Espaço',d:'1h 24min',p:'78% 60%',s:'Noventa minutos, uma volta completa. O planeta visto por quem conserta satélites.'},
 cidade:{t:'Cidade em Vigília',k:'serie',g:'Drama',d:'8 episódios',p:'60% 70%',s:'Em uma metrópole que nunca apaga as luzes, uma janela escura chama atenção.'},
 vidro:{t:'Vale de Vidro',k:'filme',g:'Drama',d:'1h 52min',p:'70% 50%',s:'Dois irmãos atravessam o deserto para devolver uma pedra que não deveria estar lá.'},
 gelo:{t:'Linha do Gelo',k:'filme',g:'Aventura',d:'1h 46min',p:'74% 40%',s:'Uma expedição segue o último mapa desenhado antes do degelo.'},
 farol:{t:'O Faroleiro',k:'filme',g:'Suspense',d:'1h 38min',p:'64% 50%',soon:'8 de janeiro',s:'O farol foi desligado há dez anos. Esta noite, ele voltou a girar.'},
 aurora:{t:'Aurora Lenta',k:'doc',g:'Natureza',d:'58min',p:'40% 50%',soon:'15 de janeiro',s:'Um inverno inteiro registrado de uma única cabana.'},
 tunel:{t:'Túnel 9',k:'filme',g:'Ficção científica',d:'1h 41min',p:'50% 50%',soon:'22 de janeiro',s:'Todo trem que entra no túnel sai um minuto antes de ter partido.'}
};
Flux.kinds={filme:'Filme',serie:'Série',doc:'Documentário'};
Flux.hero=['mare','sinal','orbita'];
Flux.trend=['gelo','vidro'];
Flux.cont=[['cidade','T1 E4, restam 18 min'],['sinal','T1 E2, restam 31 min'],['orbita','Restam 52 min']];
Flux.apps=[['tv','TV ao vivo'],['plug','HDMI'],['photo','Galeria'],['music','Música'],['web','Navegador'],['game','Jogos'],['file','Arquivos'],['radio','Rádio']];
Flux.profiles=[['Sala','#4c7f8d'],['Quarto','#75749b'],['Convidado','#6b7379']];
Flux.notes=[['Atualização disponível','A versão 1.3 traz cores mais suaves.','layers'],['Novo episódio','Sinal Profundo, episódio 3.','play'],['HDMI 2 conectado','Um dispositivo foi reconhecido.','plug']];
