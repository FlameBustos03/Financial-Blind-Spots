window.FBSPages = function (state, api) {
  var mxn = api.mxn, esc = api.esc, row = api.row, note = api.note;
  var bar = api.bar, chip = api.chip, goBtn = api.goBtn;
  var fugaSubs = api.fugaSubs, ahorroMes = api.ahorroMes;
  function moves() { return api.baseMoves(); }
  function viene() { return api.vieneTotal(); }
  function shownMoves() {
    var f = state.filtro || "todos";
    return moves().filter(function (it) {
      var pagado = !!it.pagado;
      if (f === "pagados") return pagado;
      if (f === "recurrentes") return it.tipo === "recurrente";
      if (f === "ingresos") return it.tipo === "ingreso";
      if (f === "proximos") return !pagado && it.tipo !== "ingreso";
      if (state.q && it.nombre.toLowerCase().indexOf(String(state.q).toLowerCase()) === -1) return false;
      return true;
    });
  }
  function filterBtn(id, label) {
    return '<button type="button" class="chip' + ((state.filtro || "todos") === id ? " on" : "") + '" data-filtro="' + id + '">' + esc(label) + "</button>";
  }
  function chargeRows() {
    var list = shownMoves();
    if (!list.length) return '<li class="empty">Nada en este filtro.</li>';
    return list.map(function (it) {
      var pagado = !!it.pagado;
      var tag = pagado ? "Pagado" : (it.tipo === "ingreso" ? "Ingreso" : it.tipo === "recurrente" ? "Recurrente" : "Próximo");
      var action = pagado || it.tipo === "ingreso" ? "" : '<button type="button" class="text-link" data-paid="' + esc(it.id) + '">Marcar pagado</button>';
      var tools = '<button type="button" class="text-link" data-act="editar" data-id="' + esc(it.id) + '">Editar</button>' +
        '<button type="button" class="text-link" data-act="posponer" data-id="' + esc(it.id) + '">+7 días</button>' +
        '<button type="button" class="text-link" data-act="borrar" data-id="' + esc(it.id) + '">Eliminar</button>';
      return '<li><span>' + esc(it.fecha) + "</span><strong>" + esc(it.nombre) + '</strong><em class="tag">' + tag + "</em>" + action + tools + '<b class="num">' + (it.tipo === "ingreso" ? "+" : "") + mxn(it.monto) + "</b></li>";
    }).join("");
  }
  function subsPulse() {
    var S = window.FBSStore;
    var strip = S.nextCharges(3).map(function (c) {
      return "<li><span>" + esc(c.rel) + "</span><strong>" + esc(c.nombre) + '</strong><b class="num">' + mxn(c.monto) + "</b></li>";
    }).join("");
    return '<section class="subs-pulse"><ol class="due-strip">' + (strip || "<li>No hay cobros próximos.</li>") + "</ol>" +
      '<div class="saved-banner"><span>Ahorro anual recuperado</span><strong class="num">' + mxn(S.annualSaved()) + " / año</strong></div>" +
      '<div class="leak-kpi"><span>Fugas detectadas</span><strong class="num">' + mxn(S.leakMonthly()) + " / mes</strong></div></section>";
  }
  function subCard(id, nombre, monto, meta, usoKey) {
    var off = !!(window.FBSStore.find(id) && window.FBSStore.find(id).cancelada);
    return '<div class="sub-card' + (off ? " is-off" : "") + '"><div class="name">' + esc(nombre) + " · " + mxn(monto) + ' / mes</div><div class="meta">' + esc(meta) + "</div>" +
      (off ? '<span class="tag ok">Cancelada</span><button type="button" class="text-link" data-act="deshacer-cancel" data-id="' + id + '">Deshacer</button>' : '<div class="chips">' + chip(usoKey, "si", state[usoKey], "Sí la uso") + chip(usoKey, "poco", state[usoKey], "Casi no la uso") + "</div>" + '<button type="button" class="btn-ghost" data-act="cancelar" data-id="' + id + '">Marcar cancelada</button>') +
      "</div>";
  }
  function ghostCards() {
    return window.FBSStore.ghosts().map(function (g) {
      var off = !!g.cancelada;
      return '<div class="sub-card' + (off ? " is-off" : "") + '"><div class="name">' + esc(g.nombre) + " · " + mxn(g.mensual) + ' / mes</div><div class="meta">Gasto anual de ' + mxn(g.anual) + "</div>" +
        (off ? '<span class="tag ok">Cancelada</span><button type="button" class="text-link" data-act="deshacer-cancel" data-id="' + g.id + '">Deshacer</button>' : '<button type="button" class="btn-ghost" data-act="cancelar" data-id="' + g.id + '">Marcar cancelada</button>') +
        "</div>";
    }).join("");
  }
  function bankRow(b) {
    return '<article class="bank"><span class="bank-badge">' + esc(b.letra) + "</span><div><strong>" + esc(b.nombre) + "</strong><em>" + esc(b.mask) + " · Sincronizado hace 2h</em></div>" +
      '<button type="button" class="switch' + (b.on ? " on" : "") + '" data-act="banco-toggle" data-id="' + b.id + '" aria-label="' + esc(b.nombre) + '"></button></article>';
  }
  function commandHead() {
    var S = window.FBSStore;
    var snap = S.snapshot();
    var line = S.timeline();
    var h = S.get().horizon;
    function hz(n) { return '<button type="button" class="chip' + (h === n ? " on" : "") + '" data-act="horizonte" data-n="' + n + '">' + n + " días</button>"; }
    var saldoEdit = state.editingSaldo
      ? '<form class="kpi" data-saldo="1"><span>Saldo hoy</span><input name="saldo-hoy" value="' + S.book().saldo + '"><button class="btn" type="submit">Guardar</button></form>'
      : kpi("Saldo hoy", mxn(snap.saldo), "Toca para cambiarlo", "editar-saldo", "good");
    var kpis = '<div class="kpi-row">' + saldoEdit +
      kpi("Comprometido", mxn(snap.comprometido), "Cobros del horizonte", "", "warn") +
      kpi("Disponible real", mxn(snap.disponible), snap.tone === "bad" ? "El saldo no alcanza" : "Después de lo que ya viene", "", snap.tone) +
      kpi("Gasto seguro hoy", mxn(snap.safe), "Disponible ÷ " + snap.days + " días", "", snap.tone) +
      "</div>";
    var svg = chart(line);
    var impact = line.impact ? '<p class="impact">Día de impacto: ' + line.impact.label + " (" + mxn(line.impact.saldo) + ")</p>" : '<p class="impact good">En este horizonte el saldo no cae bajo cero.</p>';
    var ghosts = S.ghosts().map(function (g) {
      return '<li><span>' + esc(g.nombre) + '</span><b class="num">' + mxn(g.mensual) + '/mes</b><button type="button" class="switch' + (g.activo ? " on" : "") + '" data-act="fantasma" data-id="' + g.id + '" aria-label="Activar ' + esc(g.nombre) + '"></button></li>';
    }).join("") || "<li>Este perfil no tiene gastos anuales.</li>";
    return '<header class="dash-head"><div><p class="kicker">' + esc(S.profileRole()) + " · " + esc(S.todayLabel) + ' <span class="sync-badge"><i></i>' + S.activeBanks() + " cuentas sincronizadas • Demo</span></p><h1>Hola, " + esc(S.profileName()) + "</h1>" +
      "<p class=\"lede\">Hoy tienes " + mxn(snap.saldo) + ", pero ya vienen " + mxn(snap.comprometido) + ". Esto es lo que ese número no dice.</p></div>" +
      '<div class="dash-actions">' + hz(30) + hz(60) + hz(90) +
      '<button type="button" class="btn-ghost" data-act="permitir">¿Me lo puedo permitir?</button>' +
      '<button type="button" class="btn" data-act="nuevo">+ Nuevo registro</button>' +
      '<button type="button" class="btn-ghost eye-toggle" data-act="privacidad">' + (state.privacy ? "Mostrar montos" : "Ocultar montos") + "</button>" +
      '<button type="button" class="btn-ghost" data-act="csv">Exportar CSV</button></div></header>' +
      kpis +
      '<section class="product-panel runway"><p class="kicker">Línea de liquidez</p>' + svg + impact + "</section>" +
      '<section class="product-panel"><p class="kicker">Gastos fantasma</p><ul class="ghost-list">' + ghosts + "</ul></section>";
  }
  function kpi(label, value, hint, act, tone) {
    var click = act ? ' data-act="' + act + '"' : "";
    return '<article class="kpi tone-' + tone + '"' + click + '><span>' + esc(label) + '</span><strong class="num">' + value + "</strong><em>" + esc(hint) + "</em></article>";
  }
  function chart(line) {
    var pts = line.points;
    if (!pts.length) return "";
    var min = 0, max = 1;
    pts.forEach(function (p) { min = Math.min(min, p.saldo); max = Math.max(max, p.saldo); });
    var span = Math.max(1, max - min);
    var d = pts.map(function (p, i) {
      var x = (i / Math.max(1, pts.length - 1)) * 320;
      var y = 90 - ((p.saldo - min) / span) * 80;
      return (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
    }).join(" ");
    return '<svg class="runway-svg" viewBox="0 0 320 100" role="img" aria-label="Saldo proyectado"><path d="' + d + '" fill="none" stroke="#D95D1E" stroke-width="2.5"/></svg>';
  }
  function pages() {
    var s = {};
    s.bienvenida =
      '<div class="hero"><div>' +
      "<h1>Descubre lo que podrías estar pasando por alto.</h1>" +
      '<p class="lede">Una inteligencia financiera que ve más allá de tus números.</p>' +
      '<ol class="steps"><li>1. Detecta fugas de dinero</li><li>2. Entiende tus hábitos</li><li>3. Planifica tu futuro</li></ol>' +
      goBtn("como", "Conoce tus puntos ciegos financieros") +
      note("Esto es un prototipo, no una app terminada. Los datos son un ejemplo para que puedas recorrer la idea y decirnos qué se entiende, qué falta y qué te resultaría útil de verdad. Nada de lo que toques se guarda.") +
      '<p class="motto">PIENSA MEJOR. GASTA INTELIGENTE.</p>' +
      '</div><img class="hero-photo" src="img/paso-01.jpg" alt="Valeria revisa su teléfono con calma"></div>';

    s.como =
      '<div class="split"><img class="scene" src="img/idea-fbs.jpg" alt="Cuaderno, café y teléfono sobre un escritorio claro"><div class="copy">' +
      "<h1>Cómo funciona</h1>" +
      "<p>Esta no es otra app para anotar ingresos y gastos. Buscamos patrones de consumo, fugas de dinero y hábitos que suelen pasar desapercibidos.</p>" +
      note("En esta primera versión tú registras la información de forma voluntaria. No pedimos contraseñas ni acceso a tu banco.") +
      '<ol class="stack"><li>1. Registras ingresos, gastos, suscripciones y compromisos.</li>' +
      "<li>2. El análisis encuentra repeticiones e impacto acumulado que al ver cada compra por separado casi no se nota.</li>" +
      "<li>3. Tú recibes información para decidir con más claridad, no solo un reporte de saldos.</li></ol>" +
      goBtn("registro", "Ver el ejemplo de Valeria") +
      "</div></div>";

    s.registro =
      '<div class="split"><img class="scene" src="img/paso-03.jpg" alt="Registro a mano de ingresos y gastos"><div class="copy">' +
      '<p class="kicker">Ejemplo · Noviembre 2026</p><h1>Datos de Valeria</h1>' +
      '<p class="lede">21 años, estudiante universitaria. Administra su apoyo familiar y lo que gana los fines de semana.</p>' +
      readout("Lo que parece libre", 1203, "Entró más de lo que salió, pero la diferencia es delgada. Casi todo se fue en comida, cafés, salidas y suscripciones.") +
      note("En una versión posterior, cada persona capturaría sus propios movimientos. Aquí usamos este ejemplo para mostrar el análisis.") +
      goBtn("inicio", "Buscar mis puntos ciegos") +
      "</div></div>";

    s.inicio =
      '<div class="home">' + commandHead() +
      '<div class="home-grid">' +
      '<section class="product-panel">' +
      '<div class="panel-top"><span>Tu número de hoy</span><span>Ejemplo</span></div>' +
      readout("Disponible", 1203, "Ya restando lo que se ve. Abajo está lo que ya tiene fecha.") +
      '<div class="peek-track" title="Lo que ya viene pasa el número de hoy"><i style="--w:' + Math.max(8, Math.min(100, Math.round(1203 / Math.max(viene(), 1) * 100))) + '%"></i></div>' +
      '<div class="leak-list">' +
      '<button type="button" class="leak-row" data-go="gastos"><span class="leak-pct">16%</span><span><strong>Cafés y Oxxo</strong><em>$990 y $540. Más que el transporte.</em></span><span class="num">$1,530</span></button>' +
      '<button type="button" class="leak-row" data-go="impulsivas"><span class="leak-pct">9%</span><span><strong>Compras no planeadas</strong><em>42% más que en octubre.</em></span><span class="num">$850</span></button>' +
      '<button type="button" class="leak-row" data-go="suscripciones"><span class="leak-pct">' + (fugaSubs() ? "7%" : "—") + '</span><span><strong>Spotify y gimnasio</strong><em>' + (fugaSubs() ? mxn(fugaSubs()) + " marcados como casi sin uso." : "Los dejaste como servicios que sí usas.") + "</em></span><span class=\"num\">" + mxn(fugaSubs()) + "</span></button>" +
      '<button type="button" class="leak-row" data-go="futuro"><span class="leak-pct">14d</span><span><strong>Ya viene</strong><em>Spotify, gimnasio, evento y material.</em></span><span class="num">' + mxn(viene()) + "</span></button>" +
      "</div></section>" +
      '<div class="home-side">' +
      '<section class="next-step"><p class="kicker">Tu siguiente paso</p><h2>Pausa Spotify</h2>' +
      "<p>Lleva 3 meses sin usarse. Son $299 cada mes, antes de mirar los otros avisos.</p>" +
      goBtn("suscripciones", "Revisarlo") + "</section>" +
      '<section class="product-panel slim"><p class="kicker">Próximos cobros · 14 días</p>' +
      '<label class="field search-field"><span>Buscar</span><input name="buscar" value="' + esc(state.q || "") + '" placeholder="Nombre del cobro"></label><div class="filters">' +
      filterBtn("todos", "Todos") + filterBtn("proximos", "Próximos") + filterBtn("recurrentes", "Recurrentes") + filterBtn("pagados", "Pagados") + filterBtn("ingresos", "Ingresos") +
      "</div><ol class=\"charge-list\">" + chargeRows() + "</ol></section>" +
      '<section class="product-panel slim"><p class="kicker">Viaje fin de semestre</p>' +
      '<p class="panel-num num small">$600</p><p class="panel-why">De $3,000. Ya vas al 20%.</p>' +
      '<div class="meter"><span>Meta</span><i style="--w:20%"></i><b class="num">20%</b></div></section>' +
      '<section class="product-panel slim"><p class="kicker">Si cambias una cosa</p><ul class="whatif-list">' +
      "<li><span>Cafés a la mitad</span><strong class=\"num\">+$765</strong></li>" +
      "<li><span>Pausar Spotify</span><strong class=\"num\">+$299</strong></li>" +
      "<li><span>Pausar el gimnasio</span><strong class=\"num\">+$399</strong></li>" +
      "</ul><p class=\"panel-why\">Este mes. Los cafés a la mitad, en seis meses, son $4,590. El ejemplo no se mueve.</p></section>" +
      "</div></div>" +
      '<section class="findings"><div class="findings-head"><h2>Si quieres el detalle</h2><p>Los cinco avisos siguen aquí. El primero ya está arriba: pausar lo que no se usa.</p></div><div class="spots">' +
      spot("gastos", "Fuga", "Gastos pequeños que no ves", "Cafés y Oxxo suman " + mxn(1530) + " este mes.") +
      spot("suscripciones", "Fuga", "Suscripciones poco usadas", mxn(fugaSubs()) + " en servicios que casi no usas.") +
      spot("impulsivas", "Hábito", "Compras impulsivas", "+42% frente a octubre. Hay detonantes que se repiten.") +
      spot("habitos", "Hábito", "Cada mes apartas menos", "Subieron tus ingresos, pero también el estilo de vida.") +
      spot("futuro", "Futuro", "En dos semanas podrías ir justa", "El disponible de hoy no cuenta lo que ya viene.") +
      "</div></section></div>";

    s.gastos =
      subsPulse() +
      detail("img/paso-02.jpg", "Café, snack y recibos de gastos pequeños",
        '<p class="kicker">Detección · Fuga de dinero</p><h1>Gastos pequeños recurrentes</h1>' +
        "<p>Cada café se siente barato. Juntos ya no lo son.</p>" +
        readout("Cafés y snacks", 1530, "Más que todo tu transporte del mes.") +
        compare("Cafés y snacks", 1530, "Transporte", 680) +
        "<p>Bajarlos a la mitad liberaría " + mxn(765) + " este mes.</p>" +
        goBtn("suscripciones", "Ver suscripciones", true));

    s.suscripciones =
      subsPulse() +
      detail("img/paso-04.jpg", "Lupa sobre un café y audífonos de una suscripción",
        '<p class="kicker">Detección · Pagos recurrentes</p><h1>Suscripciones</h1>' +
        "<p>Detectamos la recurrencia. Tú nos dices si de verdad te sirven: así señalamos las que podrían estar de más.</p>" +
        subCard("spotify", "Spotify", 299, "Sin usar desde hace 3 meses", "usoSpotify") +
        subCard("gym", "Gimnasio", 399, "Fuiste 2 veces este mes", "usoGym") +
        '<div class="sub-card"><div class="name">iCloud</div><div class="meta">Sigue en uso. No entra en el recorte.</div></div>' +
        ghostCards() +
        readout("Podrías dejar de pagar", fugaSubs(), fugaSubs() > 0 ? "Es lo que marcaste como casi sin uso." : "Por ahora no marcaste nada de más.") +
        goBtn("impulsivas", "Ver compras impulsivas", true));

    s.impulsivas =
      detail("img/paso-05.jpg", "Bolsa y entrega de una compra no planeada",
        '<p class="kicker">Comportamiento · Compras no planeadas</p><h1>Compras impulsivas</h1>' +
        readout("Compras no planeadas", 850, "42% más que el mes pasado. El salto importa más que el detalle.") +
        compare("Octubre", 600, "Noviembre", 850) +
        note("Casi todo fue una ropa en oferta, un sábado, y un delivery en un viernes de desvelo. Suele coincidir con el fin de semana, una promoción o una semana pesada.") +
        "<p>Reconocer el detonante —estrés, fin de semana, una promoción— ayuda a decidir antes de que la compra ya esté hecha.</p>" +
        goBtn("habitos", "Ver hábitos y ahorro", true));

    s.habitos =
      '<p class="kicker">Comportamiento · Ahorro y estilo de vida</p><h1>Lo que está cambiando</h1>' +
      "<p>No solo importa cuánto entra y sale este mes. También cómo se ha ido moviendo tu capacidad de ahorrar.</p>" +
      readout("Cada mes apartas menos", 1203, "En septiembre apartabas más. Ganar más no se está volviendo ahorro.") +
      '<div class="compare">' + bar("Septiembre", 1600, 1600) + bar("Octubre", 1400, 1600) + bar("Noviembre", 1203, 1600) + "</div>" +
      note("En octubre empezaste a trabajar los fines de semana. Tus ingresos subieron $3,300, pero también aumentaron el delivery y las salidas. Es un incremento de estilo de vida fácil de no notar.") +
      "<p>Ganar más no se está traduciendo en ahorrar más. Esa es la señal, más que un gasto suelto.</p>" +
      goBtn("futuro", "Ver visibilidad futura", true);

    s.futuro =
      detail("img/paso-06.jpg", "Alcancía y calendario para mirar las próximas semanas",
        '<p class="kicker">Predicción · Visibilidad a futuro</p><h1>Hoy te alcanza. ¿Y en dos semanas?</h1>' +
        '<div class="duo">' +
        readout("Hoy", 1203, "Lo que parece disponible.", 1348) +
        readout("Ya viene", 1348, "Spotify, el gimnasio, el evento del grupo y material de finales.", 1348) +
        "</div>" +
        note("Si tus hábitos se mantienen, hacia el 10 de diciembre podrías quedar justa, antes de que entre el siguiente apoyo familiar.") +
        "<p>La idea es anticipar el desequilibrio antes de que ocurra, no enterarte cuando el saldo ya esté en ceros.</p>" +
        goBtn("oportunidad", "Ver cómo podrías ahorrar " + mxn(ahorroMes())));

    var spotifyRow = state.usoSpotify === "poco"
      ? row("Pausar Spotify hasta que lo uses", mxn(299))
      : row("Spotify · lo dejaste como servicio que sí usas", mxn(0));
    var gymRow = state.usoGym === "poco"
      ? row("Pausar el gimnasio hasta que lo uses", mxn(399))
      : row("Gimnasio · lo dejaste como servicio que sí usas", mxn(0));

    s.configuracion =
      '<p class="kicker">Configuración</p><h1>Cuentas y bancos conectados</h1>' +
      "<p>La ingesta es de solo lectura. Puedes apagar una cuenta o simular un estado de cuenta.</p>" +
      '<div class="bank-list">' + window.FBSStore.banks().map(bankRow).join("") + "</div>" +
      '<button type="button" class="btn" data-act="conectar">+ Conectar cuenta o subir PDF</button>' +
      '<section class="product-panel prefs"><p class="kicker">Preferencias</p><h2>Privacidad de los montos</h2>' +
      "<p>Oculta las cifras cuando miras la pantalla en un lugar público.</p>" +
      '<button type="button" class="btn-ghost" data-act="privacidad">' + (state.privacy ? "Mostrar montos" : "Ocultar montos") + "</button></section>";

    s.oportunidad =
      '<p class="kicker">Para decidir con más claridad</p><h1>Podrías ahorrar ' + mxn(ahorroMes()) + " este mes</h1>" +
      "<p>No es un regaño ni un presupuesto rígido. Es el impacto de los puntos ciegos que ya vimos, junto con lo que tú marcaste en suscripciones.</p>" +
      "<p>Sale de pausar lo que casi no usas, bajar los cafés a la mitad y frenar el delivery que no planeaste.</p>" +
      note("Si ese ritmo se sostiene, en seis meses serían cerca de $12,540. La cifra sale de actuar sobre estos puntos, no de mirar el saldo de hoy.") +
      '<p class="motto">PIENSA MEJOR. GASTA INTELIGENTE.</p>';

    return s;
  }

  function readout(kicker, n, why, max) {
    var meter = "";
    if (max) {
      var pct = Math.max(8, Math.round((n / max) * 100));
      meter = '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div>';
    }
    return '<div class="readout"><p class="kicker">' + esc(kicker) + '</p><p class="readout-num num">' + mxn(n) + '</p>' + meter + '<p class="readout-why">' + esc(why) + "</p></div>";
  }
  function compare(aLabel, a, bLabel, b) {
    var max = Math.max(a, b);
    return '<div class="compare">' + bar(aLabel, a, max) + bar(bLabel, b, max) + "</div>";
  }
  function metric(label, n) {
    return '<div class="metric"><div class="lbl">' + esc(label) + '</div><div class="val num">' + mxn(n) + "</div></div>";
  }
  function spot(id, kicker, title, detail) {
    return '<button type="button" class="spot" data-go="' + id + '"><div class="sk">' + esc(kicker) + '</div><div class="st">' + esc(title) + '</div><div class="sd">' + esc(detail) + "</div></button>";
  }
  function detail(src, alt, html) {
    return '<div class="detail"><img class="scene" src="' + src + '" alt="' + esc(alt) + '"><div class="copy">' + html + "</div></div>";
  }
  return pages();
};
