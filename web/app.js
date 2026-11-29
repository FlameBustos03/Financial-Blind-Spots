(function () {
  "use strict";

  var ORDER = [
    "login", "guia", "bienvenida", "como", "registro", "inicio", "gastos",
    "suscripciones", "impulsivas", "habitos", "futuro", "oportunidad", "configuracion"
  ];

  var APP = {
    inicio: 1, gastos: 1, suscripciones: 1, impulsivas: 1,
    habitos: 1, futuro: 1, oportunidad: 1, configuracion: 1
  };

  var state = {
    screen: "login",
    usoSpotify: "poco",
    usoGym: "poco",
    auth: "entrar",
    authError: "",
    showPass: false,
    draft: {},
    cookies: false,
    cookieNote: "",
    tema: "",
    userEmail: "",
    userName: "",
    menu: false,
    privacy: false,
    extras: [],
    paid: {},
    filtro: "todos",
    simular: false,
    modal: false,
    askReset: false,
    toast: ""
  };
  try { state.cookies = sessionStorage.getItem("fbs-cookies") === "1"; } catch (err) { state.cookies = false; }
  try { state.entered = sessionStorage.getItem("fbs-in") === "1"; } catch (err2) { state.entered = false; }
  state.intro = true;
  try { if (sessionStorage.getItem("fbs-told") === "1") state.intro = false; } catch (err3) { state.intro = true; }
  try {
    var savedUser = JSON.parse(sessionStorage.getItem("fbs-user") || "null");
    if (savedUser) { state.userEmail = savedUser.email || ""; state.userName = savedUser.nombre || ""; }
  } catch (err4) {}
  try {
    var savedData = JSON.parse(sessionStorage.getItem("fbs-data") || "null");
    if (savedData) {
      state.extras = savedData.extras || [];
      state.paid = savedData.paid || {};
      state.privacy = !!savedData.privacy;
    }
  } catch (err5) {}

  function mxn(n) {
    var v = Math.round(Number(n) || 0);
    var sign = v < 0 ? "-" : "";
    return sign + "$" + String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
  function saveData() {
    try {
      sessionStorage.setItem("fbs-data", JSON.stringify({ extras: state.extras, paid: state.paid, privacy: state.privacy }));
    } catch (err) {}
  }
  function initials() {
    var raw = (state.userName || state.userEmail || "Valeria").replace(/@.*/, "");
    var parts = raw.split(/[\s._-]+/).filter(Boolean);
    var a = (parts[0] || "V").charAt(0);
    var b = parts[1] ? parts[1].charAt(0) : "";
    return (a + b).toUpperCase();
  }
  function shortUser() {
    var n = state.userName || state.userEmail || "Valeria";
    return n.length > 22 ? n.slice(0, 20) + "…" : n;
  }
  function baseMoves() { return window.FBSStore.listRows(); }
  function vieneTotal() { return window.FBSStore.snapshot().comprometido; }
  var toastTimer;
  function armToast() {
    if (!state.toast) return;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      state.toast = "";
      state.undo = null;
      var node = document.querySelector(".toast");
      if (node) node.remove();
    }, 2800);
  }
  function fugaSubs() {
    return (state.usoSpotify === "poco" ? 299 : 0) + (state.usoGym === "poco" ? 399 : 0);
  }
  function ahorroMes() { return fugaSubs() + 765 + 407; }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function row(left, right, strong) {
    return '<div class="row' + (strong ? " strong" : "") + '"><span>' + esc(left) + '</span><span class="num">' + esc(right) + "</span></div>";
  }
  function note(text) { return '<div class="note">' + esc(text) + "</div>"; }
  function bar(label, value, max) {
    var pct = Math.max(4, Math.round((value / max) * 100));
    return '<div class="bar-block"><div class="bar-lab"><span>' + esc(label) + '</span><span class="num">' + mxn(value) + '</span></div><div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div></div>';
  }
  function chip(name, value, current, label) {
    return '<button type="button" class="chip' + (current === value ? " on" : "") + '" data-uso="' + name + '" data-value="' + value + '">' + esc(label) + "</button>";
  }
  function goBtn(id, label, ghost) {
    return '<button type="button" class="' + (ghost ? "btn-ghost" : "btn") + '" data-go="' + id + '">' + esc(label) + "</button>";
  }


  function sideButton(id, label, sub) {
    var group = state.screen === "gastos" || state.screen === "suscripciones" || state.screen === "impulsivas" || state.screen === "oportunidad";
    var on = state.screen === id || (id === "gastos" && group) ? " active" : "";
    return '<button type="button" class="' + (sub ? "sub" : "") + on + '" data-go="' + id + '">' + esc(label) + "</button>";
  }

  function subnav() {
    if (state.screen !== "gastos" && state.screen !== "suscripciones" && state.screen !== "impulsivas" && state.screen !== "oportunidad") return "";
    var items = [["gastos", "Gastos"], ["suscripciones", "Suscripciones"], ["impulsivas", "Impulsivas"], ["oportunidad", "Ahorro"]];
    return '<div class="subnav">' + items.map(function (item) {
      return '<button type="button" data-go="' + item[0] + '"' + (state.screen === item[0] ? ' class="on"' : "") + ">" + item[1] + "</button>";
    }).join("") + "</div>";
  }

  function tabOn(id) {
    if (id === "inicio") return state.screen === "inicio";
    if (id === "gastos") return state.screen === "gastos" || state.screen === "suscripciones" || state.screen === "impulsivas" || state.screen === "oportunidad";
    if (id === "habitos") return state.screen === "habitos";
    if (id === "futuro") return state.screen === "futuro";
    return false;
  }

  function appShell(body) {
    var tabs = [["inicio", "Inicio"], ["gastos", "Puntos ciegos"], ["habitos", "Hábitos"], ["futuro", "Futuro"]];
    return '<div class="shell"><aside class="side"><div class="side-head"><img class="side-logo" src="img/logo-fbs.jpg" alt="Logotipo de Financial Blind Spots"><div><span class="side-name">Valeria</span><span class="side-meta">Noviembre 2026</span></div></div><nav aria-label="Secciones">' +
      sideButton("inicio", "Inicio") +
      sideButton("gastos", "Puntos ciegos") +
      sideButton("suscripciones", "Suscripciones", true) +
      sideButton("impulsivas", "Impulsivas", true) +
      sideButton("oportunidad", "Ahorro", true) +
      sideButton("habitos", "Hábitos") +
      sideButton("futuro", "Futuro") +
      sideButton("configuracion", "Cuentas") +
      '</nav><div class="side-foot">' + profileBlock() + '</div></aside><div class="stage"><header class="mob-bar"><button type="button" class="brand" data-go="inicio"><img src="img/logo-fbs.jpg" alt=""><span><strong>Financial Blind Spots</strong><em>Valeria</em></span></button>' + profileBlock() + '</header><main class="page">' +
      subnav() + body + '</main></div><nav class="tabs" aria-label="Secciones">' +
      tabs.map(function (t) {
        return '<button type="button" data-go="' + t[0] + '"' + (tabOn(t[0]) ? ' class="active"' : "") + ">" + t[1] + "</button>";
      }).join("") + "</nav></div>";
  }

  function field(name, label, type, opts) {
    opts = opts || {};
    var eye = state.showPass
      ? '<svg class="eye" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M3 3l18 18"/><path d="M10.6 10.6A3 3 0 0 0 12 15a3 3 0 0 0 2.4-1.2"/><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a18 18 0 0 1-3.2 4.2"/><path d="M6.1 6.1C3.8 7.8 2 12 2 12a18.4 18.4 0 0 0 4.2 5"/></svg>'
      : '<svg class="eye" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
    var extra = opts.reveal
      ? '<button type="button" class="eye-btn" data-reveal="1" aria-label="' + (state.showPass ? "Ocultar" : "Mostrar") + '">' + eye + "</button>"
      : "";
    var autocomplete = opts.auto ? ' autocomplete="' + opts.auto + '"' : "";
    var value = state.draft[name] ? ' value="' + esc(state.draft[name]) + '"' : "";
    var placeholder = opts.placeholder ? ' placeholder="' + esc(opts.placeholder) + '"' : "";
    return '<label class="field"><span>' + esc(label) + '</span>' +
      (opts.reveal ? '<div class="pass">' : "") +
      '<input name="' + name + '" type="' + type + '"' + autocomplete + placeholder + value + (opts.required ? " required" : "") + ">" +
      extra + (opts.reveal ? "</div>" : "") + "</label>";
  }

  function loginForm() {
    var error = state.authError ? '<p class="login-error" role="alert">' + esc(state.authError) + "</p>" : "";
    var passType = state.showPass ? "text" : "password";
    if (state.auth === "recuperar") {
      return '<h2>Recuperar contraseña</h2><p class="login-help">Escribe el correo de tu cuenta y te dejamos un enlace para elegir una nueva contraseña.</p>' +
        '<form data-auth-form="recuperar">' + error +
        field("email", "Correo", "email", { auto: "email", required: true, placeholder: "tu@correo.com" }) +
        '<button type="submit" class="btn">Enviar enlace</button></form>' +
        '<button type="button" class="btn-ghost" data-auth="entrar">Volver a iniciar sesión</button>';
    }
    if (state.auth === "aviso") {
      return '<h2>Revisa tu correo</h2><p class="login-help">Si ese correo está registrado, enviamos un enlace para restablecer la contraseña. En este prototipo el enlace no sale de la página.</p>' +
        '<button type="button" class="btn" data-auth="entrar">Volver a iniciar sesión</button>';
    }
    if (state.auth === "cuenta") {
      return '<h2>Crear cuenta</h2><p class="login-help">Registra tu correo para entrar al recorrido. En esta primera versión no se guarda nada.</p>' +
        '<form data-auth-form="cuenta">' + error +
        field("nombre", "Nombre", "text", { auto: "name", required: true, placeholder: "Tu nombre" }) +
        field("email", "Correo", "email", { auto: "email", required: true, placeholder: "tu@correo.com" }) +
        field("password", "Contraseña", passType, { auto: "new-password", required: true, reveal: true, placeholder: "4 caracteres o más" }) +
        field("password2", "Confirmar contraseña", passType, { auto: "new-password", required: true, placeholder: "Otra vez" }) +
        '<button type="submit" class="btn">Crear cuenta</button></form>';
    }
    return '<h2>Iniciar sesión</h2><p class="login-help">Entra para ver el mes de ejemplo.</p>' +
      '<form data-auth-form="entrar">' + error +
      field("email", "Correo o usuario", "text", { auto: "username", required: true, placeholder: "tu@correo.com" }) +
      field("password", "Contraseña", passType, { auto: "current-password", required: true, reveal: true, placeholder: "4 caracteres o más" }) +
      '<div class="login-row"><label class="check"><input type="checkbox" name="recordar"> Recordarme</label>' +
      '<button type="button" class="text-link" data-auth="recuperar">Olvidé mi contraseña</button></div>' +
      '<button type="submit" class="btn">Entrar</button>' +
      '<button type="button" class="btn-ghost demo-btn" data-act="demo">Probar demo de Valeria sin escribir correo →</button></form>';
  }

  function infoCard(inner) {
    return '<div class="login-panel"><div class="info-card">' + inner + "</div></div>";
  }

  var TEMAS = {
    fugas: ["Puntos ciegos", "Son gastos que casi no ves: el café, la tienda, lo que pagas y no usas. Solos parecen poco. Juntos ya pesan."],
    habitos: ["Hábitos", "No solo importa cuánto sale. También si se repite, y si al ganar más el ahorro no sube."],
    futuro: ["Futuro", "Miramos los cobros que ya vienen, para avisarte antes de que el saldo quede en cero."],
    ahorro: ["Ahorro", "Te muestra qué pasaría si pausas lo que no usas o bajas un gasto que se repite."],
    suscripciones: ["Suscripciones", "Revisas cuáles sigues usando y cuáles puedes pausar. Tú lo decides."],
    compras: ["Compras", "Las compras de antojo se juntan. Aquí ves cuándo aparecen y qué las detona."],
    deteccion: ["Detección", "Juntamos lo que, compra por compra, no se nota."],
    prediccion: ["Predicción", "Anticipamos los cobros de las próximas dos semanas."],
    idea: ["La idea", "Financial Blind Spots ayuda a ver el dinero que se escapa, sin conectar el banco."],
    ejemplo: ["El ejemplo", "Valeria es un caso de muestra. Sus números no son reales y sirven para recorrer la idea."],
    guia: ["Guía", "Primero aceptas las cookies, luego entras, y un aviso te cuenta cómo está armada la página."],
    guarda: ["Qué se guarda", "Nada de lo que escribes. Ni el correo ni la contraseña ni los números."],
    banco: ["El banco", "No pedimos acceso al banco ni contraseñas. Tú anotas lo que quieres."],
    autor: ["El autor", "Hecho por Julian Bustos. Es un prototipo, no la aplicación terminada."],
    funciona: ["Cómo funciona", "Tú anotas lo que entra y lo que sale. Nosotros juntamos lo que no se nota. Tú decides."],
    registro: ["Registro", "En esta versión los datos los capturas tú, a mano."],
    entrar: ["Entrar", "Con cualquier correo y una contraseña de ejemplo entras a ver el recorrido de Valeria."],
    bienvenida: ["Bienvenida", "Después de entrar verás el mes de ejemplo y podrás pasar de una sección a otra."],
    inicio: ["Inicio", "Ahí está el número del mes y los avisos de lo que se está escapando."]
  };

  function leakRow(pct, name, amount, note) {
    return '<div class="leak-row"><span class="leak-pct">' + esc(pct) + '</span><span><strong>' + esc(name) + '</strong><em>' + esc(note) + '</em></span><span class="num">' + esc(amount) + "</span></div>";
  }

  function stageBtn(id, num, title, text) {
    var on = window.FBSStore.get().camino === id ? " on" : "";
    return '<button type="button" class="feat-card stage-btn' + on + '" data-act="camino" data-etapa="' + id + '"><span>' + num + "</span><h3>" + title + "</h3><p>" + text + "</p></button>";
  }
  function stageView() {
    var id = window.FBSStore.get().camino;
    var snap = window.FBSStore.snapshot();
    if (id === "mes") return "<p class=\"kicker\">Mes 1</p><h3>Adiós sorpresas</h3><p>Los cobros del horizonte suman <strong class=\"num\">" + mxn(snap.comprometido) + "</strong>. Ya no aparecen el día del cargo.</p>";
    if (id === "trimestre") return "<p class=\"kicker\">Mes 3</p><h3>Control sin ansiedad</h3><p>Tu gasto seguro al día, con este perfil, es <strong class=\"num\">" + mxn(snap.safe) + "</strong>.</p>";
    return "<p class=\"kicker\">Semana 1</p><h3>Claridad inmediata</h3><p>El índice de ceguera de este perfil es <strong class=\"num\">" + snap.ceguera + "%</strong>. El saldo de hoy es " + mxn(snap.saldo) + ".</p>";
  }
  function bankCompare() {
    var on = window.FBSStore.get().banco;
    var ill = window.FBSStore.illusion();
    return '<div class="product-panel compare-card"><p class="kicker">Cómo funciona</p>' +
      '<button type="button" class="btn' + (on ? "" : " btn-ghost") + '" data-act="banco">' + (on ? "Lo que ves aquí" : "Lo que dice tu banco") + "</button>" +
      (on
        ? "<ol class=\"stack\"><li>01. Registra en segundos.</li><li>02. Detecta puntos ciegos: " + mxn(ill.comprometido) + " ya comprometidos.</li><li>03. Gasto que sí puedes usar hoy: " + mxn(ill.disponible) + ".</li></ol>"
        : "<p class=\"panel-num num\">" + mxn(ill.saldo) + "</p><p>El banco solo muestra este saldo. No dice lo que ya está prometido.</p>") +
      "</div>";
  }
  function scenarioBlock() {
    var cur = window.FBSStore.get().scenario;
    var result = window.FBSStore.scenarioResult();
    function b(id, label) {
      return '<button type="button" class="sim-chip' + (cur === id ? " on" : "") + '" data-act="escenario" data-esc="' + id + '">' + label + "</button>";
    }
    return '<div class="product-panel stress"><p class="kicker">Estrés del mes</p><div class="sim-row">' +
      b("ingreso", "¿Y si mi ingreso baja 20%?") +
      b("msi", "¿Y si compro $6,000 a 6 meses?") +
      b("emergencia", "¿Y si hay una emergencia de $4,000?") +
      "</div><p class=\"panel-num num tone-" + result.tone + "\">" + mxn(result.disponible) + "</p><p>" + result.note + " Colchón: " + result.dias + " días.</p>" +
      '<button type="button" class="btn" data-act="pilar" data-pilar="ejemplo">Probar esto con el mes de Valeria →</button></div>';
  }
  function faqBlock() {
    var store = window.FBSStore.get();
    var qs = [
      ["banco", "¿Tengo que conectar el banco?", "No. Tú anotas lo que quieres. No pedimos usuario ni contraseña del banco."],
      ["datos", "¿Dónde quedan mis números?", "En este navegador. No salen a un servidor. Puedes reiniciar el perfil cuando quieras."],
      ["otro", "¿Por qué no es otro presupuesto?", "Porque el número de hoy esconde lo que ya viene. Aquí el disponible real resta esos cobros."]
    ];
    var list = qs.map(function (q) {
      var open = store.faq === q[0];
      return '<button type="button" class="faq-q" data-act="faq" data-faq="' + q[0] + '">' + q[1] + "</button>" +
        (open ? "<p>" + q[2] + "</p>" : "");
    }).join("");
    var ceguera = store.calcSaldo > 0 ? Math.round((store.calcDebe / store.calcSaldo) * 100) : 0;
    return '<div class="feat-intro"><p class="chapter-index">Preguntas</p><h2>Lo que suele preguntarse.</h2></div>' +
      '<div class="faq-grid"><div class="product-panel">' + list + "</div>" +
      '<form class="product-panel" data-ceguera="1"><p class="kicker">Tu índice, en 10 segundos</p>' +
      '<label class="field"><span>¿Cuánto ves hoy?</span><input name="c-saldo" inputmode="numeric" value="' + store.calcSaldo + '"></label>' +
      '<label class="field"><span>¿Cuánto estimas pagar en 30 días?</span><input name="c-debe" inputmode="numeric" value="' + store.calcDebe + '"></label>' +
      '<button type="submit" class="btn">Calcular</button>' +
      "<p>Índice de ceguera: <strong class=\"num\">" + ceguera + "%</strong></p></form></div>";
  }
  function dossier() {
    return '<div class="story">' +
      '<section class="story-hero" id="producto">' +
      '<div class="story-copy"><p class="chapter-index">Lo que el saldo no dice</p>' +
      "<h2>Deja de preguntarte en qué se te va el dinero.</h2>" +
      "<p>Financial Blind Spots junta lo que, compra por compra, no se nota. Tú registras ingresos, gastos y compromisos. Nadie entra a tu banco.</p>" +
      bankCompare() +
      '<ul class="stat-row">' +
      "<li><strong>$1,530</strong><span>Cafés y Oxxo. Casi 16% del ingreso.</span></li>" +
      "<li><strong>$1,348</strong><span>Cobros con fecha en los próximos 14 días.</span></li>" +
      "<li><strong>$698</strong><span>Spotify y gimnasio, casi sin usarse.</span></li>" +
      "</ul></div>" +
      '<aside class="product-panel" aria-label="Así se ve el mes de ejemplo">' +
      '<div class="panel-top"><span>Valeria · Noviembre</span><span>Ejemplo</span></div>' +
      '<p class="kicker">Hoy tiene</p><p class="panel-num num">$1,203</p>' +
      "<p class=\"panel-why\">Pero ya vienen $1,348. Cada porcentaje es parte del ingreso de $9,800.</p>" +
      '<div class="leak-list">' +
      leakRow("16%", "Cafés y Oxxo", "$1,530", "Más que todo el transporte del mes.") +
      leakRow("9%", "Compras no planeadas", "$850", "42% más que en octubre.") +
      leakRow("7%", "Spotify y gimnasio", "$698", "Tú confirmas si de verdad los usas.") +
      leakRow("7%", "Transporte", "$680", "El punto de comparación, no la fuga.") +
      "</div></aside></section>" +

      '<section class="path-block" id="camino">' +
      '<div class="feat-intro"><p class="chapter-index">De dónde sales a dónde vas</p>' +
      "<h2>Tres marcas. El mismo mes.</h2>" +
      "<p>Primero el número de hoy. Luego la meta que ya empezó. Al final, un solo paso. Cada cifra sale del mes de Valeria.</p></div>" +
      '<div class="path stages">' + stageBtn("semana", "01", "Semana 1", "Claridad inmediata") +
      stageBtn("mes", "02", "Mes 1", "Adiós sorpresas") +
      stageBtn("trimestre", "03", "Mes 3", "Control sin ansiedad") + "</div>" +
      '<div class="product-panel stage-view">' + stageView() + "</div></section>" +

      '<section class="whatif" id="ysi">' +
      '<div class="feat-intro"><p class="chapter-index">Si cambias una cosa</p>' +
      "<h2>¿Y si…?</h2>" +
      "<p>No es un consejo ni se guarda. Es la cuenta del mismo mes, con un cambio a la vez.</p></div>" +
      '<div class="whatif-grid">' +
      '<article class="feat-card"><p>Cafés</p><h3>A la mitad</h3><p class="panel-num num small">+$765</p><p>Este mes. En seis meses, $4,590.</p></article>' +
      '<article class="feat-card"><p>Spotify</p><h3>Pausarlo</h3><p class="panel-num num small">+$299</p><p>Tres meses sin abrirse.</p></article>' +
      '<article class="feat-card"><p>Gimnasio</p><h3>Pausarlo</h3><p class="panel-num num small">+$399</p><p>Dos visitas este mes.</p></article>' +
      "</div>" + scenarioBlock() + "</section>" +

      '<section class="band" id="fugas">' +
      '<div class="band-copy"><p class="chapter-index">Fugas</p><h2>Lo barato, junto, ya no es barato.</h2>' +
      "<p>Bajar los cafés a la mitad liberaría $765 este mes. En seis meses, $4,590. No hace falta conectar nada: hace falta ver el total.</p></div>" +
      '<div class="product-panel slim">' +
      '<div class="meter"><span>Cafés</span><i style="--w:100%"></i><b class="num">$990</b></div>' +
      '<div class="meter"><span>Transporte</span><i style="--w:69%"></i><b class="num">$680</b></div>' +
      '<div class="meter"><span>Oxxo</span><i style="--w:55%"></i><b class="num">$540</b></div>' +
      "</div></section>" +

      '<section class="band flip" id="habitos">' +
      '<div class="band-copy"><p class="chapter-index">Hábitos</p><h2>El ingreso subió. El ahorro no.</h2>' +
      "<p>En octubre empezó a trabajar los fines de semana. Entraron $3,300 más, y también crecieron el delivery y las salidas. Esa es la señal.</p></div>" +
      '<div class="product-panel slim">' +
      '<div class="meter"><span>Septiembre</span><i style="--w:100%"></i><b class="num">$1,600</b></div>' +
      '<div class="meter"><span>Octubre</span><i style="--w:88%"></i><b class="num">$1,400</b></div>' +
      '<div class="meter"><span>Noviembre</span><i style="--w:75%"></i><b class="num">$1,203</b></div>' +
      "</div></section>" +

      '<section class="band" id="futuro">' +
      '<div class="band-copy"><p class="chapter-index">Futuro</p><h2>Hoy alcanza. En dos semanas, no.</h2>' +
      "<p>Los cuatro cobros ya están en el calendario. Sumados pasan lo que hoy parece libre. La idea es verlo antes de que el saldo quede en cero.</p></div>" +
      '<div class="product-panel slim"><ol class="charge-list">' +
      "<li><span>28 nov</span><strong>Spotify</strong><em class=\"tag\">Próximo</em><b class=\"num\">$299</b></li>" +
      "<li><span>1 dic</span><strong>Gimnasio</strong><em class=\"tag\">Próximo</em><b class=\"num\">$399</b></li>" +
      "<li><span>5 dic</span><strong>Evento</strong><em class=\"tag\">Próximo</em><b class=\"num\">$400</b></li>" +
      "<li><span>8 dic</span><strong>Material</strong><em class=\"tag\">Próximo</em><b class=\"num\">$250</b></li>" +
      "<li class=\"charge-sum\"><span>14 días</span><strong>Ya viene</strong><b class=\"num\">$1,348</b></li>" +
      "</ol></div></section>" +

      '<section class="case-strip" id="ejemplo">' +
      "<p class=\"chapter-index\">El mismo mes, cuadrado</p>" +
      "<h2>Valeria, noviembre. Un ejemplo, no una reseña.</h2>" +
      '<ul>' +
      "<li><span>Ingresos</span><strong class=\"num\">$9,800</strong></li>" +
      "<li><span>Gastos</span><strong class=\"num\">$8,597</strong></li>" +
      "<li><span>Disponible</span><strong class=\"num\">$1,203</strong></li>" +
      "<li><span>Ya viene</span><strong class=\"num\">$1,348</strong></li>" +
      "</ul>" +
      "<p>Arriba está la puerta. Con un correo y una contraseña de ejemplo entras a recorrer este mes. Nada de lo que escribas se guarda.</p>" +
      "</section></div>";
  }

  function footLink(label, id) {
    return '<li><button type="button" data-tema="' + id + '">' + esc(label) + "</button></li>";
  }
  function footGroup(title, links) {
    return '<div class="foot-group"><p>' + esc(title) + "</p><ul>" + links + "</ul></div>";
  }

  function footer() {
    return '<section class="story faq-block" id="faq">' + faqBlock() + '</section><footer class="site-footer" id="pie"><div class="footer-top"><div class="footer-brand">' +
      '<p class="footer-links"><button type="button" data-jump="producto">Cómo funciona</button><button type="button" data-jump="camino">El camino</button><button type="button" data-jump="ysi">¿Y si…?</button><button type="button" data-act="privacidad-info">Privacidad, en tu navegador</button><button type="button" data-act="demo">Probar a Valeria</button></p>' +
      '<span class="pig-live pig-live-sm"><img src="img/logo-fbs.jpg" alt="Logotipo de Financial Blind Spots"><i class="pig-coin" aria-hidden="true"></i></span>' +
      "<strong>Financial Blind Spots</strong>" +
      "<p>Hecho por Julian Bustos</p></div>" +
      '<div class="footer-cols">' +
      '<div class="foot-stack">' +
      footGroup("Productos", footLink("Puntos ciegos", "fugas") + footLink("Hábitos", "habitos") + footLink("Futuro", "futuro") + footLink("Ahorro", "ahorro")) +
      footGroup("Extensions", footLink("Suscripciones", "suscripciones") + footLink("Compras", "compras")) +
      footGroup("Models", footLink("Detección", "deteccion") + footLink("Predicción", "prediccion")) +
      "</div><div class=\"foot-stack\">" +
      footGroup("Enterprise", footLink("La idea", "idea") + footLink("El ejemplo", "ejemplo")) +
      footGroup("Programs", footLink("Guía", "guia") + footLink("Ejemplo", "ejemplo")) +
      footGroup("Preguntas frecuentes", footLink("Qué se guarda", "guarda") + footLink("El banco", "banco") + footLink("El autor", "autor")) +
      "</div><div class=\"foot-stack\">" +
      footGroup("Developers", footLink("Cómo funciona", "funciona") + footLink("Registro", "registro")) +
      footGroup("Help", footLink("Guía de inicio", "guia") + footLink("Entrar", "entrar")) +
      "</div><div class=\"foot-stack\">" +
      footGroup("Company", footLink("Bienvenida", "bienvenida") + footLink("Inicio", "inicio")) +
      footGroup("Security", footLink("Sin el banco", "banco") + footLink("Esta versión", "registro")) +
      "</div></div></div>" +
      seguimiento() +
      '<div class="faq-inline"><p>¿Esto guarda lo que escribo? No. ¿Hay que conectar el banco? No. Es un prototipo, no la aplicación terminada.</p></div>' +
      '<p class="footer-end"><span>Español</span></p></footer>';
  }

  function seguimiento() {
    var tema = TEMAS[state.tema];
    if (!tema) return '<section class="follow" id="seguimiento"><p class="chapter-index">Seguimiento</p><h2>Elige un enlace del pie.</h2><p>Preguntas frecuentes, Productos, Help y los demás abren aquí su explicación.</p></section>';
    return '<section class="follow" id="seguimiento"><p class="chapter-index">Seguimiento</p><h2>' + esc(tema[0]) + "</h2><p>" + esc(tema[1]) + "</p></section>";
  }

  function peekWidget() {
    var view = window.FBSStore.illusion();
    var ill = window.FBSStore.get().illusion;
    var tone = view.tone === "bad" ? "¡Tu saldo hoy te está engañando!" : view.tone === "warn" ? "Te deja justo." : "Todavía hay aire.";
    function chip(key, label) {
      return '<button type="button" class="sim-chip' + (ill[key] ? " on" : "") + '" data-act="ilusion" data-key="' + key + '">' + label + "</button>";
    }
    return '<div class="peek" aria-label="Saldo espejismo">' +
      '<div><span>Saldo hoy</span><b class="num">' + mxn(view.saldo) + "</b></div>" +
      '<div><span>Ya comprometido</span><b class="num peek-warn">-' + mxn(view.comprometido) + "</b></div>" +
      '<div><span>Disponible real</span><b class="num tone-' + view.tone + '">' + mxn(view.disponible) + "</b></div>" +
      '<div class="peek-track"><i style="--w:' + Math.max(4, 100 - view.ceguera) + '%"></i></div>' +
      '<p class="peek-index">Índice de ceguera ' + view.ceguera + '% · ' + tone + "</p>" +
      '<div class="sim-row">' +
      chip("seguro", "+ Seguro auto ($2,200)") +
      chip("vuelo", "+ Vuelo / imprevisto ($1,800)") +
      chip("anual", "+ Cobro anual olvidado ($950)") +
      "</div></div>";
  }

  function menuHtml() {
    return '<div class="profile-menu" role="menu">' +
      '<button type="button" data-go="inicio">Ir a mi panel</button>' +
      '<button type="button" data-act="perfil" data-perfil="valeria">Valeria · Freelancer</button>' +
      '<button type="button" data-act="perfil" data-perfil="mateo">Mateo · Asalariado</button>' +
      '<button type="button" data-act="perfil" data-perfil="limpio">Cuenta limpia</button>' +
      '<button type="button" data-act="privacidad"><span>Modo privacidad</span><i class="switch' + (state.privacy ? " on" : "") + '"></i></button>' +
      '<button type="button" data-go="configuracion">Cuentas y bancos</button>' +
      '<button type="button" data-act="pedir-reset">Reiniciar datos del perfil</button>' +
      '<hr>' +
      '<button type="button" class="danger" data-act="salir"><span>Cerrar sesión</span></button>' +
      "</div>";
  }

  function profileBlock() {
    var open = state.menu ? " open" : "";
    return '<div class="profile' + open + '">' +
      '<button type="button" class="profile-btn" data-menu="toggle" aria-expanded="' + (state.menu ? "true" : "false") + '" aria-label="Cuenta">' +
      '<span class="avatar">' + esc(initials()) + "</span>" +
      '<span class="profile-name">' + esc(shortUser()) + "</span>" +
      '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M6 9l6 6 6-6"/></svg></button>' +
      (state.menu ? menuHtml() : "") + "</div>";
  }

  function navAccount() {
    if (!state.entered) return '<button type="button" class="nav-cta" data-act="demo">Ver ejemplo</button>';
    return profileBlock();
  }

  function enterSession(email, nombre, message) {
    state.entered = true;
    state.userEmail = email;
    state.userName = nombre || (email.split("@")[0] || "Valeria");
    state.menu = false;
    state.authError = "";
    state.toast = message || "Sesión iniciada";
    try {
      sessionStorage.setItem("fbs-in", "1");
      sessionStorage.setItem("fbs-user", JSON.stringify({ email: state.userEmail, nombre: state.userName }));
    } catch (err) {}
    try { state.intro = sessionStorage.getItem("fbs-told") !== "1"; } catch (err2) { state.intro = true; }
    go("inicio");
  }

  function logout() {
    state.entered = false;
    state.screen = "login";
    state.userEmail = "";
    state.userName = "";
    state.menu = false;
    state.privacy = false;
    state.modal = false;
    state.toast = "Sesión cerrada correctamente";
    try {
      sessionStorage.removeItem("fbs-in");
      sessionStorage.removeItem("fbs-user");
    } catch (err) {}
    if (location.hash !== "#login") location.hash = "login";
    else render();
  }

  function recordModal() {
    var current = state.editing ? window.FBSStore.find(state.editing) : null;
    var presets = {
      renta: ["Renta", "6500", "Otro"],
      seguro: ["Seguro anual", "1200", "Otro"],
      msi: ["Tarjeta a meses", "900", "Tarjeta"],
      freelance: ["Ingreso freelance", "4000", "Ingreso"],
      suscripcion: ["Suscripción", "199", "Suscripciones"]
    };
    var preset = presets[state.plantilla] || [];
    var nombre = current ? current.nombre : (preset[0] || "");
    var monto = current ? current.monto : (preset[1] || "");
    var fecha = current ? current.fecha : "2026-12-12";
    var cat = current ? current.categoria : (preset[2] || "Otro");
    function opt(label) { return '<option' + (cat === label ? " selected" : "") + ">" + label + "</option>"; }
    return '<div class="modal-lock"><form class="cookie-card" data-record="1">' +
      '<p class="kicker">' + (current ? "Editar" : "Nuevo registro") + "</p><h2>" + (current ? "Cambiar registro" : "Agregar al mes") + "</h2>" +
      '<div class="sim-row">' +
      '<button type="button" class="sim-chip" data-act="plantilla" data-plantilla="renta">Renta</button>' +
      '<button type="button" class="sim-chip" data-act="plantilla" data-plantilla="seguro">Seguro anual</button>' +
      '<button type="button" class="sim-chip" data-act="plantilla" data-plantilla="msi">Tarjeta / MSI</button>' +
      '<button type="button" class="sim-chip" data-act="plantilla" data-plantilla="freelance">Ingreso freelance</button>' +
      '<button type="button" class="sim-chip" data-act="plantilla" data-plantilla="suscripcion">Suscripción</button>' +
      "</div>" +
      '<label class="field"><span>Nombre</span><input name="reg-nombre" required value="' + esc(nombre) + '"></label>' +
      '<label class="field"><span>Monto</span><input name="reg-monto" required inputmode="numeric" value="' + esc(monto) + '"></label>' +
      '<label class="field"><span>Fecha</span><input name="reg-fecha" required type="date" value="' + esc(fecha) + '"></label>' +
      '<label class="field"><span>Categoría</span><select name="reg-cat">' +
      opt("Comida") + opt("Café") + opt("Transporte") + opt("Salidas") + opt("Suscripciones") + opt("Escuela") + opt("Tarjeta") + opt("Ingreso") + opt("Otro") +
      "</select></label>" +
      '<button type="submit" class="btn">Guardar</button>' +
      '<button type="button" class="btn-ghost" data-act="cerrar-modal">Cancelar</button></form></div>';
  }

  function affordModal() {
    var q = state.quote;
    var verdict = "";
    if (q) {
      var snap = window.FBSStore.snapshot();
      var mensual = q.meses > 1 ? Math.round(q.monto / q.meses) : q.monto;
      var despues = snap.disponible - mensual;
      var safe = Math.round(despues / snap.days);
      var tone = despues < 0 ? "Rojo: provoca déficit" : despues < 800 ? "Ámbar: te deja justo" : "Verde: adelante";
      var antes = Math.max(snap.disponible, 1);
      var ancho = Math.max(4, Math.min(100, Math.round((Math.max(despues, 0) / antes) * 100)));
      verdict = '<div class="quote tone-' + (despues < 0 ? "bad" : despues < 800 ? "warn" : "good") + '">' +
        "<p>" + esc(tone) + "</p>" +
        '<div class="impact-compare"><div><span>Antes</span><b class="num">' + mxn(snap.disponible) + '</b></div><div><span>Después</span><b class="num">' + mxn(despues) + "</b></div></div>" +
        '<div class="peek-track impact-track" aria-label="Impacto en tu saldo real"><i style="--w:' + ancho + '%"></i></div>' +
        "<p>Impacto en tu saldo real</p>" +
        "<p>Gasto seguro al día: <strong class=\"num\">" + mxn(safe) + "</strong></p>" +
        '<button type="button" class="btn" data-act="comprometer">Agregarlo a mis compromisos</button></div>';
    }
    return '<div class="modal-lock"><form class="cookie-card" data-afford="1">' +
      '<p class="kicker">¿Me lo puedo permitir?</p><h2>Antes de comprarlo</h2>' +
      '<label class="field"><span>Concepto</span><input name="aq-nombre" value="' + esc(q ? q.nombre : "") + '" placeholder="Tenis nuevos"></label>' +
      '<label class="field"><span>Monto</span><input name="aq-monto" inputmode="numeric" value="' + (q ? q.monto : "") + '" placeholder="2400"></label>' +
      '<label class="field"><span>Cómo se paga</span><select name="aq-meses"><option value="1">Pago único</option><option value="3">3 meses</option><option value="6">6 meses</option><option value="12">12 meses</option></select></label>' +
      '<button type="submit" class="btn">Ver veredicto</button>' + verdict +
      '<button type="button" class="btn-ghost" data-act="cerrar-afford">Cerrar</button></form></div>';
  }

  function paletteModal() {
    var items = [
      ["Cómo funciona", "producto"],
      ["El camino", "camino"],
      ["¿Y si…?", "ysi"],
      ["Preguntas", "faq"]
    ];
    var jumps = '<button type="button" data-go="inicio">Ir al mes</button>' + items.map(function (item) {
      return '<button type="button" data-act="ir" data-id="' + item[1] + '">' + item[0] + "</button>";
    }).join("");
    return '<div class="modal-lock"><div class="cookie-card palette" role="dialog">' +
      '<p class="kicker">⌘K</p><h2>Ir o hacer</h2><div class="profile-menu static">' + jumps +
      '<button type="button" data-act="permitir">¿Me lo puedo permitir?</button>' +
      '<button type="button" data-act="nuevo">Registrar un gasto</button>' +
      '<button type="button" data-act="privacidad">Modo privacidad</button>' +
      '<button type="button" class="danger" data-act="salir">Cerrar sesión</button>' +
      "</div></div></div>";
  }

  function loginShell() {
    var entrarOn = state.auth === "entrar" || state.auth === "recuperar" || state.auth === "aviso" ? " on" : "";
    var cuentaOn = state.auth === "cuenta" ? " on" : "";
    return '<div class="entry"><section class="login" id="entrada">' +
      '<nav class="login-nav" aria-label="Secciones de la página">' +
      '<a class="hero-brand" href="#entrada" data-act="casa"><img src="img/logo-fbs.jpg" alt=""><strong>Financial Blind Spots</strong></a>' +
      '<div class="hero-links">' +
      '<a href="#producto" data-jump="producto">Cómo funciona</a>' +
      '<a href="#camino" data-jump="camino">El camino</a>' +
      '<a href="#ysi" data-jump="ysi">¿Y si…?</a>' +
      '<a href="#faq" data-jump="faq">Preguntas</a>' +
      '<button type="button" class="kbd" data-act="palette">⌘K</button>' +
      navAccount() +
      "</div></nav>" +
      '<div class="login-hero">' +
      '<span class="pig-live"><img class="login-mark" src="img/logo-fbs.jpg" alt="Logotipo de Financial Blind Spots, una alcancía en naranja"><i class="pig-coin" aria-hidden="true"></i></span>' +
      '<p class="login-pill">Sin conectar el banco</p>' +
      '<p class="login-pill beta">Beta privada • Finanzas personales en México</p>' +
      "<h1>Financial Blind Spots</h1>" +
      '<p class="login-lead">El número de <em>hoy</em> no dice lo que ya viene.</p>' +
      '<p class="login-deck">Tú anotas lo que entra y lo que sale. Aquí se junta lo que, compra por compra, no se nota.</p>' +
      peekWidget() +
      '<p class="motto">PIENSA MEJOR. GASTA INTELIGENTE.</p>' +
      '<a class="login-cue" href="#producto" data-jump="producto">Conoce cómo funciona <span aria-hidden="true">→</span></a></div>' +
      '<div class="login-panel"><div class="login-card">' +
      '<div class="login-switch" role="tablist">' +
      '<button type="button" data-auth="entrar" class="' + entrarOn + '">Iniciar sesión</button>' +
      '<button type="button" data-auth="cuenta" class="' + cuentaOn + '">Crear cuenta</button></div>' +
      loginForm() +
      '<p class="login-note">Esto es un prototipo, no una app terminada. Cualquier correo y contraseña de ejemplo te dejan entrar. Nada de lo que escribas se guarda.</p>' +
      '<p class="trust"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg> Sin conectar el banco</p>' +
      '</div></div>' +
      '<ul class="login-proofs">' +
      '<li><button type="button" data-act="pilar" data-pilar="registras"><strong>Tú registras</strong><span>Nadie entra a tu banco.</span></button></li>' +
      '<li><button type="button" data-act="pilar" data-pilar="ejemplo"><strong>Un ejemplo</strong><span>El mes de Valeria ya está armado.</span></button></li>' +
      '<li><button type="button" data-act="pilar" data-pilar="paso"><strong>Un paso</strong><span>Pausar lo que no usas.</span></button></li>' +
      "</ul></section>" + dossier() + footer() + "</div>";
  }

  function cookieWall() {
    var note = state.cookieNote ? '<p class="login-error" role="alert">' + esc(state.cookieNote) + "</p>" : "";
    return '<section class="cookie-wall"><img class="login-mark" src="img/logo-fbs.jpg" alt="Logotipo de Financial Blind Spots">' +
      '<p class="chapter-index">Antes de entrar</p><h1>Cookies de esta sesión</h1>' +
      "<p>Esta página guarda solo que aceptaste seguir. Sirve para no volver a preguntarte mientras la tengas abierta. No guarda tu correo, tu contraseña ni los números del ejemplo.</p>" +
      note +
      '<div class="cookie-actions"><button type="button" class="btn" data-cookie="aceptar">Aceptar</button>' +
      '<button type="button" class="btn-ghost" data-cookie="rechazar">Rechazar</button></div></section>';
  }

  function guideShell() {
    return '<div class="gate"><header class="top"><button type="button" class="brand" data-go="guia"><img src="img/logo-fbs.jpg" alt="Logotipo de Financial Blind Spots"><span><strong>Financial Blind Spots</strong><em>Bienvenida</em></span></button></header>' +
      '<main class="page guide"><p class="chapter-index">Para empezar</p><h1>Así se recorre esta página.</h1>' +
      "<p class=\"lede\">Es un ejemplo ya armado. No tienes que capturar tus propios datos.</p>" +
      '<ol class="guide-steps"><li><span>01</span><p>Primero ves la idea: qué busca Financial Blind Spots y cómo funciona.</p></li>' +
      "<li><span>02</span><p>Después, el mes de Valeria: sus números, sus puntos ciegos y lo que podría ahorrar.</p></li>" +
      "<li><span>03</span><p>Cuando entres a los números, el menú de la izquierda te lleva a cada parte.</p></li></ol>" +
      '<button type="button" class="btn" data-go="bienvenida">Ver el prototipo</button></main></div>';
  }

  function gateShell(body) {
    return '<div class="gate"><header class="top"><button type="button" class="brand" data-go="bienvenida"><img src="img/logo-fbs.jpg" alt="Logotipo de Financial Blind Spots, una alcancía en naranja"><span><strong>Financial Blind Spots</strong><em>Prototipo web</em></span></button></header><main class="page">' + body + "</main></div>";
  }

  function floats() {
    var html = "";
    if (!state.cookies) {
      html += '<div class="cookie-lock"><aside class="cookie-card" role="dialog" aria-modal="true" aria-labelledby="cookie-title">' +
        '<p class="kicker">Cookies</p><h2 id="cookie-title">Aviso de esta sesión</h2>' +
        "<p>Esta visita solo recuerda que aceptaste seguir. No guarda tu correo, tu contraseña ni los números del ejemplo.</p>" +
        "<p>El aviso se queda hasta que aceptes.</p>" +
        '<button type="button" class="btn" data-cookie="aceptar">Aceptar</button></aside></div>';
    } else if (state.entered && state.intro) {
      html += '<aside class="float-note" role="dialog" aria-label="Sobre la app"><p><strong>Sobre esta app.</strong> Vas a ver el ejemplo de Valeria. El menú de la izquierda cambia de sección. Nada de lo que toques se guarda.</p>' +
        '<button type="button" class="btn" data-intro="1">Entendido</button></aside>';
    }
    if (state.modal) html += recordModal();
    if (state.afford) html += affordModal();
    if (state.palette) html += paletteModal();
    if (state.connect) {
      html += '<div class="modal-lock"><div class="cookie-card" role="dialog"><p class="kicker">Ingesta</p><h2>Conectar cuenta o subir PDF</h2>' +
        '<button type="button" class="choice' + (state.connectMode === "banco" ? " on" : "") + '" data-act="modo-conexion" data-modo="banco"><strong>Conexión bancaria automática</strong><span>Solo lectura vía Open Banking</span></button>' +
        '<button type="button" class="choice' + (state.connectMode === "pdf" ? " on" : "") + '" data-act="modo-conexion" data-modo="pdf"><strong>Subir estado de cuenta en PDF</strong><span>Sin contraseñas</span></button>' +
        (state.connectMode === "pdf" ? '<button type="button" class="dropzone" data-act="procesar-pdf">Suelta el PDF aquí, o tócalo para simular la carga</button>' : "") +
        '<button type="button" class="btn-ghost" data-act="cerrar-conectar">Cerrar</button></div></div>';
    }
    if (state.privacyInfo) {
      html += '<div class="modal-lock"><div class="cookie-card" role="dialog"><p class="kicker">Privacidad</p><h2>100% en tu navegador</h2>' +
        "<p>Financial Blind Spots no pide el usuario ni la contraseña del banco. Lo que anotas se queda en este navegador. Cerrar sesión olvida quién entró, no borra el ejemplo hasta que reinicies el perfil.</p>" +
        '<button type="button" class="btn" data-act="privacidad-info">Entendido</button></div></div>';
    }
    if (state.askReset) {
      html += '<div class="modal-lock"><div class="cookie-card" role="dialog" aria-modal="true">' +
        "<h2>Reiniciar datos de ejemplo</h2><p>Vuelves al mes inicial de Valeria. Los registros que agregaste se quitan.</p>" +
        '<button type="button" class="btn" data-act="reiniciar-si">Reiniciar</button>' +
        '<button type="button" class="btn-ghost" data-act="reiniciar-no">Cancelar</button></div></div>';
    }
    if (state.toast) html += '<div class="toast" role="status"><span>' + esc(state.toast) + "</span>" +
      (state.undo ? '<button type="button" data-act="deshacer">Deshacer</button>' : "") + "</div>";
    return html;
  }

  function lockCookies() {
    document.body.classList.toggle("cookies-locked", !state.cookies);
    if (!state.cookies) {
      var accept = document.querySelector("[data-cookie='aceptar']");
      if (accept) accept.focus();
    }
    if (state.privacy) document.body.classList.add("is-private");
    markNav();
    armToast();
  }

  function render(scroll) {
    var kept = window.scrollY;
    var root = document.getElementById("app");
    if (state.screen === "guia") {
      document.documentElement.className = "";
      document.body.className = "is-gate";
      document.title = "Bienvenida — Financial Blind Spots";
      root.innerHTML = guideShell() + floats();
      window.scrollTo(0, 0);
      lockCookies();
      return;
    }
    if (!state.entered || state.screen === "login") {
      document.documentElement.className = "is-entry";
      document.body.className = "is-login";
      document.title = "Iniciar sesión — Financial Blind Spots";
      root.innerHTML = loginShell() + floats();
      window.scrollTo(0, scroll === false ? kept : 0);
      lockCookies();
      return;
    }
    document.documentElement.className = "";
    document.title = "Financial Blind Spots";
    var body = window.FBSPages(state, { mxn: mxn, esc: esc, row: row, note: note, bar: bar, chip: chip, goBtn: goBtn, fugaSubs: fugaSubs, ahorroMes: ahorroMes, vieneTotal: vieneTotal, baseMoves: baseMoves })[state.screen];
    var app = !!APP[state.screen];
    document.body.className = app ? "is-app" : "is-gate";
    root.innerHTML = (app ? appShell(body) : gateShell(body)) + floats();
    if (scroll !== false) window.scrollTo(0, 0);
    lockCookies();
  }

  function go(id) {
    if (!state.entered && id !== "login") id = "login";
    if (ORDER.indexOf(id) === -1) return;
    state.screen = id;
    if (location.hash !== "#" + id) {
      location.hash = id;
      return;
    }
    render();
  }

  function authValue(form, name) {
    var input = form.querySelector('[name="' + name + '"]');
    return input ? String(input.value || "").trim() : "";
  }

  function submitAuth(form) {
    var mode = form.getAttribute("data-auth-form");
    var email = authValue(form, "email");
    var password = authValue(form, "password");
    state.authError = "";
    state.draft = {
      email: email,
      password: password,
      nombre: authValue(form, "nombre"),
      password2: authValue(form, "password2")
    };
    if (mode === "recuperar") {
      if (email.indexOf("@") === -1 || email.length < 5) {
        state.authError = "Escribe un correo válido para enviarte el enlace.";
        state.auth = "recuperar";
        render(false);
        return;
      }
      state.auth = "aviso";
      render(false);
      return;
    }
    if (email.length < 3) {
      state.authError = mode === "cuenta" ? "Escribe un correo para crear la cuenta." : "Escribe tu correo o usuario.";
      render(false);
      return;
    }
    if (password.length < 4) {
      state.authError = "La contraseña necesita al menos 4 caracteres.";
      render(false);
      return;
    }
    if (mode === "cuenta") {
      if (authValue(form, "nombre").length < 2) {
        state.authError = "Escribe tu nombre.";
        render(false);
        return;
      }
      if (password !== authValue(form, "password2")) {
        state.authError = "Las contraseñas no coinciden.";
        render(false);
        return;
      }
    }
    enterSession(email, mode === "cuenta" ? authValue(form, "nombre") : state.draft.nombre, "Sesión iniciada");
  }

  window.addEventListener("hashchange", function () {
    var id = (location.hash || "#login").slice(1);
    if (ORDER.indexOf(id) === -1) id = "login";
    go(id);
  });

  document.getElementById("app").addEventListener("submit", function (e) {
    var ceguera = e.target.closest("form[data-ceguera]");
    if (ceguera) {
      e.preventDefault();
      window.FBSStore.setCalc(parseInt(ceguera.querySelector("[name=c-saldo]").value, 10) || 0, parseInt(ceguera.querySelector("[name=c-debe]").value, 10) || 0);
      state.toast = "Índice actualizado";
      render(false);
      return;
    }
    var afford = e.target.closest("form[data-afford]");
    if (afford) {
      e.preventDefault();
      state.quote = {
        nombre: (afford.querySelector("[name=aq-nombre]").value || "Compra").trim(),
        monto: parseInt(String(afford.querySelector("[name=aq-monto]").value || "").replace(/[^\d]/g, ""), 10) || 0,
        meses: parseInt(afford.querySelector("[name=aq-meses]").value, 10) || 1
      };
      render(false);
      return;
    }
    var saldoForm = e.target.closest("form[data-saldo]");
    if (saldoForm) {
      e.preventDefault();
      window.FBSStore.setSaldo(saldoForm.querySelector("[name=saldo-hoy]").value);
      state.editingSaldo = false;
      state.toast = "Saldo actualizado";
      render(false);
      return;
    }
    var record = e.target.closest("form[data-record]");
    if (record) {
      e.preventDefault();
      var nombre = (record.querySelector('[name="reg-nombre"]').value || "").trim();
      var monto = parseInt(String(record.querySelector('[name="reg-monto"]').value || "").replace(/[^\d]/g, ""), 10);
      var fecha = (record.querySelector('[name="reg-fecha"]').value || "").trim();
      var cat = record.querySelector('[name="reg-cat"]').value;
      if (!nombre || !monto || !fecha) return;
      var tipo = cat === "Suscripciones" ? "recurrente" : cat === "Ingreso" ? "ingreso" : "proximo";
      var fechaIso = /^\d{4}-\d{2}-\d{2}$/.test(fecha) ? fecha : "2026-12-12";
      if (state.editing) {
        window.FBSStore.updateMove(state.editing, { nombre: nombre, monto: monto, fecha: fechaIso, categoria: cat, tipo: tipo });
        state.editing = null;
        state.toast = "Registro actualizado";
      } else {
        window.FBSStore.addMove({ nombre: nombre, monto: monto, fecha: fechaIso, tipo: tipo, categoria: cat });
        state.toast = "Registro agregado";
      }
      state.modal = false;
      state.plantilla = "";
      render(false);
      return;
    }
    var form = e.target.closest("form");
    if (!form || !form.getAttribute("data-auth-form")) return;
    e.preventDefault();
    submitAuth(form);
  });

  document.addEventListener("keydown", function (e) {
    if (!state.cookies) {
      if (e.key === "Escape" || e.key === "Tab") {
        e.preventDefault();
        var accept = document.querySelector("[data-cookie='aceptar']");
        if (accept) accept.focus();
      }
      return;
    }
    if ((e.metaKey || e.ctrlKey) && (e.key === "k" || e.key === "K")) {
      e.preventDefault();
      state.palette = !state.palette;
      render(false);
      return;
    }
    if (e.key === "Escape" && (state.palette || state.modal || state.afford || state.privacyInfo)) {
      state.palette = false;
      state.modal = false;
      state.afford = false;
      state.privacyInfo = false;
      state.editing = null;
      render(false);
    }
  });

  document.getElementById("app").addEventListener("input", function (e) {
    if (e.target && e.target.name === "buscar") {
      state.q = e.target.value;
      var caret = e.target.selectionStart;
      render(false);
      var again = document.querySelector("[name=buscar]");
      if (again) {
        again.focus();
        if (again.setSelectionRange) again.setSelectionRange(caret, caret);
      }
    }
  });

  document.getElementById("app").addEventListener("click", function (e) {
    var act = e.target.closest("[data-act]");
    if (act) {
      var kind = act.getAttribute("data-act");
      if (kind === "demo") {
        enterSession("valeria@ejemplo.com", "Valeria", "Entraste con el ejemplo de Valeria");
        return;
      }
      if (kind === "simular") {
        state.simular = !state.simular;
        render(false);
        return;
      }
      if (kind === "ilusion") {
        window.FBSStore.toggleIllusion(act.getAttribute("data-key"));
        render(false);
        return;
      }
      if (kind === "perfil") {
        window.FBSStore.useProfile(act.getAttribute("data-perfil"));
        state.menu = false;
        state.toast = "Ahora ves el perfil de " + window.FBSStore.profileName();
        render(false);
        return;
      }
      if (kind === "horizonte") {
        window.FBSStore.setHorizon(Number(act.getAttribute("data-n")));
        render(false);
        return;
      }
      if (kind === "fantasma") {
        window.FBSStore.toggleGhost(act.getAttribute("data-id"));
        state.toast = "El disponible real cambió";
        render(false);
        return;
      }
      if (kind === "camino") { window.FBSStore.setCamino(act.getAttribute("data-etapa")); render(false); return; }
      if (kind === "banco") { window.FBSStore.setBanco(!window.FBSStore.get().banco); render(false); return; }
      if (kind === "escenario") { window.FBSStore.setScenario(act.getAttribute("data-esc")); render(false); return; }
      if (kind === "faq") { window.FBSStore.toggleFaq(act.getAttribute("data-faq")); render(false); return; }
      if (kind === "palette") { state.palette = !state.palette; state.menu = false; render(false); return; }
      if (kind === "ir") {
        var targetId = act.getAttribute("data-id");
        state.palette = false;
        state.screen = "login";
        if (location.hash !== "#login") location.hash = "login";
        else render();
        setTimeout(function () {
          var el = document.getElementById(targetId);
          if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 50);
        return;
      }
      if (kind === "permitir") { state.afford = true; state.palette = false; render(false); return; }
      if (kind === "cerrar-afford") { state.afford = false; render(false); return; }
      if (kind === "privacidad-info") { state.privacyInfo = !state.privacyInfo; render(false); return; }
      if (kind === "cancelar") {
        window.FBSStore.cancel(act.getAttribute("data-id"));
        state.toast = "Suscripción cancelada";
        render(false);
        return;
      }
      if (kind === "deshacer-cancel") {
        window.FBSStore.undoCancel(act.getAttribute("data-id"));
        state.toast = "Cancelación deshecha";
        render(false);
        return;
      }
      if (kind === "banco-toggle") {
        window.FBSStore.toggleBank(act.getAttribute("data-id"));
        state.toast = "Cuenta actualizada";
        render(false);
        return;
      }
      if (kind === "conectar") { state.connect = true; state.connectMode = "banco"; render(false); return; }
      if (kind === "cerrar-conectar") { state.connect = false; render(false); return; }
      if (kind === "modo-conexion") { state.connectMode = act.getAttribute("data-modo"); render(false); return; }
      if (kind === "procesar-pdf") { state.connect = false; state.toast = "Estado de cuenta procesado (Demo)"; render(false); return; }
      if (kind === "casa") {
        if (state.entered) go("inicio");
        else { var home = document.getElementById("entrada"); if (home) home.scrollIntoView({ behavior: "smooth" }); }
        return;
      }
      if (kind === "pilar") {
        var pilar = act.getAttribute("data-pilar");
        if (pilar === "ejemplo") { enterSession("valeria@ejemplo.com", "Valeria", "Entraste con el ejemplo de Valeria"); return; }
        if (pilar === "paso") { var paso = document.getElementById("camino"); if (paso) paso.scrollIntoView({ behavior: "smooth" }); return; }
        var card = document.querySelector(".login-card");
        if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      if (kind === "comprometer" && state.quote) {
        var quote = state.quote;
        var mensual = quote.meses > 1 ? Math.round(quote.monto / quote.meses) : quote.monto;
        window.FBSStore.addMove({
          nombre: quote.nombre,
          monto: mensual,
          fecha: "2026-12-10",
          tipo: quote.meses > 1 ? "recurrente" : "proximo",
          categoria: "Otro"
        });
        state.afford = false;
        state.quote = null;
        state.toast = "Compromiso agregado";
        if (!state.entered) enterSession("valeria@ejemplo.com", "Valeria", "Compromiso agregado al mes de Valeria");
        else render(false);
        return;
      }
      if (kind === "csv") {
        var blob = new Blob([window.FBSStore.csv()], { type: "text/csv" });
        var link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "financial-blind-spots.csv";
        link.click();
        state.toast = "Resumen descargado";
        render(false);
        return;
      }
      if (kind === "posponer") {
        window.FBSStore.postpone(act.getAttribute("data-id"));
        state.toast = "Cobro pospuesto 7 días";
        render(false);
        return;
      }
      if (kind === "editar") {
        state.editing = act.getAttribute("data-id");
        state.modal = true;
        render(false);
        return;
      }
      if (kind === "borrar") {
        state.undo = window.FBSStore.removeMove(act.getAttribute("data-id"));
        state.toast = "Registro eliminado";
        render(false);
        return;
      }
      if (kind === "deshacer") {
        window.FBSStore.restoreMove(state.undo);
        state.undo = null;
        state.toast = "Registro restaurado";
        render(false);
        return;
      }
      if (kind === "editar-saldo") { state.editingSaldo = true; render(false); return; }
      if (kind === "guardar-saldo") {
        var inputSaldo = document.querySelector("[name=saldo-hoy]");
        window.FBSStore.setSaldo(inputSaldo ? inputSaldo.value : 0);
        state.editingSaldo = false;
        state.toast = "Saldo actualizado";
        render(false);
        return;
      }
      if (kind === "plantilla") {
        state.plantilla = act.getAttribute("data-plantilla");
        render(false);
        return;
      }
      if (kind === "salir") { logout(); return; }
      if (kind === "privacidad") {
        state.privacy = !state.privacy;
        state.menu = false;
        state.toast = state.privacy ? "Montos ocultos" : "Montos visibles";
        saveData();
        render(false);
        return;
      }
      if (kind === "pedir-reset") { state.menu = false; state.askReset = true; render(false); return; }
      if (kind === "reiniciar-no") { state.askReset = false; render(false); return; }
      if (kind === "reiniciar-si") {
        window.FBSStore.resetProfile();
        state.usoSpotify = "poco";
        state.usoGym = "poco";
        state.filtro = "todos";
        state.askReset = false;
        state.toast = "Datos del perfil restaurados";
        render(false);
        return;
      }
      if (kind === "nuevo") { state.modal = true; state.menu = false; render(false); return; }
      if (kind === "cerrar-modal") { state.modal = false; render(false); return; }
    }
    var paid = e.target.closest("[data-paid]");
    if (paid) {
      window.FBSStore.pay(paid.getAttribute("data-paid"));
      state.toast = "Marcado como pagado";
      render(false);
      return;
    }
    var filtro = e.target.closest("[data-filtro]");
    if (filtro) {
      state.filtro = filtro.getAttribute("data-filtro");
      render(false);
      return;
    }
    var menuBtn = e.target.closest("[data-menu]");
    if (menuBtn) {
      state.menu = !state.menu;
      render(false);
      return;
    }
    if (state.menu && !e.target.closest(".profile")) {
      state.menu = false;
      render(false);
    }
    var jump = e.target.closest("[data-jump]");
    if (jump) {
      var spot = document.getElementById(jump.getAttribute("data-jump"));
      if (spot && spot.scrollIntoView) {
        e.preventDefault();
        spot.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }
    var temaBtn = e.target.closest("[data-tema]");
    if (temaBtn) {
      state.tema = temaBtn.getAttribute("data-tema");
      render(false);
      var box = document.getElementById("seguimiento");
      if (box && box.scrollIntoView) box.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    var intro = e.target.closest("[data-intro]");
    if (intro) {
      state.intro = false;
      try { sessionStorage.setItem("fbs-told", "1"); } catch (err) {}
      render(false);
      return;
    }
    var cookie = e.target.closest("[data-cookie]");
    if (cookie) {
      if (cookie.getAttribute("data-cookie") === "aceptar") {
        state.cookies = true;
        state.cookieNote = "";
        try { sessionStorage.setItem("fbs-cookies", "1"); } catch (err) {}
        if (!state.entered) state.screen = "login";
        render();
      }
      return;
    }
    var reveal = e.target.closest("[data-reveal]");
    if (reveal) {
      state.showPass = !state.showPass;
      render(false);
      return;
    }
    var auth = e.target.closest("[data-auth]");
    if (auth) {
      state.auth = auth.getAttribute("data-auth");
      state.authError = "";
      state.showPass = false;
      state.draft = {};
      render(false);
      return;
    }
    var target = e.target.closest("[data-go], [data-uso]");
    if (!target) return;
    if (target.getAttribute("data-uso")) {
      var key = target.getAttribute("data-uso");
      if (key === "usoSpotify" || key === "usoGym") {
        state[key] = target.getAttribute("data-value");
        render(false);
      }
      return;
    }
    state.menu = false;
    go(target.getAttribute("data-go"));
  });

  function markNav() {
    var nav = document.querySelector(".login-nav");
    if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 6);
    var links = document.querySelectorAll(".hero-links a[data-jump]");
    var current = "";
    for (var i = 0; i < links.length; i++) {
      var id = links[i].getAttribute("data-jump");
      var el = document.getElementById(id);
      if (!el || id === "ejemplo") continue;
      if (el.getBoundingClientRect().top < 150) current = id;
    }
    for (var j = 0; j < links.length; j++) {
      links[j].classList.toggle("is-on", links[j].getAttribute("data-jump") === current);
    }
  }
  window.addEventListener("scroll", markNav, { passive: true });

  var start = (location.hash || "#login").slice(1);
  if (!state.entered) start = "login";
  state.screen = ORDER.indexOf(start) === -1 ? "login" : start;
  if (location.hash !== "#" + state.screen) location.hash = state.screen;
  else render();
})();
