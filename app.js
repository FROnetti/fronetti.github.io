// F.R. Onetti Photography · tests · 2026-12-06
{
  // ---------- Galería secuencial ----------
  const pista = document.getElementById('pista');
  if (pista && window.SERIE) {
    const serie = window.SERIE;
    const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const ruta = window.RUTA || 'img/rock-and-rolla/';
    pista.innerHTML = serie.map(([f, t, alt], i) =>
      `<figure data-i="${i}"><img src="${ruta}${f}.jpg" alt="${esc(alt)}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} width="2400" height="1350"></figure>`).join('');
    const tiras = document.getElementById('tiras');
    tiras.innerHTML = serie.map(([f, t], i) =>
      `<button type="button" data-i="${i}" aria-label="View ${esc(t)}"><img src="${ruta}${f}-min.jpg" alt="" loading="lazy"></button>`).join('');
    const titulo = document.getElementById('titulo');
    const contador = document.getElementById('contador');
    let actual = 0;
    if (serie.length < 2) { ['ant', 'sig'].forEach(id => document.getElementById(id).hidden = true); tiras.hidden = true; }

    const ir = i => {
      i = Math.max(0, Math.min(serie.length - 1, i));
      pista.children[i].scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
    };
    const marcar = i => {
      actual = i;
      titulo.textContent = serie[i][1];
      contador.textContent = `${i + 1} / ${serie.length}`;
      [...tiras.children].forEach((b, j) => b.setAttribute('aria-current', j === i ? 'true' : 'false'));
      tiras.children[i].scrollIntoView({ block: 'nearest', inline: 'nearest' });
      try { history.replaceState(null, '', '#foto-' + (i + 1)); } catch (e) {}
    };

    const obs = new IntersectionObserver(es => {
      es.forEach(e => { if (e.isIntersecting) marcar(+e.target.dataset.i); });
    }, { root: pista, threshold: 0.6 });
    [...pista.children].forEach(f => obs.observe(f));

    document.getElementById('ant').addEventListener('click', () => ir(actual - 1));
    document.getElementById('sig').addEventListener('click', () => ir(actual + 1));
    tiras.addEventListener('click', e => { const b = e.target.closest('button'); if (b) ir(+b.dataset.i); });
    document.addEventListener('keydown', e => {
      if (e.target.matches('input,textarea')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); ir(actual + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); ir(actual - 1); }
    });

    // ---------- Pantalla completa ----------
    const visor = document.getElementById('visor');
    const bpc = document.createElement('button');
    bpc.type = 'button'; bpc.className = 'completa'; bpc.setAttribute('aria-label', 'Full screen');
    bpc.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>';
    visor.appendChild(bpc);
    const enPC = () => visor.classList.contains('pantalla');
    const fijar = on => {
      visor.classList.toggle('pantalla', on);
      document.body.classList.toggle('sin-scroll', on);
      bpc.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
      requestAnimationFrame(() => ir(actual));
    };
    const alternar = () => {
      if (!enPC()) {
        fijar(true);
        if (visor.requestFullscreen) visor.requestFullscreen().catch(() => {});
        else if (visor.webkitRequestFullscreen) visor.webkitRequestFullscreen();
      } else {
        if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
        else if (document.webkitFullscreenElement && document.webkitExitFullscreen) document.webkitExitFullscreen();
        fijar(false);
      }
    };
    bpc.addEventListener('click', alternar);
    pista.addEventListener('dblclick', alternar);
    const alSalir = () => { if (!document.fullscreenElement && !document.webkitFullscreenElement && enPC()) fijar(false); };
    document.addEventListener('fullscreenchange', alSalir);
    document.addEventListener('webkitfullscreenchange', alSalir);
    document.addEventListener('keydown', e => {
      if (e.target.matches('input,textarea')) return;
      if (e.key === 'f' || e.key === 'F') alternar();
      if (e.key === 'Escape' && enPC()) fijar(false);
    });
    const m = location.hash.match(/^#foto-(\d+)$/);
    marcar(0);
    if (m) requestAnimationFrame(() => ir(+m[1] - 1));
  }

  // ---------- Formulario de contacto (Web3Forms) ----------
  const form = document.getElementById('form-contacto');
  if (form) {
    const aviso = document.getElementById('aviso');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (form.access_key.value === 'TU_CLAVE_WEB3FORMS') {
        aviso.textContent = 'The form is not active yet: the Web3Forms key is missing.';
        return;
      }
      aviso.textContent = 'Sending…';
      try {
        const r = await fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
        const d = await r.json();
        if (d.success) { form.reset(); aviso.textContent = 'Message sent. Thank you.'; }
        else aviso.textContent = 'Could not send. Please try again later.';
      } catch (err) {
        aviso.textContent = 'Could not send. Check your connection.';
      }
    });
  }
}
