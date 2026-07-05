/* =========================================================================
   Creator Founder — Onboarding
   Formulario de onboarding estilo Typeform (una pregunta por pantalla).
   Proyecto independiente que reutiliza el sistema de diseño del diagnóstico
   (styles.css + assets), pero sin ninguna dependencia de aquel.

   Tipos de pregunta:
     text     · respuesta libre de una línea
     textarea · respuesta libre larga
     fields   · varios campos en una pantalla (p. ej. WhatsApp + email)
     choice   · opción múltiple (auto-avanza al elegir)
     scale    · escala numérica 1–10 (auto-avanza al elegir)

   Los datos se guardan en localStorage:
     cf_onboarding_draft → borrador (se restaura si recargas)
     cf_onboarding       → envíos completados (placeholder hasta CRM/backend)
   ========================================================================= */
(function () {
  "use strict";

  const el = (sel, ctx = document) => ctx.querySelector(sel);
  const els = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const esc = (s) =>
    String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const phoneOk = (v) => v.replace(/[^\d]/g, "").length >= 7;

  /* =========================================================================
     PREGUNTAS
     El orden y los textos siguen el formulario de onboarding. Las opciones de
     P5 y P6 incluyen el caso "todavía no he empezado / aún no facturo" para no
     dejar fuera a operadores o a quien aún no ha lanzado su marca personal.
     ========================================================================= */
  const QUESTIONS = [
    // --- Tus datos ---
    {
      id: "nombre",
      eyebrow: "Tus datos",
      type: "text",
      title: "¿Cómo te llamas?",
      sub: "Dime tu nombre y apellido. Así sé cómo dirigirme a ti durante todo el programa.",
      placeholder: "Tu nombre y apellido",
      required: true,
    },
    {
      id: "contacto",
      eyebrow: "Tus datos",
      type: "fields",
      title: "Déjame tu WhatsApp y tu email principal",
      sub: "Son los dos canales por los que voy a coordinarme contigo. Revísalos bien.",
      fields: [
        { key: "whatsapp", label: "WhatsApp", type: "tel", placeholder: "+34 600 000 000", validate: phoneOk, error: "Introduce un teléfono válido.", required: true },
        { key: "email", label: "Email principal", type: "email", placeholder: "tu@email.com", validate: emailOk, error: "Introduce un email válido.", required: true },
      ],
      required: true,
    },

    // --- Tú y tu proyecto ---
    {
      id: "redes",
      eyebrow: "Tú y tu proyecto",
      type: "fields",
      title: "Pásame los links de tus redes",
      sub: "Quiero ver cómo te mueves en cada plataforma. Instagram es obligatorio; el resto, solo si los tienes.",
      fields: [
        { key: "instagram", label: "Instagram", type: "url", placeholder: "https://instagram.com/tuusuario", required: true, error: "Déjame al menos tu Instagram para continuar." },
        { key: "youtube", label: "YouTube", type: "url", placeholder: "https://youtube.com/@tucanal", required: false },
        { key: "tiktok", label: "TikTok", type: "url", placeholder: "https://tiktok.com/@tuusuario", required: false },
        { key: "linkedin", label: "LinkedIn", type: "url", placeholder: "https://linkedin.com/in/tuperfil", required: false },
        { key: "otros", label: "Otros", type: "text", placeholder: "Podcast, newsletter, otra red…", required: false },
      ],
      required: false,
    },
    {
      id: "web",
      eyebrow: "Tú y tu proyecto",
      type: "text",
      title: "¿Cuál es la web de tu negocio?",
      sub: "Pásame el enlace a tu web. Si todavía no tienes, déjalo en blanco y seguimos.",
      placeholder: "https://tuweb.com",
      required: false,
    },
    {
      id: "proyecto",
      eyebrow: "Tú y tu proyecto",
      type: "textarea",
      title: "¿Cuál es tu negocio o proyecto y desde cuándo lo tienes?",
      sub: "Cuéntame a qué te dedicas y desde cuándo. Si todavía no lo has lanzado, descríbeme qué quieres construir.",
      placeholder: "Qué haces, desde cuándo, en qué punto está hoy…",
      required: true,
    },
    {
      id: "relacion",
      eyebrow: "Tú y tu proyecto",
      type: "choice",
      title: "¿Cuál es tu relación con ese negocio?",
      sub: "Elige la opción que mejor describe tu situación hoy.",
      options: [
        "Todavía no he empezado, pero quiero construir mi marca personal y negocio",
        "Soy profesional o empleado y quiero monetizar lo que sé construyendo mi figura",
        "Tengo un negocio propio ya validado y quiero profesionalizarlo y escalarlo",
        "Soy fundador o directivo de una empresa sólida y quiero posicionarme como referente",
      ],
      required: true,
    },

    // --- Tu posición ---
    {
      id: "facturacion",
      eyebrow: "Tu posición",
      type: "choice",
      title: "¿Cuánto facturas de media al mes?",
      sub: "Con una media aproximada de los últimos meses me vale.",
      options: [
        "Todavía no facturo / estoy empezando",
        "Menos de 2.000 €",
        "Entre 2.000 € y 5.000 €",
        "Entre 5.000 € y 10.000 €",
        "Entre 10.000 € y 30.000 €",
        "Más de 30.000 €",
      ],
      required: true,
    },
    {
      id: "posicion",
      eyebrow: "Tu posición",
      type: "choice",
      title: "¿Cómo describirías tu posición en tu nicho hoy?",
      sub: "Sé honesto: me ayuda a situar tu punto de partida.",
      options: [
        "Bueno en lo mío pero invisible",
        "Me conocen en mi zona o sector",
        "Referente emergente",
        "Referente consolidado",
      ],
      required: true,
    },

    // --- Tu oferta ---
    {
      id: "oferta",
      eyebrow: "Tu oferta",
      type: "textarea",
      title: "¿Qué vendes exactamente y por qué te eligen a ti y no a otro?",
      sub: "Cuéntame tu producto o servicio y aquello que te hace diferente. Si aún no vendes, qué quieres ofrecer.",
      placeholder: "Qué vendes, a quién y por qué te eligen a ti…",
      required: true,
    },
    {
      id: "captacion",
      eyebrow: "Tu oferta",
      type: "textarea",
      title: "¿Cómo consigues clientes hoy y cómo monetizas?",
      sub: "Explícame el camino completo: desde que alguien te descubre hasta que te compra.",
      placeholder: "Te descubren por… → luego… → y finalmente compran…",
      required: true,
    },

    // --- Tu contenido ---
    {
      id: "audiencia",
      eyebrow: "Tu contenido",
      type: "fields",
      title: "¿Cuántos seguidores tienes y cuál es tu canal más fuerte?",
      sub: "Dime el total aproximado de seguidores y en qué red tienes más tracción.",
      fields: [
        { key: "seguidores", label: "Número de seguidores (total aproximado)", type: "number", placeholder: "Ej. 12000", required: true, error: "Dime un número aproximado de seguidores." },
        { key: "canal", label: "Tu canal más fuerte", type: "select", options: ["Instagram", "TikTok", "YouTube", "LinkedIn", "Otro"], placeholder: "Selecciona una red", required: true, error: "Elige tu canal más fuerte." },
      ],
      required: true,
    },
    {
      id: "contenido_top",
      eyebrow: "Tu contenido",
      type: "textarea",
      title: "¿Qué tipo de contenido te ha funcionado mejor hasta ahora?",
      sub: "Dime los formatos, temas o piezas concretas que más te han funcionado.",
      placeholder: "Lo que mejor me ha funcionado es…",
      required: true,
    },
    {
      id: "sistema_contenido",
      eyebrow: "Tu contenido",
      type: "choice",
      title: "¿Tienes un sistema de contenido o publicas cuando te apetece?",
      sub: "",
      options: [
        "Sí, con calendario y estrategia",
        "Más o menos, pero sin constancia",
        "No, publico cuando me apetece",
      ],
      required: true,
    },

    // --- Tu equipo ---
    {
      id: "equipo",
      eyebrow: "Tu equipo",
      type: "textarea",
      title: "¿Quién está en tu equipo hoy y qué hace cada uno?",
      sub: "Dime las personas, roles y dedicación. Si trabajas solo, dímelo también.",
      placeholder: "Yo me encargo de… · Tengo a … en …",
      required: true,
    },

    // --- Tu momento ---
    {
      id: "problema",
      eyebrow: "Tu momento",
      type: "textarea",
      title: "¿Cuál es el problema más concreto que sientes hoy con tu negocio o tu marca personal?",
      sub: "Desarróllalo a fondo: qué te frustra, qué te frena y qué llevas tiempo intentando resolver sin conseguirlo.",
      placeholder: "Lo que más me frustra ahora mismo es…",
      required: true,
    },
    {
      id: "vision",
      eyebrow: "Tu momento",
      type: "textarea",
      title: "Si dentro de un año todo saliera exactamente como tú quieres, ¿cómo sería tu negocio y cómo te sentirías tú?",
      sub: "Desarróllalo con el máximo detalle posible. Cuanto más concreto, mejor.",
      placeholder: "Dentro de un año…",
      required: true,
    },
    {
      id: "intentos",
      eyebrow: "Tu momento",
      type: "textarea",
      title: "¿Qué has probado antes y por qué crees que no terminó de funcionar?",
      sub: "Agencias, cursos, freelancers, intentos por tu cuenta… y qué falló.",
      placeholder: "He probado… pero no funcionó porque…",
      required: true,
    },
    {
      id: "por_que_cf",
      eyebrow: "Tu momento",
      type: "textarea",
      title: "¿Por qué crees que Creator Founder es justo lo que necesitas ahora?",
      sub: "Cuéntame qué esperas conseguir y por qué este es tu momento.",
      placeholder: "Creo que es lo que necesito porque…",
      required: true,
    },

    // --- Cómo nos conociste ---
    {
      id: "canal_descubrimiento",
      eyebrow: "Cómo nos conociste",
      type: "choice",
      title: "¿Por dónde me conociste?",
      sub: "",
      options: ["Instagram", "YouTube", "Podcast", "Recomendación (me envió alguien tu contenido)", "Otro"],
      required: true,
    },
    {
      id: "tiempo_pedro",
      eyebrow: "Cómo nos conociste",
      type: "choice",
      title: "¿Hace cuánto tiempo me conoces?",
      sub: "",
      options: [
        "Menos de una semana",
        "Más de un mes",
        "Más de 3 meses",
        "Más de un año",
        "Más de dos años",
      ],
      required: true,
    },
    {
      id: "formato_favorito",
      eyebrow: "Cómo nos conociste",
      type: "choice",
      title: "¿Qué formato de mi contenido te aporta o te gusta más?",
      sub: "",
      options: ["Historias", "Reels", "YouTube", "Podcast", "Newsletter"],
      required: true,
    },

    // --- Tu decisión ---
    {
      id: "conviccion",
      eyebrow: "Tu decisión",
      type: "scale",
      title: "¿Qué tan convencido estabas de entrar a Creator Founder antes de la llamada con tu director de admisión?",
      sub: "Del 1 al 10.",
      min: 1,
      max: 10,
      lowLabel: "1 · Nada convencido, iba solo a informarme",
      highLabel: "10 · Totalmente decidido, solo quería formalizarlo",
      required: true,
    },
  ];

  const TOTAL = QUESTIONS.length;

  /* =========================================================================
     ACCESOS A CREATOR FOUNDER
     Se revelan de uno en uno en la pantalla final: primero WhatsApp, luego
     Discord y finalmente NEO. Cada uno con su enlace y descripción.
     ========================================================================= */
  const ACCESSES = [
    {
      emoji: "📢",
      title: "Comunidad de avisos de WhatsApp",
      url: "https://chat.whatsapp.com/CAeUmLh69ADI3c1E0HELoh",
      cta: "Unirme al WhatsApp",
      desc: "En este grupo no hay interacción de la comunidad, únicamente avisos importantes para estar al día de todo.",
    },
    {
      emoji: "👾",
      title: "Comunidad de Discord",
      url: "https://discord.gg/sWhVYCMGfQ",
      cta: "Entrar a Discord",
      desc: "Conecta con el resto de la comunidad, aprende de los demás y comparte también tu experiencia. Ahí es donde realmente ocurre la magia, si sabes aprovecharlo bien.",
    },
    {
      emoji: "🚀",
      title: "Landing de NEO",
      url: "https://neo.software/",
      cta: "Acceder a NEO",
      desc: "NEO es el programa donde se encuentra la formación. Además tiene incluido un software para que puedas centralizar tanto tu negocio como tu marca personal. En esta landing tienes toda la info de NEO además del acceso directo a la plataforma.",
    },
  ];

  /* =========================================================================
     ESTADO
     ========================================================================= */
  const bar = el("#obProgress span");
  const barEl = el("#obProgress");
  const body = el("#obBody");
  let answers = {};
  let idx = 0; // índice de la pregunta actual

  const DRAFT_KEY = "cf_onboarding_draft";

  function loadDraft() {
    try {
      const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
      if (d && d.answers) return d;
    } catch (_) {}
    return null;
  }
  function saveDraft() {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ answers, idx }));
    } catch (_) {}
  }
  function clearDraft() {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch (_) {}
  }

  function setProgress(stepNo) {
    const pct = Math.max(0, Math.min(100, Math.round((stepNo / TOTAL) * 100)));
    if (bar) bar.style.width = pct + "%";
    if (barEl) barEl.setAttribute("aria-valuenow", String(pct));
  }

  function scrollTop() {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  }
  function focusTitle() {
    const t = el(".step__title, .ob-screen__title", body);
    if (t) t.focus({ preventScroll: true });
  }

  /* =========================================================================
     INTRO
     ========================================================================= */
  function renderIntro() {
    setProgress(0);
    const draft = loadDraft();
    const hasDraft = draft && Object.keys(draft.answers || {}).length > 0;

    body.innerHTML = `
      <div class="ob-screen">
        <span class="result__congrats">Onboarding · Creator Founder</span>
        <h1 class="ob-screen__title" tabindex="-1">Formulario de acceso a <span class="grad-red">Creator Founder</span></h1>
        <p class="ob-screen__sub">
          Completa este formulario con el mayor nivel de detalle posible. Esto nos permitirá
          comprender mejor tu perfil y ofrecerte una experiencia más personalizada. Cuanto más
          claro y honesto seas en tus respuestas, más eficaz será nuestra ayuda.
        </p>
        <div class="ob-screen__actions">
          ${hasDraft ? `<button class="btn btn--primary btn--lg" id="obContinue">Continuar donde lo dejaste →</button>` : ""}
          <button class="btn ${hasDraft ? "btn--ghost" : "btn--primary"} btn--lg" id="obStart">${hasDraft ? "Empezar de cero" : "Empezar →"}</button>
        </div>
      </div>`;

    if (hasDraft) {
      el("#obContinue").addEventListener("click", () => {
        answers = draft.answers;
        idx = Math.min(draft.idx || 0, TOTAL - 1);
        renderStep();
      });
    }
    el("#obStart").addEventListener("click", () => {
      answers = {};
      idx = 0;
      clearDraft();
      renderStep();
    });
    focusTitle();
    scrollTop();
  }

  /* =========================================================================
     RENDER DE PREGUNTA
     ========================================================================= */
  function stepHeader(q) {
    return `
      <span class="step__eyebrow">${esc(q.eyebrow)}</span>
      <h2 class="step__title" tabindex="-1">${esc(q.title)}</h2>
      ${q.sub ? `<p class="step__sub">${esc(q.sub)}</p>` : `<div style="height:18px"></div>`}`;
  }
  function stepFooter() {
    return `
      <div class="step__nav">
        <button class="step__back" type="button" ${idx === 0 ? 'style="visibility:hidden"' : ""}>← Atrás</button>
        <span class="step__count">${idx + 1} / ${TOTAL}</span>
      </div>`;
  }

  function renderStep() {
    const q = QUESTIONS[idx];
    setProgress(idx + 1);

    if (q.type === "choice") return renderChoice(q);
    if (q.type === "scale") return renderScale(q);
    return renderFreeText(q); // text / textarea / fields
  }

  /* ---------------- text / textarea / fields ---------------- */
  function renderFreeText(q) {
    let inner = "";
    if (q.type === "fields") {
      inner = q.fields
        .map((f) => {
          const cur = (answers[q.id] && answers[q.id][f.key]) || "";
          if (f.type === "select") {
            return `
        <div class="field">
          <label for="ob_${f.key}">${esc(f.label)}</label>
          <select id="ob_${f.key}">
            <option value="" ${cur === "" ? "selected" : ""} disabled>${esc(f.placeholder || "Selecciona una opción")}</option>
            ${f.options.map((o) => `<option value="${esc(o)}" ${cur === o ? "selected" : ""}>${esc(o)}</option>`).join("")}
          </select>
        </div>`;
          }
          const inputmode =
            f.type === "email" ? "email" : f.type === "tel" ? "tel" : f.type === "number" ? "numeric" : f.type === "url" ? "url" : "text";
          return `
        <div class="field">
          <label for="ob_${f.key}">${esc(f.label)}</label>
          <input id="ob_${f.key}" type="${f.type || "text"}" inputmode="${inputmode}" placeholder="${esc(f.placeholder || "")}" value="${esc(cur)}" />
        </div>`;
        })
        .join("");
    } else if (q.type === "textarea") {
      inner = `
        <div class="field">
          <textarea id="ob_input" rows="6" placeholder="${esc(q.placeholder || "")}">${esc(answers[q.id] || "")}</textarea>
        </div>`;
    } else {
      inner = `
        <div class="field">
          <input id="ob_input" type="text" placeholder="${esc(q.placeholder || "")}" value="${esc(answers[q.id] || "")}" />
        </div>`;
    }

    body.innerHTML = `
      <div class="step">
        ${stepHeader(q)}
        <form class="ob-form" novalidate>
          ${inner}
          <div class="ob__msg" role="alert" aria-live="assertive"></div>
          <button class="btn btn--primary btn--lg ob__next" type="submit">Siguiente →</button>
        </form>
        ${stepFooter()}
      </div>`;

    const form = el(".ob-form", body);
    const msg = el(".ob__msg", body);

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (q.type === "fields") {
        const val = {};
        for (const f of q.fields) {
          const v = el(`#ob_${f.key}`).value.trim();
          const req = f.required !== undefined ? f.required : q.required;
          if (req && !v) {
            msg.textContent = f.error || "Completa este campo para continuar.";
            el(`#ob_${f.key}`).focus();
            return;
          }
          if (v && f.validate && !f.validate(v)) {
            msg.textContent = f.error;
            el(`#ob_${f.key}`).focus();
            return;
          }
          val[f.key] = v;
        }
        answers[q.id] = val;
      } else {
        const v = el("#ob_input").value.trim();
        if (q.required && v.length < 1) {
          msg.textContent = "Escribe tu respuesta para continuar. Si no aplica, indícalo igualmente.";
          el("#ob_input").focus();
          return;
        }
        answers[q.id] = v;
      }
      next();
    });

    // Enter avanza en inputs de una línea (en textarea, Enter hace salto de línea).
    els("input", form).forEach((inp) =>
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          form.requestSubmit();
        }
      })
    );

    wireBack();
    focusFirstInput();
    scrollTop();
  }

  /* ---------------- choice (auto-avanza) ---------------- */
  function renderChoice(q) {
    const letters = "ABCDEFGHIJ";
    body.innerHTML = `
      <div class="step">
        ${stepHeader(q)}
        <div class="options">
          ${q.options
            .map(
              (label, i) => `
            <button class="option ${answers[q.id] === label ? "is-selected" : ""}" type="button" data-value="${esc(label)}">
              <span class="option__icon">${letters[i] || i + 1}</span>
              <span class="option__txt"><h4>${esc(label)}</h4></span>
            </button>`
            )
            .join("")}
        </div>
        ${stepFooter()}
      </div>`;

    const opts = els(".option", body);
    opts.forEach((btn) =>
      btn.addEventListener("click", () => {
        answers[q.id] = btn.dataset.value;
        opts.forEach((o) => {
          o.style.pointerEvents = "none";
          o.classList.remove("is-selected");
        });
        btn.classList.add("is-selected");
        reduceMotion ? next() : setTimeout(next, 240);
      })
    );
    wireBack();
    focusTitle();
    scrollTop();
  }

  /* ---------------- scale 1–10 (auto-avanza) ---------------- */
  function renderScale(q) {
    const nums = [];
    for (let n = q.min; n <= q.max; n++) nums.push(n);
    body.innerHTML = `
      <div class="step">
        ${stepHeader(q)}
        <div class="scale" role="group" aria-label="${esc(q.title)}">
          ${nums
            .map(
              (n) => `<button class="scale__btn ${answers[q.id] === n ? "is-selected" : ""}" type="button" data-value="${n}">${n}</button>`
            )
            .join("")}
        </div>
        <div class="scale__ends">
          <span>${esc(q.lowLabel || "")}</span>
          <span>${esc(q.highLabel || "")}</span>
        </div>
        ${stepFooter()}
      </div>`;

    const btns = els(".scale__btn", body);
    btns.forEach((btn) =>
      btn.addEventListener("click", () => {
        answers[q.id] = Number(btn.dataset.value);
        btns.forEach((b) => {
          b.style.pointerEvents = "none";
          b.classList.remove("is-selected");
        });
        btn.classList.add("is-selected");
        reduceMotion ? next() : setTimeout(next, 240);
      })
    );
    wireBack();
    focusTitle();
    scrollTop();
  }

  /* ---------------- navegación ---------------- */
  function wireBack() {
    const back = el(".step__back", body);
    if (back)
      back.addEventListener("click", () => {
        if (idx === 0) return;
        idx -= 1;
        saveDraft();
        renderStep();
      });
  }
  function focusFirstInput() {
    const inp = el("input, textarea", body);
    if (inp) inp.focus({ preventScroll: true });
  }

  function next() {
    saveDraft();
    if (idx >= TOTAL - 1) return submit();
    idx += 1;
    saveDraft();
    renderStep();
  }

  /* =========================================================================
     ENVÍO + AGRADECIMIENTO
     ========================================================================= */
  function submit() {
    setProgress(TOTAL);
    // Persistencia local del envío (placeholder hasta conectar CRM/backend).
    try {
      const all = JSON.parse(localStorage.getItem("cf_onboarding") || "[]");
      all.push({ ...answers, ts: Date.now() });
      localStorage.setItem("cf_onboarding", JSON.stringify(all));
    } catch (_) {}
    clearDraft();

    const name = (answers.nombre || "").split(" ")[0];
    body.innerHTML = `
      <div class="ob-screen">
        <span class="result__congrats">✓ Respuestas recibidas</span>
        <h1 class="ob-screen__title" tabindex="-1">${name ? `Gracias, ${esc(name)}` : "¡Gracias!"}</h1>
        <p class="ob-screen__sub">
          Hemos recibido tus respuestas. Nuestro equipo las va a revisar a fondo para poder mejorar
          tu experiencia dentro de Creator Founder. Ya puedes acceder a Creator Founder.
        </p>
        <div class="ob-screen__actions" id="obAccessCta">
          <button class="btn btn--primary btn--lg" id="obAccess" type="button">Acceder a Creator Founder →</button>
        </div>
        <div class="ob-access" id="obAccessList"></div>
      </div>`;

    el("#obAccess").addEventListener("click", () => {
      el("#obAccessCta").style.display = "none";
      revealAccess(0, el("#obAccessList"));
    });
    focusTitle();
    scrollTop();
  }

  /* Revela los accesos de uno en uno. Cada tarjeta muestra su enlace y, salvo
     el último, un botón "Ya he accedido →" que descubre el siguiente. */
  function revealAccess(i, list) {
    if (i >= ACCESSES.length) return;
    const a = ACCESSES[i];
    const isLast = i === ACCESSES.length - 1;
    const card = document.createElement("div");
    card.className = "ob-access__card";
    card.innerHTML = `
      <h3 class="ob-access__title">${a.emoji} ${esc(a.title)}</h3>
      <p class="ob-access__desc">${esc(a.desc)}</p>
      <a class="btn btn--primary ob-access__link" href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.cta)} →</a>
      ${isLast ? "" : `<button class="btn btn--ghost ob-access__next" type="button">Ya he accedido →</button>`}`;
    list.appendChild(card);

    if (!isLast) {
      el(".ob-access__next", card).addEventListener("click", (e) => {
        e.currentTarget.remove();
        revealAccess(i + 1, list);
      });
    }
    if (i > 0) card.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  }

  /* ---------------- init ---------------- */
  renderIntro();
})();
