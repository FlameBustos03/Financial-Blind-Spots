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
      '<div class="ledger"><section class="panel"><p class="kicker">Ingresos del mes</p>' +
      row("Apoyo familiar", mxn(6500)) + row("Trabajo de fines de semana", mxn(3300)) + row("Total ingresos", mxn(9800), true) +
      '</section><section class="panel"><p class="kicker">Gastos del mes</p>' +
      row("Súper y comida en casa", mxn(1800)) + row("Delivery y comida fuera", mxn(1420)) +
      row("Transporte", mxn(680)) + row("Cafés y conveniencia", mxn(1530)) +
      row("Suscripciones", mxn(747)) + row("Entretenimiento y salidas", mxn(1250)) +
      row("Material escolar", mxn(320)) + row("Compras no planeadas", mxn(850)) +
      row("Total gastos", mxn(8597), true) + row("Disponible aparente", mxn(1203), true) +
      "</section></div>" +
      note("En una versión posterior, cada persona capturaría sus propios movimientos. Aquí usamos este ejemplo para mostrar el análisis.") +
      goBtn("inicio", "Buscar mis puntos ciegos") +
      "</div></div>";

    s.inicio =
      '<p class="kicker">Noviembre 2026</p><h1>Hola, Valeria</h1>' +
      '<div class="metrics">' +
      metric("Ingresos", 9800) + metric("Gastos", 8597) + metric("Disponible", 1203) +
      "</div>" +
      note("Encontramos 5 puntos ciegos en tu mes. No es que no registres tu dinero: es que algunos comportamientos se ven claros solo cuando se juntan.") +
      '<div class="spots">' +
      spot("gastos", "Detección", "Gastos pequeños que no ves", "Cafés y Oxxo suman " + mxn(1530) + " este mes.") +
      spot("suscripciones", "Detección", "Suscripciones poco usadas", mxn(fugaSubs()) + " en servicios que casi no usas.") +
      spot("impulsivas", "Comportamiento", "Compras impulsivas", "+42% frente a octubre. Hay detonantes que se repiten.") +
      spot("habitos", "Comportamiento", "Tu capacidad de ahorro se está reduciendo", "Subieron tus ingresos, pero también el estilo de vida.") +
      spot("futuro", "Predicción", "En dos semanas podrías ir justa de dinero", "El disponible de hoy no cuenta lo que ya viene.") +
      "</div>";

    s.gastos =
      detail("img/paso-02.jpg", "Café, snack y recibos de gastos pequeños",
        '<p class="kicker">Detección · Fuga de dinero</p><h1>Gastos pequeños recurrentes</h1>' +
        "<p>Cada café se siente barato. Juntos ya no lo son. Revisar compra por compra no dejaba ver este acumulado.</p>" +
        '<div class="panel">' + row("Café del campus · 18 × $55", mxn(990)) + row("Oxxo y snacks · 12 × $45", mxn(540)) + row("Total en el mes", mxn(1530), true) + "</div>" +
        bar("Cafés y conveniencia vs. transporte", 1530, 1530) +
        note("Es más de lo que gastaste en transporte ($680) y representa cerca del 18% de tus gastos del mes.") +
        "<p>Si reduces estos gastos a la mitad, serían $765 menos al mes.</p>" +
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
        '<div class="sub-card"><div class="name">iCloud · ' + mxn(49) + ' / mes</div><div class="meta">En uso</div></div>' +
        '<div class="panel">' + row("Posible a recortar", fugaSubs() > 0 ? mxn(fugaSubs()) : "Nada por ahora", true) + "</div>" +
        goBtn("impulsivas", "Ver compras impulsivas", true));

    s.impulsivas =
      detail("img/paso-05.jpg", "Bolsa y entrega de una compra no planeada",
        '<p class="kicker">Comportamiento · Compras no planeadas</p><h1>Compras impulsivas</h1>' +
        "<p>Este mes las compras no planeadas subieron 42% frente a octubre: de $600 a $850. La idea no es solo ver el total, sino qué las detona.</p>" +
        '<div class="panel">' + row("Octubre", mxn(600)) + row("Noviembre", mxn(850), true) + "</div>" +
        bar("Comparación mensual", 850, 850) +
        note("La mayoría ocurrió en fines de semana o después de semanas de entregas y exámenes. Suelen coincidir con promociones, o cuando el saldo se ve holgado.") +
        '<p class="kicker">Ejemplos de este mes</p><div class="panel">' +
        row("Ropa en oferta, sábado por la tarde", mxn(650)) + row("Delivery extra, viernes de desvelo", mxn(200)) + "</div>" +
        "<p>Reconocer el detonante —estrés, fin de semana, una promoción— ayuda a decidir antes de que la compra ya esté hecha.</p>" +
        goBtn("habitos", "Ver hábitos y ahorro", true));

    s.habitos =
      '<p class="kicker">Comportamiento · Ahorro y estilo de vida</p><h1>Lo que está cambiando</h1>' +
      "<p>No solo importa cuánto entra y sale este mes. También cómo se ha ido moviendo tu capacidad de ahorrar.</p>" +
      '<p class="kicker">Lo que lograste apartar</p><div class="panel">' +
      row("Septiembre · solo apoyo familiar", mxn(1600)) + row("Octubre · ya con el trabajo", mxn(1400)) + row("Noviembre · disponible actual", mxn(1203), true) +
      "</div>" +
      bar("Septiembre", 1600, 1600) + bar("Octubre", 1400, 1600) + bar("Noviembre", 1203, 1600) +
      note("En octubre empezaste a trabajar los fines de semana. Tus ingresos subieron $3,300, pero también aumentaron el delivery y las salidas. Es un incremento de estilo de vida fácil de no notar.") +
      "<p>Ganar más no se está traduciendo en ahorrar más. Esa es la señal, más que un gasto suelto.</p>" +
      goBtn("futuro", "Ver visibilidad futura", true);

    s.futuro =
      detail("img/paso-06.jpg", "Alcancía y calendario para mirar las próximas semanas",
        '<p class="kicker">Predicción · Visibilidad a futuro</p><h1>Hoy te alcanza. ¿Y en dos semanas?</h1>' +
        "<p>Tienes " + mxn(1203) + " disponibles. Esa cifra no incluye lo que ya viene ni lo que sueles gastar por hábito.</p>" +
        '<p class="kicker">Compromisos próximos</p><div class="panel">' +
        row("28 nov · Renovación Spotify", mxn(299)) + row("1 dic · Renovación del gimnasio", mxn(399)) +
        row("5 dic · Evento del grupo", mxn(400)) + row("8 dic · Material de finales", mxn(250)) +
        row("Suma de lo que ya viene", mxn(1348), true) + "</div>" +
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
      '<div class="panel">' + spotifyRow + gymRow +
      row("Bajar cafés y conveniencia a la mitad", mxn(765)) +
      row("Tope para delivery no planeado", mxn(407)) +
      row("Oportunidad de este mes", mxn(ahorroMes()), true) + "</div>" +
      note("Si se sostiene un ritmo cercano a esto, el ahorro proyectado a 6 meses es de $12,540. Esa cifra sale de actuar sobre los puntos ciegos, no solo de mirar el saldo de hoy.") +
      '<p class="motto">PIENSA MEJOR. GASTA INTELIGENTE.</p>';

    return s;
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
