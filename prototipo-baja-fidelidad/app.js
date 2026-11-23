(function () {
  "use strict";

  var ORDER = [
    "bienvenida",
    "como",
    "registro",
    "inicio",
    "gastos",
    "suscripciones",
    "impulsivas",
    "habitos",
    "futuro",
    "oportunidad",
  ];

  var LABELS = {
    bienvenida: "Siguiente",
    como: "Siguiente",
    registro: "Siguiente",
    inicio: "Siguiente",
    gastos: "Siguiente",
    suscripciones: "Siguiente",
    impulsivas: "Siguiente",
    habitos: "Siguiente",
    futuro: "Siguiente",
    oportunidad: "Fin del recorrido",
  };

  var state = {
    screen: "bienvenida",
    usoSpotify: "poco",
    usoGym: "poco",
  };

  function mxn(n) {
    return "$" + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function fugaSubs() {
    return (state.usoSpotify === "poco" ? 299 : 0) + (state.usoGym === "poco" ? 399 : 0);
  }

  function ahorroMes() {
    return fugaSubs() + 765 + 407;
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function row(left, right, strong) {
    return (
      '<div class="row' +
      (strong ? " strong" : "") +
      '"><span>' +
      escapeHtml(left) +
      "</span><span>" +
      escapeHtml(right) +
      "</span></div>"
    );
  }

  function note(text) {
    return '<div class="note">' + escapeHtml(text) + "</div>";
  }

  function bar(label, value, max) {
    var pct = Math.max(4, Math.round((value / max) * 100));
    return (
      '<div class="bar-block"><div class="bar-lab"><span>' +
      escapeHtml(label) +
      "</span><span>" +
      mxn(value) +
      '</span></div><div class="bar-track"><div class="bar-fill" style="width:' +
      pct +
      '%"></div></div></div>'
    );
  }

  function piggy() {
    return (
      '<div class="piggy-wrap" aria-hidden="true"><svg width="52" height="52" viewBox="0 0 64 64">' +
      '<ellipse cx="32" cy="36" rx="20" ry="15" fill="none" stroke="currentColor" stroke-width="2"/>' +
      '<circle cx="22" cy="18" r="6" fill="none" stroke="#b8613a" stroke-width="2"/>' +
      '<ellipse cx="50" cy="36" rx="6" ry="5" fill="none" stroke="currentColor" stroke-width="2"/>' +
      '<circle cx="26" cy="32" r="1.6" fill="currentColor"/>' +
      '<line x1="24" y1="28" x2="38" y2="28" stroke="currentColor" stroke-width="1.5"/>' +
      '<line x1="22" y1="50" x2="22" y2="56" stroke="currentColor" stroke-width="2"/>' +
      '<line x1="40" y1="50" x2="40" y2="56" stroke="currentColor" stroke-width="2"/>' +
      "</svg></div>"
    );
  }

  function chip(name, value, current, label) {
    var on = current === value ? " on" : "";
    return (
      '<button type="button" class="chip' +
      on +
      '" data-uso="' +
      name +
      '" data-value="' +
      value +
      '">' +
      escapeHtml(label) +
      "</button>"
    );
  }

  function screens() {
    var s = {};

    s.bienvenida =
      '<div class="center">' +
      piggy() +
      '<div class="brand">FINANCIAL BLIND SPOTS</div>' +
      "<h3>Descubre lo que podrías estar pasando por alto.</h3>" +
      "<p>Una inteligencia financiera que ve más allá de tus números.</p>" +
      '<div class="stack"><div>1. Detecta fugas de dinero</div><div>2. Entiende tus hábitos</div><div>3. Planifica tu futuro</div></div>' +
      '<button type="button" class="btn" data-go="como">Conoce tus puntos ciegos financieros</button>' +
      '<div class="footer-line">PIENSA MEJOR. GASTA INTELIGENTE.</div>' +
      "</div>";

    s.como =
      "<h3>Cómo funciona</h3>" +
      "<p>Esta no es otra app para anotar ingresos y gastos. Buscamos patrones de consumo, fugas de dinero y hábitos que suelen pasar desapercibidos.</p>" +
      note("En esta primera versión tú registras la información de forma voluntaria. No pedimos contraseñas ni acceso a tu banco.") +
      '<div class="stack">' +
      "<div>1. Registras ingresos, gastos, suscripciones y compromisos.</div>" +
      "<div>2. El análisis encuentra repeticiones e impacto acumulado que al ver cada compra por separado casi no se nota.</div>" +
      "<div>3. Tú recibes información para decidir con más claridad, no solo un reporte de saldos.</div>" +
      "</div>" +
      '<button type="button" class="btn" data-go="registro">Ver el ejemplo de Valeria</button>';

    s.registro =
      '<div class="kicker">Ejemplo · Noviembre 2026</div>' +
      "<h3>Datos de Valeria</h3>" +
      "<p>21 años, estudiante universitaria. Administra su apoyo familiar y lo que gana los fines de semana.</p>" +
      '<div class="kicker" style="margin-top:12px">Ingresos del mes</div>' +
      row("Apoyo familiar", mxn(6500)) +
      row("Trabajo de fines de semana", mxn(3300)) +
      row("Total ingresos", mxn(9800), true) +
      '<div class="kicker" style="margin-top:16px">Gastos del mes</div>' +
      row("Súper y comida en casa", mxn(1800)) +
      row("Delivery y comida fuera", mxn(1420)) +
      row("Transporte", mxn(680)) +
      row("Cafés y conveniencia", mxn(1530)) +
      row("Suscripciones", mxn(747)) +
      row("Entretenimiento y salidas", mxn(1250)) +
      row("Material escolar", mxn(320)) +
      row("Compras no planeadas", mxn(850)) +
      row("Total gastos", mxn(8597), true) +
      row("Disponible aparente", mxn(1203), true) +
      note("En una versión posterior, cada persona capturaría sus propios movimientos. Aquí usamos este ejemplo para mostrar el análisis.") +
      '<button type="button" class="btn" data-go="inicio">Buscar mis puntos ciegos</button>';

    function spot(go, kicker, title, detail) {
      return (
        '<button type="button" class="spot" data-go="' +
        go +
        '"><div class="sk">' +
        escapeHtml(kicker) +
        '</div><div class="st">' +
        escapeHtml(title) +
        '</div><div class="sd">' +
        escapeHtml(detail) +
        "</div></button>"
      );
    }

    s.inicio =
      '<div class="kicker">Noviembre 2026</div>' +
      "<h3>Hola, Valeria</h3>" +
      '<div class="metrics">' +
      '<div class="metric"><div class="lbl">Ingresos</div><div class="val">' +
      mxn(9800) +
      '</div></div><div class="metric"><div class="lbl">Gastos</div><div class="val">' +
      mxn(8597) +
      '</div></div><div class="metric"><div class="lbl">Disponible</div><div class="val">' +
      mxn(1203) +
      "</div></div></div>" +
      note("Encontramos 5 puntos ciegos en tu mes. No es que no registres tu dinero: es que algunos comportamientos se ven claros solo cuando se juntan.") +
      spot("gastos", "Detección", "Gastos pequeños que no ves", "Cafés y Oxxo suman " + mxn(1530) + " este mes.") +
      spot("suscripciones", "Detección", "Suscripciones poco usadas", mxn(fugaSubs()) + " en servicios que casi no usas.") +
      spot("impulsivas", "Comportamiento", "Compras impulsivas", "+42% frente a octubre. Hay detonantes que se repiten.") +
      spot("habitos", "Comportamiento", "Tu capacidad de ahorro se está reduciendo", "Subieron tus ingresos, pero también el estilo de vida.") +
      spot("futuro", "Predicción", "En dos semanas podrías ir justa de dinero", "El disponible de hoy no cuenta lo que ya viene.");

    s.gastos =
      '<div class="kicker">Detección · Fuga de dinero</div>' +
      "<h3>Gastos pequeños recurrentes</h3>" +
      "<p>Cada café se siente barato. Juntos ya no lo son. Revisar compra por compra no dejaba ver este acumulado.</p>" +
      row("Café del campus · 18 × $55", mxn(990)) +
      row("Oxxo y snacks · 12 × $45", mxn(540)) +
      row("Total en el mes", mxn(1530), true) +
      bar("Cafés y conveniencia vs. transporte", 1530, 1530) +
      note("Es más de lo que gastaste en transporte ($680) y representa cerca del 18% de tus gastos del mes.") +
      "<p>Si reduces estos gastos a la mitad, serían $765 menos al mes.</p>" +
      '<button type="button" class="btn-ghost" data-go="suscripciones">Ver suscripciones</button>';

    s.suscripciones =
      '<div class="kicker">Detección · Pagos recurrentes</div>' +
      "<h3>Suscripciones</h3>" +
      "<p>Detectamos la recurrencia. Tú nos dices si de verdad te sirven: así señalamos las que podrían estar de más.</p>" +
      '<div class="sub-card"><div class="name">Spotify · ' +
      mxn(299) +
      " / mes</div><div class=\"meta\">Sin usar desde hace 3 meses</div>" +
      '<div class="chips">' +
      chip("usoSpotify", "si", state.usoSpotify, "Sí la uso") +
      chip("usoSpotify", "poco", state.usoSpotify, "Casi no la uso") +
      "</div></div>" +
      '<div class="sub-card"><div class="name">Gimnasio · ' +
      mxn(399) +
      " / mes</div><div class=\"meta\">Fuiste 2 veces este mes</div>" +
      '<div class="chips">' +
      chip("usoGym", "si", state.usoGym, "Sí la uso") +
      chip("usoGym", "poco", state.usoGym, "Casi no la uso") +
      "</div></div>" +
      '<div class="sub-card"><div class="name">iCloud · ' +
      mxn(49) +
      ' / mes</div><div class="meta">En uso</div></div>' +
      row("Posible a recortar", fugaSubs() > 0 ? mxn(fugaSubs()) : "Nada por ahora", true) +
      '<button type="button" class="btn-ghost" data-go="impulsivas">Ver compras impulsivas</button>';

    s.impulsivas =
      '<div class="kicker">Comportamiento · Compras no planeadas</div>' +
      "<h3>Compras impulsivas</h3>" +
      "<p>Este mes las compras no planeadas subieron 42% frente a octubre: de $600 a $850. La idea no es solo ver el total, sino qué las detona.</p>" +
      row("Octubre", mxn(600)) +
      row("Noviembre", mxn(850), true) +
      bar("Comparación mensual", 850, 850) +
      note("La mayoría ocurrió en fines de semana o después de semanas de entregas y exámenes. Suelen coincidir con promociones, o cuando el saldo se ve holgado.") +
      '<div class="kicker">Ejemplos de este mes</div>' +
      row("Ropa en oferta, sábado por la tarde", mxn(650)) +
      row("Delivery extra, viernes de desvelo", mxn(200)) +
      "<p>Reconocer el detonante —estrés, fin de semana, una promoción— ayuda a decidir antes de que la compra ya esté hecha.</p>" +
      '<button type="button" class="btn-ghost" data-go="habitos">Ver hábitos y ahorro</button>';

    s.habitos =
      '<div class="kicker">Comportamiento · Ahorro y estilo de vida</div>' +
      "<h3>Lo que está cambiando</h3>" +
      "<p>No solo importa cuánto entra y sale este mes. También cómo se ha ido moviendo tu capacidad de ahorrar.</p>" +
      '<div class="kicker">Lo que lograste apartar</div>' +
      row("Septiembre · solo apoyo familiar", mxn(1600)) +
      row("Octubre · ya con el trabajo", mxn(1400)) +
      row("Noviembre · disponible actual", mxn(1203), true) +
      bar("Septiembre", 1600, 1600) +
      bar("Octubre", 1400, 1600) +
      bar("Noviembre", 1203, 1600) +
      note("En octubre empezaste a trabajar los fines de semana. Tus ingresos subieron $3,300, pero también aumentaron el delivery y las salidas. Es un incremento de estilo de vida fácil de no notar.") +
      "<p>Ganar más no se está traduciendo en ahorrar más. Esa es la señal, más que un gasto suelto.</p>" +
      '<button type="button" class="btn-ghost" data-go="futuro">Ver visibilidad futura</button>';

    s.futuro =
      '<div class="kicker">Predicción · Visibilidad a futuro</div>' +
      "<h3>Hoy te alcanza. ¿Y en dos semanas?</h3>" +
      "<p>Tienes " +
      mxn(1203) +
      " disponibles. Esa cifra no incluye lo que ya viene ni lo que sueles gastar por hábito.</p>" +
      '<div class="kicker">Compromisos próximos</div>' +
      row("28 nov · Renovación Spotify", mxn(299)) +
      row("1 dic · Renovación del gimnasio", mxn(399)) +
      row("5 dic · Evento del grupo", mxn(400)) +
      row("8 dic · Material de finales", mxn(250)) +
      row("Suma de lo que ya viene", mxn(1348), true) +
      note("Si tus hábitos se mantienen, hacia el 10 de diciembre podrías quedar justa, antes de que entre el siguiente apoyo familiar.") +
      "<p>La idea es anticipar el desequilibrio antes de que ocurra, no enterarte cuando el saldo ya esté en ceros.</p>" +
      '<button type="button" class="btn" data-go="oportunidad">Ver cómo podrías ahorrar ' +
      mxn(ahorroMes()) +
      "</button>";

    var spotifyRow =
      state.usoSpotify === "poco"
        ? row("Pausar Spotify hasta que lo uses", mxn(299))
        : row("Spotify · lo dejaste como servicio que sí usas", mxn(0));
    var gymRow =
      state.usoGym === "poco"
        ? row("Pausar el gimnasio hasta que lo uses", mxn(399))
        : row("Gimnasio · lo dejaste como servicio que sí usas", mxn(0));

    s.oportunidad =
      '<div class="kicker">Para decidir con más claridad</div>' +
      "<h3>Podrías ahorrar " +
      mxn(ahorroMes()) +
      " este mes</h3>" +
      "<p>No es un regaño ni un presupuesto rígido. Es el impacto de los puntos ciegos que ya vimos, junto con lo que tú marcaste en suscripciones.</p>" +
      spotifyRow +
      gymRow +
      row("Bajar cafés y conveniencia a la mitad", mxn(765)) +
      row("Tope para delivery no planeado", mxn(407)) +
      row("Oportunidad de este mes", mxn(ahorroMes()), true) +
      note("Si se sostiene un ritmo cercano a esto, el ahorro proyectado a 6 meses es de $12,540. Esa cifra sale de actuar sobre los puntos ciegos, no solo de mirar el saldo de hoy.") +
      '<div class="footer-line">PIENSA MEJOR. GASTA INTELIGENTE.</div>';

    return s;
  }

  var SHOW_TABS = {
    inicio: true,
    gastos: true,
    suscripciones: true,
    impulsivas: true,
    habitos: true,
    futuro: true,
    oportunidad: true,
  };

  function tabActive(id) {
    if (id === "inicio") return state.screen === "inicio";
    if (id === "gastos") {
      return (
        state.screen === "gastos" ||
        state.screen === "suscripciones" ||
        state.screen === "impulsivas" ||
        state.screen === "oportunidad"
      );
    }
    if (id === "habitos") return state.screen === "habitos";
    if (id === "futuro") return state.screen === "futuro";
    return false;
  }

  function renderTabs() {
    var bar = document.getElementById("tabbar");
    if (!SHOW_TABS[state.screen]) {
      bar.hidden = true;
      bar.innerHTML = "";
      return;
    }
    bar.hidden = false;
    var items = [
      { id: "inicio", label: "Inicio" },
      { id: "gastos", label: "Puntos ciegos" },
      { id: "habitos", label: "Hábitos" },
      { id: "futuro", label: "Futuro" },
    ];
    bar.innerHTML = items
      .map(function (item) {
        return (
          '<button type="button" class="' +
          (tabActive(item.id) ? "active" : "") +
          '" data-go="' +
          item.id +
          '">' +
          item.label +
          "</button>"
        );
      })
      .join("");
  }

  function go(id) {
    if (ORDER.indexOf(id) === -1) return;
    state.screen = id;
    render();
    var phone = document.getElementById("phone");
    if (phone && phone.scrollIntoView) {
      var rect = phone.getBoundingClientRect();
      if (rect.top < 0 || rect.bottom > window.innerHeight) {
        phone.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }
  }

  function render(animate) {
    var html = screens()[state.screen];
    var screenEl = document.getElementById("screen");
    screenEl.innerHTML = html;
    if (animate !== false) {
      screenEl.classList.remove("is-in");
      void screenEl.offsetWidth;
      screenEl.classList.add("is-in");
      screenEl.scrollTop = 0;
    }
    renderTabs();
    var jump = document.getElementById("jump");
    if (jump.value !== state.screen) jump.value = state.screen;
    var idx = ORDER.indexOf(state.screen);
    var prev = document.getElementById("prev");
    var next = document.getElementById("next");
    prev.disabled = idx <= 0;
    next.disabled = idx >= ORDER.length - 1;
    next.textContent = idx >= ORDER.length - 1 ? "Fin del recorrido" : "Siguiente";
    var meta = document.getElementById("dock-meta");
    if (meta) meta.textContent = idx + 1 + " / " + ORDER.length;
  }

  document.getElementById("jump").addEventListener("change", function (e) {
    go(e.target.value);
  });
  document.getElementById("prev").addEventListener("click", function () {
    var idx = ORDER.indexOf(state.screen);
    if (idx > 0) go(ORDER[idx - 1]);
  });
  document.getElementById("next").addEventListener("click", function () {
    var idx = ORDER.indexOf(state.screen);
    if (idx < ORDER.length - 1) go(ORDER[idx + 1]);
  });

  document.getElementById("phone").addEventListener("click", function (e) {
    var target = e.target.closest("[data-go], [data-uso]");
    if (!target) return;
    if (target.getAttribute("data-uso")) {
      var key = target.getAttribute("data-uso");
      var value = target.getAttribute("data-value");
      if (key === "usoSpotify" || key === "usoGym") {
        state[key] = value;
        render(false);
      }
      return;
    }
    var dest = target.getAttribute("data-go");
    if (dest) go(dest);
  });

  render();
})();
