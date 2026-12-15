// Garden music belongs to the garden game screen only. Move sounds use their own preference.
(() => {
  const key = 'miaoqi-pond-music-v1';
  const tracks = { lawn: 'garden-lawn.mp3', pool: 'garden-pool.mp3' };
  const labels = {
    'zh-CN':['背景音乐','草坪漫步 · 原创','泳池夜曲 · 原创','关闭音乐','导入本地音乐','移除','仅本次可用','无法播放此文件','轻触播放','音乐加载失败，点击重试'],
    en:['Music','Lawn Stroll · Original','Pool Nocturne · Original','Music off','Import local music','Remove','This session only','Cannot play this file','Tap to play','Tap to retry'],
    es:['Música','Paseo · Original','Nocturno · Original','Sin música','Importar música','Quitar','Solo esta sesión','Archivo no compatible','Toca para escuchar','Reintentar'],
    fr:['Musique','Promenade · Original','Nocturne · Original','Désactiver','Importer un morceau','Retirer','Cette session seulement','Fichier illisible','Écouter','Réessayer'],
    de:['Musik','Gartenweg · Original','Nacht am Pool · Original','Musik aus','Musik importieren','Entfernen','Nur diese Sitzung','Datei nicht abspielbar','Abspielen','Erneut versuchen'],
    it:['Musica','Passeggiata · Originale','Notturno · Originale','Disattiva','Importa musica','Rimuovi','Solo questa sessione','File non riproducibile','Riproduci','Riprova'],
    ar:['الموسيقى','نزهة · أصلي','ليل المسبح · أصلي','إيقاف الموسيقى','استيراد موسيقى','إزالة','لهذه الجلسة فقط','تعذر تشغيل الملف','اضغط للتشغيل','إعادة المحاولة']
  };
  const panel = document.createElement('div');
  panel.id = 'gardenMusic';
  panel.dataset.noI18n = '';
  panel.innerHTML = `<label for="gardenSong"></label>
    <select id="gardenSong"><option value="lawn"></option><option value="pool"></option><option value="off"></option></select>
    <div><button type="button"></button><button type="button" hidden></button></div>
    <input type="file" hidden accept="audio/*,.mp3,.m4a,.ogg,.wav">
    <button type="button" hidden></button><small role="status"></small>`;
  document.getElementById('sound').after(panel);
  const pick = panel.querySelector('select'), file = panel.querySelector('input');
  const [add,remove,retry] = panel.querySelectorAll('button');
  const note = panel.querySelector('small');
  let words;
  function language() {
    words = labels[document.documentElement.lang] || labels.en;
    panel.querySelector('label').textContent = words[0];
    for (let i=0; i<3; i++) pick.options[i].textContent = words[i+1];
    add.textContent = words[4];
    remove.textContent = words[5];
    retry.textContent = words[8];
  }
  language();
  window.addEventListener('mq-language',language);

  let selected = 'lawn', current = '', attempt = 0, hidden = false;
  try {
    const stored = localStorage.getItem(key);
    if (['lawn','pool','off','local'].includes(stored)) selected = stored;
  } catch {}
  const player = new Audio();
  player.loop = true;
  player.preload = 'none';
  player.volume = .46;
  function active() {
    return !hidden && !document.hidden && document.body.dataset.page === 'game'
      && document.body.dataset.skin === 'pond' && !!tracks[selected];
  }
  function failed() {
    if (!active()) return;
    retry.textContent = words[player.error ? 9 : 8];
    retry.hidden = false;
  }
  function start() {
    if (!active() || (!player.paused && !player.error)) return;
    if (player.error) player.load();
    const seq = ++attempt;
    player.play()?.catch(() => { if (seq === attempt) failed(); });
  }
  function sync() {
    pick.value = selected;
    const next = tracks[selected] || '';
    if (next !== current || !active()) {
      ++attempt;
      player.pause();
      retry.hidden = true;
    }
    if (!active()) return;
    if (next !== current) {
      player.src = next;
      current = next;
    }
    start();
  }
  function choose(id) {
    selected = id;
    try { localStorage.setItem(key, id); } catch { note.textContent = words[6]; }
    sync();
  }
  player.onplaying = () => { retry.hidden = true; };
  player.onerror = failed;
  retry.onclick = start;
  pick.onchange = () => choose(pick.value);
  new MutationObserver(sync).observe(document.body, {
    attributes:true, attributeFilter:['data-page','data-skin']
  });
  // iOS may require the first gesture inside a match after navigation.
  document.addEventListener('click', e => {
    if (!panel.contains(e.target) && !player.error) start();
  });
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => { hidden = true; sync(); });
  window.addEventListener('pageshow', () => { hidden = false; sync(); });

  // One replaceable device-local track. The file is never sent to a server.
  function localTrack(op, value) {
    return new Promise((resolve,reject) => {
      const open = indexedDB.open(key,1);
      open.onupgradeneeded = () => open.result.createObjectStore('audio');
      open.onerror = () => reject(open.error);
      open.onblocked = () => reject(new Error("Storage blocked"));
      open.onsuccess = () => {
        const db = open.result;
        const tx = db.transaction('audio',op==='get'?'readonly':'readwrite');
        const store = tx.objectStore('audio');
        const request = op==='put' ? store.put(value,1) : store[op](1);
        tx.oncomplete = () => resolve(request.result);
        tx.onabort = () => reject(tx.error);
        db.close();
      };
    });
  }
  const localOption = new Option('', 'local');
  function attach(song) {
    const old = tracks.local;
    if (song) {
      localOption.textContent = song.name;
      pick.append(localOption);
      tracks.local = URL.createObjectURL(song);
    } else {
      localOption.remove();
      delete tracks.local;
    }
    remove.hidden = !song;
    if (old) URL.revokeObjectURL(old);
  }
  let revision = 0;
  add.onclick = () => file.click();
  remove.onclick = () => {
    revision++;
    attach(null);
    note.textContent = '';
    if (selected==='local') choose('lawn');
    localTrack('delete').catch(() => { note.textContent = words[6]; });
  };
  file.onchange = () => {
    const song = file.files[0];
    if (!song) return;
    file.value = '';
    const token = ++revision;
    const probe = new Audio(), url = URL.createObjectURL(song);
    probe.oncanplay = probe.onerror = e => {
      probe.oncanplay = probe.onerror = null;
      URL.revokeObjectURL(url);
      if (token !== revision) return;
      if (e.type==='error') { note.textContent = words[7]; return; }
      note.textContent = '';
      attach(song);
      choose('local');
      localTrack('put',song).catch(() => { note.textContent = words[6]; });
    };
    probe.src = url;
    probe.load();
  };
  function restored(song) {
    if (revision) return;
    if (song) attach(song);
    else if (selected==='local') selected = 'lawn';
    sync();
  }
  localTrack('get').then(restored, () => restored(null));
  sync();
})();
