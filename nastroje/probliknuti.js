/* PINČL – kontrola probliknutí při načtení. Spouští Claude v prohlížeči
   (vývojová verze, ?pincldev=1).

   Prohlížeč vykreslí stránku dřív, než doběhne pincl.js. Tenhle nástroj
   načte stránku dvakrát ve skrytém rámu – jednou bez pincl.js (tak, jak
   ji návštěvník vidí ten zlomek vteřiny) a jednou normálně – a porovná
   první obrazovku (+ půl další):
     - „stary“:   viditelný text, který v hotové stránce není (probliknutí)
     - „poskok“:  text, který se po doběhnutí skriptu posune (> 4 px)
     - „chybi“:   text, který přibude až se skriptem (jen pro informaci –
                  v pořádku, pokud je místo pro něj rezervované)

   Více stránek při aktuální šířce okna:
     (await import('https://sabinatorka.github.io/pincl/nastroje/probliknuti.js?t=' + Date.now())).projdi(['/', '/detske-hry/'])
   Zobrazit stav bez skriptu přes celé okno (pro screenshot), pak zavřít:
     m.ukaz('/detske-hry/')   …   m.zavri() */

var CEKEJ_BEZ = 800;    /* po načtení rámu; pojistku (3 s) nástroj vypíná */
var CEKEJ_S = 2500;

async function html(path, bezSkriptu) {
  var url = path + (path.indexOf("?") > -1 ? "&" : "?") + "pincldev=1";
  var t = await (await fetch(url, { credentials: "same-origin" })).text();
  if (bezSkriptu) {
    t = t.replace(/pincl\.js\?t=/g, "nic-pincl.js?t=")
         .replace(/pinclfiltrpodleveku\.js\?t=/g, "nic-filtr.js?t=")
         .replace(/\/upload\/pincl\d+\.js/g, "/upload/nic-pincl.js");
    /* pojistka v pincl.css by skryté části po 3 s odkryla – pro měření ji vypneme */
    t = t.replace("</body>", "<style>@keyframes pincl-reveal { to { } }</style></body>");
  }
  return t.replace("<head>", '<head><base href="' + location.origin + '/">');
}

function ram(viditelny) {
  var f = document.createElement("iframe");
  f.style.cssText = viditelny
    ? "position:fixed;inset:0;width:100vw;height:100vh;z-index:2147483647;border:0;background:#fff"
    : "position:fixed;left:0;top:0;width:" + document.documentElement.clientWidth + "px;height:" + innerHeight + "px;border:0;opacity:0;pointer-events:none;z-index:-1";
  document.body.appendChild(f);
  return f;
}

async function nacti(path, bezSkriptu, ms) {
  var f = ram(false);
  f.srcdoc = await html(path, bezSkriptu);
  await new Promise(function (r) { f.onload = r; });
  await new Promise(function (r) { setTimeout(r, ms); });
  return f;
}

/* viditelné texty v horní části stránky: text → y */
function texty(f) {
  var w = f.contentWindow, d = f.contentDocument, H = w.innerHeight * 1.5;
  var out = {};
  var walker = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT);
  var n;
  while ((n = walker.nextNode())) {
    var s = n.textContent.replace(/\s+/g, " ").trim();
    if (s.length < 3) continue;
    var e = n.parentElement;
    if (!e || e.closest("script,style,noscript,iframe,svg")) continue;
    var cs = w.getComputedStyle(e);
    if (cs.visibility === "hidden" || cs.display === "none" || +cs.opacity === 0) continue;
    var hidden = false;
    for (var p = e; p && p !== d.body; p = p.parentElement) {
      var c = w.getComputedStyle(p);
      if (c.display === "none" || +c.opacity === 0) { hidden = true; break; }
    }
    if (hidden) continue;
    var r = e.getBoundingClientRect();
    if (r.width <= 2 || r.height <= 2 || r.bottom < 0 || r.top > H) continue;
    if (cs.position === "absolute" && cs.clip && cs.clip !== "auto") continue; /* text pro čtečky */
    if (!(s in out)) out[s] = Math.round(r.top);
  }
  /* zástupný text vyhledávání */
  d.querySelectorAll("input[placeholder]").forEach(function (i) {
    var r = i.getBoundingClientRect();
    if (!r.width || r.top > H) return;
    if (w.getComputedStyle(i, "::placeholder").color.replace(/\s/g, "").indexOf(",0)") > -1) return;
    out["[placeholder] " + i.placeholder] = Math.round(r.top);
  });
  return out;
}

export async function porovnej(path) {
  var a = await nacti(path, true, CEKEJ_BEZ);
  var b = await nacti(path, false, CEKEJ_S);
  var pred = texty(a), po = texty(b);
  a.remove(); b.remove();
  var stary = [], poskok = [], chybi = [];
  Object.keys(pred).forEach(function (s) {
    if (!(s in po)) stary.push(s.slice(0, 60));
    else if (Math.abs(pred[s] - po[s]) > 4) poskok.push(s.slice(0, 40) + " (" + pred[s] + "→" + po[s] + ")");
  });
  Object.keys(po).forEach(function (s) { if (!(s in pred)) chybi.push(s.slice(0, 40)); });
  var v = { stranka: path, sirka: document.documentElement.clientWidth };
  if (stary.length) v.stary = stary.slice(0, 15);
  if (poskok.length) v.poskok = poskok.slice(0, 15);
  if (chybi.length) v.chybi = chybi.length;
  if (!stary.length && !poskok.length) v.ok = true;
  return v;
}

export async function projdi(paths) {
  var out = [];
  for (var i = 0; i < paths.length; i++) out.push(await porovnej(paths[i]));
  return out;
}

export async function ukaz(path) {
  zavri();
  var f = ram(true);
  f.id = "pincl-probliknuti";
  f.srcdoc = await html(path, true);
  await new Promise(function (r) { f.onload = r; });
  await new Promise(function (r) { setTimeout(r, CEKEJ_BEZ); });
  return "Stav bez skriptu je přes celé okno (do 3 s, pak ukáže pojistka vše). Zavřít: zavri()";
}

export function zavri() {
  var f = document.getElementById("pincl-probliknuti");
  if (f) f.remove();
}
