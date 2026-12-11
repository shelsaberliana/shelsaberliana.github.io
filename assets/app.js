/* ==========================================================
   Logika website. Isi website TIDAK diedit di sini,
   melainkan di folder "konten" (lihat PANDUAN-EDIT.md).
   ========================================================== */
(function () {
  "use strict";

  var FILE = {
    profil: "konten/profil.md",
    daftar: "konten/daftar-proyek.md",
    galeri: "konten/galeri.md",
    proyek: function (slug) { return "konten/proyek/" + slug + ".md"; }
  };

  // Urutan dan label kotak "fakta" di halaman proyek
  var FACTS = [
    ["tahun", "Year"], ["lokasi", "Location"], ["untuk", "Client"], ["program", "Program"],
    ["peran", "Role"], ["tim", "Team"], ["alat", "Software"], ["status", "Status"]
  ];

  /* ---------- helpers ---------- */
  function get(url) {
    return fetch(url, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error(url + " (" + r.status + ")");
      return r.text();
    });
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function parseDoc(text) {
    text = text.replace(/^﻿/, "").replace(/\r\n?/g, "\n");
    var meta = {}, body = text;
    if (text.indexOf("---\n") === 0) {
      var end = text.indexOf("\n---", 4);
      if (end !== -1) {
        text.slice(4, end).split("\n").forEach(function (line) {
          var i = line.indexOf(":");
          if (i > 0) meta[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim();
        });
        body = text.slice(end + 4).replace(/^[^\n]*\n/, "");
      }
    }
    return { meta: meta, body: body };
  }

  function inline(s) {
    s = esc(s);
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, t, u) {
      var ext = /^https?:/i.test(u) ? ' target="_blank" rel="noopener"' : "";
      return '<a href="' + u + '"' + ext + ">" + t + "</a>";
    });
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
    return s;
  }

  var RE_MEDIA = /^!\[([^\]]*)\]\(([^)\s]+)\)\s*$/;
  var RE_YT = /^(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{6,})\S*\s*$/;

  function figure(alt, src) {
    var cap = alt ? "<figcaption>" + inline(alt) + "</figcaption>" : "";
    var media;
    if (/\.(mp4|webm|mov)$/i.test(src)) {
      media = '<video src="' + esc(src) + '" autoplay muted loop playsinline preload="metadata"></video>';
    } else {
      media = '<img src="' + esc(src) + '" alt="' + esc(alt) + '" loading="lazy" data-lb>';
    }
    return '<figure><div class="media">' + media + "</div>" + cap + "</figure>";
  }

  // Markdown sederhana: judul (##), paragraf, daftar (-), kutipan (>), garis (---),
  // gambar/video (![keterangan](file)), dan link YouTube di baris tersendiri.
  function md(body) {
    var lines = body.replace(/\r\n?/g, "\n").split("\n");
    var out = [], para = [], i = 0;
    function flush() {
      if (para.length) { out.push("<p>" + inline(para.join(" ")) + "</p>"); para = []; }
    }
    while (i < lines.length) {
      var line = lines[i], t = line.trim(), m;
      if (!t) { flush(); i++; continue; }
      if ((m = /^(#{2,3})\s+(.*)$/.exec(t))) {
        flush(); out.push("<h" + m[1].length + ">" + inline(m[2]) + "</h" + m[1].length + ">"); i++; continue;
      }
      if (/^---+$/.test(t)) { flush(); out.push("<hr>"); i++; continue; }
      if (RE_MEDIA.test(t)) {
        flush();
        var figs = [];
        while (i < lines.length && (m = RE_MEDIA.exec(lines[i].trim()))) { figs.push(figure(m[1], m[2])); i++; }
        var n = figs.length, cls = n <= 4 ? "n" + n : "nmany";
        out.push('<div class="figs ' + cls + '">' + figs.join("") + "</div>");
        continue;
      }
      if ((m = RE_YT.exec(t))) {
        flush();
        out.push('<div class="embed"><iframe src="https://www.youtube-nocookie.com/embed/' + m[1] +
          '" title="Video" allowfullscreen loading="lazy"></iframe></div>');
        i++; continue;
      }
      if (/^>\s?/.test(t)) {
        flush();
        var q = [];
        while (i < lines.length && /^>\s?/.test(lines[i].trim())) { q.push(lines[i].trim().replace(/^>\s?/, "")); i++; }
        out.push("<blockquote><p>" + inline(q.join(" ")) + "</p></blockquote>");
        continue;
      }
      if (/^[-*]\s+/.test(t) || /^\d+\.\s+/.test(t)) {
        flush();
        var ordered = /^\d+\./.test(t), items = [];
        while (i < lines.length && (/^[-*]\s+/.test(lines[i].trim()) || /^\d+\.\s+/.test(lines[i].trim()))) {
          items.push("<li>" + inline(lines[i].trim().replace(/^([-*]|\d+\.)\s+/, "")) + "</li>"); i++;
        }
        out.push((ordered ? "<ol>" : "<ul>") + items.join("") + (ordered ? "</ol>" : "</ul>"));
        continue;
      }
      para.push(t); i++;
    }
    flush();
    return out.join("\n");
  }

  function listSlugs(text) {
    return parseDoc(text).body.split("\n").map(function (l) { return l.trim(); })
      .filter(function (l) { return /^[-*]\s+\S/.test(l); })
      .map(function (l) { return l.replace(/^[-*]\s+/, "").trim(); });
  }

  function loadProjects() {
    return get(FILE.daftar).then(function (t) {
      var slugs = listSlugs(t);
      return Promise.all(slugs.map(function (s) {
        return get(FILE.proyek(s)).then(function (txt) {
          var d = parseDoc(txt); d.slug = s; return d;
        }).catch(function () { return null; });
      }));
    }).then(function (arr) { return arr.filter(Boolean); });
  }

  function tags(meta) {
    if (!meta.tag) return "";
    return '<div class="tags">' + meta.tag.split(",").map(function (x) {
      return '<span class="tag">' + esc(x.trim()) + "</span>";
    }).join("") + "</div>";
  }

  function card(p) {
    var m = p.meta;
    return '<a class="card" href="proyek.html?p=' + encodeURIComponent(p.slug) + '">' +
      '<div class="thumb"><img src="' + esc(m.sampul || "") + '" alt="' + esc(m.judul || p.slug) + '" loading="lazy"></div>' +
      '<p class="meta">' + esc([m.tahun, m.lokasi].filter(Boolean).join(" · ")) + "</p>" +
      "<h3>" + esc(m.judul || p.slug) + "</h3>" +
      (m.ringkasan ? '<p class="sum">' + inline(m.ringkasan) + "</p>" : "") + tags(m) + "</a>";
  }

  function fail(el, err) {
    el.innerHTML = '<p class="loading">Content could not be loaded: ' + esc(err.message) +
      ". If you opened the file directly from your computer, run it through a local server (see PANDUAN-EDIT.md).</p>";
  }

  /* ---------- footer & profil ---------- */
  function footer(meta) {
    var el = document.getElementById("footer");
    if (!el) return;
    var links = [];
    if (meta.email) links.push('<a href="mailto:' + esc(meta.email) + '">' + esc(meta.email) + "</a>");
    if (meta.linkedin) links.push('<a href="' + esc(meta.linkedin) + '" target="_blank" rel="noopener">LinkedIn</a>');
    el.innerHTML = '<div class="wrap"><span>© ' + new Date().getFullYear() + " " + esc(meta.nama || "") +
      "</span><nav>" + links.join("") + "</nav></div>";
  }

  /* ---------- pages ---------- */
  function pageHome(profil) {
    var m = profil.meta;
    var hero = document.getElementById("hero");
    hero.innerHTML = '<div class="wrap"><div>' +
      '<p class="eyebrow">' + esc(m.peran || "") + "</p>" +
      "<h1>" + esc(m.judul_beranda || m.nama || "") + "</h1>" +
      '<p class="lead">' + inline(m.ringkasan || "") + "</p>" +
      '<div class="btns"><a class="btn btn-dark" href="#proyek">View projects</a>' +
      '<a class="btn btn-line" href="tentang.html">About me</a></div></div>' +
      '<div class="hero-img"><img src="' + esc(m.gambar_beranda || "") + '" alt=""></div></div>';
    var grid = document.getElementById("cards");
    loadProjects().then(function (ps) {
      grid.innerHTML = ps.map(card).join("");
    }).catch(function (e) { fail(grid, e); });
  }

  function pageProject() {
    var slug = new URLSearchParams(location.search).get("p");
    var root = document.getElementById("project");
    if (!slug) { location.href = "index.html"; return; }
    Promise.all([get(FILE.proyek(slug)), get(FILE.daftar)]).then(function (r) {
      var d = parseDoc(r[0]), m = d.meta;
      document.title = (m.judul || slug) + " | " + document.title;
      var slugs = listSlugs(r[1]), idx = slugs.indexOf(slug);
      var nextSlug = slugs.length > 1 ? slugs[(idx + 1) % slugs.length] : null;
      var facts = FACTS.filter(function (f) { return m[f[0]]; }).map(function (f) {
        return "<dt>" + f[1] + "</dt><dd>" + inline(m[f[0]]) + "</dd>";
      }).join("");
      root.innerHTML = '<div class="p-hero"><a class="back" href="index.html#proyek">← All projects</a>' +
        "<h1>" + esc(m.judul || slug) + "</h1>" +
        (m.ringkasan ? '<p class="lead">' + inline(m.ringkasan) + "</p>" : "") + tags(m) +
        (m.sampul ? '<div class="p-cover"><img src="' + esc(m.sampul) + '" alt="' + esc(m.judul || "") + '" data-lb></div>' : "") +
        '</div><div class="p-layout">' + (facts ? '<dl class="facts">' + facts + "</dl>" : "<div></div>") +
        '<div class="md">' + md(d.body) + '<div class="p-next" id="next"></div></div></div>';
      if (nextSlug) {
        get(FILE.proyek(nextSlug)).then(function (t) {
          var nm = parseDoc(t).meta;
          document.getElementById("next").innerHTML = '<span>Next project</span><a href="proyek.html?p=' +
            encodeURIComponent(nextSlug) + '">' + esc(nm.judul || nextSlug) + " →</a>";
        }).catch(function () {});
      }
    }).catch(function (e) { fail(root, e); });
  }

  function pageGallery() {
    var root = document.getElementById("gallery");
    get(FILE.galeri).then(function (t) {
      var d = parseDoc(t);
      if (d.meta.judul) document.getElementById("g-title").textContent = d.meta.judul;
      if (d.meta.ringkasan) document.getElementById("g-sum").innerHTML = inline(d.meta.ringkasan);
      root.innerHTML = md(d.body);
    }).catch(function (e) { fail(root, e); });
  }

  function pageAbout(profil) {
    var m = profil.meta, root = document.getElementById("about");
    var contacts = [];
    if (m.email) contacts.push('<li>Email: <a href="mailto:' + esc(m.email) + '">' + esc(m.email) + "</a></li>");
    if (m.linkedin) contacts.push('<li>LinkedIn: <a href="' + esc(m.linkedin) + '" target="_blank" rel="noopener">' +
      esc(m.linkedin.replace(/^https?:\/\/(www\.)?/, "")) + "</a></li>");
    if (m.lokasi) contacts.push("<li>Location: " + inline(m.lokasi) + "</li>");
    root.innerHTML = '<div class="photo">' + (m.foto ? '<img src="' + esc(m.foto) + '" alt="' + esc(m.nama || "") + '">' : "") +
      '</div><div class="md"><h1>' + esc(m.nama || "") + '</h1><p class="role">' + esc(m.peran || "") + "</p>" +
      md(profil.body) + "<h2>Contact</h2><ul class=\"contact-list\">" + contacts.join("") + "</ul></div>";
  }

  /* ---------- lightbox ---------- */
  function lightbox() {
    var box = document.createElement("div");
    box.className = "lb";
    box.innerHTML = '<button class="x" aria-label="Close">×</button><button class="prev" aria-label="Previous">‹</button>' +
      '<img alt=""><div class="cap"></div><button class="next" aria-label="Next">›</button>';
    document.body.appendChild(box);
    var img = box.querySelector("img"), cap = box.querySelector(".cap"), list = [], pos = 0;
    function show(k) {
      pos = (k + list.length) % list.length;
      img.src = list[pos].src; cap.textContent = list[pos].alt || "";
    }
    function close() { box.classList.remove("open"); img.removeAttribute("src"); }
    document.addEventListener("click", function (e) {
      var t = e.target;
      if (t.matches && t.matches("img[data-lb]")) {
        list = Array.prototype.slice.call(document.querySelectorAll("img[data-lb]"));
        show(list.indexOf(t)); box.classList.add("open");
      }
    });
    box.querySelector(".x").onclick = close;
    box.querySelector(".prev").onclick = function () { show(pos - 1); };
    box.querySelector(".next").onclick = function () { show(pos + 1); };
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    document.addEventListener("keydown", function (e) {
      if (!box.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(pos - 1);
      if (e.key === "ArrowRight") show(pos + 1);
    });
  }

  /* ---------- start ---------- */
  var page = document.body.getAttribute("data-page");
  document.querySelectorAll(".nav a").forEach(function (a) {
    if (a.getAttribute("data-nav") === page) a.classList.add("active");
  });
  lightbox();
  get(FILE.profil).then(function (t) {
    var profil = parseDoc(t);
    footer(profil.meta);
    if (page === "beranda") pageHome(profil);
    if (page === "tentang") pageAbout(profil);
  }).catch(function (e) {
    var el = document.querySelector("main");
    if (el) fail(el, e);
  });
  if (page === "proyek") pageProject();
  if (page === "galeri") pageGallery();
})();
