// Página do gravador de fita cassete: corpo de plástico, janela com dois
// carretéis que giram ao ditar, contador mecânico, VU, teclas grandes de
// piano (REW/PLAY/STOP/REC/FF) e etiqueta pautada para transcrever.
// Sem fontes nem CDN externos; a voz é a síntese do próprio navegador.
export const PAGINA = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 484 · Ditado</title>
<style>
  * { box-sizing: border-box; }
  body { margin:0; min-height:100vh; font-family: Georgia, 'Times New Roman', serif;
    background: repeating-linear-gradient(0deg,#4a3826 0 46px,#43321f 46px 48px),
                linear-gradient(#54402a,#3d2c1a);
    color:#2b2118; display:flex; flex-direction:column; align-items:center; padding:26px 14px 40px; }
  h1 { color:#f3e9d2; font-size:26px; margin:0 0 4px; letter-spacing:.5px; text-align:center;
    text-shadow:0 2px 0 rgba(0,0,0,.45); }
  .slogan { color:#d8c9a8; margin:0 0 18px; font-style:italic; text-align:center; }
  /* ---------- corpo do gravador ---------- */
  .deck { width:min(780px,96vw); background:linear-gradient(160deg,#3a3a40,#232328 55%,#2e2e34);
    border-radius:22px; padding:22px 24px 18px; position:relative;
    box-shadow:0 18px 40px rgba(0,0,0,.55), inset 0 2px 0 rgba(255,255,255,.14), inset 0 -3px 0 rgba(0,0,0,.5); }
  .parafuso { position:absolute; width:15px; height:15px; border-radius:50%;
    background:radial-gradient(circle at 35% 30%,#cfd2d8,#6d7078 70%); box-shadow:inset 0 0 2px #222; }
  .parafuso::after { content:""; position:absolute; left:1px; right:1px; top:6px; height:2px;
    background:#3c3e44; transform:rotate(38deg); }
  .p1{top:10px;left:10px}.p2{top:10px;right:10px}.p3{bottom:10px;left:10px}.p4{bottom:10px;right:10px}
  .marca { display:flex; justify-content:space-between; align-items:baseline; color:#c9ccd4;
    font-family:'Courier New',monospace; letter-spacing:3px; font-size:13px; margin:2px 8px 12px; }
  .marca b { color:#f0b429; letter-spacing:2px; }
  /* janela da fita */
  .janela { background:linear-gradient(#17130f,#241b12); border-radius:14px; padding:16px 20px 10px;
    box-shadow:inset 0 0 0 3px #101013, inset 0 10px 24px rgba(0,0,0,.8); position:relative; overflow:hidden; }
  .etiqueta-fita { background:linear-gradient(#f6ecd4,#ecdcb6); border-radius:8px 8px 3px 3px;
    padding:8px 14px 4px; display:flex; justify-content:space-between; align-items:center;
    font-family:'Segoe Print','Comic Sans MS',cursive; color:#5a3a1a; }
  .etiqueta-fita .lado { border:2px solid #c7512c; color:#c7512c; border-radius:50%;
    width:26px;height:26px; display:grid; place-items:center; font-weight:bold; font-family:Georgia,serif; }
  .carreteis { display:flex; justify-content:space-around; align-items:center; padding:14px 30px 6px; position:relative; }
  .fita-linha { position:absolute; left:16%; right:16%; top:50%; height:5px; margin-top:-2px;
    background:linear-gradient(90deg,#4a2c14,#7a4a22,#4a2c14); border-radius:3px; }
  .carretel { width:104px; height:104px; border-radius:50%; position:relative; z-index:1;
    background:radial-gradient(circle,#e8e4da 0 17%,#3a2a18 18% 58%,#57402a 59% 100%);
    box-shadow:0 0 0 4px #0d0b09, inset 0 0 18px rgba(0,0,0,.7); }
  .carretel .dentes { position:absolute; inset:0; }
  .carretel .dentes i { position:absolute; left:50%; top:50%; width:13px; height:34px; margin:-17px 0 0 -6.5px;
    background:#e8e4da; border-radius:5px; }
  .girando .dentes { animation:gira 1.15s linear infinite; }
  .girando .dir .dentes { animation-duration:.8s; }
  @keyframes gira { to { transform:rotate(360deg); } }
  .info-fita { text-align:center; color:#d8c9a8; font-family:'Courier New',monospace; font-size:13px;
    letter-spacing:1px; padding:4px 0 8px; }
  /* contador + VU + ajustes */
  .painel { display:flex; gap:16px; flex-wrap:wrap; align-items:stretch; margin-top:16px; }
  .contador { background:#101013; border-radius:8px; padding:8px 12px; box-shadow:inset 0 2px 8px #000; }
  .contador small { display:block; color:#8f939e; font-family:'Courier New',monospace;
    letter-spacing:2px; font-size:10px; text-align:center; margin-bottom:4px; }
  .digitos { display:flex; gap:3px; }
  .digitos span { background:linear-gradient(#3c3e44,#17181c 48%,#26272d 52%,#101013); color:#f5f2e8;
    font-family:'Courier New',monospace; font-weight:bold; font-size:26px; width:26px; text-align:center;
    border-radius:3px; padding:2px 0; }
  .digitos span.verm { color:#ff6b4a; }
  .vu { flex:1; min-width:170px; background:linear-gradient(#f6ecd4,#e9d9b4); border-radius:8px;
    padding:6px 12px 2px; position:relative; box-shadow:inset 0 0 0 2px #b39b6d; }
  .vu small { font-family:'Courier New',monospace; letter-spacing:2px; font-size:10px; color:#7a5c33; }
  .vu svg { width:100%; height:52px; display:block; }
  .agulha { transform-origin:100px 50px; transition:transform .18s ease-out; }
  .ajustes { color:#c9ccd4; font-size:14px; display:flex; flex-direction:column; gap:7px; justify-content:center; }
  .ajustes select { font:inherit; background:#17181c; color:#f5f2e8; border:1px solid #55565e;
    border-radius:5px; padding:3px 6px; }
  .ajustes label { display:flex; align-items:center; gap:7px; cursor:pointer; }
  .ajustes input[type=range] { accent-color:#f0b429; width:110px; }
  /* etiqueta pautada para transcrever */
  .papel { margin-top:16px; background:
      repeating-linear-gradient(#fdf6e0 0 31px,#c9d6e8 31px 32px);
    border-radius:6px; padding:10px 16px 12px 44px; position:relative;
    box-shadow:0 3px 10px rgba(0,0,0,.4); }
  .papel::before { content:""; position:absolute; left:32px; top:0; bottom:0; width:2px; background:#e5a3a3; }
  .papel label { font-family:'Courier New',monospace; font-size:11px; letter-spacing:2px; color:#7a5c33; }
  .papel textarea { width:100%; border:0; background:transparent; resize:vertical; min-height:64px;
    font-family:'Segoe Print','Comic Sans MS',cursive; font-size:19px; line-height:32px; color:#24365e;
    outline:none; padding:0; }
  /* teclas de piano */
  .teclas { display:flex; gap:8px; margin-top:18px; }
  .tecla { flex:1; border:0; cursor:pointer; border-radius:8px 8px 12px 12px; padding:14px 4px 10px;
    background:linear-gradient(#4b4c53,#26272d 70%); color:#e8e4da; font-family:'Courier New',monospace;
    font-size:13px; letter-spacing:1px; box-shadow:0 6px 0 #101013, 0 10px 16px rgba(0,0,0,.5),
    inset 0 2px 0 rgba(255,255,255,.18); transition:transform .05s, box-shadow .05s; }
  .tecla .simbolo { display:block; font-size:24px; line-height:1.1; }
  .tecla:active, .tecla.pressionada { transform:translateY(5px); box-shadow:0 1px 0 #101013, inset 0 2px 0 rgba(255,255,255,.1); }
  .tecla.rec { color:#ff8a70; } .tecla.rec .simbolo { color:#e23b22; }
  .tecla.play .simbolo { color:#7fc97f; }
  .tecla:focus-visible, select:focus-visible, textarea:focus-visible { outline:3px solid #f0b429; outline-offset:2px; }
  /* resultado */
  .resultado { width:min(780px,96vw); margin-top:18px; background:#f6ecd4; border-radius:10px;
    padding:16px 20px; box-shadow:0 10px 24px rgba(0,0,0,.4); display:none; }
  .resultado h2 { margin:0 0 6px; font-size:20px; }
  .palavras { font-size:19px; line-height:2; }
  .palavras span { padding:2px 7px; border-radius:5px; margin-right:3px; white-space:nowrap; }
  .ok { background:#dcead2; color:#24512f; }
  .sub { background:#f6d9c9; color:#8a3416; text-decoration:line-through; }
  .sub b { text-decoration:none; }
  .omi { background:#f3e3ae; color:#7a5c10; border:1.5px dashed #c9a23a; }
  .ins { background:#e2ddf2; color:#463a7a; text-decoration:line-through; }
  .legenda { font-size:13px; color:#5a4a38; margin-top:8px; }
  .stats { display:flex; gap:10px; flex-wrap:wrap; margin-top:12px; }
  .stats div { background:#fffaf0; border:1.5px solid #d8c9a8; border-radius:8px; padding:8px 14px;
    text-align:center; min-width:104px; }
  .stats b { display:block; font-size:21px; }
  .stats small { color:#7a5c33; font-family:'Courier New',monospace; font-size:10px; letter-spacing:1px; }
  .aviso { color:#e8dcc0; font-size:13.5px; max-width:780px; text-align:center; margin-top:16px; line-height:1.55; }
  .aviso code { background:rgba(0,0,0,.35); padding:1px 6px; border-radius:4px; }
  @media (max-width:560px){ .carretel{width:76px;height:76px} .tecla{font-size:11px} }
</style>
</head>
<body>
<h1>ARA 484 · Ditado</h1>
<p class="slogan">Aperte o play, ouça a fita, escreva de ouvido.</p>

<div class="deck" id="deck">
  <span class="parafuso p1"></span><span class="parafuso p2"></span>
  <span class="parafuso p3"></span><span class="parafuso p4"></span>
  <div class="marca"><span>DITADO&nbsp;DECK&nbsp;484</span><b>● LOCAL · SEM REDE</b><span>CrO₂ 90</span></div>

  <div class="janela">
    <div class="etiqueta-fita">
      <span id="etiqueta">fita nova — aperte ▶ PLAY</span>
      <span class="lado" id="lado">A</span>
    </div>
    <div class="carreteis">
      <div class="fita-linha"></div>
      <div class="carretel esq"><div class="dentes"></div></div>
      <div class="carretel dir"><div class="dentes"></div></div>
    </div>
    <div class="info-fita" id="info">— categoria · nível — · — palavras —</div>
  </div>

  <div class="painel">
    <div class="contador"><small>CONTADOR · TENTATIVAS</small>
      <div class="digitos" id="digitos"><span>0</span><span>0</span><span class="verm">0</span></div>
    </div>
    <div class="vu"><small>NÍVEL DA VOZ</small>
      <svg viewBox="0 0 200 56" aria-hidden="true">
        <path d="M14 50 A 92 92 0 0 1 186 50" fill="none" stroke="#7a5c33" stroke-width="1.5"/>
        <path d="M150 16 A 92 92 0 0 1 186 50" fill="none" stroke="#c7512c" stroke-width="4"/>
        <g font-family="Courier New" font-size="9" fill="#5a4a38">
          <text x="16" y="44">-20</text><text x="58" y="22">-7</text>
          <text x="96" y="15">0</text><text x="160" y="26" fill="#c7512c">+3</text>
        </g>
        <line id="agulha" class="agulha" x1="100" y1="50" x2="38" y2="22" stroke="#2b2118" stroke-width="2.5"/>
        <circle cx="100" cy="50" r="4" fill="#2b2118"/>
      </svg>
    </div>
    <div class="ajustes">
      <label>Nível
        <select id="nivel">
          <option value="">todos</option><option value="1">1 · fácil</option>
          <option value="2">2 · médio</option><option value="3">3 · difícil</option>
        </select>
      </label>
      <label>Velocidade da fita <input type="range" id="vel" min="0.6" max="1.3" step="0.05" value="0.92"></label>
      <label><input type="checkbox" id="acentos" checked> cobrar acentos</label>
    </div>
  </div>

  <div class="papel">
    <label for="transcricao">TRANSCREVA O QUE OUVIU</label>
    <textarea id="transcricao" placeholder="escreva aqui, de ouvido…" autocomplete="off"></textarea>
  </div>

  <div class="teclas">
    <button class="tecla" id="bt-rew" title="Ouvir de novo"><span class="simbolo">◀◀</span>REPETIR</button>
    <button class="tecla play" id="bt-play" title="Ditar a frase"><span class="simbolo">▶</span>OUVIR</button>
    <button class="tecla" id="bt-stop" title="Parar a voz"><span class="simbolo">■</span>PARAR</button>
    <button class="tecla rec" id="bt-rec" title="Corrigir palavra a palavra"><span class="simbolo">●</span>CORRIGIR</button>
    <button class="tecla" id="bt-ff" title="Próxima frase"><span class="simbolo">▶▶</span>PRÓXIMA</button>
  </div>
</div>

<section class="resultado" id="resultado" aria-live="polite"></section>

<p class="aviso">A voz é a <b>síntese do seu navegador</b> (preferimos vozes locais em pt-BR);
nada sai da máquina — a correção roda no servidor local em <code>127.0.0.1:4840</code>.
Se o navegador não tiver voz, o botão OUVIR revela a frase para treino de leitura.
A frase fica oculta na tela até você corrigir.</p>

<script>
"use strict";
var frase = null, tentativas = [], ouvidas = [], inicio = null, falando = false, vuTimer = null;
var $ = function (id) { return document.getElementById(id); };

// dentes dos carretéis
document.querySelectorAll(".dentes").forEach(function (d) {
  for (var k = 0; k < 6; k++) {
    var i = document.createElement("i");
    i.style.transform = "rotate(" + (k * 60) + "deg) translateY(-26px)";
    d.appendChild(i);
  }
});

function contador() {
  var n = String(tentativas.length).padStart(3, "0");
  $("digitos").innerHTML = n.split("").map(function (d, idx) {
    return '<span' + (idx === 2 ? ' class="verm"' : "") + ">" + d + "</span>";
  }).join("");
}
function agulha(graus) { $("agulha").style.transform = "rotate(" + graus + "deg)"; }
function girar(liga) {
  document.querySelector(".carreteis").classList.toggle("girando", liga);
  clearInterval(vuTimer);
  if (liga) vuTimer = setInterval(function () { agulha(18 + Math.random() * 62); }, 160);
  else agulha(0);
}
function vozPt() {
  if (!("speechSynthesis" in window)) return null;
  var vozes = speechSynthesis.getVoices().filter(function (v) { return /^pt/i.test(v.lang); });
  return vozes.filter(function (v) { return v.localService; })[0] || vozes[0] || null;
}
function falar() {
  if (!frase) return proxima(true);
  if (!("speechSynthesis" in window) || !vozPt()) {
    $("etiqueta").textContent = "sem voz neste navegador — frase: “" + frase.texto + "”";
    return;
  }
  speechSynthesis.cancel();
  var u = new SpeechSynthesisUtterance(frase.texto);
  u.voice = vozPt(); u.lang = u.voice.lang; u.rate = parseFloat($("vel").value);
  u.onstart = function () { falando = true; girar(true); if (!inicio) inicio = Date.now(); };
  u.onend = u.onerror = function () { falando = false; girar(false); };
  speechSynthesis.speak(u);
}
function proxima(eOuvir) {
  var nivel = $("nivel").value;
  var seed = Math.floor(Math.random() * 1e9);
  var url = "/api/sorteio?seed=" + seed + (nivel ? "&nivel=" + nivel : "") +
    (ouvidas.length ? "&excluir=" + encodeURIComponent(ouvidas.join(",")) : "");
  fetch(url).then(function (r) { return r.json(); }).then(function (f) {
    frase = f; ouvidas.push(f.id); inicio = null;
    $("transcricao").value = "";
    $("resultado").style.display = "none";
    $("etiqueta").textContent = "fita " + (tentativas.length + 1) + " — ouça e transcreva";
    $("lado").textContent = tentativas.length % 2 ? "B" : "A";
    $("info").textContent = "— " + f.categoria + " · nível " + f.nivel + " · " + f.palavras + " palavras —";
    if (eOuvir) falar();
    $("transcricao").focus();
  });
}
function corrigir() {
  if (!frase) { $("etiqueta").textContent = "aperte ▶ OUVIR primeiro"; return; }
  var texto = $("transcricao").value.trim();
  if (!texto) { $("etiqueta").textContent = "transcreva algo antes de corrigir"; return; }
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  girar(false);
  var tempo = inicio ? Math.max(1, Math.round((Date.now() - inicio) / 1000)) : undefined;
  fetch("/api/corrigir", { method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ id: frase.id, transcricao: texto, acentos: $("acentos").checked }) })
  .then(function (r) { return r.json(); }).then(function (c) {
    tentativas.push({ referencia: frase.texto, transcricao: texto,
      categoria: frase.categoria, tempoSegundos: tempo });
    contador();
    return fetch("/api/estatisticas", { method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ tentativas: tentativas, acentos: $("acentos").checked }) })
      .then(function (r) { return r.json(); }).then(function (est) { mostrar(c, est); });
  });
}
function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
function mostrar(c, est) {
  var html = c.operacoes.map(function (o) {
    if (o.tipo === "igual") return '<span class="ok">' + esc(o.esperado) + "</span>";
    if (o.tipo === "substituicao")
      return '<span class="sub" title="você escreveu: ' + esc(o.ouvido) + '">' + esc(o.ouvido) +
        " → <b>" + esc(o.esperado) + "</b></span>";
    if (o.tipo === "omissao") return '<span class="omi" title="faltou">' + esc(o.esperado) + "</span>";
    return '<span class="ins" title="sobrou">' + esc(o.ouvido) + "</span>";
  }).join(" ");
  var nota = c.nota.toFixed(1).replace(".", ",");
  $("resultado").innerHTML =
    "<h2>" + (c.perfeita ? "Fita perfeita! " : "") + "Nota " + nota +
    " · WER " + c.wer.toFixed(1).replace(".", ",") + "%</h2>" +
    '<p class="palavras">' + html + "</p>" +
    '<p class="legenda">verde = certa · vermelho = trocada (escrito → ditado) · ' +
    "amarelo tracejado = faltou · roxo riscado = sobrou. Frase ditada: “" + esc(c.referencia) + "”</p>" +
    '<div class="stats">' +
    "<div><b>" + est.notaMedia.toFixed(1).replace(".", ",") + "</b><small>NOTA MÉDIA</small></div>" +
    "<div><b>" + est.perfeitas + "/" + est.tentativas + "</b><small>PERFEITAS</small></div>" +
    "<div><b>" + est.werMedio.toFixed(1).replace(".", ",") + "%</b><small>WER MÉDIO</small></div>" +
    "<div><b>" + (est.palavrasPorMinuto === null ? "—" : est.palavrasPorMinuto.toFixed(1).replace(".", ",")) +
    "</b><small>PALAVRAS/MIN</small></div>" +
    "<div><b>" + est.sequenciaPerfeitas + "</b><small>SEQUÊNCIA ✓</small></div></div>" +
    (est.maisErradas.length ? '<p class="legenda">Palavras que mais escapam: ' +
      est.maisErradas.map(function (e) { return esc(e.palavra) + " (" + e.vezes + "×)"; }).join(", ") + "</p>" : "");
  $("resultado").style.display = "block";
  $("etiqueta").textContent = "corrigido — ▶▶ para a próxima fita";
}
$("bt-play").onclick = falar;
$("bt-rew").onclick = falar;
$("bt-stop").onclick = function () {
  if ("speechSynthesis" in window) speechSynthesis.cancel(); girar(false);
};
$("bt-rec").onclick = corrigir;
$("bt-ff").onclick = function () { proxima(true); };
$("nivel").onchange = function () { ouvidas = []; proxima(false); };
if ("speechSynthesis" in window) speechSynthesis.getVoices();
proxima(false);
</script>
</body>
</html>
`;
