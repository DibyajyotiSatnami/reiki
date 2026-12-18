{
  const C = window.SITE_CONFIG || {};
  const $$ = s => document.querySelectorAll(s);
  const digits = p => p.replace(/[^\d+]/g, "");
  const menu = document.querySelector(".menu"), nav = document.querySelector(".nav");
  if (menu) menu.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menu.setAttribute("aria-expanded", open);
  });
  $$(".yr").forEach(e => e.textContent = new Date().getFullYear());
  $$(".cfg-address").forEach(e => { e.textContent = C.address || ""; });
  $$(".cfg-phones").forEach(e => {
    e.textContent = "";
    (C.phones || []).forEach((p, i) => {
      const a = document.createElement("a"); a.href = "tel:" + digits(p); a.textContent = p;
      a.style.display = "inline"; e.appendChild(a);
      if (i < C.phones.length - 1) e.appendChild(document.createTextNode(", "));
    });
  });
  $$(".cfg-email").forEach(e => {
    e.textContent = "";
    if (C.email) { const a = document.createElement("a"); a.href = "mailto:" + C.email; a.textContent = C.email; a.style.display = "inline"; e.appendChild(a); }
  });
  $$(".cfg-fb").forEach(e => { if (C.facebookGroup) e.href = C.facebookGroup; else e.hidden = true; });
  $$(".cfg-call").forEach(e => { if (C.phones && C.phones[0]) { e.href = "tel:" + digits(C.phones[0]); e.textContent = "Call " + C.phones[0]; } else e.hidden = true; });
  if (C.whatsapp) $$(".cfg-call").forEach(e => {
    const w = document.createElement("a"); w.className = "btn small"; w.textContent = "WhatsApp";
    w.href = "https://wa.me/" + C.whatsapp; w.target = "_blank"; w.rel = "noopener"; e.after(w);
  });
  const f = document.getElementById("contact-form");
  if (f) f.addEventListener("submit", ev => {
    ev.preventDefault();
    const v = id => document.getElementById(id).value.trim();
    const body = `Name: ${v("cf-name")}\nEmail: ${v("cf-email")}\nWhatsApp: ${v("cf-wa")}\n\n${v("cf-msg")}`;
    location.href = "mailto:" + (C.email || "") + "?subject=" + encodeURIComponent("Message from the website") + "&body=" + encodeURIComponent(body);
    document.getElementById("cf-note").textContent = "Your email app should open with the message. If it doesn't, write to " + (C.email || "us") + ".";
  });
}
