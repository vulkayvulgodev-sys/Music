/* Vidro Player 2.1: lightweight per-track metadata and cover crop editor.
   Audio files never leave this device. Metadata edits last for the current import session. */
(() => {
  'use strict';
  const host = document.createElement('div');
  host.id = 'vp-editor';
  host.hidden = true;
  host.innerHTML = `<div class="vp-card" role="dialog" aria-modal="true" aria-label="Editar música">
    <div class="vp-head"><h2>Editar música</h2><button type="button" class="vp-close" aria-label="Fechar">×</button></div>
    <div class="vp-preview"><canvas width="512" height="512" aria-label="Prévia da capa"></canvas></div>
    <div class="vp-hint">Ajuste o enquadramento da capa</div>
    <button id="vp-pick" type="button">Escolher imagem</button>
    <input id="vp-input" type="file" accept="image/*" hidden />
    <div class="vp-adjust"><label>Zoom<input id="vp-zoom" type="range" min="100" max="300" value="100" /></label><label>Horizontal<input id="vp-x" type="range" min="-100" max="100" value="0" /></label></div>
    <label>Vertical<input id="vp-y" type="range" min="-100" max="100" value="0" /></label>
    <label>Título<input id="vp-title" type="text" maxlength="140" autocomplete="off" /></label>
    <label>Artista<input id="vp-artist" type="text" maxlength="140" autocomplete="off" /></label>
    <div class="vp-error" role="status" aria-live="polite"></div>
    <div class="vp-buttons"><button type="button" class="vp-cancel">Cancelar</button><button type="button" class="vp-save">Salvar</button></div>
  </div>`;
  document.body.append(host);
  const q = s => host.querySelector(s);
  const canvas = q('canvas');
  const ctx = canvas.getContext('2d');
  let item = null, picture = null, srcFile = null, cropChanged = false, isBusy = false;
  const msg = s => {q('.vp-error').textContent=s || ''};
  function resetSliders(){q('#vp-zoom').value='100';q('#vp-x').value='0';q('#vp-y').value='0'}
  function draw(){
    if(!picture)return;
    const W=canvas.width,H=canvas.height,w=picture.naturalWidth||picture.width,h=picture.naturalHeight||picture.height;
    if(!w||!h)return;
    const zoom=Number(q('#vp-zoom').value)/100, base=Math.max(W/w,H/h),dw=w*base*zoom,dh=h*base*zoom;
    const maxX=Math.max(0,(dw-W)/2),maxY=Math.max(0,(dh-H)/2);
    const x=(W-dw)/2+(Number(q('#vp-x').value)/100)*maxX;
    const y=(H-dh)/2+(Number(q('#vp-y').value)/100)*maxY;
    ctx.clearRect(0,0,W,H);
    ctx.drawImage(picture,x,y,dw,dh);
  }
  function decodeImage(url){return new Promise((resolve,reject)=>{
    const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('A imagem não pôde ser aberta.'));img.src=url;
  })}
  async function pickExisting(t){
    const image=t.cover||'capa-exemplo.jpg';
    try{picture=await decodeImage(image);draw()}catch(e){msg(e.message)}
  }
  async function choose(file){
    if(!file)return;
    if(!file.type.startsWith('image/')){msg('Escolha uma imagem JPG, PNG ou WebP.');return}
    if(file.size>20*1024*1024){msg('A imagem deve ter menos de 20 MB.');return}
    const url=URL.createObjectURL(file);
    try{
      const img=await decodeImage(url);picture=img;srcFile=file;cropChanged=true;resetSliders();draw();msg('');
    }catch(e){msg(e.message)}finally{URL.revokeObjectURL(url)}
  }
  function close(){if(isBusy)return;host.hidden=true;item=null;picture=null;srcFile=null;cropChanged=false;msg('')}
  window.openMetaEditor = t => {
    if(!t)return;
    item=t;picture=null;srcFile=null;cropChanged=false;resetSliders();msg('');
    q('#vp-title').value=t.title||'';q('#vp-artist').value=t.artist||'';
    host.hidden=false;pickExisting(t);q('#vp-title').focus();
  };
  q('.vp-close').onclick=close;q('.vp-cancel').onclick=close;
  host.addEventListener('click',e=>{if(e.target===host)close()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!host.hidden){e.stopPropagation();close()}},true);
  q('#vp-pick').onclick=()=>q('#vp-input').click();
  q('#vp-input').onchange=e=>{choose(e.target.files?.[0]);e.target.value=''};
  ['#vp-zoom','#vp-x','#vp-y'].forEach(id=>q(id).addEventListener('input',()=>{cropChanged=true;draw()}));
  q('.vp-save').onclick=async()=>{
    if(isBusy||!item)return;
    const title=q('#vp-title').value.trim(),artist=q('#vp-artist').value.trim();
    if(!title||!artist){msg('Informe o título e o artista.');return}
    isBusy=true;q('.vp-save').disabled=true;
    try {
      let cover=null;
      if(cropChanged&&picture){
        const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Falha ao salvar capa.')),'image/jpeg',.84));
        cover=URL.createObjectURL(blob);
      }
      const t=item,old=t.cover;
      t.title=title;t.artist=artist;if(cover)t.cover=cover;
      if(cover&&old?.startsWith('blob:')&&old!==cover&&typeof release==='function')release([old]);
      if(typeof art==='function'&&tracks[idx]===t)art();
      if(typeof flow==='function')flow();
      if(typeof queue==='function')queue();
      if(typeof library==='function'&&!document.getElementById('library')?.hidden)library();
      // Refresh native web MediaSession metadata for the selected track via art().
      isBusy=false;close();
    } catch(e){msg(e.message||String(e));isBusy=false}
    finally{q('.vp-save').disabled=false}
  };
  document.getElementById('editTrackButton')?.addEventListener('click',()=>window.openMetaEditor(tracks[idx]));
})();
