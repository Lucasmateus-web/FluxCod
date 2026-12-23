/* Dados de exemplo da previa. Nunca vao para o pacote da TV. */
window.FLUX_DEMO=function(T,set){
 var A=[['Cinema','s'],['Séries','s'],['Vídeos','s'],['Música','s'],['Jogos','o'],['Notícias','o'],['Esportes','o'],['Infantil','o'],['Navegador','t'],['Fotos e vídeos','t'],['Loja de apps','t'],['Clima','o'],['Receitas','o'],['Podcasts','s'],['Agenda','o'],['Exercícios','o'],['Guia da TV','t'],['Mapas','o'],['Idiomas','o'],['Leitura','o']];
 set.apps(A.map(function(a,i){return{id:(a[1]==='t'?'com.webos.ex':a[1]==='s'?'ex.plex':'ex.app')+i,title:a[0]}}));
 set.inputs([{id:'HDMI_1',label:'Videogame',connected:true},{id:'HDMI_2',label:'Notebook',connected:true},{id:'HDMI_3',label:'HDMI 3',connected:false},{id:'HDMI_4',label:'HDMI 4',connected:false}]);
 set.channels(['Canal Um','Canal Dois','Canal Três','Canal Quatro','Canal Cinco'].map(function(n,i){return{channelId:'c'+i,channelName:n,channelNumber:(2+i*3)+'.1'}}));
 T.link='ok';T.volume=18;T.net='Wi-Fi';T.online=true;T.info={modelName:'TV de exemplo'};
};
