/* ==========================================================================
   Heng Zheng Teck — Portfolio Scripts (Vanilla JS)
   Features:
   1. Navbar background on scroll + auto-close mobile menu
   2. Scroll-reveal animations (IntersectionObserver)
   3. Typing terminal in the hero
   4. Project filter buttons
   5. Contact form validation (opens the visitor's email app)
   6. Back-to-top button + footer year
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. NAVBAR ------------------------------------------------------------ */
  const nav = document.querySelector(".site-nav");
  const navCollapseEl = document.getElementById("mainNav");
  const backToTop = document.querySelector(".back-to-top");

  const handleScroll = () => {
    const scrolled = window.scrollY > 24;
    nav.classList.toggle("is-scrolled", scrolled);
    backToTop.classList.toggle("is-visible", window.scrollY > 600);
  };
  handleScroll();
  window.addEventListener("scroll", handleScroll, { passive: true });

  // Close the mobile menu after a link is tapped, so the target section is visible
  const navCollapse = bootstrap.Collapse.getOrCreateInstance(navCollapseEl, { toggle: false });
  navCollapseEl.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      if (navCollapseEl.classList.contains("show")) navCollapse.hide();
    });
  });
  navCollapseEl.addEventListener("show.bs.collapse", () => nav.classList.add("menu-open"));
  navCollapseEl.addEventListener("hidden.bs.collapse", () => nav.classList.remove("menu-open"));

  /* 2. SCROLL REVEAL ----------------------------------------------------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target); // animate only once
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* 3. TYPING TERMINAL --------------------------------------------------
     Each entry is either a command (typed out character by character)
     or an output line (printed instantly).                               */
  const terminal = document.getElementById("terminalBody");
  const script = [
    { type: "cmd", text: "whoami" },
    { type: "out", text: "heng_zheng_teck — data science graduate" },
    { type: "cmd", text: "cat focus.txt" },
    { type: "out", text: "web development · data analytics · databases" },
    { type: "cmd", text: "SELECT interest FROM life LIMIT 3;" },
    { type: "out", text: "basketball | gym | building systems" },
    { type: "cmd", text: "./status --learning" },
    { type: "ok", text: "✓ always learning. open to opportunities." },
  ];

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const createLine = (className) => {
    const line = document.createElement("p");
    line.className = `terminal-line ${className}`;
    terminal.appendChild(line);
    return line;
  };

  const caret = document.createElement("span");
  caret.className = "caret";
  caret.setAttribute("aria-hidden", "true");

  const runTerminal = async () => {
    for (const step of script) {
      if (step.type === "cmd") {
        const line = createLine("");
        line.innerHTML = '<span class="prompt">heng@portfolio:~$</span> ';
        const textNode = document.createTextNode("");
        line.append(textNode, caret);
        if (prefersReducedMotion) {
          textNode.textContent = step.text;
        } else {
          for (const char of step.text) {
            textNode.textContent += char;
            await sleep(38 + Math.random() * 40);
          }
          await sleep(260);
        }
      } else {
        createLine(step.type === "ok" ? "ok" : "output").textContent = step.text;
        if (!prefersReducedMotion) await sleep(380);
      }
    }
    // Leave a blinking prompt at the end
    const finalLine = createLine("");
    finalLine.innerHTML = '<span class="prompt">heng@portfolio:~$</span> ';
    finalLine.appendChild(caret);
  };

  if (terminal) runTerminal();

  /* 4. PROJECT FILTER ---------------------------------------------------- */
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCols = document.querySelectorAll(".project-col");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;

      filterButtons.forEach((btn) => {
        const isActive = btn === button;
        btn.classList.toggle("is-active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
      });

      projectCols.forEach((col) => {
        const categories = col.dataset.category.split(" ");
        const show = filter === "all" || categories.includes(filter);
        col.classList.toggle("is-hidden", !show);
      });
    });
  });

  /* 5. CONTACT FORM -----------------------------------------------------
     This is a static site, so there is no server to receive messages.
     After validation, we open the visitor's email client with the message
     pre-filled. Swap this for Formspree / an Azure Function / AWS Lambda
     endpoint later if you want messages delivered directly.             */
  const form = document.getElementById("contactForm");
  const statusEl = document.getElementById("formStatus");
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const validateField = (field) => {
    const value = field.value.trim();
    let valid = value.length > 0;
    if (field.type === "email") valid = EMAIL_PATTERN.test(value);
    if (field.name === "message") valid = value.length >= 10;
    field.classList.toggle("is-invalid", !valid);
    field.setAttribute("aria-invalid", String(!valid));
    return valid;
  };

  form.querySelectorAll(".form-control").forEach((field) => {
    field.addEventListener("input", () => {
      if (field.classList.contains("is-invalid")) validateField(field);
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const fields = [...form.querySelectorAll(".form-control")];
    const allValid = fields.map(validateField).every(Boolean);

    if (!allValid) {
      statusEl.textContent = "Please fix the highlighted fields.";
      statusEl.className = "form-status mt-3 text-slate";
      form.querySelector(".is-invalid").focus();
      return;
    }

    // form.elements avoids clashing with built-in form properties like form.name
    const { name, email, subject, message } = Object.fromEntries(
      fields.map((field) => [field.name, field.value.trim()])
    );

    const body = `${message}\n\n— ${name} (${email})`;
    const mailto = `mailto:zhengteckheng0624@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    window.location.href = mailto;
    statusEl.textContent = "Thanks! Your email app should open with the message ready to send.";
    statusEl.className = "form-status mt-3 text-blue";
    form.reset();
  });

  /* 6. BACK TO TOP + YEAR ----------------------------------------------- */
  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  });

  document.getElementById("year").textContent = new Date().getFullYear();
});
