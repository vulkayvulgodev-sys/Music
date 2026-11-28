/* V2 integrations: Spotify official search handoff, native Android Media3 playback. */
(() => {
  const native = () => window.Capacitor && window.Capacitor.getPlatform?.() === 'android' && typeof window.Capacitor.nativePromise === 'function';
  const bridge = (method, args={}) => window.Capacitor.nativePromise('NativeAudio', method, args);
  const spotify = document.getElementById('spotifySearchBtn');
  const nativeButton = document.getElementById('nativePlayBtn');
  const stage = document.getElementById('stage');
  const overlay = document.createElement('div');
  overlay.id = 'v2-overlay';
  overlay.hidden = true;
  overlay.innerHTML = `<div class="v2-glass" role="dialog" aria-label="Pesquisa Spotify" aria-modal="true">
    <div class="v2-row"><strong>Buscar no Spotify</strong><button id="v2-close" type="button" aria-label="Fechar">×</button></div>
    <form id="v2-search"><input id="v2-query" type="search" required autocomplete="off" placeholder="Música ou artista" aria-label="Música ou artista"><button type="submit">Buscar</button></form>
    <p>A pesquisa abre o catálogo oficial do Spotify. O acesso direto pela API exige um aplicativo de desenvolvedor elegível.</p>
  </div>`;
  stage.append(overlay);
  spotify.addEventListener('click', () => { overlay.hidden = false; document.getElementById('v2-query').focus(); });
  document.getElementById('v2-close').addEventListener('click', () => { overlay.hidden = true; });
  overlay.addEventListener('click', e => { if (e.target === overlay) overlay.hidden = true; });
  document.getElementById('v2-search').addEventListener('submit', e => {
    e.preventDefault();
    const query = document.getElementById('v2-query').value.trim();
    if (!query) return;
    window.open(`https://open.spotify.com/search/${encodeURIComponent(query)}`, '_system');
    overlay.hidden = true;
  });
  if (!native()) return;
  nativeButton.hidden = false;
  const sheet = document.createElement('section');
  sheet.id = 'v2-native';
  sheet.hidden = true;
  sheet.innerHTML = `<div class="v2-row"><strong>Áudio em segundo plano</strong><button id="v2-native-close" type="button" aria-label="Fechar">×</button></div>
    <div id="v2-native-title">Selecione arquivos de áudio</div>
    <div class="v2-row controls"><button id="v2-back" type="button" aria-label="Anterior">⏮</button><button id="v2-toggle" type="button" aria-label="Pausar ou tocar">⏯</button><button id="v2-next" type="button" aria-label="Próxima">⏭</button><button id="v2-add" type="button">Adicionar músicas</button></div>
    <p>O áudio é reproduzido pelo Android e pode continuar com a tela bloqueada.</p>`;
  stage.append(sheet);
  const title = document.getElementById('v2-native-title');
  const showError = err => { title.textContent = String(err?.message || err || 'Erro ao abrir o áudio'); };
  async function action(method) {
    try { const result = await bridge(method); if(result?.title) title.textContent = result.title; }
    catch(err) { showError(err); }
  }
  nativeButton.addEventListener('click', ()=> { sheet.hidden = !sheet.hidden; });
  document.getElementById('v2-native-close').addEventListener('click',()=>{ sheet.hidden=true; });
  document.getElementById('v2-add').addEventListener('click',async ()=>{
    try { document.getElementById('media')?.pause(); const result=await bridge('pickAndPlay'); if(result?.title)title.textContent=result.title; }
    catch(err) { showError(err); }
  });
  document.getElementById('v2-toggle').addEventListener('click',()=>action('toggle'));
  document.getElementById('v2-back').addEventListener('click',()=>action('previous'));
  document.getElementById('v2-next').addEventListener('click',()=>action('next'));
  document.addEventListener('visibilitychange', async()=>{
    if(document.visibilityState !== 'visible' || sheet.hidden) return;
    try {const data=await bridge('state'); if(data.title)title.textContent=data.title;}catch(_err){}
  });
})();
