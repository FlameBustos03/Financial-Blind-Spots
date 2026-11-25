window.FBSPages = function (state, api) {
  var mxn = api.mxn, esc = api.esc, row = api.row, note = api.note;
  var bar = api.bar, chip = api.chip, goBtn = api.goBtn;
  var fugaSubs = api.fugaSubs, ahorroMes = api.ahorroMes;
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
      '<div class="dash"><header class="dash-head"><div><p class="kicker">Noviembre 2026</p><h1>Hola, Valeria</h1></div></header>' +
      '<section class="figure-panel">' + readout("Te queda este mes", 1203, "Es la cifra que se ve tranquila. Al lado está lo que esa cifra no cuenta.") + "</section>" +
      '<section class="findings"><div class="findings-head"><h2>Cinco puntos ciegos</h2><p>No es que no registres tu dinero: es que algunos comportamientos se ven claros solo cuando se juntan.</p></div><div class="spots">' +
      spot("gastos", "Detección", "Gastos pequeños que no ves", "Cafés y Oxxo suman " + mxn(1530) + " este mes.") +
      spot("suscripciones", "Detección", "Suscripciones poco usadas", mxn(fugaSubs()) + " en servicios que casi no usas.") +
      spot("impulsivas", "Comportamiento", "Compras impulsivas", "+42% frente a octubre. Hay detonantes que se repiten.") +
      spot("habitos", "Comportamiento", "Tu capacidad de ahorro se está reduciendo", "Subieron tus ingresos, pero también el estilo de vida.") +
      spot("futuro", "Predicción", "En dos semanas podrías ir justa de dinero", "El disponible de hoy no cuenta lo que ya viene.") +
      "</div></section></div>";

    s.gastos =
      detail("img/paso-02.jpg", "Café, snack y recibos de gastos pequeños",
        '<p class="kicker">Detección · Fuga de dinero</p><h1>Gastos pequeños recurrentes</h1>' +
        "<p>Cada café se siente barato. Juntos ya no lo son.</p>" +
        readout("Cafés y snacks", 1530, "Más que todo tu transporte del mes.") +
        compare("Cafés y snacks", 1530, "Transporte", 680) +
        "<p>Bajarlos a la mitad liberaría " + mxn(765) + " este mes.</p>" +
        goBtn("suscripciones", "Ver suscripciones", true));

    s.suscripciones =
      detail("img/paso-04.jpg", "Lupa sobre un café y audífonos de una suscripción",
        '<p class="kicker">Detección · Pagos recurrentes</p><h1>Suscripciones</h1>' +
        "<p>Detectamos la recurrencia. Tú nos dices si de verdad te sirven: así señalamos las que podrían estar de más.</p>" +
        '<div class="sub-card"><div class="name">Spotify · ' + mxn(299) + ' / mes</div><div class="meta">Sin usar desde hace 3 meses</div><div class="chips">' +
        chip("usoSpotify", "si", state.usoSpotify, "Sí la uso") + chip("usoSpotify", "poco", state.usoSpotify, "Casi no la uso") +
        "</div></div>" +
        '<div class="sub-card"><div class="name">Gimnasio · ' + mxn(399) + ' / mes</div><div class="meta">Fuiste 2 veces este mes</div><div class="chips">' +
        chip("usoGym", "si", state.usoGym, "Sí la uso") + chip("usoGym", "poco", state.usoGym, "Casi no la uso") +
        "</div></div>" +
        '<div class="sub-card"><div class="name">iCloud</div><div class="meta">Sigue en uso. No entra en el recorte.</div></div>' +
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
