/* Shared, offline-first progress. No personal data or answers leave this browser. */
(() => {
  'use strict';
  const KEY = 'cloud-lab.progress.v1';
  const catalog = [
    ['01_Mision_Juniverse', 'Misión Juniverse', 'Simulación', '20–25 min', 'Siete decisiones para diseñar la arquitectura de un estudio de videojuegos.', 'architecture'],
    ['02_Atlas_de_Nubes', 'Atlas de nubes', 'Expedientes', '15–20 min', 'Encuentra el modelo de nube que encaja con cada empresa.', 'cloud'],
    ['03_Matriz_de_Responsabilidad', 'Matriz de responsabilidad', 'Laboratorio', '20–25 min', 'Descubre quién gestiona cada capa en IaaS, PaaS y SaaS.', 'layers'],
    ['04_Ruta_del_Dato', 'Ruta del dato', 'Simulación', '15–20 min', 'Acerca cada decisión a su lugar: Mist, Edge, Fog o Cloud.', 'route'],
    ['05_Catalogo_de_Servicios', 'Catálogo de encargos', 'Mesa de ayuda', '20–25 min', 'Doce peticiones, un catálogo y el servicio adecuado para cada reto.', 'catalog'],
    ['06_Laboratorio_de_Costes', 'Laboratorio de costes', 'Finanzas', '25–30 min', 'Compara costes a 36 meses y defiende tres recomendaciones.', 'chart'],
    ['07_Torre_de_Control', 'Torre de control', 'Operaciones', '20–25 min', 'Gestiona un lanzamiento: demanda, regiones y presupuesto.', 'control'],
    ['08_Cableado_de_Planta', 'Cableado de planta', 'Taller visual', '15–20 min', 'Conecta ocho máquinas a la capa que debe procesar su señal.', 'route'],
    ['09_Plano_de_Arquitectura', 'Plano de arquitectura', 'Mesa de diseño', '15–20 min', 'Lleva cada servicio a su sala y resuelve las restricciones.', 'architecture'],
    ['10_Viaje_del_Paquete', 'Viaje del paquete', 'Animación', '15–20 min', 'Sigue cuatro señales y comprueba si llegan a tiempo.', 'send'],
    ['11_Ciudad_en_Apagones', 'Ciudad en apagones', 'Incidentes', '15–20 min', 'Devuelve la luz a la ciudad con el equipo de respuesta correcto.', 'bolt'],
    ['12_Curva_de_Demanda', 'Curva de demanda', 'Elasticidad', '20–25 min', 'Ajusta la capacidad al pico sin pagar recursos que no utilizas.', 'chart']
  ].map(([id, title, type, time, description, icon], i) => ({id, title, type, time, description, icon, number: String(i + 1).padStart(2, '0')}));
  const paths = {
    cloud: 'M7 18a5 5 0 1 1 1-9 6 6 0 0 1 11 3 3 3 0 0 1-1 6H7Z',
    architecture: 'M4 4h6v6H4z M14 14h6v6h-6z M14 4h6v6h-6z M7 10v7h7',
    layers: 'm3 7 9-5 9 5-9 5-9-5Zm0 5 9 5 9-5M3 17l9 5 9-5',
    route: 'M5 5h10a4 4 0 0 1 0 8H9a4 4 0 0 0 0 8h10M2 2l3 3-3 3m14 10 3 3-3 3',
    catalog: 'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',
    chart: 'M4 3v17h17M8 15v-4m5 4V7m5 8V4',
    control: 'M4 8h16M4 16h16M8 5v6m8 2v6',
    send: 'm3 3 19 9-19 9 4-9-4-9Zm4 9h15',
    bolt: 'm13 2-9 12h7l-1 8 10-12h-7l1-8Z',
    arrow: 'M5 12h14m-5-5 5 5-5 5',
    back: 'M19 12H5m5-5-5 5 5 5',
    check: 'm5 12 4 4L19 6'
  };
  function icon(name) { return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"> <path d="${paths[name] || paths.cloud}"/></svg>`; }
  let available = true;
  let state = {version: 1, attempts: []};
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (data.version !== 1 || !Array.isArray(data.attempts)) throw new Error('Invalid progress');
      state.attempts = data.attempts.slice(-300).filter(a => a && catalog.some(c => c.id === a.activity) && typeof a.id === 'string' && Number.isFinite(a.startedAt) && a.answers && typeof a.answers === 'object' && !Array.isArray(a.answers) && Object.values(a.answers).every(v => v && Number.isFinite(v.correct) && Number.isFinite(v.total) && v.correct >= 0 && v.total >= v.correct) && (a.kind === undefined || ['quiz', 'simulation', 'open'].includes(a.kind)) && (a.metric == null || (Number.isFinite(a.metric) && a.metric >= 0 && a.metric <= 100)));
    }
  } catch (_) { available = false; }
  let current = null;
  let lastSignature = null;
  const activity = catalog.find(c => location.pathname.split('/').includes(c.id));
  let pendingSave = null;
  const summaries = new Map();
  function flush() {
    if (pendingSave === null) return;
    clearTimeout(pendingSave); pendingSave = null;
    const wasAvailable = available;
    try { localStorage.setItem(KEY, JSON.stringify(state)); available = true; } catch (_) { available = false; }
    if (wasAvailable !== available) document.dispatchEvent(new CustomEvent('cloud-progress'));
  }
  // Update the exercise immediately; batch synchronous storage work after the next paint.
  function save() {
    summaries.clear();
    state.attempts = state.attempts.slice(-300);
    if (pendingSave === null) pendingSave = setTimeout(flush, 100);
    document.dispatchEvent(new CustomEvent('cloud-progress'));
  }
  function begin() {
    if (!activity) return;
    current = {id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`, activity: activity.id, startedAt: Date.now(), answers: {}, completed: false};
    state.attempts.push(current);
    lastSignature = null;
    save();
  }
  function record(key, correct, total = 1) {
    if (!activity || !Number.isFinite(correct) || !Number.isFinite(total) || correct < 0 || total < correct) return;
    if (!current || current.completed) begin();
    current.answers[key] = {correct, total};
    save();
  }
  function finish(options = {}) {
    if (!activity) return;
    if (options.signature !== undefined && lastSignature === options.signature) return;
    if (current?.completed && options.signature === undefined) return;
    if (!current || current.completed) begin();
    if (Number.isFinite(options.correct) && Number.isFinite(options.total)) {
      current.answers = {result: {correct: Math.max(0, Math.min(options.total, options.correct)), total: Math.max(0, options.total)}};
    }
    current.kind = options.kind || 'quiz';
    current.metric = Number.isFinite(options.metric) ? Math.max(0, Math.min(100, options.metric)) : null;
    current.completed = true;
    current.finishedAt = Date.now();
    lastSignature = options.signature ?? null;
    save();
  }
  function totals(attempts = state.attempts) {
    return attempts.reduce((sum, a) => {
      if (a.kind !== 'simulation' && a.kind !== 'open') Object.values(a.answers).forEach(v => {sum.correct += v.correct; sum.total += v.total;});
      return sum;
    }, {correct: 0, total: 0});
  }
  function reset() {
    state = {version: 1, attempts: []}; current = null; lastSignature = null; save();
  }
  function summary(id) {
    if (summaries.has(id)) return summaries.get(id);
    const attempts = state.attempts.filter(a => a.activity === id);
    const completed = attempts.filter(a => a.completed);
    const scores = completed.filter(a => (a.kind || 'quiz') === 'quiz').map(a => {const t = totals([a]); return t.total ? Math.round(t.correct / t.total * 100) : null;}).filter(n => n !== null);
    const result = {attempts, completed, best: scores.length ? Math.max(...scores) : null};
    summaries.set(id, result);
    return result;
  }
  // Fisher–Yates: reorder a list in place so answer positions never follow a fixed sequence.
  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }
  // Coalesce fast input/pointer events into at most one update per display frame.
  function frameTask(callback) {
    let frame = null, args;
    function run() { frame = null; callback(...args); }
    function schedule(...latest) {
      args = latest;
      if (frame === null) frame = requestAnimationFrame(run);
    }
    schedule.cancel = () => { if (frame !== null) cancelAnimationFrame(frame); frame = null; };
    schedule.flush = () => { if (frame !== null) { schedule.cancel(); run(); } };
    return schedule;
  }
  window.addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flush();
    document.documentElement.classList.toggle('lab-paused', document.hidden);
    document.querySelectorAll('svg').forEach(svg => {
      if (document.hidden) svg.pauseAnimations?.(); else svg.unpauseAnimations?.();
    });
  });
  window.CloudLab = {catalog, icon, shuffle, begin, record, finish, totals, reset, summary, flush, frameTask, get attempts() { return state.attempts; }, get available() { return available; }};
  document.addEventListener('DOMContentLoaded', () => {
    if (!activity) return;
    document.body.classList.add('activity-page');
    const main = document.querySelector('main');
    if (main) {
      main.id = 'activity-content';
      const footer = document.createElement('footer'); footer.className = 'lab-activity-footer';
      const next = catalog[catalog.indexOf(activity) + 1];
      footer.innerHTML = `<div><span class="lab-eyebrow">TU ITINERARIO CLOUD</span><p>${activity.title}</p><small id="save-status" role="status"></small></div><div class="lab-footer-links"><a class="lab-button lab-button-light" href="../index.html">${icon('back')} Menú principal</a>${next ? `<a class="lab-button lab-button-primary" href="../${next.id}/index.html">Siguiente actividad ${icon('arrow')}</a>` : `<a class="lab-button lab-button-primary" href="../estadisticas.html">Ver mi progreso ${icon('chart')}</a>`}</div>`;
      main.append(footer);
      const update = () => {const status=document.getElementById('save-status');const message = available ? 'Tu progreso se guarda automáticamente en este navegador.' : 'Almacenamiento no disponible: el progreso solo durará mientras esta página siga abierta.';if(status.textContent!==message)status.textContent=message;};
      document.addEventListener('cloud-progress', update); update();
    }
    // Announce dynamically generated feedback without moving keyboard focus away.
    ['feedback', 'note', 'msg', 'log', 'report', 'summary', 'resultArea'].forEach(id => {
      const el = document.getElementById(id); if (el) el.setAttribute('aria-live', 'polite');
    });
    // Keyboard and touch alternative to precision drag-and-drop tasks.
    if (['08', '09', '11'].includes(activity.number)) {
      const hint = document.createElement('p'); hint.className = 'lab-input-hint';
      hint.textContent = 'También puedes resolver esta actividad con los selectores, sin arrastrar.';
      document.querySelector('.lab-accessible-controls')?.before(hint);
    }
  });
})();
