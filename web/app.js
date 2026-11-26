(function () {
  "use strict";

  var ORDER = [
    "login", "guia", "bienvenida", "como", "registro", "inicio", "gastos",
    "suscripciones", "impulsivas", "habitos", "futuro", "oportunidad"
  ];

  var APP = {
    inicio: 1, gastos: 1, suscripciones: 1, impulsivas: 1,
    habitos: 1, futuro: 1, oportunidad: 1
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
    tema: ""
  };
  try { state.cookies = sessionStorage.getItem("fbs-cookies") === "1"; } catch (err) { state.cookies = false; }
  try { state.entered = sessionStorage.getItem("fbs-in") === "1"; } catch (err2) { state.entered = false; }
  state.intro = true;
  try { if (sessionStorage.getItem("fbs-told") === "1") state.intro = false; } catch (err3) { state.intro = true; }

  function mxn(n) {
    return "$" + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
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
      '</nav></aside><div class="stage"><header class="mob-bar"><button type="button" class="brand" data-go="inicio"><img src="img/logo-fbs.jpg" alt=""><span><strong>Financial Blind Spots</strong><em>Valeria</em></span></button></header><main class="page">' +
      subnav() + body + '</main></div><nav class="tabs" aria-label="Secciones">' +
      tabs.map(function (t) {
        return '<button type="button" data-go="' + t[0] + '"' + (tabOn(t[0]) ? ' class="active"' : "") + ">" + t[1] + "</button>";
      }).join("") + "</nav></div>";
  }

  function field(name, label, type, opts) {
    opts = opts || {};
    var extra = opts.reveal
      ? '<button type="button" data-reveal="1">' + (state.showPass ? "Ocultar" : "Mostrar") + "</button>"
      : "";
    var autocomplete = opts.auto ? ' autocomplete="' + opts.auto + '"' : "";
    var value = state.draft[name] ? ' value="' + esc(state.draft[name]) + '"' : "";
    return '<label class="field"><span>' + esc(label) + '</span>' +
      (opts.reveal ? '<div class="pass">' : "") +
      '<input name="' + name + '" type="' + type + '"' + autocomplete + value + (opts.required ? " required" : "") + ">" +
      extra + (opts.reveal ? "</div>" : "") + "</label>";
  }

  function loginForm() {
    var error = state.authError ? '<p class="login-error" role="alert">' + esc(state.authError) + "</p>" : "";
    var passType = state.showPass ? "text" : "password";
    if (state.auth === "recuperar") {
      return '<h2>Recuperar contraseña</h2><p class="login-help">Escribe el correo de tu cuenta y te dejamos un enlace para elegir una nueva contraseña.</p>' +
        '<form data-auth-form="recuperar">' + error +
        field("email", "Correo", "email", { auto: "email", required: true }) +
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
        field("nombre", "Nombre", "text", { auto: "name", required: true }) +
        field("email", "Correo", "email", { auto: "email", required: true }) +
        field("password", "Contraseña", passType, { auto: "new-password", required: true, reveal: true }) +
        field("password2", "Confirmar contraseña", passType, { auto: "new-password", required: true }) +
        '<button type="submit" class="btn">Crear cuenta</button></form>';
    }
    return '<h2>Iniciar sesión</h2><p class="login-help">Entra con tu correo o usuario para ver tus puntos ciegos.</p>' +
      '<form data-auth-form="entrar">' + error +
      field("email", "Correo o usuario", "text", { auto: "username", required: true }) +
      field("password", "Contraseña", passType, { auto: "current-password", required: true, reveal: true }) +
      '<div class="login-row"><label class="check"><input type="checkbox" name="recordar"> Recordarme</label>' +
      '<button type="button" class="text-link" data-auth="recuperar">Olvidé mi contraseña</button></div>' +
      '<button type="submit" class="btn">Entrar</button></form>';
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

  function dossier() {
    return '<section class="chapter" id="idea">' +
      '<div class="hero-stage"><div class="login-hero"><p class="chapter-index">01 — La idea</p><h2>Organizarse con más claridad.</h2></div>' +
      infoCard('<img class="plate" src="assets/mesa-claridad.jpg" alt="Cuaderno charcoal, clip dorado y un listón naranja sobre papel pastel">' +
      "<p>Financial Blind Spots es un proyecto para ayudar a las personas a organizarse mejor de forma financiera.</p>" +
      "<p>No es otra herramienta para anotar ingresos y gastos. Busca patrones de consumo, fugas de dinero y hábitos que suelen pasar desapercibidos.</p>") +
      "</div></section>" +
      '<section class="chapter" id="promesa">' +
      '<div class="hero-stage"><div class="login-hero"><p class="chapter-index">02 — La promesa</p><h2>Detecta fugas de dinero.</h2>' +
      '<p class="hero-lead">Entiende tus hábitos. Planifica tu futuro.</p></div>' +
      infoCard("<p><strong>Detecta fugas de dinero.</strong> Lo que parece poco, compra por compra, se vuelve visible cuando se junta.</p>" +
      "<p><strong>Entiende tus hábitos.</strong> Muestra cómo se mueve tu forma de gastar, no solo el saldo de hoy.</p>" +
      "<p><strong>Planifica tu futuro.</strong> Anticipa lo que ya viene, para decidir antes de que el dinero se acabe.</p>") +
      "</div></section>" +
      '<section class="chapter" id="metodo">' +
      '<div class="hero-stage"><div class="login-hero"><p class="chapter-index">03 — Cómo funciona</p><h2>Cómo funciona</h2></div>' +
      infoCard("<p>Registras ingresos, gastos, suscripciones y compromisos.</p>" +
      "<p>El análisis encuentra repeticiones e impacto acumulado que al ver cada compra por separado casi no se nota.</p>" +
      "<p>Tú recibes información para decidir con más claridad, no solo un reporte de saldos.</p>") +
      "</div></section>" +
      '<section class="chapter" id="version">' +
      '<div class="hero-stage"><div class="login-hero"><p class="chapter-index">04 — Esta versión</p><h2>Tú registras. Nadie entra a tu banco.</h2></div>' +
      infoCard('<img class="plate" src="assets/pausa-cafe.jpg" alt="Taza charcoal y una hoja en blanco, con una línea de luz dorada">' +
      "<p>En esta primera versión tú registras la información de forma voluntaria. No pedimos contraseñas ni acceso a tu banco.</p>") +
      "</div></section>";
  }

  function footLink(label, id) {
    return '<li><button type="button" data-tema="' + id + '">' + esc(label) + "</button></li>";
  }
  function footGroup(title, links) {
    return '<div class="foot-group"><p>' + esc(title) + "</p><ul>" + links + "</ul></div>";
  }

  function footer() {
    return '<footer class="site-footer" id="faq"><div class="footer-top"><div class="footer-brand">' +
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

  function loginShell() {
    var entrarOn = state.auth === "entrar" || state.auth === "recuperar" || state.auth === "aviso" ? " on" : "";
    var cuentaOn = state.auth === "cuenta" ? " on" : "";
    return '<div class="entry"><section class="login"><div class="login-hero">' +
      '<span class="pig-live"><img class="login-mark" src="img/logo-fbs.jpg" alt="Logotipo de Financial Blind Spots, una alcancía en naranja"><i class="pig-coin" aria-hidden="true"></i></span>' +
      "<h1>Financial Blind Spots</h1>" +
      '<p class="motto">PIENSA MEJOR. GASTA INTELIGENTE.</p></div>' +
      '<div class="login-panel"><div class="login-card">' +
      '<div class="login-switch" role="tablist">' +
      '<button type="button" data-auth="entrar" class="' + entrarOn + '">Iniciar sesión</button>' +
      '<button type="button" data-auth="cuenta" class="' + cuentaOn + '">Crear cuenta</button></div>' +
      loginForm() +
      '<p class="login-note">Esto es un prototipo, no una app terminada. Cualquier correo y contraseña de ejemplo te dejan entrar. Nada de lo que escribas se guarda.</p>' +
      '</div></div><p class="login-cue">Desliza</p></section>' + dossier() + footer() + "</div>";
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
      var note = state.cookieNote ? "<p>" + esc(state.cookieNote) + "</p>" : "<p>Esta visita solo recuerda que aceptaste. No guarda tu correo ni los números del ejemplo.</p>";
      html += '<aside class="float-note" role="dialog" aria-label="Cookies"><p><strong>Cookies de esta sesión.</strong></p>' + note +
        '<div class="cookie-actions"><button type="button" class="btn" data-cookie="aceptar">Aceptar</button>' +
        '<button type="button" class="btn-ghost" data-cookie="rechazar">Ahora no</button></div></aside>';
    } else if (state.entered && state.intro) {
      html += '<aside class="float-note" role="dialog" aria-label="Sobre la app"><p><strong>Sobre esta app.</strong> Vas a ver el ejemplo de Valeria. El menú de la izquierda cambia de sección. Nada de lo que toques se guarda.</p>' +
        '<button type="button" class="btn" data-intro="1">Entendido</button></aside>';
    }
    return html;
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
      return;
    }
    if (!state.entered || state.screen === "login") {
      document.documentElement.className = "is-entry";
      document.body.className = "is-login";
      document.title = "Iniciar sesión — Financial Blind Spots";
      root.innerHTML = loginShell() + floats();
      window.scrollTo(0, scroll === false ? kept : 0);
      return;
    }
    document.documentElement.className = "";
    document.title = "Financial Blind Spots";
    var body = window.FBSPages(state, { mxn: mxn, esc: esc, row: row, note: note, bar: bar, chip: chip, goBtn: goBtn, fugaSubs: fugaSubs, ahorroMes: ahorroMes })[state.screen];
    var app = !!APP[state.screen];
    document.body.className = app ? "is-app" : "is-gate";
    root.innerHTML = (app ? appShell(body) : gateShell(body)) + floats();
    if (scroll !== false) window.scrollTo(0, 0);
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
    state.entered = true;
    state.intro = true;
    try { sessionStorage.setItem("fbs-in", "1"); } catch (err) {}
    go("inicio");
  }

  window.addEventListener("hashchange", function () {
    var id = (location.hash || "#login").slice(1);
    if (ORDER.indexOf(id) === -1) id = "login";
    go(id);
  });

  document.getElementById("app").addEventListener("submit", function (e) {
    var form = e.target.closest("form");
    if (!form || !form.getAttribute("data-auth-form")) return;
    e.preventDefault();
    submitAuth(form);
  });

  document.getElementById("app").addEventListener("click", function (e) {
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
      } else {
        state.cookieNote = "Si aceptas, no te volvemos a mostrar este aviso en esta visita.";
        render(false);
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
    go(target.getAttribute("data-go"));
  });

  var start = (location.hash || "#login").slice(1);
  if (!state.entered) start = "login";
  state.screen = ORDER.indexOf(start) === -1 ? "login" : start;
  if (location.hash !== "#" + state.screen) location.hash = state.screen;
  else render();
})();
