/* Luz Verde sin internet: guarda la app completa en el equipo y la abre desde ahí, sin esperar a la red.
   Los gastos, ingresos y datos personales no pasan por aquí. Para los avisos solo se guardan las fechas de cobro, de cuotas, de pagos y del próximo respaldo. */
const VERSION = 'e592fce9', CACHE = 'luz-verde-' + VERSION, DATOS = 'luzverde-datos', APP = 'app.js?v=' + VERSION;
const PROPIOS = ['./', APP, 'manifest.webmanifest', 'favicon.svg', 'icono-48.png', 'icono-192.png', 'icono-insignia.png', 'letra-variable.woff2?f8602d'];
const url = p => new URL(p, self.registration.scope).href;

/* Se baja todo de nuevo, sin copias viejas del navegador, y app.js tiene que ser exactamente el de esta versión. Si algo falla, sigue la versión anterior. */
self.addEventListener('install', e => e.waitUntil((async () => {
  await (await caches.open(CACHE)).addAll(PROPIOS.map(p => new Request(p, p === APP ? { cache: 'reload', integrity: 'sha384-Dn2KnKS2z5TuQpa1U/FQw7/A+3h2x/xCAN/s1GJwvC2beEaz3kEIPea4dSujlf8F' } : { cache: 'reload' })));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('luz-verde-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
  for (const v of await self.clients.matchAll({ type: 'window' })) v.postMessage({ version: VERSION });
})()));

/* Primero lo guardado: abre igual con buena señal, mala o ninguna. El navegador busca versiones nuevas por su cuenta en cada visita. */
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin) return;
  const pagina = q.mode === 'navigate' && (u.pathname === new URL(self.registration.scope).pathname || u.href.split('?')[0] === url('index.html'));
  if (!pagina && !PROPIOS.some(p => url(p) === q.url)) return;
  e.respondWith((async () => (await (await caches.open(CACHE)).match(pagina ? url('./') : q.url)) || fetch(q))());
});

/* ---------- avisos con la app cerrada: los despierta el servidor de avisos o, sin él, la revisión diaria de Android ---------- */
/* ============================================================
   AVISOS: qué notificar y cuándo. Funciones puras, sin interfaz.
   El mismo código corre en la página y en el service worker (sw.js).
   Nunca incluye montos personales: puede verse en la pantalla bloqueada.
   ============================================================ */
const Avisos = (() => {
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const num = f => { const [y, m, d] = f.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
  const dias = (a, b) => num(b) - num(a);
  const corta = f => `${+f.slice(8)} ${MES[+f.slice(5, 7) - 1]}`;
  const bs = n => { const [e, d] = n.toFixed(2).split('.'); return 'Bs. ' + e.replace(/\B(?=(\d{3})+$)/g, '.') + ',' + d; };
  const lista = l => { const u = [...new Set(l)]; return u.length > 1 ? u.slice(0, -1).join(', ') + ' y ' + u[u.length - 1] : u[0] || ''; };
  const porFecha = l => Object.entries((l || []).reduce((o, x) => { (o[x.fecha] = o[x.fecha] || []).push(x.nombre); return o; }, {})).sort((a, b) => a[0].localeCompare(b[0]));

  const CADA = 3;                                   // un consejo cada tres días
  /* El tercero y el cuarto textos son para quien no cobra por quincena */
  const CONSEJOS = [
    ['Págate primero', 'Aparta tu ahorro el mismo día que cobras, antes del primer gasto. Lo que sobra al final casi nunca sobra.'],
    ['Anota al pagar', 'Registrar un gasto toma cinco segundos en la caja. En la noche ya no te acuerdas de la mitad.'],
    ['Compara en dólares BCV', 'Un precio en bolívares engaña cuando la tasa se mueve. Divídelo entre la tasa BCV y compara eso.'],
    ['Una lista antes del mercado', 'Entra con la lista hecha y un tope escrito. Lo que no está en la lista espera a la próxima quincena.', '', 'Entra con la lista hecha y un tope escrito. Lo que no está en la lista espera a tu próximo cobro.'],
    ['La regla de las 24 horas', 'Si no lo tenías previsto, déjalo para mañana. Si mañana todavía lo quieres y cabe en tu tope, cómpralo.'],
    ['Cuotas con cabeza', 'Una cuota pequeña también ocupa tu próxima quincena. Prueba la compra en el simulador antes de aceptarla.', '', 'Una cuota pequeña también ocupa tu próximo cobro. Prueba la compra en el simulador antes de aceptarla.'],
    ['Tu fondo de emergencia', 'Empieza con una meta corta: dos semanas de gastos. Después la subes a un mes.'],
    ['Suscripciones olvidadas', 'Revisa qué pagas cada mes por costumbre. Cancelar una sola puede pagar tu Internet.'],
    ['Tope diario, no quincenal', 'Mirar cuánto puedes gastar hoy ayuda más que mirar el total. Está en tu pantalla principal.', 'Mira tu tope de cada día'],
    ['Lo que no gastaste hoy', 'Cada día por debajo del tope sube el tope de los días siguientes. Aprovéchalo para el fin de semana.'],
    ['Comida hecha en casa', 'Cocinar doble y guardar una porción te ahorra el almuerzo de mañana.'],
    ['Junta tus vueltas', 'Hacer las diligencias en un solo viaje rinde más el tanque de gasolina.'],
    ['Ponle nombre a tu meta', 'Se ahorra mejor para algo concreto con fecha que para «lo que salga».'],
    ['Cobro extra', 'Si te llega dinero que no esperabas, manda la mitad a tu meta antes de decidir qué hacer con el resto.'],
    ['Guarda un respaldo', 'Tus datos viven solo en este equipo. En Ajustes guardas un respaldo con contraseña, y te recuerdo cuándo repetirlo.'],
    ['Revisa los eventuales', 'Si cada quincena aparece un imprevisto, ya no es imprevisto: dale su propia categoría.', '', 'Si cada mes aparece un imprevisto, ya no es imprevisto: dale su propia categoría.'],
    ['Precio por kilo', 'El empaque más grande no siempre sale más barato. Compara el precio por kilo o por litro.'],
    ['Cierra la quincena', 'El último día, mira en qué se fue más. Ajusta una sola categoría para la próxima.', 'Cierra el mes', 'El último día, mira en qué se fue más. Ajusta una sola categoría para el próximo.'],
    ['Una cuota menos', 'Cuando termines de pagar una compra en cuotas, sigue apartando ese monto, ahora para tu meta.'],
    ['Efectivo a la vista', 'Si gastas divisas en efectivo, anótalas también: es la plata que más fácil se pierde de vista.'],
  ];

  /* d: { hoy, prefs:{cobro,tasa,consejo}, cobros:[{nombre,fecha}], cierres:[{fecha}], cuotas:[{nombre,fecha}], fijos:[{nombre,fecha}], pagos:[{tipo,fecha}],
         copias:[{fecha,cada}] desde qué día toca el respaldo y cada cuántos se repite,
         otro: true si no cobra por quincena, tasa:{antes,ahora,vale}|null, nombre, nacimiento } */
  const generar = d => {
    const a = [], p = d.prefs || {}, pon = (clave, tipo, titulo, texto) => a.push({ clave, tipo, titulo, texto, fecha: d.hoy });
    if (p.cobro !== false) {
      for (const [f, n] of porFecha(d.cobros)) {
        const t = dias(d.hoy, f), que = lista(n);
        if (t === 0) pon(`cobro:${f}:hoy`, 'cobro', 'Hoy te toca cobrar', `${que}. Cuando te llegue, regístralo y aparta tu ahorro.`);
        else if (t === 1 || t === 2) pon(`cobro:${f}:antes`, 'cobro', t === 1 ? 'Mañana te toca cobrar' : 'Estás a punto de cobrar', `${que}${t === 2 ? ', en 2 días' : ''}. Decide desde ya cuánto va a tu ahorro.`);
        else if (t < 0 && t >= -3) pon(`cobro:${f}:paso`, 'cobro', '¿Ya cobraste?', `${que}, del ${corta(f)}, sigue sin registrar.`);
      }
      /* La misma clave por tres días: si el equipo estaba apagado el primero, avisa al siguiente, una sola vez */
      for (const c of d.cierres || []) { const t = dias(d.hoy, c.fecha); if (t <= 0 && t >= -2) pon(`cierre:${c.fecha}`, 'cobro', c.otro ? 'Te sobró dinero' : 'Cerró tu quincena', c.otro ? 'Ya lo sumé a lo que tienes para gastar. Ábreme si prefieres ahorrarlo.' : 'Te quedó dinero sin usar y ya lo sumé a la nueva. Ábreme si prefieres ahorrarlo.'); }
      for (const [f, n] of porFecha(d.cuotas)) {
        const t = dias(d.hoy, f), que = lista(n);
        if (t === 0 || t === 1) pon(`cuota:${f}:antes`, 'cuota', t ? 'Mañana vence una cuota' : 'Hoy vence una cuota', `Cashea: ${que}.`);
        else if (t < 0 && t >= -3) pon(`cuota:${f}:paso`, 'cuota', 'Cuota sin marcar como pagada', `Cashea: ${que}, venció el ${corta(f)}.`);
      }
      /* Gastos fijos con día de pago que siguen sin anotar */
      for (const [f, n] of porFecha(d.fijos)) {
        const t = dias(d.hoy, f), que = lista(n);
        if (t === 1) pon(`fijo:${f}:antes`, 'fijo', 'Mañana te toca pagar', `${que}. Tu plan ya lo tiene en cuenta.`);
        else if (t === 0) pon(`fijo:${f}:hoy`, 'fijo', '¿Ya pagaste?', `${que}. Ábreme y anótalo con un toque.`);
        else if (t < 0 && t >= -3) pon(`fijo:${f}:paso`, 'fijo', 'Un pago sin anotar', `${que}, del ${corta(f)}. Si ya lo pagaste, anótalo con un toque.`);
      }
      /* Deudas y préstamos con fecha límite: el aviso no dice con quién, porque puede verse con el teléfono bloqueado. */
      for (const debo of [true, false]) for (const f of [...new Set((d.pagos || []).filter(x => (x.tipo === 'debo') === debo).map(x => x.fecha))].sort()) {
        const t = dias(d.hoy, f), k = debo ? 'pago' : 'mepagan';
        if (t === 0 || t === 1) pon(`${k}:${f}:antes`, 'deuda', debo ? (t ? 'Mañana vence un pago' : 'Hoy vence un pago') : (t ? 'Mañana te deben pagar' : 'Hoy te deben pagar'), debo ? 'Es de tus deudas. Ábreme para ver cuál y cuánto te falta.' : 'Es de lo que te deben. Ábreme para ver quién y cuánto falta.');
        else if (t < 0 && t >= -3) pon(`${k}:${f}:paso`, 'deuda', debo ? 'Un pago sin marcar' : '¿Ya te pagaron?', `La fecha era el ${corta(f)}. Si ya está, anótalo en Estado.`);
      }
    }
    const t = d.tasa;
    if (p.tasa !== false && t && t.antes > 0 && t.ahora > 0 && Math.abs(t.ahora - t.antes) >= 0.005) {
      const sube = t.ahora > t.antes, v = Math.abs(t.ahora / t.antes - 1) * 100, luego = t.vale > d.hoy;
      pon(`tasa:${t.vale}`, 'tasa', luego ? `La tasa BCV ${sube ? 'sube' : 'baja'} el ${corta(t.vale)}` : `La tasa BCV ${sube ? 'subió' : 'bajó'}`,
        `De ${bs(t.antes)} a ${bs(t.ahora)} (${sube ? '+' : '−'}${v.toFixed(2).replace('.', ',')} %). $10 ${luego ? 'serán' : 'ahora son'} ${bs(t.ahora * 10)}.`);
    }
    /* Respaldo: la misma clave por tres días, como el cierre; si se deja pasar, vuelve al siguiente plazo */
    for (const c of d.copias || []) { const t = dias(c.fecha, d.hoy); if (t >= 0 && t % c.cada < 3) pon(`respaldo:${c.fecha}:${Math.floor(t / c.cada)}`, 'respaldo', 'Toca guardar tu respaldo', 'Así no pierdes tus cuentas si le pasa algo a este equipo. Ábreme y guárdalo.'); }
    if (d.nacimiento && d.nacimiento.slice(5) === d.hoy.slice(5)) pon(`cumple:${d.hoy.slice(0, 4)}`, 'cumple', `¡Feliz cumpleaños${d.nombre ? ', ' + d.nombre : ''}!`, 'Que este año te rinda más, y que tus metas lleguen antes de lo previsto.');
    if (p.consejo !== false) {
      const k = Math.floor(num(d.hoy) / CADA), c = CONSEJOS[k % CONSEJOS.length];
      pon(`consejo:${k}`, 'consejo', (d.otro && c[2]) || c[0], (d.otro && c[3]) || c[1]);
    }
    return a;
  };

  /* Qué días habrá algo que avisar: '0100…' desde hoy. Es lo único que recibe el servidor; los motivos se quedan aquí. */
  const calendario = (d, n = 62) => {
    const v = new Set(d.vistos), de = num(d.hoy); let s = '';
    for (let i = 0; i < n; i++) { const l = generar({ prefs: d.prefs, cobros: d.cobros, cierres: d.cierres, cuotas: d.cuotas, fijos: d.fijos, pagos: d.pagos, copias: d.copias, hoy: new Date((de + i) * 864e5).toISOString().slice(0, 10) }).filter(a => !v.has(a.clave)); l.forEach(a => v.add(a.clave)); s += l.length ? '1' : '0'; }
    return s;
  };

  /* Tasas públicas de DolarApi: la consulta no lleva ningún dato de la persona. */
  const URL_TASAS = 'https://ve.dolarapi.com/v1/dolares';
  const leerTasas = j => {
    const de = k => (Array.isArray(j) ? j : []).find(x => x && x.fuente === k) || {}, o = de('oficial'), q = de('paralelo'), n = v => (Number.isFinite(+v) && +v > 0 ? Math.round(+v * 100) / 100 : 0);
    const vale = /^\d{4}-\d{2}-\d{2}/.test(o.fechaActualizacion || '') ? o.fechaActualizacion.slice(0, 10) : '';
    return n(o.promedio) && vale ? { bcv: n(o.promedio), compra: n(q.promedio), vale } : null;
  };
  const consultar = async (ms = 8000) => {
    const c = new AbortController(), r = setTimeout(() => c.abort(), ms);
    try { const x = await fetch(URL_TASAS, { signal: c.signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' }); return x.ok ? leerTasas(await x.json()) : null; }
    catch (e) { return null; } finally { clearTimeout(r); }
  };
  /* Un salto enorme de un día a otro suele ser un error de la fuente. Tras un mes sin abrir la app se acepta uno mayor, pero no cualquiera. */
  const creible = (antes, ahora, diasPasados) => { const x = ahora / antes, [a, b] = diasPasados > 30 ? [0.2, 10] : [0.7, 1.5]; return ahora >= 1 && ahora <= 1e6 && (!(antes > 0) || (x > a && x < b)); };
  const cabe = (compra, bcv) => !(bcv > 0) || (compra > bcv * 0.5 && compra < bcv * 5);
  /* ¿Hay que preguntar por esta tasa antes de usarla? La de compra se mide también contra el BCV; si la guardada no tenía sentido, no cuenta. */
  const dudosa = (T, k, x, lejos) => !creible(T.fecha && (k === 'bcv' || cabe(T.compra, T.bcv)) ? T[k] : 0, x, lejos) || (k === 'compra' && !cabe(x, T.bcv));
  /* De las tasas que llegaron, cuáles se aplican solas (0 si no) y por cuáles hay que preguntar. «no» son las que la persona ya rechazó. */
  const juzgar = (T, t, lejos, no = {}) => {
    const malB = dudosa(T, 'bcv', t.bcv, lejos), malC = !!t.compra && dudosa({ ...T, bcv: malB ? T.bcv : t.bcv }, 'compra', t.compra, lejos), ya = k => no[k] > 0 && Math.abs(t[k] / no[k] - 1) < 0.1;
    return { bcv: malB ? 0 : t.bcv, compra: malC ? 0 : t.compra || 0, duda: { ...(malB && !ya('bcv') ? { bcv: t.bcv } : {}), ...(malC && !ya('compra') ? { compra: t.compra } : {}) } };
  };

  return { generar, calendario, consultar, leerTasas, creible, dudosa, juzgar, dias, CONSEJOS, CADA };
})();

const AGENDA = new URL('agenda.json', self.registration.scope).href;
const hoyLocal = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const mostrar = a => self.registration.showNotification(a.titulo, { body: a.texto, tag: a.clave, icon: 'icono-192.png', badge: 'icono-insignia.png', lang: 'es', silent: new Date().getHours() < 7 || new Date().getHours() > 20 });
/* m: mensaje del servidor, si lo hay; trae la tasa ya consultada. Devuelve cuántos avisos mostró. */
const revisar = async m => {
  const c = await caches.open(DATOS), g = await c.match(AGENDA); if (!g) return 0;
  const d = await g.json(), hoy = hoyLocal(), t = m || d.auto === false ? null : await Avisos.consultar();
  const tasa = m ? m.tasa : t && Avisos.creible(d.tasa.bcv, t.bcv, Avisos.dias(d.tasa.fecha || hoy, hoy)) ? { antes: d.tasa.bcv, ahora: t.bcv, vale: t.vale } : null;
  const nuevos = Avisos.generar({ hoy, prefs: d.prefs, cobros: d.cobros, cierres: d.cierres, cuotas: d.cuotas, fijos: d.fijos, pagos: d.pagos, copias: d.copias, otro: d.otro, tasa }).filter(a => !d.enviados.includes(a.clave)).slice(0, 3);
  for (const a of nuevos) await mostrar(a);
  if (tasa) d.tasa = { bcv: tasa.ahora, fecha: hoy };
  d.enviados = [...nuevos.map(a => a.clave), ...d.enviados].slice(0, 80);
  await c.put(AGENDA, new Response(JSON.stringify(d), { headers: { 'content-type': 'application/json' } }));
  return nuevos.length;
};
self.addEventListener('periodicsync', e => { if (e.tag === 'luzverde-diario') e.waitUntil(revisar()); });
/* El texto se arma aquí, con la agenda del teléfono. Siempre se muestra algo: iPhone retira el permiso si un aviso llega y no se ve. */
const FIJOS = {
  hola: { clave: 'prueba', titulo: 'Avisos activados', texto: 'Te llegarán aunque la app esté cerrada.' },
  prueba: { clave: 'prueba', titulo: 'Funciona con la app cerrada', texto: 'Así te avisará Luz Verde de tus cobros y de la tasa.' },
  nada: { clave: 'dia', titulo: 'Tu tope de hoy', texto: 'Abre Luz Verde y mira cuánto puedes gastar hoy.' },
};
self.addEventListener('push', e => e.waitUntil((async () => {
  let m = {}, n = 0; try { m = e.data.json() || {}; } catch (x) { /* sin contenido */ }
  if (m.t === 'hola' || m.t === 'prueba') return mostrar(FIJOS[m.t]);
  try { n = await revisar({ tasa: m.tasa || null }); } catch (x) { /* se muestra el aviso fijo */ }
  if (n) return; let a = FIJOS.nada; try { if (m.tasa) a = Avisos.generar({ hoy: hoyLocal(), prefs: { cobro: false, consejo: false }, tasa: m.tasa })[0] || a; } catch (x) { /* el fijo */ }
  return mostrar(a);
})()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => { for (const v of await self.clients.matchAll({ type: 'window' })) if (v.url.startsWith(self.registration.scope)) return v.focus(); return self.clients.openWindow('./'); })());
});