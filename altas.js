/* Revisión de productos nuevos (altas a la web con aprobación). Habla con la base por una sola función protegida con PIN. */
(function () {
  var SB = 'https://pduvxjjvtedpykgwlews.supabase.co', KEY = 'sb_publishable_qJQBYucTCga_qpEh_g6yxQ_8oQf9VI6';
  var app = document.getElementById('app'), count = document.getElementById('count'), toastEl = document.getElementById('toast'), file = document.getElementById('file');
  var PIN = sessionStorage.getItem('ce-altas-pin') || localStorage.getItem('ce-altas-pin') || '', D = { pendientes: [], resueltos: [] }, verResueltos = false, fotoCod = null, toastT;
  var money = function (n) { return '$ ' + Math.round(Number(n) || 0).toLocaleString('es-AR'); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function rpc(accion, args, pin) {
    return fetch(SB + '/rest/v1/rpc/web_altas', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_pin: pin == null ? PIN : pin, p_accion: accion, p_args: args || {} }) })
      .then(function (r) { if (!r.ok) throw new Error('No pude conectarme. Probá de nuevo.'); return r.json(); });
  }
  function toast(msg, btn, fn) {
    clearTimeout(toastT); toastEl.innerHTML = '<span>' + esc(msg) + '</span>' + (btn ? '<button type="button">' + esc(btn) + '</button>' : ''); toastEl.hidden = false;
    if (btn) toastEl.querySelector('button').onclick = function () { toastEl.hidden = true; fn(); };
    toastT = setTimeout(function () { toastEl.hidden = true; }, btn ? 7000 : 3200);
  }
  function fotoUrl(f) { return !f ? '' : /^https?:/.test(f) ? f : f; }

  /* ---- PIN ---- */
  function pantallaPin(crear, error) {
    count.hidden = true;
    app.innerHTML = '<form class="pin" autocomplete="off"><h2>' + (crear ? 'Elegí tu PIN' : 'Ingresá tu PIN') + '</h2><p>' +
      (crear ? 'Es la primera vez que se abre esta página. Elegí un PIN de 4 a 8 números; después hace falta para entrar.' : 'Para revisar los productos nuevos antes de que salgan en la web.') + '</p>' +
      '<input type="tel" inputmode="numeric" pattern="[0-9]*" maxlength="8" id="p1" aria-label="PIN" autofocus>' +
      (crear ? '<input type="tel" inputmode="numeric" pattern="[0-9]*" maxlength="8" id="p2" aria-label="Repetir PIN" placeholder="">' : '') +
      '<label><input type="checkbox" id="rec" checked> Recordar en este celular</label><div class="err">' + esc(error || '') + '</div>' +
      '<button class="btn b-go" type="submit">' + (crear ? 'Guardar PIN' : 'Entrar') + '</button></form>';
    var f = app.querySelector('form'), err = f.querySelector('.err'), b = f.querySelector('button');
    f.onsubmit = function (e) {
      e.preventDefault(); var p = f.querySelector('#p1').value.trim();
      if (!/^[0-9]{4,8}$/.test(p)) { err.textContent = 'El PIN son entre 4 y 8 números.'; return; }
      if (crear && p !== f.querySelector('#p2').value.trim()) { err.textContent = 'Los dos PIN no coinciden.'; return; }
      b.disabled = true; err.textContent = '';
      var rec = f.querySelector('#rec').checked;
      (crear ? rpc('crear_pin', {}, p) : Promise.resolve({ ok: true })).then(function (r) {
        if (r.error) throw new Error(r.error);
        return rpc('listar', {}, p);
      }).then(function (r) {
        if (r.error) throw new Error(r.error === 'pin' ? 'PIN incorrecto.' : r.error === 'bloqueado' ? 'Demasiados intentos. Probá en ' + r.minutos + ' min.' : r.error);
        PIN = p; sessionStorage.setItem('ce-altas-pin', p); if (rec) localStorage.setItem('ce-altas-pin', p); else localStorage.removeItem('ce-altas-pin');
        D = r; pintar();
      }).catch(function (x) { err.textContent = x.message; b.disabled = false; });
    };
  }

  /* ---- lista ---- */
  function tarjeta(p) {
    var f = fotoUrl(p.foto);
    return '<article class="card" data-cod="' + p.codigo_alquimia + '"><div class="ph">' +
      (f ? '<img src="' + esc(f) + '" alt="" loading="lazy">' : '<div class="none"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m4 18 5-5 4 4 3-3 4 4"/><path d="M3 3l18 18" stroke-width="1.8"/></svg>Sin foto</div>') +
      '<span class="tag' + (f ? (p.foto_estado === 'propia' ? '' : ' w') : '') + '">' + (f ? (p.foto_estado === 'propia' ? 'Foto tuya' : 'Foto encontrada') : 'Sin foto') + '</span>' +
      '<button class="btn b-ph" type="button" data-a="foto">' + (f ? 'Cambiar foto' : 'Subir foto') + '</button></div>' +
      '<div class="bd"><textarea class="nm" rows="2" aria-label="Nombre en la web" spellcheck="false">' + esc(p.nombre) + '</textarea>' +
      '<p class="meta"><b>' + esc(p.marca || 'Sin marca') + '</b> · cód. ' + esc(p.codigo) + ' · Alq. ' + p.codigo_alquimia + '<br>' + esc(p.rubro) + ' › ' + esc(p.subrubro) + '</p>' +
      '<p class="alq">' + esc(p.descripcion) + '</p>' +
      (p.origen === 'ml' ? '<p class="ml">Compra por Mercado Libre · sin marca en Alquimia</p>' : '') +
      '<p class="pr">' + money(p.precio) + ' <small>' + (p.unidad === 'm' ? 'por metro' : 'c/u') + '</small></p>' +
      '<label class="vd"><input type="checkbox" class="vdc"> Mostrar en "Nuevos ingresos" de la portada</label>' +
      '<div class="acts"><button class="btn b-up" type="button" data-a="subir">Subir</button><button class="btn b-no" type="button" data-a="no_va">No va</button></div></div></article>';
  }
  function fila(p) {
    var f = fotoUrl(p.foto), up = p.estado === 'subido';
    return '<div class="row" data-cod="' + p.codigo_alquimia + '">' + (f ? '<img src="' + esc(f) + '" alt="" loading="lazy">' : '<div class="x"></div>') +
      '<div><div class="t">' + esc(p.marca) + ' ' + esc(p.nombre) + '</div><div class="s ' + (up ? 'up' : 'no') + '">' + (up ? 'En la web' : 'No va') + ' · Alq. ' + p.codigo_alquimia + '</div></div>' +
      '<button type="button" data-a="deshacer">Deshacer</button></div>';
  }
  function pintar() {
    var n = D.pendientes.length; count.hidden = false; count.textContent = n ? n + (n === 1 ? ' para revisar' : ' para revisar') : 'Al día';
    var h = n ? '<div class="grid">' + D.pendientes.map(tarjeta).join('') + '</div>' : '<div class="empty"><h2>No hay nada para revisar</h2><p>Cuando entren artículos nuevos en Alquimia van a aparecer acá.</p></div>';
    if (D.resueltos.length) h += '<div class="sec">Ya resueltos (' + D.resueltos.length + ') <button type="button" data-a="ver">' + (verResueltos ? 'ocultar' : 'ver') + '</button></div>' + (verResueltos ? '<div class="done">' + D.resueltos.map(fila).join('') + '</div>' : '');
    app.innerHTML = h;
  }
  function recargar() { return rpc('listar').then(function (r) { if (r.error) { if (r.error === 'pin') { PIN = ''; sessionStorage.removeItem('ce-altas-pin'); localStorage.removeItem('ce-altas-pin'); pantallaPin(false); } else pantallaPin(false, r.error === 'bloqueado' ? 'Demasiados intentos. Probá en ' + r.minutos + ' min.' : r.error); return; } D = r; pintar(); }); }

  app.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b) return;
    var a = b.dataset.a; if (a === 'ver') { verResueltos = !verResueltos; pintar(); return; }
    var box = b.closest('[data-cod]'), cod = Number(box.dataset.cod);
    if (a === 'foto') { fotoCod = cod; file.value = ''; file.click(); return; }
    var args = { cod: cod }; if (a === 'subir') { args.nombre = box.querySelector('.nm').value.trim(); args.vidriera = box.querySelector('.vdc').checked; }
    box.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
    rpc(a, args).then(function (r) {
      if (r.error) throw new Error(r.error === 'pin' ? 'PIN incorrecto' : r.error);
      if (a === 'deshacer') { toast('Volvió a la lista para revisar'); return recargar(); }
      box.classList.add('out');
      setTimeout(function () { recargar(); }, 260);
      toast(a === 'subir' ? (args.vidriera ? 'Subido a la web y a Nuevos ingresos' : 'Subido a la web') : 'Marcado como No va', 'Deshacer', function () { rpc('deshacer', { cod: cod }).then(recargar); });
    }).catch(function (x) { toast(x.message); box.querySelectorAll('button').forEach(function (y) { y.disabled = false; }); });
  });

  /* ---- cambiar foto: se achica a 600x600 con fondo blanco en el celular y se sube ---- */
  file.addEventListener('change', function () {
    var f = file.files && file.files[0], cod = fotoCod; if (!f || !cod) return;
    toast('Subiendo la foto…');
    var url = URL.createObjectURL(f), img = new Image();
    img.onload = function () {
      var c = document.createElement('canvas'); c.width = c.height = 600; var g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, 600, 600);
      var s = Math.min(560 / img.naturalWidth, 560 / img.naturalHeight), w = img.naturalWidth * s, h = img.naturalHeight * s;
      g.imageSmoothingQuality = 'high'; g.drawImage(img, (600 - w) / 2, (600 - h) / 2, w, h); URL.revokeObjectURL(url);
      c.toBlob(function (blob) {
        rpc('ticket', { cod: cod }).then(function (t) {
          if (t.error) throw new Error(t.error);
          return fetch(SB + '/storage/v1/object/fotos/' + t.nombre, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'image/jpeg', 'cache-control': '31536000' }, body: blob })
            .then(function (r) { if (!r.ok) throw new Error('No se pudo subir la foto'); return rpc('foto', { cod: cod, nombre: t.nombre }); });
        }).then(function (r) { if (r.error) throw new Error(r.error); toast('Foto cambiada'); return recargar(); })
          .catch(function (x) { toast(x.message); });
      }, 'image/jpeg', 0.9);
    };
    img.onerror = function () { toast('No pude leer esa imagen'); };
    img.src = url;
  });

  /* ---- arranque ---- */
  app.innerHTML = '<div class="spin"></div>';
  rpc('estado', {}, '').then(function (r) {
    if (!r.con_pin) return pantallaPin(true);
    if (!PIN) return pantallaPin(false);
    return recargar();
  }).catch(function (x) { app.innerHTML = '<div class="empty"><h2>Sin conexión</h2><p>' + esc(x.message) + '</p></div>'; });
})();
