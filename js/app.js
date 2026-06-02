/* =========================================================
   AURELIO — interactions & content
   Vanilla JS, no build step. Handles the preloader, custom
   cursor, navigation, scroll reveals, animated counters,
   the filterable menu, the testimonial carousel and the
   reservation form.
   ========================================================= */
(function () {
  "use strict";

  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const $ = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));

  /* ---------------------------------------------------------
     Preloader
     --------------------------------------------------------- */
  (function preloader() {
    const el = $("#preloader");
    const fill = $("#loaderFill");
    if (!el) return;
    let p = 0;
    const timer = setInterval(() => {
      p = Math.min(100, p + Math.random() * 18);
      if (fill) fill.style.width = p + "%";
      if (p >= 100) {
        clearInterval(timer);
        setTimeout(done, 350);
      }
    }, 160);

    function done() {
      el.classList.add("is-done");
      document.body.classList.add("is-loaded");
      window.dispatchEvent(new Event("aurelio:loaded"));
    }
    // Safety net: never trap the user behind the loader.
    window.addEventListener("load", () => {
      p = 100;
      if (fill) fill.style.width = "100%";
    });
    setTimeout(done, 4200);
  })();

  /* ---------------------------------------------------------
     Custom cursor
     --------------------------------------------------------- */
  (function cursor() {
    const el = $("#cursor");
    if (!el || window.matchMedia("(hover: none)").matches) return;
    const dot = $(".cursor__dot", el);
    const ring = $(".cursor__ring", el);
    let mx = 0, my = 0, rx = 0, ry = 0;

    window.addEventListener(
      "pointermove",
      (e) => {
        mx = e.clientX;
        my = e.clientY;
        dot.style.left = mx + "px";
        dot.style.top = my + "px";
      },
      { passive: true }
    );

    (function loop() {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.left = rx + "px";
      ring.style.top = ry + "px";
      requestAnimationFrame(loop);
    })();

    document.addEventListener("pointerdown", () => el.classList.add("is-down"));
    document.addEventListener("pointerup", () => el.classList.remove("is-down"));

    document.addEventListener("pointerover", (e) => {
      if (e.target.closest("[data-cursor], a, button")) el.classList.add("is-hover");
    });
    document.addEventListener("pointerout", (e) => {
      if (e.target.closest("[data-cursor], a, button")) el.classList.remove("is-hover");
    });
  })();

  /* ---------------------------------------------------------
     Navigation: scroll state, mobile toggle, scroll progress
     --------------------------------------------------------- */
  (function nav() {
    const nav = $("#nav");
    const toggle = $("#navToggle");
    const links = $("#navLinks");
    const progress = $("#scrollProgress");

    const onScroll = () => {
      const y = window.scrollY;
      if (nav) nav.classList.toggle("is-scrolled", y > 40);
      if (progress) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (toggle && nav) {
      toggle.addEventListener("click", () => {
        const open = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(open));
      });
    }
    if (links) {
      links.addEventListener("click", (e) => {
        if (e.target.closest("a")) {
          nav.classList.remove("is-open");
          toggle?.setAttribute("aria-expanded", "false");
        }
      });
    }
  })();

  /* ---------------------------------------------------------
     Scroll reveal
     --------------------------------------------------------- */
  (function reveal() {
    const items = $$(".reveal");
    if (prefersReduced || !("IntersectionObserver" in window)) {
      items.forEach((i) => i.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    items.forEach((i) => io.observe(i));
  })();

  /* ---------------------------------------------------------
     Animated counters
     --------------------------------------------------------- */
  (function counters() {
    const nums = $$(".stat__num");
    if (!nums.length) return;
    const run = (el) => {
      const target = parseInt(el.dataset.count, 10) || 0;
      const suffix = el.dataset.suffix || "";
      const dur = 1600;
      const start = performance.now();
      const step = (now) => {
        const t = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if (prefersReduced || !("IntersectionObserver" in window)) {
      nums.forEach((n) => (n.textContent = n.dataset.count + (n.dataset.suffix || "")));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            run(e.target);
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    nums.forEach((n) => io.observe(n));
  })();

  /* ---------------------------------------------------------
     Menu data + filtering
     --------------------------------------------------------- */
  (function menu() {
    const list = $("#menuList");
    const tabs = $("#menuTabs");
    if (!list || !tabs) return;

    const data = {
      antipasti: [
        { e: "🍅", n: "Bruschetta al Pomodoro", d: "Pane tostato, pomodoro San Marzano, aglio e basilico.", p: "€9", tag: "Veg" },
        { e: "🧀", n: "Burrata Pugliese", d: "Burrata cremosa, pomodorini confit, olio EVO.", p: "€18" },
        { e: "🥩", n: "Carpaccio di Manzo", d: "Manzo crudo, rucola, scaglie di Parmigiano e tartufo.", p: "€16" },
        { e: "🦑", n: "Calamari Fritti", d: "Calamari dorati, maionese al limone di Amalfi.", p: "€14" },
      ],
      primi: [
        { e: "🍝", n: "Spaghetti alla Carbonara", d: "Guanciale, tuorlo, pecorino romano e pepe nero.", p: "€16", tag: "Classico" },
        { e: "🍄", n: "Risotto ai Porcini", d: "Carnaroli, funghi porcini e mantecatura al burro.", p: "€19" },
        { e: "🍝", n: "Tagliatelle al Tartufo", d: "Pasta all'uovo tirata a mano e tartufo nero.", p: "€28", tag: "Chef" },
        { e: "🧆", n: "Lasagne della Nonna", d: "Ragù bolognese, besciamella e Parmigiano 24 mesi.", p: "€17" },
      ],
      secondi: [
        { e: "🍖", n: "Osso Buco alla Milanese", d: "Stinco di vitello brasato, gremolata e risotto giallo.", p: "€26" },
        { e: "🐟", n: "Branzino in Crosta di Sale", d: "Pescato del giorno, erbe mediterranee, olio biologico.", p: "€32" },
        { e: "🥩", n: "Bistecca alla Fiorentina", d: "T-bone di Chianina, rosmarino e sale Maldon. (per 2)", p: "€58", tag: "Da 2" },
        { e: "🍗", n: "Pollo alla Parmigiana", d: "Petto di pollo, pomodoro, mozzarella e basilico.", p: "€21" },
      ],
      dolci: [
        { e: "🍰", n: "Tiramisù Aurelio", d: "Savoiardi, mascarpone e caffè espresso del torrefattore.", p: "€11", tag: "Firma" },
        { e: "🍮", n: "Panna Cotta", d: "Crema cotta alla vaniglia e coulis di frutti di bosco.", p: "€9" },
        { e: "🥧", n: "Cannoli Siciliani", d: "Cialda croccante, ricotta di pecora e pistacchio di Bronte.", p: "€10" },
        { e: "🍨", n: "Gelato Artigianale", d: "Selezione di gusti del giorno, mantecato in casa.", p: "€8", tag: "Veg" },
      ],
    };

    const render = (cat) => {
      const items = data[cat] || [];
      list.innerHTML = items
        .map(
          (it, i) => `
        <div class="mitem" style="animation-delay:${i * 70}ms">
          <span class="mitem__emoji">${it.e}</span>
          <span class="mitem__name">${it.n}${it.tag ? `<span class="mitem__tag">${it.tag}</span>` : ""}
            <span>${it.d}</span>
          </span>
          <span class="mitem__price">${it.p}</span>
        </div>`
        )
        .join("");
    };

    tabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".menu__tab");
      if (!btn) return;
      $$(".menu__tab", tabs).forEach((t) => t.classList.remove("is-active"));
      btn.classList.add("is-active");
      render(btn.dataset.cat);
    });

    render("antipasti");
  })();

  /* ---------------------------------------------------------
     Testimonials carousel
     --------------------------------------------------------- */
  (function quotes() {
    const text = $("#quoteText");
    const author = $("#quoteAuthor");
    const dotsWrap = $("#quoteDots");
    if (!text || !author || !dotsWrap) return;

    const data = [
      { q: "Un'esperienza che resta nel cuore. La pasta più buona fuori dall'Italia, servita in un'atmosfera magica.", a: "— La Repubblica Gastronomica" },
      { q: "Ogni piatto è un piccolo capolavoro. Il servizio è impeccabile e la cantina, semplicemente straordinaria.", a: "— Gambero Rosso · 3 Forchette" },
      { q: "Da Aurelio si respira l'Italia autentica. Una serata che vale ogni singolo viaggio.", a: "— Marco & Giulia, Milano" },
      { q: "Il tiramisù migliore della mia vita. Torneremo, senza alcun dubbio.", a: "— Elena R., recensione a 5 stelle" },
    ];

    let idx = 0;
    dotsWrap.innerHTML = data
      .map((_, i) => `<button aria-label="Recensione ${i + 1}"></button>`)
      .join("");
    const dots = $$("button", dotsWrap);

    const show = (i) => {
      idx = (i + data.length) % data.length;
      text.style.opacity = "0";
      setTimeout(() => {
        text.textContent = data[idx].q;
        author.textContent = data[idx].a;
        text.style.opacity = "1";
      }, 280);
      dots.forEach((d, di) => d.classList.toggle("is-active", di === idx));
    };

    dots.forEach((d, i) => d.addEventListener("click", () => show(i)));
    show(0);

    let timer = setInterval(() => show(idx + 1), 6000);
    dotsWrap.addEventListener("click", () => {
      clearInterval(timer);
      timer = setInterval(() => show(idx + 1), 6000);
    });
  })();

  /* ---------------------------------------------------------
     Reservation form (front-end validation + confirmation)
     --------------------------------------------------------- */
  (function reserve() {
    const form = $("#reserveForm");
    const success = $("#reserveSuccess");
    if (!form) return;

    // Sensible default: tomorrow, no past dates.
    const dateInput = $("#r-date", form);
    if (dateInput) {
      const today = new Date();
      const tomorrow = new Date(today.getTime() + 86400000);
      dateInput.min = today.toISOString().split("T")[0];
      dateInput.value = tomorrow.toISOString().split("T")[0];
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let valid = true;
      $$("input, select, textarea", form).forEach((field) => {
        if (!field.required) return;
        const ok = field.value.trim() !== "";
        field.classList.toggle("is-invalid", !ok);
        if (!ok) valid = false;
      });
      const email = $("#r-email", form);
      if (email && email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
        email.classList.add("is-invalid");
        valid = false;
      }
      if (!valid) return;

      form.querySelectorAll("input, select, textarea, button").forEach((el) => {
        if (el.type !== "submit") el.disabled = true;
      });
      form.style.opacity = "0.5";
      if (success) {
        success.hidden = false;
        success.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });

    // Clear the invalid state as the user fixes a field.
    form.addEventListener("input", (e) => {
      e.target.classList.remove("is-invalid");
    });
  })();

  /* ---------------------------------------------------------
     Footer year
     --------------------------------------------------------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
