/* Akash A — portfolio interactions (vanilla JS, no dependencies) */

(function () {
  "use strict";

  /* ---------- Theme ---------- */
  const root = document.documentElement;
  const themeBtn = document.getElementById("themeToggle");
  const saved = localStorage.getItem("portfolio-theme");
  const preferred = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  root.dataset.theme = saved || preferred;

  themeBtn?.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    localStorage.setItem("portfolio-theme", next);
    themeBtn.setAttribute("aria-label", `Switch to ${next === "dark" ? "light" : "dark"} theme`);
  });

  /* ---------- Header shadow + active nav ---------- */
  const header = document.getElementById("siteHeader");
  const onScroll = () => header?.classList.toggle("is-scrolled", window.scrollY > 12);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const navLinks = [...document.querySelectorAll(".desktop-nav a")];
  const sections = [...document.querySelectorAll("main section[id]")];
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${entry.target.id}`));
      });
    },
    { rootMargin: "-35% 0px -60% 0px" }
  );
  sections.forEach((s) => navObserver.observe(s));

  /* ---------- Mobile menu ---------- */
  const menuBtn = document.getElementById("menuBtn");
  const mobileNav = document.getElementById("mobileNav");
  const setMenu = (open) => {
    mobileNav.hidden = !open;
    menuBtn?.setAttribute("aria-expanded", String(open));
    menuBtn?.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    document.body.classList.toggle("menu-open", open);
  };
  menuBtn?.addEventListener("click", () => setMenu(mobileNav.hidden));
  mobileNav?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  window.addEventListener("resize", () => { if (window.innerWidth > 960) setMenu(false); });

  /* ---------- Scroll reveal ---------- */
  const revealItems = [...document.querySelectorAll(".reveal")];
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Optional editable skill levels ---------- */
  document.querySelectorAll(".skill[data-level]").forEach((skill) => {
    const value = Math.max(0, Math.min(100, Number(skill.dataset.level) || 0));
    skill.style.setProperty("--level", `${value}%`);
  });

  /* ---------- Project filtering ---------- */
  const filterButtons = [...document.querySelectorAll(".filter-btn")];
  const projectCards = [...document.querySelectorAll(".project-card")];
  const emptyMessage = document.getElementById("filterEmpty");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      filterButtons.forEach((b) => {
        const active = b === button;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      let shown = 0;
      projectCards.forEach((card) => {
        const match = filter === "all" || card.dataset.tags.split(" ").includes(filter);
        card.classList.toggle("is-hidden", !match);
        if (match) shown += 1;
      });
      if (emptyMessage) emptyMessage.hidden = shown > 0;
    });
  });

  /* ---------- Project details dialog ---------- */
  const dialog = document.getElementById("projectDialog");
  const dialogTitle = document.getElementById("dialogTitle");
  const dialogDesc = document.getElementById("dialogDesc");
  const dialogTags = document.getElementById("dialogTags");
  const closeBtn = document.getElementById("dialogClose");

  document.querySelectorAll("[data-details]").forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest(".project-card");
      if (!card || !dialog) return;
      dialogTitle.textContent = card.dataset.title || card.querySelector("h3")?.textContent || "Project";
      dialogDesc.textContent = card.querySelector(".project-desc")?.textContent || "";
      dialogTags.innerHTML = "";
      card.querySelectorAll(".tag-list li").forEach((tag) => {
        const li = document.createElement("li");
        li.textContent = tag.textContent;
        dialogTags.appendChild(li);
      });
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    });
  });
  closeBtn?.addEventListener("click", () => dialog.close());
  dialog?.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  /* ---------- Contact form validation + mailto handoff ---------- */
  const form = document.getElementById("contactForm");
  const status = document.getElementById("formStatus");
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const setError = (id, message) => {
    const input = document.getElementById(id);
    const error = document.getElementById(`err-${id.replace("cf-", "")}`);
    if (error) error.textContent = message;
    if (input) {
      if (message) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
    }
  };

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const fields = form.elements;
    const name = fields.name.value.trim();
    const email = fields.email.value.trim();
    const subject = fields.subject.value.trim();
    const message = fields.message.value.trim();

    setError("cf-name", name ? "" : "Please enter your name.");
    setError("cf-email", emailPattern.test(email) ? "" : "Please enter a valid email address.");
    setError("cf-message", message.length >= 10 ? "" : "Please enter at least 10 characters.");

    if (!name || !emailPattern.test(email) || message.length < 10) {
      if (status) status.textContent = "Please correct the highlighted fields.";
      return;
    }

    const mailSubject = subject || `Portfolio enquiry from ${name}`;
    const body = `${message}\n\n— ${name}\n${email}`;
    window.location.href = `mailto:akashakash41876@gmail.com?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(body)}`;
    if (status) status.textContent = "Your email app should open with the message ready to send.";
    form.reset();
  });

  /* ---------- Footer year ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
