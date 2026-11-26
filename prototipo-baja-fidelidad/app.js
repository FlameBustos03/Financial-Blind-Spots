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
    homeMore: false,
    help: "",
    cafeCut: 50,
    gastoOpen: false,
    gastoStep: 1,
    gastoCat: "",
    gastoOk: "",
    ejemploMsg: "",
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
    return '<img class="logo-phone" src="img/logo-fbs.jpg" alt="Logotipo de Financial Blind Spots">';
  }

  function scene(src, alt) {
    return '<img class="scene" src="' + src + '" alt="' + escapeHtml(alt) + '">';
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
      scene("img/idea-fbs.jpg", "Cuaderno, café y teléfono sobre un escritorio claro") +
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
      scene("img/paso-03.jpg", "Registro a mano de ingresos y gastos") +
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

    s.inicio = homeInicio();

    s.gastos =
      scene("img/paso-02.jpg", "Café, snack y recibos de gastos pequeños") +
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
      scene("img/paso-04.jpg", "Lupa sobre un café y audífonos de una suscripción") +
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
      scene("img/paso-05.jpg", "Bolsa y entrega de una compra no planeada") +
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
      scene("img/paso-06.jpg", "Alcancía y calendario para mirar las próximas semanas") +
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
      { id: "gastos", label: "Fugas" },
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

  function tip(id, text) {
    var open = state.help === id;
    return (
      '<button type="button" class="home-q" data-help="' +
      id +
      '" aria-label="Qué significa">?</button>' +
      (open ? '<p class="home-tip">' + escapeHtml(text) + "</p>" : "")
    );
  }

  function cafeFrase(pct) {
    var mes = Math.round((1530 * pct) / 100);
    var como = pct === 50 ? "Si bajas cafés a la mitad" : "Si bajas los cafés un " + pct + "%";
    return como + ": +" + mxn(mes) + "/mes, " + mxn(mes * 6) + " en 6 meses";
  }

  function homeInicio() {
    var mas = state.homeMore
      ? '<div class="home-extra">' +
        '<button type="button" class="home-link" data-go="gastos">Cafés y Oxxo: ' + mxn(1530) + " este mes</button>" +
        '<button type="button" class="home-link" data-go="impulsivas">Compras de antojo: +42% frente a octubre</button>' +
        '<button type="button" class="home-link" data-go="habitos">Ganas más, pero apartas menos</button>' +
        '<button type="button" class="home-link" data-go="futuro">En dos semanas puedes quedar justa</button>' +
        "</div>"
      : "";
    var gasto = "";
    if (state.gastoOk) {
      gasto = '<p class="home-ok" role="status">' + escapeHtml(state.gastoOk) + "</p>";
    }
    if (state.gastoOpen && state.gastoStep === 1) {
      gasto +=
        '<form class="home-form" data-gasto="monto"><p>¿Cuánto?</p><input id="gasto-monto" inputmode="decimal" placeholder="Ejemplo: 55" aria-label="Cuánto">' +
        '<button type="submit" class="btn">Siguiente</button></form>';
    } else if (state.gastoOpen) {
      var cats = ["comida", "café", "transporte", "salidas", "suscripciones", "escuela", "otro"];
      gasto +=
        '<div class="home-form"><p>¿En qué?</p><div class="home-cats">' +
        cats
          .map(function (c) {
            return '<button type="button" class="home-cat" data-cat="' + c + '">' + c + "</button>";
          })
          .join("") +
        "</div></div>";
    }
    return (
      '<div class="home">' +
      '<p class="home-hi">Hola, Valeria · Noviembre</p>' +
      '<section class="home-hero"><p class="home-kicker">Tu número de hoy</p>' +
      '<p class="home-big">−' + mxn(145) + "</p>" +
      "<p>Hoy tienes " + mxn(1203) + ", pero ya vienen " + mxn(1348) + " en cobros.</p>" +
      '<p class="home-light">🟡 Cuidado: lo que viene ya no cabe en lo que te queda.</p></section>' +
      '<section class="home-next"><p class="home-kicker">Tu siguiente paso</p>' +
      "<h3>Empieza aquí: pausa Spotify, no lo usas hace 3 meses → +" + mxn(299) + "/mes</h3>" +
      '<button type="button" class="btn" data-go="suscripciones">Revisarlo</button>' +
      '<button type="button" class="home-text" data-more="1">' +
      (state.homeMore ? "Ocultar" : "Ver más") +
      "</button>" +
      mas +
      '<p class="home-plain">Fugas: dinero que se va poquito a poco y casi no se nota. ' +
      tip("fuga", "Una fuga es un gasto chico que se repite y, junto, ya pesa.") +
      "</p></section>" +
      '<p class="home-check">Paso 1 de 3: anota tu primer ingreso ✔️ · Paso 2: tus suscripciones · Paso 3: tu meta</p>' +
      '<button type="button" class="btn-ghost" data-ejemplo="1">Ver con datos de ejemplo</button>' +
      (state.ejemploMsg ? '<p class="home-ok">' + escapeHtml(state.ejemploMsg) + "</p>" : "") +
      '<section><p class="home-kicker">Próximos cobros (14 días)</p><div class="home-strip">' +
      "<span>28 nov · Spotify · " + mxn(299) + "</span>" +
      "<span>1 dic · Gym · " + mxn(399) + "</span>" +
      "<span>5 dic · Evento · " + mxn(400) + "</span>" +
      "<span>8 dic · Material · " + mxn(250) + "</span></div></section>" +
      '<section><p class="home-kicker">🐜 Tus gastos hormiga ' +
      tip("hormiga", "Gastos chiquitos que se repiten, como el café o el Oxxo.") +
      "</p><p><strong>" + mxn(1530) + "</strong>, casi 16% de lo que te entra.</p>" +
      "<p>Café del campus " + mxn(990) + " · Oxxo y snacks " + mxn(540) + "</p>" +
      '<button type="button" class="home-text" data-go="gastos">Ver todo</button></section>' +
      '<section><p class="home-kicker">Meta de ahorro</p>' +
      "<p>Viaje fin de semestre: " + mxn(600) + " de " + mxn(3000) + " ✅ ya vas al 20%</p>" +
      '<div class="home-track"><div class="home-fill" style="width:20%"></div></div></section>' +
      '<section><p class="home-kicker">¿Y si…?</p>' +
      '<label for="cafe-cut">Bajar los cafés</label>' +
      '<input id="cafe-cut" type="range" min="0" max="100" step="10" value="' + state.cafeCut + '" aria-label="Qué tanto bajas los cafés">' +
      '<p id="cafe-out">' + escapeHtml(cafeFrase(state.cafeCut)) + "</p></section>" +
      '<section><p class="home-kicker">Tu semana</p>' +
      "<p>Esta semana tu mayor fuga fue delivery: " + mxn(320) + "</p>" +
      "<p>Esta semana no hubo compras impulsivas 🎉</p></section>" +
      "<details class=\"home-detail\"><summary>Ver detalle</summary>" +
      "<p>Ingresos " + mxn(9800) + " · Gastos " + mxn(8597) + " · Disponible " +
      tip("disponible", "Es lo que sobra de este mes. No incluye lo que todavía vas a pagar.") +
      " " + mxn(1203) + "</p>" +
      "<p>Estilo de vida " +
      tip("estilo", "Estilo de vida: cuando ganas más y gastas más, y el ahorro no sube.") +
      ": tus ingresos subieron y apartas menos.</p></details>" +
      gasto +
      '<button type="button" class="home-fab" data-gasto="abrir">+ Anotar gasto</button>' +
      "</div>"
    );
  }

  document.getElementById("phone").addEventListener("input", function (e) {
    if (!e.target || e.target.id !== "cafe-cut") return;
    state.cafeCut = Number(e.target.value);
    var out = document.getElementById("cafe-out");
    if (out) out.textContent = cafeFrase(state.cafeCut);
  });

  document.getElementById("phone").addEventListener("submit", function (e) {
    var form = e.target.closest("[data-gasto='monto']");
    if (!form) return;
    e.preventDefault();
    var input = document.getElementById("gasto-monto");
    var raw = input ? String(input.value).replace(",", ".").trim() : "";
    var n = Number(raw);
    if (!raw || !isFinite(n) || n <= 0) {
      state.gastoOk = "Escribe un monto, por ejemplo 55.";
      state.gastoOpen = true;
      state.gastoStep = 1;
      render(false);
      return;
    }
    state.gastoMonto = n;
    state.gastoStep = 2;
    state.gastoOk = "";
    render(false);
  });

  document.getElementById("phone").addEventListener("click", function (e) {
    var help = e.target.closest("[data-help]");
    if (help) {
      var id = help.getAttribute("data-help");
      state.help = state.help === id ? "" : id;
      render(false);
      return;
    }
    var more = e.target.closest("[data-more]");
    if (more) {
      state.homeMore = !state.homeMore;
      render(false);
      return;
    }
    var ejemplo = e.target.closest("[data-ejemplo]");
    if (ejemplo) {
      state.ejemploMsg = "Estás viendo los datos de ejemplo de Valeria.";
      render(false);
      return;
    }
    var gastoBtn = e.target.closest("[data-gasto='abrir']");
    if (gastoBtn) {
      state.gastoOpen = true;
      state.gastoStep = 1;
      state.gastoOk = "";
      render(false);
      return;
    }
    var catBtn = e.target.closest("[data-cat]");
    if (catBtn) {
      state.gastoCat = catBtn.getAttribute("data-cat");
      state.gastoOpen = false;
      state.gastoStep = 1;
      state.gastoOk = "Listo. Anotaste " + mxn(state.gastoMonto || 0) + " en " + state.gastoCat + ". Los números de Valeria no cambian: siguen siendo el ejemplo.";
      render(false);
      return;
    }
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
