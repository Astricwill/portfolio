const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const liveProjects = PROJECTS.filter(project => !project.hidden);

function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  Object.entries(props).forEach(([name, value]) => {
    if (name in node) node[name] = value;
    else node.setAttribute(name, String(value));
  });
  node.append(...children);
  return node;
}

function tabs(container, items, onSelect) {
  items.forEach(([key, label], index) => {
    const button = el("button", {
      type: "button",
      textContent: label,
      "aria-pressed": String(index === 0),
      onclick: () => {
        $$("button", container).forEach(item => {
          item.setAttribute("aria-pressed", String(item === button));
        });
        onSelect(key);
      },
    });
    container.append(button);
  });
  if (items.length) onSelect(items[0][0]);
}

function projectCategory(project) {
  const labels = { data: "Data", ai: "AI / ML", web: "Web" };
  return project.cat.map(category => labels[category]).filter(Boolean).join(" · ");
}

function projectVisual(project) {
  if (project.image) {
    return el("img", {
      src: project.image,
      alt: `${project.title} project preview`,
      loading: "lazy",
    });
  }
  const initials = project.title.split(" ").map(word => word[0]).join("").slice(0, 3);
  return el("div", { className: "project-art", "aria-hidden": "true", textContent: initials });
}

function projectLink(label, url, className = "button button-outline") {
  if (!url) {
    return el("button", {
      type: "button",
      className: "button button-disabled",
      textContent: label,
      disabled: true,
    });
  }
  return el("a", {
    className,
    href: url,
    target: "_blank",
    rel: "noopener noreferrer",
    textContent: label,
  });
}

let modalTrigger = null;
function openProject(project, trigger) {
  modalTrigger = trigger;
  const body = $("#mBody");
  body.replaceChildren(
    el("p", { className: "project-category", textContent: projectCategory(project) }),
    el("h3", { id: "mTitle", textContent: project.title }),
    el("p", { textContent: project.long }),
    el("p", { className: "project-tech", textContent: `Tools: ${project.tech}` }),
    el("div", { className: "project-actions" },
      projectLink("GitHub", project.github, "button button-primary"),
      ...(project.demo ? [projectLink("Live demo", project.demo)] : []),
    ),
  );
  $("#modal").showModal();
}

function projectActions(project) {
  return el("div", { className: "project-actions" },
    el("button", {
      type: "button",
      className: "button button-outline",
      textContent: "View details",
      onclick: event => openProject(project, event.currentTarget),
    }),
    projectLink("GitHub", project.github, "button button-primary"),
    ...(project.demo ? [projectLink("Live demo", project.demo)] : []),
  );
}

function createProjectCard(project, featured = false) {
  const card = el("article", {
    className: featured ? "featured-card" : "project-card",
  });
  const visual = el("div", { className: "project-visual" }, projectVisual(project));
  const content = el("div", { className: featured ? "featured-copy" : "project-content" },
    el("p", { className: "project-category", textContent: projectCategory(project) }),
    el("h3", { textContent: project.title }),
    el("p", { className: featured ? "featured-summary" : "project-summary", textContent: project.short }),
    el("p", { className: "project-tech", textContent: project.tech }),
    projectActions(project),
  );
  card.append(visual, content);
  return card;
}

const featuredTrack = $("#featuredTrack");
const featuredDots = $("#featuredDots");
const featuredStatus = $("#featuredStatus");
const featuredStage = $("#featuredStage");
let activeFeatured = 0;
const featuredSlides = liveProjects.map((project, index) => {
  const slide = createProjectCard(project, true);
  slide.setAttribute("role", "group");
  slide.setAttribute("aria-roledescription", "slide");
  slide.setAttribute("aria-label", `${index + 1} of ${liveProjects.length}: ${project.title}`);
  featuredTrack.append(slide);

  const dot = el("button", {
    type: "button",
    className: "carousel-dot",
    "aria-label": `Show project ${index + 1}: ${project.title}`,
    "aria-current": "false",
    onclick: () => setFeatured(index),
  });
  featuredDots.append(dot);
  return slide;
});

function setFeatured(index) {
  if (!featuredSlides.length) return;
  activeFeatured = (index + featuredSlides.length) % featuredSlides.length;
  const previous = (activeFeatured - 1 + featuredSlides.length) % featuredSlides.length;
  const next = (activeFeatured + 1) % featuredSlides.length;

  featuredSlides.forEach((slide, slideIndex) => {
    const state = slideIndex === activeFeatured
      ? "is-active"
      : slideIndex === previous
        ? "is-previous"
        : slideIndex === next
          ? "is-next"
          : "is-hidden";
    slide.classList.remove("is-active", "is-previous", "is-next", "is-hidden");
    slide.classList.add(state);
    slide.inert = slideIndex !== activeFeatured;
    slide.setAttribute("aria-hidden", String(slideIndex !== activeFeatured));
  });

  $$(".carousel-dot", featuredDots).forEach((dot, dotIndex) => {
    dot.setAttribute("aria-current", String(dotIndex === activeFeatured));
  });
  featuredStatus.textContent = `${liveProjects[activeFeatured].title}, project ${activeFeatured + 1} of ${liveProjects.length}.`;
}

setFeatured(0);
$("#featuredPrev").addEventListener("click", () => setFeatured(activeFeatured - 1));
$("#featuredNext").addEventListener("click", () => setFeatured(activeFeatured + 1));

featuredStage.addEventListener("keydown", event => {
  if (!["ArrowLeft", "ArrowRight"].includes(event.key) || event.target.closest("button,a")) return;
  event.preventDefault();
  setFeatured(activeFeatured + (event.key === "ArrowRight" ? 1 : -1));
});

let carouselPointer = null;
let suppressCarouselClick = false;
featuredStage.addEventListener("pointerdown", event => {
  if ((event.pointerType === "mouse" && event.button !== 0) || event.target.closest("button,a")) return;
  carouselPointer = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
  featuredStage.classList.add("is-dragging");
  featuredStage.setPointerCapture(event.pointerId);
});
featuredStage.addEventListener("pointermove", event => {
  if (!carouselPointer || event.pointerId !== carouselPointer.id) return;
  if (Math.abs(event.clientX - carouselPointer.x) > 8 || Math.abs(event.clientY - carouselPointer.y) > 12) {
    carouselPointer.moved = true;
  }
  if (carouselPointer.moved && event.pointerType === "mouse") event.preventDefault();
});
function finishCarouselPointer(event) {
  if (!carouselPointer || event.pointerId !== carouselPointer.id) return;
  const distance = event.clientX - carouselPointer.x;
  const moved = carouselPointer.moved;
  featuredStage.classList.remove("is-dragging");
  carouselPointer = null;
  if (Math.abs(distance) > 55) setFeatured(activeFeatured + (distance < 0 ? 1 : -1));
  if (moved) {
    suppressCarouselClick = true;
    setTimeout(() => { suppressCarouselClick = false; }, 0);
  }
}
featuredStage.addEventListener("pointerup", finishCarouselPointer);
featuredStage.addEventListener("pointercancel", finishCarouselPointer);
featuredStage.addEventListener("lostpointercapture", finishCarouselPointer);
featuredStage.addEventListener("click", event => {
  if (!suppressCarouselClick) return;
  event.preventDefault();
  event.stopPropagation();
  suppressCarouselClick = false;
}, true);

const projectList = $("#projectList");
function renderProjects(category) {
  const visible = liveProjects.filter(project => category === "all" || project.cat.includes(category));
  const cards = visible.map(project => {
    const card = createProjectCard(project);
    card.classList.add("is-entering");
    return card;
  });
  cards.forEach((card, index) => {
    card.style.animationDelay = `${Math.min(index * 45, 225)}ms`;
  });
  projectList.replaceChildren(...cards);
}
tabs($("#filters"), [
  ["all", "All"],
  ["data", "Data Science"],
  ["ai", "AI / ML"],
  ["web", "Web Development"],
], renderProjects);

$("#skillCategories").append(...Object.entries(SKILLS).map(([category, skills]) => {
  const heading = el("h3", {},
    el("span", { className: "skill-category-icon", "aria-hidden": "true" }),
    el("span", { textContent: category }),
  );
  const tags = el("ul", { className: "skill-tags" },
    ...skills.map(skill => el("li", { textContent: skill })),
  );
  return el("article", { className: "skill-category-card" }, heading, tags);
}));

$("#certGrid").append(...CERTS.map(certificate => {
  const content = el("div", { className: "certificate-content" },
    el("p", { className: "project-category", textContent: certificate.org }),
    el("h3", { textContent: certificate.title }),
    el("p", { textContent: certificate.date }),
    projectLink("View certificate", certificate.file, "button button-primary"),
  );
  return el("article", { className: "certificate-card" }, content);
}));

[
  [liveProjects.length, "Projects"],
  [new Set(Object.values(SKILLS).flat()).size, "Skills listed"],
  [CERTS.length, "Certificates"],
].forEach(([count, label]) => {
  $("#stats").append(el("div", {},
    el("dt", { className: "stat-label", textContent: label }),
    el("dd", { textContent: count }),
  ));
});

const interestDeck = $("#interestDeck");
let interestCards = $$(".interest-card", interestDeck);
let interestDeckBusy = false;
function arrangeInterestDeck() {
  interestCards.forEach((card, index) => {
    card.classList.remove("is-front", "is-behind-one", "is-behind-two", "is-tossing");
    card.classList.add(index === 0 ? "is-front" : index === 1 ? "is-behind-one" : "is-behind-two");
    card.setAttribute("aria-hidden", String(index !== 0));
    card.tabIndex = index === 0 ? 0 : -1;
  });
}
function rotateInterestDeck() {
  const tossed = interestCards.shift();
  interestCards.push(tossed);
  arrangeInterestDeck();
  interestCards[0].focus({ preventScroll: true });
  $("#interestStatus").textContent = `${interestCards[0].querySelector("strong").textContent} is now the top card.`;
}
arrangeInterestDeck();
interestDeck.addEventListener("click", event => {
  const card = event.target.closest(".interest-card");
  if (!card || card !== interestCards[0] || interestDeckBusy) return;
  if (calm) {
    rotateInterestDeck();
    return;
  }
  interestDeckBusy = true;
  card.classList.add("is-tossing");
  card.addEventListener("animationend", animationEvent => {
    if (animationEvent.animationName !== "interest-toss") return;
    rotateInterestDeck();
    interestDeckBusy = false;
  }, { once: true });
});

const contactLabels = {
  email: "Email",
  whatsapp: "WhatsApp",
  linkedin: "LinkedIn",
  github: "GitHub",
};
const contactIcons = {
  email: "@",
  phone: "TEL",
  phoneAlternate: "TEL",
  whatsapp: "WA",
  linkedin: "in",
  github: "GH",
};
const portfolioMailSubject = "Portfolio enquiry";
const mailtoUrl = email => `mailto:${email}?subject=${encodeURIComponent(portfolioMailSubject)}`;
const phoneValues = [
  ...(Array.isArray(LINKS.phone) ? LINKS.phone : LINKS.phone ? [LINKS.phone] : []),
  ...(LINKS.phoneAlternate ? [LINKS.phoneAlternate] : []),
].filter(Boolean);
let phoneCardRendered = false;
Object.entries(LINKS).forEach(([key, value]) => {
  if (key === "phone" || key === "phoneAlternate") {
    if (phoneCardRendered || !phoneValues.length) return;
    phoneCardRendered = true;
    const phoneRows = phoneValues.map((number, index) => {
      const digits = number.replace(/\D/g, "");
      const internationalDigits = digits.startsWith("0") ? `234${digits.slice(1)}` : digits;
      return el("div", { className: "contact-phone-row" },
        el("a", { href: `tel:+${internationalDigits}`, textContent: number }),
        el("button", {
          type: "button",
          className: "copy-button",
          textContent: "⧉",
          "aria-label": `Copy phone number ${index + 1}`,
          title: `Copy phone number ${index + 1}`,
          "data-copy": number,
          "data-copy-label": `Phone ${index + 1}`,
        }),
      );
    });
    $("#contactCards").append(el("article", { className: "contact-card contact-card--phone" },
      el("span", { className: "contact-icon", "aria-hidden": "true", textContent: contactIcons.phone }),
      el("div", { className: "contact-phone-content" },
        el("p", { className: "eyebrow", textContent: "Phone" }),
        el("div", { className: "contact-phone-list" }, ...phoneRows),
      ),
    ));
    return;
  }
  const label = contactLabels[key];
  if (!label || !value) return;
  const isEmail = key === "email";
  const isWhatsApp = key === "whatsapp";
  const phoneDigits = isWhatsApp ? value.replace(/\D/g, "") : "";
  const internationalPhoneDigits = phoneDigits.startsWith("0")
    ? `234${phoneDigits.slice(1)}`
    : phoneDigits;
  const href = isEmail
    ? mailtoUrl(value)
    : isWhatsApp
      ? `https://wa.me/${internationalPhoneDigits}`
      : value;
  const displayValue = ["email", "whatsapp"].includes(key)
    ? value
    : value.replace(/^https?:\/\//, "");
  const anchor = el("a", {
    href,
    textContent: displayValue,
    ...(["linkedin", "github", "whatsapp"].includes(key)
      ? { target: "_blank", rel: "noopener noreferrer" }
      : {}),
  });
  const copyButton = el("button", {
    type: "button",
    className: isEmail ? "copy-button copy-button--email" : "copy-button",
    textContent: isEmail ? "Copy email" : "⧉",
    "aria-label": `Copy ${label}`,
    title: `Copy ${label}`,
    "data-copy": value,
    "data-copy-label": label,
  });
  const details = el("div", { className: "contact-details" },
    el("p", { className: "eyebrow", textContent: label }),
    anchor,
  );
  const card = isEmail
    ? el("article", { className: "contact-card contact-card--email" },
      el("span", { className: "contact-icon", "aria-hidden": "true", textContent: contactIcons[key] }),
      details,
      el("div", { className: "contact-card-actions" },
        copyButton,
        el("a", {
          className: "gmail-link",
          href: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(value)}&su=${encodeURIComponent(portfolioMailSubject)}`,
          target: "_blank",
          rel: "noopener noreferrer",
          textContent: "Open in Gmail",
        }),
      ),
    )
    : el("article", { className: "contact-card" },
      el("span", { className: "contact-icon", "aria-hidden": "true", textContent: contactIcons[key] }),
      details,
      copyButton,
    );
  $("#contactCards").append(card);
});

$("#contactCards").addEventListener("click", async event => {
  const button = event.target.closest("[data-copy]");
  if (!button) return;
  const status = $("#copyStatus");
  try {
    await navigator.clipboard.writeText(button.dataset.copy);
    status.textContent = button.dataset.copyLabel === "Email"
      ? "Copied"
      : `Copied ${button.dataset.copyLabel}.`;
  } catch {
    status.textContent = button.dataset.copyLabel === "Email"
      ? "Could not copy email. Select the address and copy it manually."
      : `Could not copy ${button.dataset.copyLabel}. You can select and copy it from the card.`;
  }
});

$$("[data-link]").forEach(anchor => {
  const key = anchor.dataset.link;
  const value = LINKS[key];
  if (!value) {
    anchor.hidden = true;
    return;
  }
  anchor.href = key === "email" ? mailtoUrl(value) : value;
  if (key !== "email") {
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
  }
});

const modal = $("#modal");
$("#close").addEventListener("click", () => modal.close());
modal.addEventListener("click", event => {
  if (event.target === modal) modal.close();
});
modal.addEventListener("close", () => {
  if (modalTrigger?.isConnected) modalTrigger.focus();
});

const menu = $("#menu");
const nav = $("#nav");
function setMenu(open) {
  nav.classList.toggle("is-open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
nav.addEventListener("click", event => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") setMenu(false);
});
addEventListener("resize", () => {
  if (innerWidth > 820) setMenu(false);
});

$("#theme").addEventListener("click", event => {
  const light = document.body.classList.toggle("light");
  const button = event.currentTarget;
  const label = light ? "Switch to dark mode" : "Switch to light mode";
  button.textContent = light ? "🌙" : "☀️";
  button.setAttribute("aria-label", label);
  button.title = label;
});

$("#form").addEventListener("submit", async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const status = $("#status");
  const button = form.querySelector('button[type="submit"]');
  const invalid = Array.from(form.elements).find(input => (
    input.name && (!input.value.trim() || !input.checkValidity())
  ));
  if (invalid) {
    status.textContent = `Enter a valid ${invalid.name}.`;
    invalid.focus();
    return;
  }
  button.disabled = true;
  status.textContent = "Sending...";
  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error(`Contact form request failed: ${response.status}`);
    form.reset();
    status.textContent = "Message sent. Thank you!";
  } catch {
    status.textContent = "Message not sent. Please use the Email link instead.";
  } finally {
    button.disabled = false;
  }
});

$("#year").textContent = new Date().getFullYear();
const hideLoader = () => $("#loader").classList.add("is-done");
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", hideLoader, { once: true });
} else {
  hideLoader();
}

const progress = $("#scroll-progress");
const navSections = $$('nav a[href^="#"]', nav)
  .map(link => ({ link, section: $(link.getAttribute("href")) }))
  .filter(item => item.section);
function updateScrollState() {
  const scrollable = document.documentElement.scrollHeight - innerHeight;
  const value = scrollable > 0 ? Math.max(0, Math.min(1, scrollY / scrollable)) : 0;
  progress.firstElementChild.style.transform = `scaleX(${value})`;
  $("#top").classList.toggle("is-visible", scrollY > 500);

  let current = navSections[0];
  const marker = Math.min(innerHeight * .3, 240);
  navSections.forEach(item => {
    if (item.section.getBoundingClientRect().top <= marker) current = item;
  });
  navSections.forEach(item => {
    if (item === current) item.link.setAttribute("aria-current", "location");
    else item.link.removeAttribute("aria-current");
  });
}
let scrollQueued = false;
addEventListener("scroll", () => {
  if (scrollQueued) return;
  scrollQueued = true;
  requestAnimationFrame(() => {
    updateScrollState();
    scrollQueued = false;
  });
}, { passive: true });
addEventListener("resize", updateScrollState);
updateScrollState();

if (!calm) {
  addEventListener("pointermove", event => {
    $("#glow").style.transform = `translate(${event.clientX}px,${event.clientY}px)`;
  });
}

if (!calm) {
  const roles = ["Data Analyst", "Data Scientist", "Machine Learning Enthusiast"];
  let roleIndex = 0;
  setInterval(() => {
    roleIndex = (roleIndex + 1) % roles.length;
    $("#typed").textContent = roles[roleIndex];
  }, 2400);
}

const canvas = $("#net");
const context = canvas.getContext("2d");
const canvasColors = getComputedStyle(document.body);
const pointColor = canvasColors.getPropertyValue("--color-accent").trim();
const lineColor = canvasColors.getPropertyValue("--color-secondary-rgb").trim();
let points = [];
let pointer = { x: -999, y: -999 };

function resizeCanvas() {
  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
  points = Array.from({ length: Math.min(70, canvas.width / 18 | 0) }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    dx: Math.random() - .5,
    dy: Math.random() - .5,
  }));
}

function drawNetwork() {
  if (!context) return;
  context.clearRect(0, 0, canvas.width, canvas.height);
  points.forEach((point, index) => {
    if (!calm) {
      point.x += point.dx * .5;
      point.y += point.dy * .5;
      if (point.x < 0 || point.x > canvas.width) point.dx *= -1;
      if (point.y < 0 || point.y > canvas.height) point.dy *= -1;
    }
    context.fillStyle = pointColor;
    context.fillRect(point.x, point.y, 3, 3);
    [...points.slice(index + 1), pointer].forEach(neighbor => {
      const distance = Math.hypot(point.x - neighbor.x, point.y - neighbor.y);
      if (distance >= 120) return;
      context.strokeStyle = `rgba(${lineColor},${1 - distance / 120})`;
      context.beginPath();
      context.moveTo(point.x, point.y);
      context.lineTo(neighbor.x, neighbor.y);
      context.stroke();
    });
  });
  if (!calm) requestAnimationFrame(drawNetwork);
}

$("#home").addEventListener("pointermove", event => {
  const bounds = canvas.getBoundingClientRect();
  pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
});
addEventListener("resize", () => {
  resizeCanvas();
  if (calm) drawNetwork();
});
resizeCanvas();
drawNetwork();
