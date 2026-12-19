/*
  Rupanjolis Reiki Clinic: admin panel.
  Reads and writes the files in /data through the GitHub API, so every save
  becomes a commit on the branch GitHub Pages publishes from.
*/
(function () {
  "use strict";

  const FILES = {
    courses: { path: "data/courses.js", v: "COURSES", label: "Courses" },
    articles: { path: "data/articles.js", v: "ARTICLES", label: "Articles" },
    testimonials: { path: "data/testimonials.js", v: "TESTIMONIALS", label: "Student stories" },
    gallery: { path: "data/gallery.js", v: "GALLERY", label: "Gallery" },
    site: { path: "data/site.js", v: "SITE", label: "Contact & site" },
  };
  const LS = "reikiAdmin";
  const st = { token: "", repo: "", branch: "", files: {}, tab: "courses", sel: {} };

  /* ---------- small helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (k === "class") e.className = v;
      else if (k === "html") e.innerHTML = v;
      else if (v === true) e.setAttribute(k, "");
      else e.setAttribute(k, v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k));
    return e;
  }
  const slug = (s) => String(s || "").toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 60) || "item";
  let toastT;
  function toast(msg, kind) {
    const t = $("#toast");
    t.textContent = msg;
    t.className = "a-toast show " + (kind || "");
    clearTimeout(toastT);
    toastT = setTimeout(() => (t.className = "a-toast"), kind === "err" ? 9000 : 4500);
  }

  /* ---------- GitHub API ---------- */
  async function gh(path, opts = {}) {
    const r = await fetch(`https://api.github.com/repos/${st.repo}${path}`, {
      ...opts,
      headers: { Authorization: `Bearer ${st.token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", ...(opts.body ? { "Content-Type": "application/json" } : {}) },
    });
    const body = r.status === 204 ? null : await r.json().catch(() => null);
    if (!r.ok) {
      const err = new Error((body && body.message) || "GitHub error " + r.status);
      err.status = r.status;
      throw err;
    }
    return body;
  }
  const b64ToText = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, "")), (c) => c.charCodeAt(0)));
  function textToB64(text) {
    const bytes = new TextEncoder().encode(text);
    let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  const fileUrl = (p) => `/contents/${p.split("/").map(encodeURIComponent).join("/")}`;
  async function getFile(path) {
    const f = await gh(`${fileUrl(path)}?ref=${encodeURIComponent(st.branch)}`);
    return { text: b64ToText(f.content), sha: f.sha };
  }
  async function putFile(path, b64, sha, message) {
    const r = await gh(fileUrl(path), { method: "PUT", body: JSON.stringify({ message, content: b64, branch: st.branch, ...(sha ? { sha } : {}) }) });
    return r.content.sha;
  }

  /* data files look like:  <comment>window.NAME = <json>; */
  function parseData(text) {
    const m = text.match(/^([\s\S]*?)window\.(\w+)\s*=\s*([\s\S]*?);?\s*$/);
    if (!m) throw new Error("Unexpected file format");
    return { header: m[1], data: JSON.parse(m[3]) };
  }
  const serialize = (key) => {
    const f = st.files[key];
    return `${f.header}window.${FILES[key].v} = ${JSON.stringify(f.data, null, 1)};\n`;
  };

  /* ---------- login ---------- */
  function saved() { try { return JSON.parse(localStorage.getItem(LS) || sessionStorage.getItem(LS) || "null"); } catch { return null; } }
  async function login(token, repo, branch, remember) {
    st.token = token.trim(); st.repo = repo.trim().replace(/^https?:\/\/github.com\//, "").replace(/\/$/, ""); st.branch = branch.trim();
    const info = await gh("");
    if (info.permissions && !info.permissions.push) throw new Error("This token can read the repository but not change it. Give it Contents: Read and write.");
    await Promise.all(Object.entries(FILES).map(async ([k, f]) => {
      const { text, sha } = await getFile(f.path);
      st.files[k] = { ...parseData(text), sha, dirty: false };
    }));
    const keep = JSON.stringify({ token: st.token, repo: st.repo, branch: st.branch });
    localStorage.removeItem(LS); sessionStorage.removeItem(LS);
    (remember ? localStorage : sessionStorage).setItem(LS, keep);
    $("#login").hidden = true; $("#panel").hidden = false; $("#who").hidden = false;
    render();
  }
  $("#login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "Checking…"; $("#login-err").textContent = "";
    try { await login($("#l-token").value, $("#l-repo").value, $("#l-branch").value, $("#l-remember").checked); }
    catch (err) {
      $("#login-err").textContent = err.status === 401 ? "That token was not accepted. Check that you copied all of it and that it has not expired."
        : err.status === 404 ? "Repository or branch not found, or the token has no access to it. Check Repository settings and the token's repository access."
          : err.message;
    }
    btn.disabled = false; btn.textContent = "Log in";
  });
  $("#logout").addEventListener("click", () => {
    if (anyDirty() && !confirm("You have unsaved changes. Log out anyway?")) return;
    localStorage.removeItem(LS); sessionStorage.removeItem(LS); location.reload();
  });
  const anyDirty = () => Object.values(st.files).some((f) => f.dirty);
  window.addEventListener("beforeunload", (e) => { if (anyDirty()) { e.preventDefault(); e.returnValue = ""; } });

  /* ---------- schemas ---------- */
  const CAT = [["reiki", "Reiki"], ["special", "Special Reiki"], ["numerology", "Numerology"]];
  const LANG = [["en", "English"], ["as", "অসমীয়া (Assamese)"]];
  const SCHEMA = {
    courses: {
      itemLabel: (c) => c.title || "New course", itemSub: (c) => (c.fee ? c.fee + " · " : "") + (c.nextBatch || c.subtitle || ""), thumb: (c) => c.image,
      blank: () => ({ id: "", title: "New course", subtitle: "", category: "reiki", mode: "Seminar in Jorhat", featured: true, image: "", summary: "", highlights: [], description: "", levels: [] }),
      fields: [
        ["title", "text", "Course name", { required: true }],
        ["subtitle", "text", "Short line under the name"],
        ["fee", "text", "Fee", { help: "For example ₹3,000. Leave empty to show “Ask us”." }],
        ["nextBatch", "text", "Next batch date", { help: "For example 12 January 2027. Leave empty to show “Ask us”." }],
        ["category", "select", "Type", { options: CAT }],
        ["mode", "text", "Where it is taught"],
        ["featured", "check", "Show on the Home page"],
        ["image", "image", "Course picture", { folder: "courses", max: 800, square: true }],
        ["summary", "textarea", "Short summary (shown on course cards)"],
        ["highlights", "lines", "Key points (one per line)"],
        ["levels", "levels", "Syllabus by level"],
        ["description", "rich", "Longer description"],
        ["id", "id", "Web address", { from: "title", prefix: "course.html?id=" }],
      ],
    },
    articles: {
      itemLabel: (a) => a.title || "New article", itemSub: (a) => (a.lang === "as" ? "অসমীয়া" : "English") + " · " + (a.date || ""), thumb: (a) => a.image,
      blank: () => ({ id: "", lang: "en", title: "New article", date: new Date().toISOString().slice(0, 10), image: "", excerpt: "", body: "<p></p>" }),
      fields: [
        ["title", "text", "Title", { required: true }],
        ["lang", "select", "Language", { options: LANG }],
        ["date", "date", "Date"],
        ["image", "image", "Picture", { folder: "articles", max: 1200 }],
        ["body", "rich", "Article text"],
        ["excerpt", "textarea", "Short preview", { help: "Leave empty and it is made from the first lines of the article." }],
        ["id", "id", "Web address", { from: "title", prefix: "article.html?id=" }],
      ],
    },
    testimonials: {
      itemLabel: (t) => t.name || "New story", itemSub: (t) => { const c = st.files.courses.data.find((c) => c.id === t.course); return c ? c.title : ""; }, thumb: (t) => t.photo,
      blank: () => ({ name: "", photo: "", course: (st.files.courses.data[0] || {}).id || "", lang: "as", quote: "", story: "<p></p>" }),
      fields: [
        ["name", "text", "Student's name", { required: true }],
        ["photo", "image", "Photo", { folder: "people", max: 320, square: true }],
        ["course", "select", "Course", { options: () => st.files.courses.data.map((c) => [c.id, c.title]) }],
        ["lang", "select", "Language", { options: LANG }],
        ["quote", "textarea", "Short quote (shown on the card)"],
        ["story", "rich", "Full story"],
      ],
    },
    gallery: {
      itemLabel: (g) => g.caption || "New photo", itemSub: () => "", thumb: (g) => g.src,
      blank: () => ({ src: "", caption: "" }),
      fields: [
        ["src", "image", "Photo", { folder: "gallery", max: 1600 }],
        ["caption", "text", "Caption"],
      ],
    },
    site: {
      single: true,
      fields: [
        ["phones", "lines", "Phone numbers (one per line)", { help: "The first one is used for the “Call” buttons." }],
        ["whatsapp", "text", "WhatsApp number", { help: "Digits only, with 91 in front. For example 919707782406." }],
        ["email", "text", "Email"],
        ["address", "text", "Address"],
        ["mapUrl", "text", "Google Maps link"],
        ["facebookGroup", "text", "Facebook link"],
        ["clinic", "text", "Clinic name"],
        ["teacher", "text", "Teacher's name"],
        ["tagline", "text", "Tagline"],
        ["name", "text", "Website name"],
      ],
    },
  };

  /* ---------- rendering ---------- */
  document.querySelectorAll(".a-tabs button").forEach((b) => b.addEventListener("click", () => { st.tab = b.dataset.tab; render(); }));

  function markDirty(key) {
    st.files[key].dirty = true;
    const bar = $("#savebar");
    if (bar) bar.classList.add("dirty");
    const lbl = $("#save-state"); if (lbl) lbl.textContent = "Unsaved changes";
    document.querySelectorAll(".a-tabs button").forEach((b) => b.classList.toggle("dirty", st.files[b.dataset.tab].dirty));
  }

  function render() {
    const key = st.tab, f = st.files[key], S = SCHEMA[key];
    document.querySelectorAll(".a-tabs button").forEach((b) => { b.setAttribute("aria-selected", b.dataset.tab === key); b.classList.toggle("dirty", st.files[b.dataset.tab].dirty); });
    const main = $("#main");
    main.innerHTML = "";
    const bar = h("div", { class: "a-savebar" + (f.dirty ? " dirty" : ""), id: "savebar" },
      h("h2", {}, FILES[key].label),
      h("span", { id: "save-state" }, f.dirty ? "Unsaved changes" : "All changes saved"),
      h("button", { class: "a-btn", id: "save", onclick: () => save(key) }, "Save & publish"));
    main.append(bar);

    if (S.single) { main.append(h("div", { class: "a-card a-editor" }, form(key, f.data, S.fields))); return; }

    const list = f.data;
    if (st.sel[key] == null || st.sel[key] >= list.length) st.sel[key] = list.length ? 0 : -1;
    const sel = st.sel[key];
    const ul = h("ul", { class: "a-list" }, list.map((it, i) => h("li", { class: i === sel ? "on" : "" },
      h("button", { class: "a-item", onclick: () => { st.sel[key] = i; render(); } },
        S.thumb(it) ? h("img", { src: S.thumb(it), alt: "" }) : h("span", { class: "a-noimg" }),
        h("span", {}, h("b", {}, S.itemLabel(it)), h("small", {}, S.itemSub(it)))))));
    const addBtn = h("button", { class: "a-btn ghost a-add", onclick: () => {
      const it = S.blank();
      list.push(it); st.sel[key] = list.length - 1; markDirty(key); render();
      const first = $(".a-editor input"); if (first) { first.focus(); first.select(); }
    } }, "+ Add new");
    const side = h("aside", { class: "a-side" }, addBtn, ul);
    const ed = h("div", { class: "a-card a-editor" });
    if (sel >= 0) {
      const it = list[sel];
      ed.append(h("div", { class: "a-ed-tools" },
        h("button", { class: "a-btn ghost sm", disabled: sel === 0, onclick: () => move(key, sel, -1) }, "↑ Move up"),
        h("button", { class: "a-btn ghost sm", disabled: sel === list.length - 1, onclick: () => move(key, sel, 1) }, "↓ Move down"),
        h("button", { class: "a-btn danger sm", onclick: () => remove(key, sel) }, "Delete")),
        form(key, it, S.fields));
    } else ed.append(h("p", { class: "a-empty" }, "Nothing here yet. Click “Add new”."));
    main.append(h("div", { class: "a-grid" }, side, ed));
  }

  function move(key, i, d) {
    const l = st.files[key].data;[l[i], l[i + d]] = [l[i + d], l[i]];
    st.sel[key] = i + d; markDirty(key); render();
  }
  function remove(key, i) {
    const l = st.files[key].data, it = l[i];
    let msg = `Delete “${SCHEMA[key].itemLabel(it)}”? It disappears from the website when you save.`;
    if (key === "courses") {
      const n = st.files.testimonials.data.filter((t) => t.course === it.id).length;
      if (n) msg += `\n\n${n} student stor${n > 1 ? "ies are" : "y is"} linked to this course and will no longer show a course name.`;
    }
    if (!confirm(msg)) return;
    l.splice(i, 1); st.sel[key] = Math.max(0, i - 1); markDirty(key); render();
  }

  /* ---------- form fields ---------- */
  function form(key, obj, fields) {
    const wrap = h("div", { class: "a-form" });
    const changed = (refreshList) => { markDirty(key); if (refreshList) refreshItem(key); };
    for (const [name, type, label, o = {}] of fields) {
      const id = "f-" + name;
      const help = o.help ? h("small", { class: "a-help-t" }, o.help) : null;
      let field;
      if (type === "text" || type === "date") {
        field = h("input", { id, type, value: obj[name] || "", required: o.required, oninput: (e) => { obj[name] = e.target.value; if (!obj[name] && !o.required) delete obj[name]; changed(true); syncId(obj, fields); } });
      } else if (type === "textarea") {
        field = h("textarea", { id, rows: 3, oninput: (e) => { obj[name] = e.target.value; changed(); } }); field.value = obj[name] || "";
      } else if (type === "lines") {
        field = h("textarea", { id, rows: Math.max(3, (obj[name] || []).length + 1), oninput: (e) => { obj[name] = e.target.value.split("\n").map((s) => s.trim()).filter(Boolean); changed(); } });
        field.value = (obj[name] || []).join("\n");
      } else if (type === "select") {
        const opts = typeof o.options === "function" ? o.options() : o.options;
        field = h("select", { id, onchange: (e) => { obj[name] = e.target.value; changed(true); } }, opts.map(([v, l]) => h("option", { value: v, selected: obj[name] === v }, l)));
      } else if (type === "check") {
        wrap.append(h("label", { class: "a-check" }, h("input", { type: "checkbox", checked: !!obj[name], onchange: (e) => { obj[name] = e.target.checked; changed(); } }), " " + label));
        continue;
      } else if (type === "image") {
        field = imageField(obj, name, o, () => changed(true));
      } else if (type === "rich") {
        field = richField(obj, name, () => changed());
      } else if (type === "levels") {
        field = levelsField(obj, name, () => changed());
      } else if (type === "id") {
        field = h("div", { class: "a-idrow" }, h("span", {}, o.prefix), h("input", { id, value: obj[name] || "", "data-auto": obj[name] ? "" : "1",
          oninput: (e) => { e.target.dataset.auto = ""; obj[name] = slug(e.target.value); changed(); } }));
        if (!obj[name]) obj[name] = uniqueId(key, slug(obj[o.from]), obj);
        field.querySelector("input").value = obj[name];
      }
      wrap.append(h("div", { class: "a-field" + (type === "rich" || type === "levels" ? " wide" : "") }, h("label", { for: id }, label), field, help));
    }
    return wrap;
  }
  function uniqueId(key, base, self) {
    const taken = new Set(st.files[key].data.filter((x) => x !== self).map((x) => x.id));
    let id = base || "item", n = 2;
    while (taken.has(id)) id = `${base}-${n++}`;
    return id;
  }
  function syncId(obj, fields) {
    const f = fields.find((x) => x[1] === "id");
    if (!f) return;
    const inp = $("#f-id");
    if (inp && inp.dataset.auto === "1") { obj.id = uniqueId(st.tab, slug(obj[f[3].from]), obj); inp.value = obj.id; }
  }
  function refreshItem(key) {
    const S = SCHEMA[key]; if (S.single) return;
    const li = document.querySelectorAll(".a-list li")[st.sel[key]]; if (!li) return;
    const it = st.files[key].data[st.sel[key]];
    li.querySelector("b").textContent = S.itemLabel(it);
    li.querySelector("small").textContent = S.itemSub(it);
    const img = li.querySelector("img"); if (img && S.thumb(it)) img.src = S.thumb(it);
  }

  /* picture: resize in the browser, then commit it to images/<folder>/ */
  function imageField(obj, name, o, changed) {
    const prev = h("img", { class: "a-preview", src: obj[name] || "", alt: "" });
    if (!obj[name]) prev.hidden = true;
    const path = h("input", { value: obj[name] || "", "aria-label": "Picture path", oninput: (e) => { obj[name] = e.target.value; prev.src = e.target.value; prev.hidden = !e.target.value; changed(); } });
    const file = h("input", { type: "file", accept: "image/*", hidden: true });
    const btn = h("button", { class: "a-btn ghost sm", type: "button", onclick: () => file.click() }, "Upload new picture");
    file.addEventListener("change", async () => {
      const f = file.files[0]; if (!f) return;
      btn.disabled = true; btn.textContent = "Uploading…";
      try {
        const b64 = await resize(f, o.max || 1200, o.square);
        const p = `images/${o.folder}/${slug(f.name.replace(/\.[^.]+$/, ""))}-${Date.now().toString(36)}.jpg`;
        await putFile(p, b64, null, `Upload picture ${p}`);
        obj[name] = p; path.value = p; prev.src = "data:image/jpeg;base64," + b64; prev.hidden = false; changed();
        toast("Picture uploaded. Click “Save & publish” to use it on the website.", "ok");
      } catch (err) { toast("Upload failed: " + err.message, "err"); }
      btn.disabled = false; btn.textContent = "Upload new picture"; file.value = "";
    });
    return h("div", { class: "a-image" }, prev, h("div", {}, btn, file, path));
  }
  function resize(file, max, square) {
    return new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => {
        let sx = 0, sy = 0, sw = img.width, sh = img.height;
        if (square) { const s = Math.min(sw, sh); sx = (sw - s) / 2; sy = (sh - s) / 2; sw = sh = s; }
        const k = Math.min(1, max / Math.max(sw, sh));
        const c = document.createElement("canvas"); c.width = Math.round(sw * k); c.height = Math.round(sh * k);
        const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
        g.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
        URL.revokeObjectURL(img.src);
        res(c.toDataURL("image/jpeg", 0.85).split(",")[1]);
      };
      img.onerror = () => rej(new Error("This file is not a picture the browser can read."));
      img.src = URL.createObjectURL(file);
    });
  }

  /* simple text editor: headings, bold, lists, links, or raw HTML */
  function clean(html) {
    const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
    const root = doc.body.firstChild;
    const ok = new Set(["P", "H2", "H3", "B", "STRONG", "I", "EM", "U", "UL", "OL", "LI", "A", "BR", "BLOCKQUOTE"]);
    (function walk(n) {
      for (const c of [...n.childNodes]) {
        if (c.nodeType === 1) {
          walk(c);
          if (!ok.has(c.tagName)) {
            if (["SCRIPT", "STYLE", "META", "LINK", "IFRAME", "OBJECT"].includes(c.tagName)) c.remove();
            else if (c.tagName === "DIV") { const p = doc.createElement("p"); p.append(...c.childNodes); c.replaceWith(p); }
            else c.replaceWith(...c.childNodes);
          } else {
            for (const a of [...c.attributes]) if (!(c.tagName === "A" && a.name === "href")) c.removeAttribute(a.name);
            if (c.tagName === "A") { const href = c.getAttribute("href") || ""; if (!/^(https?:|mailto:|tel:|[\w./?=#-]+$)/i.test(href)) c.removeAttribute("href"); else { c.setAttribute("target", "_blank"); c.setAttribute("rel", "noopener"); } }
          }
        } else if (c.nodeType === 8) c.remove();
      }
    })(root);
    /* loose text at the top level goes into paragraphs */
    const block = new Set(["P", "H2", "H3", "UL", "OL", "BLOCKQUOTE"]);
    let para = null;
    for (const c of [...root.childNodes]) {
      if (c.nodeType === 1 && block.has(c.tagName)) { para = null; continue; }
      if (c.nodeType === 3 && !c.textContent.trim() && !para) { c.remove(); continue; }
      if (!para) { para = doc.createElement("p"); c.before(para); }
      para.append(c);
    }
    return root.innerHTML.replace(/<p>(\s|<br>)*<\/p>/g, "").trim();
  }
  function richField(obj, name, changed) {
    const ed = h("div", { class: "a-rich prose", contenteditable: "true", html: obj[name] || "" });
    const raw = h("textarea", { class: "a-raw", rows: 12, hidden: true });
    const sync = () => { obj[name] = clean(ed.innerHTML); changed(); };
    ed.addEventListener("input", sync);
    ed.addEventListener("blur", () => { ed.innerHTML = obj[name] || ""; });
    raw.addEventListener("input", () => { obj[name] = clean(raw.value); changed(); });
    const cmd = (c, v) => () => { ed.focus(); document.execCommand(c, false, v); sync(); };
    const tools = h("div", { class: "a-rich-tools" },
      h("button", { type: "button", onclick: cmd("formatBlock", "H2"), title: "Heading" }, "Heading"),
      h("button", { type: "button", onclick: cmd("formatBlock", "P"), title: "Normal text" }, "Text"),
      h("button", { type: "button", onclick: cmd("bold"), title: "Bold" }, h("b", {}, "B")),
      h("button", { type: "button", onclick: cmd("italic"), title: "Italic" }, h("i", {}, "I")),
      h("button", { type: "button", onclick: cmd("insertUnorderedList"), title: "Bullet list" }, "• List"),
      h("button", { type: "button", onclick: cmd("insertOrderedList"), title: "Numbered list" }, "1. List"),
      h("button", { type: "button", title: "Link", onclick: () => { const u = prompt("Link address (https://…)"); if (u) cmd("createLink", u)(); } }, "Link"),
      h("button", { type: "button", class: "a-raw-btn", onclick: (e) => {
        const showRaw = raw.hidden;
        if (showRaw) raw.value = obj[name] || ""; else ed.innerHTML = obj[name] || "";
        raw.hidden = !showRaw; ed.hidden = showRaw; e.target.textContent = showRaw ? "Back to editor" : "HTML";
      } }, "HTML"));
    tools.addEventListener("mousedown", (e) => { if (e.target.closest("button") && !e.target.closest(".a-raw-btn")) e.preventDefault(); });
    ed.addEventListener("paste", (e) => {
      e.preventDefault();
      const html = e.clipboardData.getData("text/html"), text = e.clipboardData.getData("text/plain");
      document.execCommand("insertHTML", false, html ? clean(html) : text.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])).replace(/\n{2,}/g, "</p><p>").replace(/\n/g, "<br>"));
    });
    return h("div", { class: "a-richwrap" }, tools, ed, raw);
  }
  function levelsField(obj, name, changed) {
    obj[name] = obj[name] || [];
    const box = h("div", { class: "a-levels" });
    const draw = () => {
      box.innerHTML = "";
      obj[name].forEach((lv, i) => {
        const t = h("textarea", { rows: Math.max(4, lv.topics.length + 1), oninput: (e) => { lv.topics = e.target.value.split("\n").map((s) => s.trim()).filter(Boolean); changed(); } });
        t.value = lv.topics.join("\n");
        box.append(h("div", { class: "a-level" },
          h("div", { class: "a-level-head" },
            h("input", { value: lv.title, "aria-label": "Level name", oninput: (e) => { lv.title = e.target.value; changed(); } }),
            h("button", { type: "button", class: "a-btn danger sm", onclick: () => { if (confirm(`Remove “${lv.title}”?`)) { obj[name].splice(i, 1); changed(); draw(); } } }, "Remove")),
          h("small", { class: "a-help-t" }, "Topics, one per line"), t));
      });
      box.append(h("button", { type: "button", class: "a-btn ghost sm", onclick: () => { obj[name].push({ title: `Level ${obj[name].length + 1}`, topics: [] }); changed(); draw(); } }, "+ Add level"));
    };
    draw();
    return box;
  }

  /* ---------- save ---------- */
  function validate(key) {
    const d = st.files[key].data;
    if (key === "site") { if (!/^\d{10,15}$/.test(d.whatsapp || "")) return "The WhatsApp number must be digits only, with 91 in front."; return ""; }
    const S = SCHEMA[key], req = S.fields.filter((f) => f[3] && f[3].required).map((f) => f[0]);
    for (const [i, it] of d.entries()) for (const r of req) if (!String(it[r] || "").trim()) { st.sel[key] = i; return `“${S.fields.find((f) => f[0] === r)[2]}” is empty in item ${i + 1}.`; }
    if (d.some((x) => "id" in x)) { const ids = d.map((x) => x.id); const dup = ids.find((x, i) => ids.indexOf(x) !== i); if (dup) return `Two items have the same web address “${dup}”. Change one of them.`; }
    if (key === "articles") d.forEach((a) => { if (!a.excerpt) { const t = new DOMParser().parseFromString(a.body, "text/html").body.textContent.replace(/\s+/g, " ").trim(); a.excerpt = t.length > 190 ? t.slice(0, 190).replace(/\s\S*$/, "") + " …" : t; } });
    if (key === "gallery" && d.some((g) => !g.src)) return "A gallery item has no photo. Upload one or delete the item.";
    return "";
  }
  async function save(key) {
    const f = st.files[key];
    const problem = validate(key);
    if (problem) { toast(problem, "err"); render(); return; }
    const btn = $("#save"); btn.disabled = true; btn.textContent = "Saving…";
    try {
      f.sha = await putFile(FILES[key].path, textToB64(serialize(key)), f.sha, `Update ${FILES[key].label.toLowerCase()} from the admin panel`);
      f.dirty = false;
      toast("Saved. The website updates in about a minute.", "ok");
      render();
    } catch (err) {
      btn.disabled = false; btn.textContent = "Save & publish";
      toast(err.status === 409 || err.status === 422
        ? "Someone else changed this file since you opened the panel. Copy your changes somewhere, reload the page, and make them again."
        : "Could not save: " + err.message, "err");
    }
  }

  /* ---------- start ---------- */
  try { document.execCommand("defaultParagraphSeparator", false, "p"); } catch (e) { /* older browsers */ }
  const s = saved();
  if (s && s.token) {
    $("#l-token").value = s.token; $("#l-repo").value = s.repo; $("#l-branch").value = s.branch;
    $("#l-remember").checked = !!localStorage.getItem(LS);
    $("#login-form").requestSubmit();
  }
})();
