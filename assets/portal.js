(() => {
  'use strict';
  const lab = window.CloudLab;
  const $ = id => document.getElementById(id);
  let filter = 'all';
  const escape = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const rate = t => t.total ? `${Math.round(t.correct / t.total * 100)}%` : '—';
  function overview() {
    const t = lab.totals();
    const completed = lab.catalog.filter(c => lab.summary(c.id).completed.length).length;
    $('overview').innerHTML = [
      ['layers', 'Actividades completadas', `${completed} <small>/ 12</small>`, 'Cada reto, un paso más'],
      ['check', 'Respuestas acertadas', `${t.correct} <small>/ ${t.total}</small>`, 'En ejercicios con corrección'],
      ['chart', 'Porcentaje de acierto', rate(t), t.total ? `${t.total - t.correct} respuestas para repasar` : 'Tu primer intento te espera'],
      ['bolt', 'Intentos realizados', String(lab.attempts.length), 'Practicar también es avanzar']
    ].map(([i, label, value, sub]) => `<div class="overview-item"><span class="overview-label">${lab.icon(i)}${label}</span><strong class="overview-value">${value}</strong><span class="overview-sub">${sub}</span></div>`).join('');
    $('storage-warning').innerHTML = lab.available ? '' : '<p class="lab-save-warning" role="status">No se puede guardar el progreso en este navegador. Revisa los permisos de almacenamiento. Los datos de esta página son temporales.</p>';
  }
  function home() {
    const visible = lab.catalog.filter(c => filter === 'all' || (filter === 'done' ? lab.summary(c.id).completed.length : !lab.summary(c.id).completed.length));
    $('activities').innerHTML = visible.map(c => {
      const s = lab.summary(c.id);
      const done = s.completed.length > 0;
      const status = done ? (s.best === null ? 'Completada' : `Completada · Mejor: ${s.best}%`) : s.attempts.length ? 'Por completar · Volver a intentar' : 'Por descubrir';
      return `<a class="activity-card" href="${c.id}/index.html"><div class="card-top"><span class="activity-icon">${lab.icon(c.icon)}</span><span class="card-number">RETO ${c.number}</span></div><h3>${c.title}</h3><p>${c.description}</p><div class="card-meta"><span class="card-type">${c.type}</span><span>${c.time}</span></div><div class="card-bottom"><span class="card-status ${done ? 'done' : s.attempts.length ? 'active' : ''}">${status}</span>${lab.icon(done ? 'check' : 'arrow')}</div>${done ? '<div class="progress-ribbon"><span style="width:100%"></span></div>' : ''}</a>`;
    }).join('') + `<a class="activity-card stats-card" href="estadisticas.html"><div class="card-top"><span class="activity-icon">${lab.icon('chart')}</span><span class="card-number">TU ESPACIO</span></div><h3>Mi progreso y estadísticas</h3><p>Cada intento cuenta. Consulta tus aciertos, actividades completadas y resultados.</p><div class="card-meta"><span class="card-type">Cuaderno personal</span><span>Siempre disponible</span></div><div class="card-bottom"><span>Ver mi recorrido</span>${lab.icon('arrow')}</div></a>`;
    $('filter-status').textContent = visible.length ? `${visible.length} ${visible.length === 1 ? 'actividad' : 'actividades'} · Estadísticas siempre disponibles` : 'Todavía no hay actividades en este filtro. Tu próxima aventura está en «Todas».';
    const next = lab.catalog.find(c => !lab.summary(c.id).completed.length);
    if (lab.attempts.length) {
      $('continue-link').href = next ? `${next.id}/index.html` : 'estadisticas.html';
      $('continue-link').innerHTML = `${next ? 'Seguir explorando' : 'Ver mi recorrido'} ${lab.icon('arrow')}`;
    }
  }
  function attemptResult(a) {
    if (!a.completed) return 'Sin terminar';
    if (a.kind === 'open') return 'Completada · Sin nota';
    if (a.kind === 'simulation') return `${a.activity.startsWith('07') ? 'Índice' : 'Objetivos'}: ${Math.round(a.metric || 0)}/100`;
    return `${rate(lab.totals([a]))} de acierto`;
  }
  function stats() {
    const completed = lab.catalog.filter(c => lab.summary(c.id).completed.length).length;
    $('activity-results').innerHTML = lab.catalog.map(c => {
      const s = lab.summary(c.id);
      const latest = s.completed.at(-1);
      const detail = latest ? attemptResult(latest) : s.attempts.length ? 'Sin terminar · Puedes volver a intentarlo' : 'Todavía por descubrir';
      return `<a class="activity-result" href="${c.id}/index.html"><span class="result-num">${c.number}</span><span><strong>${c.title}</strong><small>${s.attempts.length} ${s.attempts.length === 1 ? 'intento' : 'intentos'} · ${escape(detail)}</small></span><span class="result-score">${s.best !== null ? s.best + '%' : latest ? lab.icon('check') : lab.icon('arrow')}</span></a>`;
    }).join('');
    $('journey-progress').innerHTML = `<div class="progress-overall"><div class="progress-ring" style="--progress:${completed / 12 * 100}%"><span>${completed}/12<small>completadas</small></span></div><div class="progress-copy"><strong>${completed === 12 ? '¡Recorrido completado!' : completed ? 'Vas por buen camino.' : 'Todo empieza con un reto.'}</strong><p>${completed === 12 ? 'Vuelve a tus actividades favoritas y prueba otra estrategia.' : 'No necesitas hacerlo todo hoy. Cada decisión suma.'}</p></div></div>`;
    const next = lab.catalog.find(c => !lab.summary(c.id).completed.length);
    $('recommendation').innerHTML = `<div class="insight">${next ? `Tu siguiente paso: <strong>${next.title}</strong><br><a class="result-link" href="${next.id}/index.html">Abrir actividad →</a>` : '¿Un nuevo desafío? Repite las actividades con menor puntuación y compara tus resultados.'}</div>`;
    $('history').innerHTML = lab.attempts.length ? lab.attempts.slice(-8).reverse().map(a => {
      const c = lab.catalog.find(c => c.id === a.activity);
      const date = new Intl.DateTimeFormat('es-ES', {day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'}).format(new Date(a.startedAt));
      return `<li><strong>${c.title}</strong><small>${date} · ${escape(attemptResult(a))}</small></li>`;
    }).join('') : '<li class="lab-empty">Todavía no hay intentos.<br>Elige una actividad para empezar.</li>';
  }
  function render() { overview(); document.body.dataset.page === 'home' ? home() : stats(); }
  document.querySelectorAll('[data-icon]').forEach(el => {el.innerHTML = lab.icon(el.dataset.icon);});
  document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
    filter = button.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    home();
  }));
  if ($('reset-progress')) {
    $('reset-progress').addEventListener('click', () => { $('reset-dialog').returnValue = ''; $('reset-dialog').showModal(); });
    $('reset-dialog').addEventListener('close', () => {if ($('reset-dialog').returnValue === 'confirm') lab.reset();});
  }
  document.addEventListener('cloud-progress', render);
  render();
})();
