/*
  Reiki Technique: builds every page from the files in /data.
  Each HTML page sets <body data-page="..."> and has an empty <main id="app">.
*/
(function () {
  "use strict";

  const S = window.SITE || {};
  const COURSES = window.COURSES || [];
  const ARTICLES = window.ARTICLES || [];
  const TESTIMONIALS = window.TESTIMONIALS || [];
  const GALLERY = window.GALLERY || [];

  const page = document.body.dataset.page;
  const app = document.getElementById("app");
  const params = new URLSearchParams(location.search);

  /* ---------- helpers ---------- */
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const tel = (p) => "tel:" + p.replace(/[^\d+]/g, "");
  const waLink = (text) => "https://wa.me/" + S.whatsapp + (text ? "?text=" + encodeURIComponent(text) : "");
  const courseById = (id) => COURSES.find((c) => c.id === id);
  const articleById = (id) => ARTICLES.find((a) => a.id === id);
  const fmtDate = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  const CATS = { reiki: "Reiki", special: "Special Reiki", numerology: "Numerology" };
  const LANGS = { en: "English", as: "অসমীয়া" };

  const icon = {
    wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm8 7 8-5H4zm0 2L4 8v10h16V8z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a7 7 0 0 1 7 7c0 5.2-7 13-7 13S5 14.2 5 9a7 7 0 0 1 7-7zm0 9.5A2.5 2.5 0 1 0 12 6.5a2.5 2.5 0 0 0 0 5z"/></svg>',
    fb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 22v-8h2.7l.4-3.2h-3.1V8.8c0-.9.3-1.6 1.6-1.6h1.7V4.4a22 22 0 0 0-2.5-.1c-2.4 0-4.1 1.5-4.1 4.2v2.3H7.5V14h2.7v8z"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="m9.5 16.2-4-4L4 13.7l5.5 5.5L20 8.7l-1.4-1.4z"/></svg>',
  };

  /* ---------- shared layout ---------- */
  const NAV = [
    ["home", "index.html", "Home"],
    ["about", "about.html", "About"],
    ["courses", "courses.html", "Courses"],
    ["articles", "articles.html", "Articles"],
    ["gallery", "gallery.html", "Gallery"],
    ["contact", "contact.html", "Contact"],
  ];
  const navOf = { course: "courses", article: "articles" };
  const current = navOf[page] || page;

  function header() {
    const links = NAV.map(([k, href, label]) => `<a href="${href}"${k === current ? ' aria-current="page"' : ""}>${label}</a>`).join("");
    const h = document.createElement("header");
    h.className = "site-header";
    h.innerHTML = `
      <div class="wrap bar">
        <a class="brand" href="index.html" aria-label="Rupanjolis Reiki Clinic, home">
          <img src="images/brand/logo-mark.jpg" alt="" width="300" height="292">
          <span><b>Rupanjolis</b><small>Reiki Clinic</small></span>
        </a>
        <button class="menu-btn" aria-label="Open menu" aria-expanded="false" aria-controls="main-nav"><span></span><span></span><span></span></button>
        <nav id="main-nav" class="nav" aria-label="Main">${links}
          <a class="btn btn-sm" href="${waLink("Hello! I would like to know about your Reiki courses.")}" target="_blank" rel="noopener">${icon.wa} WhatsApp</a>
        </nav>
      </div>`;
    document.body.prepend(h);
    const btn = h.querySelector(".menu-btn"), nav = h.querySelector(".nav");
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
    });
    window.addEventListener("scroll", () => h.classList.toggle("scrolled", window.scrollY > 10), { passive: true });
  }

  function footer() {
    const f = document.createElement("footer");
    f.className = "site-footer";
    f.innerHTML = `
      <div class="wrap cols">
        <div>
          <img class="foot-logo" src="images/brand/logo.jpg" alt="Rupanjolis Reiki Clinic logo" width="600" height="598">
          <p>Reiki workshops, attunements and healing with ${esc(S.teacher)}, independent Reiki trainer in Jorhat, Assam.</p>
          ${S.facebookGroup ? `<a class="social" href="${esc(S.facebookGroup)}" target="_blank" rel="noopener">${icon.fb} Join our Facebook group</a>` : ""}
        </div>
        <div>
          <h4>Courses</h4>
          ${COURSES.map((c) => `<a href="course.html?id=${encodeURIComponent(c.id)}">${esc(c.title)}</a>`).join("")}
        </div>
        <div>
          <h4>Pages</h4>
          ${NAV.map(([, href, label]) => `<a href="${href}">${label}</a>`).join("")}
        </div>
        <div>
          <h4>Contact</h4>
          <p class="ic">${icon.pin}<a href="${esc(S.mapUrl)}" target="_blank" rel="noopener">${esc(S.address)}</a></p>
          <p class="ic">${icon.phone}<span>${(S.phones || []).map((p) => `<a href="${tel(p)}">${esc(p)}</a>`).join("<br>")}</span></p>
          <p class="ic">${icon.mail}<a href="mailto:${esc(S.email)}">${esc(S.email)}</a></p>
        </div>
      </div>
      <p class="wrap copy">&copy; ${new Date().getFullYear()} ${esc(S.name)} &middot; ${esc(S.clinic)}, Jorhat, Assam</p>`;
    document.body.append(f);

    const fab = document.createElement("a");
    fab.className = "wa-fab";
    fab.href = waLink("Hello! I would like to know about your Reiki courses.");
    fab.target = "_blank";
    fab.rel = "noopener";
    fab.setAttribute("aria-label", "Chat with us on WhatsApp");
    fab.innerHTML = icon.wa;
    document.body.append(fab);
  }

  /* ---------- building blocks ---------- */
  const pageHead = (title, lead, crumb) => `
    <section class="page-head"><div class="wrap">
      ${crumb ? `<p class="crumb">${crumb}</p>` : ""}
      <h1>${title}</h1>${lead ? `<p class="lead">${lead}</p>` : ""}
    </div></section>`;

  const courseCard = (c) => `
    <article class="card course-card" data-cat="${esc(c.category)}">
      <a class="card-img" href="course.html?id=${encodeURIComponent(c.id)}"><img src="${esc(c.image)}" alt="${esc(c.title)}" loading="lazy" width="800" height="800"></a>
      <div class="card-body">
        <span class="tag">${esc(CATS[c.category] || c.category)}</span>
        <h3><a href="course.html?id=${encodeURIComponent(c.id)}">${esc(c.title)}</a></h3>
        <p>${esc(c.summary)}</p>
        <p class="meta">${esc(c.mode)}${c.fee ? " &middot; " + esc(c.fee) : ""}</p>
        <a class="link" href="course.html?id=${encodeURIComponent(c.id)}">View course &rarr;</a>
      </div>
    </article>`;

  const articleCard = (a) => `
    <a class="card post-card" href="article.html?id=${encodeURIComponent(a.id)}" lang="${esc(a.lang)}">
      <span class="card-img"><img src="${esc(a.image)}" alt="" loading="lazy"></span>
      <span class="card-body">
        <span class="tag" lang="${a.lang === "as" ? "as" : "en"}">${esc(LANGS[a.lang])}</span>
        <h3>${esc(a.title)}</h3>
        <p>${esc(a.excerpt)}</p>
        <span class="link" lang="en">Read article &rarr;</span>
      </span>
    </a>`;

  const testimonialCard = (t, i) => {
    const c = courseById(t.course);
    return `
    <figure class="quote">
      <img src="${esc(t.photo)}" alt="${esc(t.name)}" loading="lazy" width="320" height="320">
      <blockquote lang="${esc(t.lang)}"><p>${esc(t.quote)}</p></blockquote>
      <figcaption><b>${esc(t.name)}</b>${c ? `<span>${esc(c.title)}</span>` : ""}</figcaption>
      <button class="link story-btn" data-i="${i}">Read full story</button>
    </figure>`;
  };

  function storyDialog() {
    let dlg = document.getElementById("story");
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.id = "story";
      dlg.className = "modal";
      document.body.append(dlg);
      dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.closest(".close")) dlg.close(); });
    }
    return dlg;
  }
  function bindStories(root) {
    root.querySelectorAll(".story-btn").forEach((b) => b.addEventListener("click", () => {
      const t = TESTIMONIALS[+b.dataset.i];
      const dlg = storyDialog();
      dlg.innerHTML = `<div class="modal-in"><button class="close" aria-label="Close">&times;</button>
        <div class="story-head"><img src="${esc(t.photo)}" alt=""><h2>${esc(t.name)}</h2></div>
        <div class="prose" lang="${esc(t.lang)}">${t.story}</div></div>`;
      dlg.showModal();
    }));
  }

  const ctaBand = (text) => `
    <section class="cta"><div class="wrap cta-in">
      <h2>${text || "Grab the opportunity and enhance your ability"}</h2>
      <div class="actions">
        <a class="btn btn-light" href="${waLink("Hello! I would like to book a Reiki course.")}" target="_blank" rel="noopener">${icon.wa} Book on WhatsApp</a>
        <a class="btn btn-ghost-light" href="${tel(S.phones[0])}">${icon.phone} ${esc(S.phones[0])}</a>
      </div>
    </div></section>`;

  /* ---------- pages ---------- */
  const pages = {};

  pages.home = () => {
    const featured = COURSES.filter((c) => c.featured);
    const latest = ARTICLES.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
    app.innerHTML = `
      <section class="hero">
        <div class="hero-bg" style="background-image:url('images/gallery/group-photo.jpg')"></div>
        <div class="wrap hero-grid"><div class="hero-in">
          <p class="kicker" lang="as">ৰেইকি : আত্ম-উপলদ্ধিৰ অন্য এক নাম</p>
          <h1>${esc(S.tagline)}</h1>
          <p class="lead">Reiki workshops, attunements and healing in Jorhat, Assam, with ${esc(S.teacher)}, independent Reiki trainer.</p>
          <div class="actions">
            <a class="btn" href="courses.html">Explore courses</a>
            <a class="btn btn-ghost-light" href="${waLink("Hello! I would like to know about your Reiki courses.")}" target="_blank" rel="noopener">${icon.wa} Ask on WhatsApp</a>
          </div>
          <ul class="stats">
            <li><b>${COURSES.length}</b><span>courses</span></li>
            <li><b>${ARTICLES.length}</b><span>articles in English &amp; Assamese</span></li>
            <li><b>Since 2019</b><span>seminars in Jorhat</span></li>
          </ul>
        </div>
        <img class="hero-logo" src="images/brand/logo.jpg" alt="Rupanjolis Reiki Clinic logo" width="600" height="598"></div>
      </section>

      <section class="band"><div class="wrap split">
        <div class="split-img"><img src="images/articles/reiki-hands.jpg" alt="Hands holding the word Reiki" loading="lazy"></div>
        <div>
          <p class="eyebrow">What is Reiki?</p>
          <h2>Universal life force energy</h2>
          <p>Reiki is a Japanese word which means universal life force energy. It is a natural healing power through which we can heal ourselves, others, and any object. Our body is an energy centre full of life force, and the whole universe is full of energy from which we constantly draw.</p>
          <p>This cosmic energy flows through the seven major energy centres, the chakras, and from there into the glands of the body.</p>
          <a class="link" href="article.html?id=what-is-reiki">Read more about Reiki &rarr;</a>
        </div>
      </div></section>

      <section class="band soft"><div class="wrap">
        <div class="section-head"><div><p class="eyebrow">Learn with us</p><h2>Our courses</h2></div><a class="link" href="courses.html">All ${COURSES.length} courses &rarr;</a></div>
        <div class="grid g3">${featured.map(courseCard).join("")}</div>
      </div></section>

      <section class="band"><div class="wrap">
        <div class="section-head"><div><p class="eyebrow">Student stories</p><h2>What people say</h2></div></div>
        <div class="slider" id="t-slider">
          <div class="track">${TESTIMONIALS.map(testimonialCard).join("")}</div>
          <div class="slider-nav"><button class="prev" aria-label="Previous">&larr;</button><button class="next" aria-label="Next">&rarr;</button></div>
        </div>
      </div></section>

      <section class="band soft"><div class="wrap">
        <div class="section-head"><div><p class="eyebrow">Articles</p><h2>Read about Reiki</h2></div><a class="link" href="articles.html">All articles &rarr;</a></div>
        <div class="grid g3">${latest.map(articleCard).join("")}</div>
      </div></section>
      ${ctaBand()}`;
    bindStories(app);
    const track = app.querySelector("#t-slider .track");
    const step = () => track.firstElementChild.getBoundingClientRect().width + 24;
    app.querySelector("#t-slider .prev").onclick = () => track.scrollBy({ left: -step(), behavior: "smooth" });
    app.querySelector("#t-slider .next").onclick = () => track.scrollBy({ left: step(), behavior: "smooth" });
  };

  pages.about = () => {
    app.innerHTML = `
      ${pageHead("About us", `${esc(S.teacher)} (<span lang="as">ৰূপাঞ্জলী সৎনামী</span>), independent Reiki trainer, Jorhat`)}
      <section class="band"><div class="wrap split">
        <div class="prose">
          <p>I welcome each and every one of you to join this spiritual journey. This website was created to support practitioners as well as newcomers in their business and life to manifest their goals.</p>
          <p>In my youth I had to face many physical, mental and social problems. That is why I have been looking for ways to improve the health of myself and others, as well as personal growth. I was introduced to Reiki almost 9 years ago, receiving my attunements in different parts of India and my Reiki Master certification, and it has been an integral part of my life, both personally and professionally, ever since.</p>
          <p>Teaching is the area I love most, as I am a teacher too. I am grateful for the opportunity to teach people the best way to improve their life and health through Reiki. It is my honour to be a part of this wonderful mission.</p>
        </div>
        <div class="split-img"><img src="images/gallery/seminar-hall.jpg" alt="Reiki seminar in a hall in Jorhat" loading="lazy"></div>
      </div></section>
      <section class="band soft"><div class="wrap">
        <div class="grid g3 values">
          <div class="value"><h3>Attunement by the Grandmaster</h3><p>Every Reiki level includes an attunement given by the Grandmaster.</p></div>
          <div class="value"><h3>Taught in Assamese &amp; English</h3><p>Seminars in Jorhat and online classes, with articles in both languages.</p></div>
          <div class="value"><h3>Support after the course</h3><p>Students stay connected through our Facebook and WhatsApp groups.</p></div>
        </div>
      </div></section>
      <section class="band"><div class="wrap split">
        <div class="split-img small"><img src="images/articles/mikao-usui.jpg" alt="Mikao Usui" loading="lazy"></div>
        <div><p class="eyebrow">The Usui tradition</p><h2>Mikao Usui</h2><p>Our Reiki teaching follows the Usui system of Reiki, named after Mikao Usui, who founded it in Japan.</p><a class="btn" href="courses.html">See our courses</a></div>
      </div></section>
      ${ctaBand()}`;
  };

  pages.courses = () => {
    const cats = ["all", ...new Set(COURSES.map((c) => c.category))];
    app.innerHTML = `
      ${pageHead("Our courses", "Reiki from Level 1 to Grand Master, special Reiki courses and numerology.")}
      <section class="band"><div class="wrap">
        <div class="toolbar">
          <div class="chips" role="group" aria-label="Filter by type">${cats.map((c, i) => `<button class="chip" data-cat="${esc(c)}" aria-pressed="${i === 0}">${c === "all" ? "All" : esc(CATS[c] || c)}</button>`).join("")}</div>
          <label class="search"><span class="sr">Search courses</span><input type="search" id="q" placeholder="Search courses…"></label>
        </div>
        <div class="grid g3" id="list"></div>
        <p class="empty" id="empty" hidden>No course matches your search.</p>
      </div></section>
      ${ctaBand()}`;
    let cat = params.get("type") || "all", q = "";
    const list = app.querySelector("#list"), empty = app.querySelector("#empty");
    const render = () => {
      const words = q.toLowerCase().trim();
      const found = COURSES.filter((c) => (cat === "all" || c.category === cat) &&
        (!words || [c.title, c.subtitle, c.summary, ...(c.highlights || []), ...(c.levels || []).flatMap((l) => l.topics)].join(" ").toLowerCase().includes(words)));
      list.innerHTML = found.map(courseCard).join("");
      empty.hidden = found.length > 0;
      app.querySelectorAll(".chip").forEach((b) => b.setAttribute("aria-pressed", b.dataset.cat === cat));
    };
    app.querySelectorAll(".chip").forEach((b) => b.addEventListener("click", () => { cat = b.dataset.cat; render(); }));
    app.querySelector("#q").addEventListener("input", (e) => { q = e.target.value; render(); });
    render();
  };

  pages.course = () => {
    const c = courseById(params.get("id"));
    if (!c) return notFound("We could not find that course.", "courses.html", "See all courses");
    document.title = `${c.title} | ${S.name}`;
    const stories = TESTIMONIALS.map((t, i) => [t, i]).filter(([t]) => t.course === c.id);
    const others = COURSES.filter((o) => o.id !== c.id).slice(0, 3);
    app.innerHTML = `
      ${pageHead(esc(c.title), esc(c.subtitle), `<a href="courses.html">Courses</a> / ${esc(CATS[c.category] || "")}`)}
      <section class="band"><div class="wrap course-layout">
        <div class="course-main">
          <img class="course-hero" src="${esc(c.image)}" alt="${esc(c.title)}" width="800" height="800">
          <h2>About this course</h2>
          <p class="lead-sm">${esc(c.summary)}</p>
          <ul class="ticks">${(c.highlights || []).map((h) => `<li>${icon.check}<span>${esc(h)}</span></li>`).join("")}</ul>
          ${c.description ? `<div class="prose">${c.description}</div>` : ""}
          ${(c.levels || []).length ? `
            <h2>Course content</h2>
            <div class="accordion">${c.levels.map((l, i) => `
              <details${i === 0 ? " open" : ""}><summary><span>${esc(l.title)}</span><small>${l.topics.length} topics</small></summary>
                <ol>${l.topics.map((t) => `<li>${esc(t)}</li>`).join("")}</ol></details>`).join("")}
            </div>` : `<div class="note-box"><p>For the full syllabus, fees and the next batch date of the ${esc(c.title)} course, message us on WhatsApp or call us.</p></div>`}
        </div>
        <aside class="course-side">
          <div class="panel sticky">
            <h3>Course details</h3>
            <dl class="facts">
              <dt>Type</dt><dd>${esc(CATS[c.category] || c.category)}</dd>
              <dt>Where</dt><dd>${esc(c.mode)}</dd>
              <dt>Fee</dt><dd>${c.fee ? esc(c.fee) : "Ask us"}</dd>
              <dt>Next batch</dt><dd>${c.nextBatch ? esc(c.nextBatch) : "Ask us"}</dd>
            </dl>
            <form class="form" id="enquiry">
              <h3>Enquire about this course</h3>
              <label for="e-name">Your name</label><input id="e-name" name="name" required autocomplete="name">
              <label for="e-phone">Phone / WhatsApp</label><input id="e-phone" name="phone" type="tel" required autocomplete="tel">
              <label for="e-pref">I prefer</label>
              <select id="e-pref" name="pref"><option>In person, Jorhat</option><option>Online</option><option>Either is fine</option></select>
              <label for="e-msg">Message (optional)</label><textarea id="e-msg" name="msg" rows="3"></textarea>
              <button class="btn btn-block" type="submit">${icon.wa} Send on WhatsApp</button>
              <p class="note">Opens WhatsApp with your enquiry filled in, ready to send to us.</p>
            </form>
          </div>
        </aside>
      </div></section>
      ${stories.length ? `<section class="band soft"><div class="wrap"><h2>What our students say</h2><div class="grid g3">${stories.map(([t, i]) => testimonialCard(t, i)).join("")}</div></div></section>` : ""}
      <section class="band"><div class="wrap"><h2>Other courses</h2><div class="grid g3">${others.map(courseCard).join("")}</div></div></section>
      ${ctaBand()}`;
    bindStories(app);
    app.querySelector("#enquiry").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = e.target.elements;
      const text = `Hello! I would like to enquire about the *${c.title}* course.\n\nName: ${f.name.value.trim()}\nPhone: ${f.phone.value.trim()}\nPreference: ${f.pref.value}` + (f.msg.value.trim() ? `\nMessage: ${f.msg.value.trim()}` : "");
      window.open(waLink(text), "_blank", "noopener");
    });
  };

  pages.articles = () => {
    app.innerHTML = `
      ${pageHead("Articles", "Read about Reiki in English and in Assamese.")}
      <section class="band"><div class="wrap">
        <div class="toolbar">
          <div class="chips" role="group" aria-label="Filter by language">
            <button class="chip" data-lang="all">All</button><button class="chip" data-lang="en">English</button><button class="chip" data-lang="as" lang="as">অসমীয়া</button>
          </div>
          <label class="search"><span class="sr">Search articles</span><input type="search" id="q" placeholder="Search articles…"></label>
        </div>
        <div class="grid g3" id="list"></div>
        <p class="empty" id="empty" hidden>No article matches your search.</p>
      </div></section>`;
    let lang = params.get("lang") || "all", q = "";
    const list = app.querySelector("#list"), empty = app.querySelector("#empty");
    const render = () => {
      const words = q.toLowerCase().trim();
      const found = ARTICLES.filter((a) => (lang === "all" || a.lang === lang) && (!words || (a.title + " " + a.body).toLowerCase().includes(words)));
      list.innerHTML = found.map(articleCard).join("");
      empty.hidden = found.length > 0;
      app.querySelectorAll(".chip").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === lang));
    };
    app.querySelectorAll(".chip").forEach((b) => b.addEventListener("click", () => { lang = b.dataset.lang; render(); }));
    app.querySelector("#q").addEventListener("input", (e) => { q = e.target.value; render(); });
    render();
  };

  pages.article = () => {
    const a = articleById(params.get("id"));
    if (!a) return notFound("We could not find that article.", "articles.html", "See all articles");
    document.title = `${a.title} | ${S.name}`;
    const same = ARTICLES.filter((x) => x.lang === a.lang);
    const i = same.indexOf(a), prev = same[i - 1], next = same[i + 1];
    const more = ARTICLES.filter((x) => x.id !== a.id && x.lang === a.lang).slice(0, 3);
    app.innerHTML = `
      ${pageHead(`<span lang="${esc(a.lang)}">${esc(a.title)}</span>`, `${fmtDate(a.date)} &middot; ${esc(LANGS[a.lang])}`, `<a href="articles.html">Articles</a> / <a href="articles.html?lang=${a.lang}">${esc(LANGS[a.lang])}</a>`)}
      <section class="band"><div class="wrap narrow">
        <img class="article-img" src="${esc(a.image)}" alt="">
        <div class="prose" lang="${esc(a.lang)}">${a.body}</div>
        <nav class="pager" aria-label="More articles">
          ${prev ? `<a href="article.html?id=${encodeURIComponent(prev.id)}"><small>&larr; Previous</small><span lang="${esc(prev.lang)}">${esc(prev.title)}</span></a>` : "<span></span>"}
          ${next ? `<a class="next" href="article.html?id=${encodeURIComponent(next.id)}"><small>Next &rarr;</small><span lang="${esc(next.lang)}">${esc(next.title)}</span></a>` : "<span></span>"}
        </nav>
      </div></section>
      ${more.length ? `<section class="band soft"><div class="wrap"><h2>More articles</h2><div class="grid g3">${more.map(articleCard).join("")}</div></div></section>` : ""}
      ${ctaBand("Want to learn Reiki yourself?")}`;
  };

  pages.gallery = () => {
    app.innerHTML = `
      ${pageHead("Gallery", "Our seminars in Jorhat, group healing and healing crystals.")}
      <section class="band"><div class="wrap">
        <div class="masonry">${GALLERY.map((g, i) => `<button class="gal" data-i="${i}"><img src="${esc(g.src)}" alt="${esc(g.caption)}" loading="lazy"><span>${esc(g.caption)}</span></button>`).join("")}</div>
      </div></section>
      <dialog class="modal lightbox" id="lb"><div class="lb-in"><button class="close" aria-label="Close">&times;</button><button class="lb-prev" aria-label="Previous photo">&larr;</button><figure><img alt=""><figcaption></figcaption></figure><button class="lb-next" aria-label="Next photo">&rarr;</button></div></dialog>
      ${ctaBand("Join our next seminar")}`;
    const lb = app.querySelector("#lb"), img = lb.querySelector("img"), cap = lb.querySelector("figcaption");
    let cur = 0;
    const show = (i) => { cur = (i + GALLERY.length) % GALLERY.length; img.src = GALLERY[cur].src; img.alt = GALLERY[cur].caption; cap.textContent = GALLERY[cur].caption; };
    app.querySelectorAll(".gal").forEach((b) => b.addEventListener("click", () => { show(+b.dataset.i); lb.showModal(); }));
    lb.querySelector(".lb-prev").onclick = () => show(cur - 1);
    lb.querySelector(".lb-next").onclick = () => show(cur + 1);
    lb.addEventListener("click", (e) => { if (e.target === lb || e.target.closest(".close")) lb.close(); });
    lb.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") show(cur - 1); if (e.key === "ArrowRight") show(cur + 1); });
  };

  pages.contact = () => {
    const pre = courseById(params.get("course"));
    app.innerHTML = `
      ${pageHead("Contact us", "Ask about a workshop, a course or a healing session.")}
      <section class="band"><div class="wrap split top">
        <div class="contact-list">
          <a class="contact-item" href="${waLink("Hello! I would like to know about your Reiki courses.")}" target="_blank" rel="noopener">${icon.wa}<span><b>WhatsApp</b>Chat with us: ${esc(S.phones[0])}</span></a>
          ${(S.phones || []).map((p) => `<a class="contact-item" href="${tel(p)}">${icon.phone}<span><b>Call</b>${esc(p)}</span></a>`).join("")}
          <a class="contact-item" href="mailto:${esc(S.email)}">${icon.mail}<span><b>Email</b>${esc(S.email)}</span></a>
          <a class="contact-item" href="${esc(S.mapUrl)}" target="_blank" rel="noopener">${icon.pin}<span><b>Visit</b>${esc(S.address)}</span></a>
          ${S.facebookGroup ? `<a class="contact-item" href="${esc(S.facebookGroup)}" target="_blank" rel="noopener">${icon.fb}<span><b>Facebook</b>Join our Reiki group</span></a>` : ""}
        </div>
        <form class="panel form" id="contact-form">
          <h2>Send us a message</h2>
          <label for="c-name">Your name</label><input id="c-name" name="name" required autocomplete="name">
          <label for="c-phone">Phone / WhatsApp</label><input id="c-phone" name="phone" type="tel" autocomplete="tel">
          <label for="c-course">About</label>
          <select id="c-course" name="course"><option value="">General question</option>${COURSES.map((c) => `<option${pre && pre.id === c.id ? " selected" : ""}>${esc(c.title)}</option>`).join("")}<option>Healing session</option></select>
          <label for="c-msg">Message</label><textarea id="c-msg" name="msg" rows="5" required></textarea>
          <div class="btn-row">
            <button class="btn" type="submit" value="wa">${icon.wa} Send on WhatsApp</button>
            <button class="btn btn-outline" type="submit" value="mail">${icon.mail} Send by email</button>
          </div>
          <p class="note">Your message opens in WhatsApp or your email app, ready to send. Nothing is stored on this website.</p>
        </form>
      </div></section>`;
    app.querySelector("#contact-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = e.target.elements;
      const about = f.course.value || "General question";
      const text = `Hello! My name is ${f.name.value.trim()}.\nAbout: ${about}` + (f.phone.value.trim() ? `\nPhone: ${f.phone.value.trim()}` : "") + `\n\n${f.msg.value.trim()}`;
      if (e.submitter && e.submitter.value === "mail") {
        location.href = `mailto:${S.email}?subject=${encodeURIComponent("Enquiry: " + about)}&body=${encodeURIComponent(text)}`;
      } else {
        window.open(waLink(text), "_blank", "noopener");
      }
    });
  };

  function notFound(msg, href, label) {
    document.title = `Page not found | ${S.name}`;
    app.innerHTML = `${pageHead("Not found", esc(msg || "This page does not exist."))}
      <section class="band"><div class="wrap center"><a class="btn" href="${href || "index.html"}">${label || "Go to the home page"}</a></div></section>`;
  }
  pages.notfound = () => notFound();

  /* ---------- start ---------- */
  header();
  (pages[page] || pages.notfound)();
  footer();
})();
