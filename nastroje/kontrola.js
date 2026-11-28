/* PINČL – kontrola responzivity. Spouští Claude v prohlížeči.
   Jedna stránka (ta otevřená):
     (await import('https://sabinatorka.github.io/pincl/nastroje/kontrola.js?t=' + Date.now())).default()
   Víc stránek najednou při aktuální šířce okna (ve skrytém rámu):
     (await import('...kontrola.js?t=' + Date.now())).projdi(['/', '/kosik/'])
   Hlásí: vodorovný posuvník, prvky přečuhující z okna, oříznutý text,
   moc malé ovládací prvky na mobilu. */

function popis(e) {
  var s = e.tagName.toLowerCase();
  if (e.id) s += "#" + e.id;
  var c = (typeof e.className === "string" ? e.className : "").trim().split(/\s+/).filter(Boolean).slice(0, 2);
  if (c.length) s += "." + c.join(".");
  return s;
}

export default async function kontrola(opts) {
  opts = opts || {};
  var w = opts.win || window;
  var d = w.document;
  if (!opts.bezCekani) await new Promise(function (r) { setTimeout(r, opts.cekej || 1200); });
  var W = d.documentElement.clientWidth;
  var gcs = function (e) { return w.getComputedStyle(e); };

  function viditelny(e) {
    var cs = gcs(e);
    if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity === 0) return false;
    var r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }
  function oriznutyPredkem(e) {
    var p = e.parentElement;
    while (p && p !== d.body) {
      if (gcs(p).overflowX !== "visible") {
        var pr = p.getBoundingClientRect();
        if (pr.right <= W + 1 && pr.left >= -1) return true;
      }
      p = p.parentElement;
    }
    return false;
  }

  w.scrollTo(0, 0);
  var v = {
    stranka: w.location.pathname,
    sirka: w.innerWidth,
    posuvnik: d.documentElement.scrollWidth > W + 1 ? (d.documentElement.scrollWidth - W) + "px" : "ne",
    precuhuje: [], orizly: [], male: []
  };
  var nahlaseni = [];
  var vse = d.querySelectorAll("body *");
  for (var i = 0; i < vse.length; i++) {
    var e = vse[i];
    if (e.closest("#pincl-preloader, script, style, noscript, svg, .sr-only, .visually-hidden, .skip-link, iframe")) continue;
    if (!viditelny(e)) continue;
    var cs = gcs(e);
    if (cs.position === "fixed") continue;
    var r = e.getBoundingClientRect();
    if ((r.right > W + 1 || r.left < -1) && !oriznutyPredkem(e)) {
      if (!nahlaseni.some(function (n) { return n.contains(e); })) {
        nahlaseni.push(e);
        v.precuhuje.push(popis(e) + " [" + Math.round(r.left) + ".." + Math.round(r.right) + "]");
      }
    }
    if (cs.overflowX !== "visible" && e.scrollWidth > e.clientWidth + 2 && e.children.length === 0 &&
        e.textContent.trim() && cs.textOverflow !== "ellipsis") {
      v.orizly.push(popis(e) + " „" + e.textContent.trim().slice(0, 30) + "“");
    }
    if (w.innerWidth < 768 && /^(A|BUTTON)$/.test(e.tagName) && r.height < 32 && r.width < 32 &&
        !e.closest("p, li p, .breadcrumbs, .footer-rows, footer p")) {
      v.male.push(popis(e) + " " + Math.round(r.width) + "x" + Math.round(r.height));
    }
  }
  ["precuhuje", "orizly", "male"].forEach(function (k) { v[k] = v[k].slice(0, opts.max || 8); if (!v[k].length) delete v[k]; });
  return v;
}

export async function projdi(stranky, opts) {
  opts = opts || {};
  var f = document.createElement("iframe");
  f.style.cssText = "position:fixed;left:0;top:0;border:0;visibility:hidden;z-index:-1;width:" +
    window.innerWidth + "px;height:" + window.innerHeight + "px";
  document.body.appendChild(f);
  var out = [];
  for (var i = 0; i < stranky.length; i++) {
    await new Promise(function (res) {
      var t = setTimeout(res, 15000);
      f.onload = function () { clearTimeout(t); res(); };
      f.src = stranky[i];
    });
    await new Promise(function (r) { setTimeout(r, opts.cekej || 1500); });
    try { out.push(await kontrola({ win: f.contentWindow, bezCekani: true, max: opts.max })); }
    catch (err) { out.push({ stranka: stranky[i], chyba: String(err) }); }
  }
  f.remove();
  return out;
}
