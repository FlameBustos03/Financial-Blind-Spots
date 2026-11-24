(function () {
  "use strict";

  var ORDER = [
    "bienvenida", "como", "registro", "inicio", "gastos",
    "suscripciones", "impulsivas", "habitos", "futuro", "oportunidad"
  ];

  var APP = {
    inicio: 1, gastos: 1, suscripciones: 1, impulsivas: 1,
    habitos: 1, futuro: 1, oportunidad: 1
  };

  var state = { screen: "bienvenida", usoSpotify: "poco", usoGym: "poco" };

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

  function gateShell(body) {
    return '<div class="gate"><header class="top"><button type="button" class="brand" data-go="bienvenida"><img src="img/logo-fbs.jpg" alt="Logotipo de Financial Blind Spots, una alcancía en naranja"><span><strong>Financial Blind Spots</strong><em>Prototipo web</em></span></button></header><main class="page">' + body + "</main></div>";
  }

  function render(scroll) {
    var body = window.FBSPages(state, { mxn: mxn, esc: esc, row: row, note: note, bar: bar, chip: chip, goBtn: goBtn, fugaSubs: fugaSubs, ahorroMes: ahorroMes })[state.screen];
    var app = !!APP[state.screen];
    document.body.className = app ? "is-app" : "is-gate";
    document.getElementById("app").innerHTML = app ? appShell(body) : gateShell(body);
    if (scroll !== false) window.scrollTo(0, 0);
  }

  function go(id) {
    if (ORDER.indexOf(id) === -1) return;
    if (location.hash !== "#" + id) {
      location.hash = id;
      return;
    }
    state.screen = id;
    render();
  }

  window.addEventListener("hashchange", function () {
    var id = (location.hash || "#bienvenida").slice(1);
    if (ORDER.indexOf(id) === -1) id = "bienvenida";
    state.screen = id;
    render();
  });

  document.getElementById("app").addEventListener("click", function (e) {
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

  var start = (location.hash || "#bienvenida").slice(1);
  state.screen = ORDER.indexOf(start) === -1 ? "bienvenida" : start;
  if (location.hash !== "#" + state.screen) location.hash = state.screen;
  else render();
})();
