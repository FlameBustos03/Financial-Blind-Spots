/* Estado global de Financial Blind Spots. Vive en el navegador, sin banco. */
window.FBSStore = (function () {
  var KEY = "fbs-ledger-v1";
  var TODAY = new Date(2026, 10, 26);

  function iso(d) {
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }
  function parse(s) {
    var p = String(s).split("-");
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }
  function addDays(d, n) {
    var x = new Date(d.getTime());
    x.setDate(x.getDate() + n);
    return x;
  }
  function addMonths(d, n) {
    var x = new Date(d.getTime());
    x.setMonth(x.getMonth() + n);
    return x;
  }
  function daysBetween(a, b) {
    return Math.round((b.getTime() - a.getTime()) / 86400000);
  }
  function monthLabel(d) {
    var months = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
    return d.getDate() + " " + months[d.getMonth()];
  }

  function move(id, nombre, monto, fecha, tipo, categoria) {
    return { id: id, nombre: nombre, monto: monto, fecha: fecha, tipo: tipo, categoria: categoria || "Otro", cada: tipo === "recurrente" ? "mes" : null, pagado: false };
  }
  function ghost(id, nombre, anual, fecha) {
    return { id: id, nombre: nombre, anual: anual, mensual: Math.round(anual / 12), fecha: fecha, activo: true };
  }

  function seed(id) {
    if (id === "mateo") {
      return {
        nombre: "Mateo",
        rol: "Asalariado",
        saldo: 8600,
        moves: [
          move("m-msi", "Laptop a meses", 1800, "2026-12-03", "recurrente", "Tarjeta"),
          move("m-gym", "Gimnasio", 499, "2026-12-01", "recurrente", "Salidas"),
          move("m-netflix", "Netflix", 199, "2026-12-05", "recurrente", "Suscripciones"),
          move("m-regalo", "Regalos de fin de año", 2400, "2026-12-20", "proximo", "Otro"),
          move("m-nomina", "Nómina", 24000, "2026-12-15", "ingreso", "Ingreso")
        ],
        ghosts: [
          ghost("m-seguro", "Seguro del auto", 14400, "2027-01-20"),
          ghost("m-tenencia", "Tenencia", 3200, "2027-02-18")
        ]
      };
    }
    if (id === "limpio") {
      return { nombre: "Tú", rol: "Cuenta limpia", saldo: 0, moves: [], ghosts: [] };
    }
    return {
      nombre: "Valeria",
      rol: "Freelancer",
      saldo: 1203,
      moves: [
        move("spotify", "Spotify", 299, "2026-11-28", "recurrente", "Suscripciones"),
        move("gym", "Gimnasio", 399, "2026-12-01", "recurrente", "Salidas"),
        move("evento", "Evento", 400, "2026-12-05", "proximo", "Salidas"),
        move("material", "Material", 250, "2026-12-08", "proximo", "Escuela"),
        move("v-ingreso", "Trabajo de fin de semana", 1800, "2026-12-12", "ingreso", "Ingreso")
      ],
      ghosts: [
        ghost("v-seguro", "Seguro del semestre", 1800, "2026-12-18")
      ]
    };
  }

  function blank() {
    return {
      profileId: "valeria",
      books: { valeria: seed("valeria"), mateo: seed("mateo"), limpio: seed("limpio") },
      illusion: { seguro: false, vuelo: false, anual: false },
      scenario: "ninguno",
      horizon: 30,
      camino: "semana",
      banco: false,
      faq: "",
      calcSaldo: 12400,
      calcDebe: 8900
    };
  }

  var data = blank();
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved && saved.books && saved.books.valeria) data = saved;
  } catch (err) {}
  if (!data.banks) {
    data.banks = [
      { id: "bbva", nombre: "BBVA Débito", mask: "•••• 4821", on: true, letra: "BB" },
      { id: "nu", nombre: "Nu Crédito", mask: "•••• 9034", on: true, letra: "Nu" },
      { id: "mp", nombre: "Mercado Pago", mask: "Cuenta digital", on: true, letra: "MP" }
    ];
  }
  Object.keys(data.books).forEach(function (key) {
    if (!data.books[key].cancelled) data.books[key].cancelled = {};
  });

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (err) {}
  }
  function book() { return data.books[data.profileId]; }

  function occurrences(item, days) {
    var end = addDays(TODAY, days);
    var out = [];
    if (item.pagado || item.cancelada) return out;
    if (item.tipo === "ingreso") {
      var di = parse(item.fecha);
      if (di >= TODAY && di <= end) out.push({ id: item.id, nombre: item.nombre, monto: item.monto, fecha: iso(di), tipo: item.tipo, categoria: item.categoria, signo: 1 });
      return out;
    }
    var d = parse(item.fecha);
    var guard = 0;
    while (d < TODAY && item.cada === "mes" && guard < 24) { d = addMonths(d, 1); guard++; }
    guard = 0;
    while (d <= end && guard < 12) {
      if (d >= TODAY) out.push({ id: item.id, nombre: item.nombre, monto: item.monto, fecha: iso(d), tipo: item.tipo, categoria: item.categoria, signo: -1 });
      if (item.cada !== "mes") break;
      d = addMonths(d, 1);
      guard++;
    }
    return out;
  }

  function ghostProvision() {
    var n = 0;
    (book().ghosts || []).forEach(function (g) { if (g.activo) n += g.mensual; });
    return n;
  }

  function upcoming(days) {
    var list = [];
    book().moves.forEach(function (m) { occurrences(m, days).forEach(function (o) { if (o.signo < 0) list.push(o); }); });
    return list;
  }

  function snapshot() {
    var days = data.horizon;
    var outflows = 0;
    upcoming(days).forEach(function (o) { outflows += o.monto; });
    var ghosts = ghostProvision();
    var comprometido = outflows + ghosts;
    var saldo = book().saldo;
    var disponible = saldo - comprometido;
    var safe = Math.round(disponible / days);
    var ceguera = saldo > 0 ? Math.round((comprometido / saldo) * 100) : 0;
    var tone = disponible < 0 ? "bad" : disponible < saldo * 0.15 ? "warn" : "good";
    return { saldo: saldo, comprometido: comprometido, disponible: disponible, safe: safe, days: days, ceguera: ceguera, tone: tone, ghosts: ghosts, outflows: outflows };
  }

  function timeline() {
    var days = data.horizon;
    var points = [];
    var bal = book().saldo;
    var events = [];
    book().moves.forEach(function (m) { occurrences(m, days).forEach(function (o) { events.push(o); }); });
    var impact = null;
    for (var i = 0; i <= days; i++) {
      var day = addDays(TODAY, i);
      var key = iso(day);
      events.forEach(function (ev) {
        if (ev.fecha === key) bal += ev.signo * ev.monto;
      });
      if (i === 0) bal -= ghostProvision();
      points.push({ fecha: key, label: monthLabel(day), saldo: bal });
      if (!impact && bal < 0) impact = { fecha: key, label: monthLabel(day), saldo: bal };
    }
    return { points: points, impact: impact };
  }

  function illusion() {
    var chips = { seguro: 2200, vuelo: 1800, anual: 950 };
    var extra = 0;
    Object.keys(chips).forEach(function (k) { if (data.illusion[k]) extra += chips[k]; });
    var saldo = 12400;
    var comprometido = 8900 + extra;
    var disponible = saldo - comprometido;
    var ceguera = Math.round((comprometido / saldo) * 100);
    var tone = disponible < 0 ? "bad" : disponible < 1500 ? "warn" : "good";
    var covered = Math.max(0, Math.min(100, Math.round((disponible / saldo) * 100)));
    return { saldo: saldo, comprometido: comprometido, disponible: disponible, ceguera: ceguera, tone: tone, covered: covered };
  }

  function scenarioResult() {
    var base = illusion();
    var disponible = base.disponible;
    var note = "Sin cambio extra.";
    if (data.scenario === "ingreso") { disponible -= 3000; note = "El ingreso del próximo mes baja 20%."; }
    if (data.scenario === "msi") { disponible -= 1000; note = "Una compra de $6,000 a 6 meses son $1,000 al mes."; }
    if (data.scenario === "emergencia") { disponible -= 4000; note = "Una emergencia de $4,000 sale hoy del disponible."; }
    var burn = Math.max(1, Math.round(base.comprometido / 30));
    var dias = disponible > 0 ? Math.round(disponible / burn) : 0;
    var tone = disponible < 0 ? "bad" : disponible < 1500 ? "warn" : "good";
    return { disponible: disponible, dias: dias, note: note, tone: tone };
  }

  function listRows() {
    return book().moves.map(function (m) {
      return {
        id: m.id,
        fecha: monthLabel(parse(m.fecha)),
        iso: m.fecha,
        nombre: m.nombre,
        monto: m.monto,
        tipo: m.tipo,
        categoria: m.categoria,
        pagado: !!m.pagado
      };
    });
  }

  function csv() {
    var lines = ["fecha,nombre,monto,tipo,categoria,estado"];
    book().moves.forEach(function (m) {
      lines.push([m.fecha, '"' + m.nombre.replace(/"/g, "") + '"', m.monto, m.tipo, m.categoria, m.pagado ? "pagado" : "pendiente"].join(","));
    });
    return lines.join("\n");
  }

  return {
    todayLabel: monthLabel(TODAY),
    get: function () { return data; },
    book: book,
    snapshot: snapshot,
    timeline: timeline,
    illusion: illusion,
    scenarioResult: scenarioResult,
    listRows: listRows,
    ghosts: function () { return book().ghosts || []; },
    save: save,
    setHorizon: function (n) { data.horizon = n; save(); },
    setCamino: function (id) { data.camino = id; save(); },
    setBanco: function (on) { data.banco = !!on; save(); },
    toggleFaq: function (id) { data.faq = data.faq === id ? "" : id; save(); },
    setCalc: function (saldo, debe) { data.calcSaldo = saldo; data.calcDebe = debe; save(); },
    toggleIllusion: function (key) { data.illusion[key] = !data.illusion[key]; save(); },
    setScenario: function (id) { data.scenario = data.scenario === id ? "ninguno" : id; save(); },
    useProfile: function (id) { data.profileId = id; save(); },
    resetProfile: function () { data.books[data.profileId] = seed(data.profileId); save(); },
    setSaldo: function (n) { book().saldo = Math.max(0, Math.round(n) || 0); save(); },
    addMove: function (item) {
      book().moves.push(move("n" + Date.now(), item.nombre, item.monto, item.fecha, item.tipo, item.categoria));
      save();
    },
    updateMove: function (id, patch) {
      book().moves.forEach(function (m) {
        if (m.id !== id) return;
        if (patch.nombre) m.nombre = patch.nombre;
        if (patch.monto) m.monto = patch.monto;
        if (patch.fecha) m.fecha = patch.fecha;
        if (patch.categoria) m.categoria = patch.categoria;
        if (patch.tipo) { m.tipo = patch.tipo; m.cada = patch.tipo === "recurrente" ? "mes" : null; }
      });
      save();
    },
    removeMove: function (id) {
      var kept = null;
      book().moves = book().moves.filter(function (m) { if (m.id === id) { kept = m; return false; } return true; });
      save();
      return kept;
    },
    restoreMove: function (m) { if (m) { book().moves.push(m); save(); } },
    pay: function (id) {
      book().moves.forEach(function (m) {
        if (m.id === id && !m.pagado && m.tipo !== "ingreso") {
          m.pagado = true;
          book().saldo -= m.monto;
        }
      });
      save();
    },
    postpone: function (id) {
      book().moves.forEach(function (m) { if (m.id === id) m.fecha = iso(addDays(parse(m.fecha), 7)); });
      save();
    },
    toggleGhost: function (id) {
      (book().ghosts || []).forEach(function (g) { if (g.id === id) g.activo = !g.activo; });
      save();
    },
    find: function (id) {
      var found = null;
      book().moves.forEach(function (m) { if (m.id === id) found = m; });
      return found;
    },
    csv: csv,
    nextCharges: function (n) {
      return upcoming(45).slice(0, n || 3).map(function (o) {
        var days = daysBetween(TODAY, parse(o.fecha));
        var rel = days <= 0 ? "Hoy" : days === 1 ? "En 1 día" : "En " + days + " días";
        return { rel: rel, nombre: o.nombre, monto: o.monto };
      });
    },
    cancel: function (id) {
      if (!book().cancelled) book().cancelled = {};
      book().moves.forEach(function (m) { if (m.id === id) m.cancelada = true; });
      (book().ghosts || []).forEach(function (g) { if (g.id === id) { g.cancelada = true; g.activo = false; } });
      book().cancelled[id] = true;
      save();
    },
    undoCancel: function (id) {
      if (!book().cancelled) book().cancelled = {};
      book().moves.forEach(function (m) { if (m.id === id) m.cancelada = false; });
      (book().ghosts || []).forEach(function (g) { if (g.id === id) { g.cancelada = false; g.activo = true; } });
      delete book().cancelled[id];
      save();
    },
    annualSaved: function () {
      var n = 0;
      book().moves.forEach(function (m) { if (m.cancelada && m.tipo !== "ingreso") n += m.monto * 12; });
      (book().ghosts || []).forEach(function (g) { if (g.cancelada) n += g.anual; });
      return n;
    },
    leakMonthly: function () {
      var n = 0;
      book().moves.forEach(function (m) {
        if (m.tipo === "recurrente" && !m.cancelada && !m.pagado) n += m.monto;
      });
      (book().ghosts || []).forEach(function (g) { if (g.activo && !g.cancelada) n += g.mensual; });
      return n;
    },
    banks: function () { return data.banks; },
    activeBanks: function () { return data.banks.filter(function (b) { return b.on; }).length; },
    toggleBank: function (id) {
      data.banks.forEach(function (b) { if (b.id === id) b.on = !b.on; });
      save();
    },
    profileName: function () { return book().nombre; },
    profileRole: function () { return book().rol; }
  };
})();
