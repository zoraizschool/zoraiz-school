const reveals = document.querySelectorAll(".reveal");
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("show");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

reveals.forEach((el) => observer.observe(el));

const modalImage = document.getElementById("modalImage");
const imageModal = document.getElementById("imageModal");
document.querySelectorAll(".gallery-grid img").forEach((img) => {
  img.loading = "lazy";
  img.decoding = "async";
  img.addEventListener("click", () => {
    if (!modalImage) return;
    modalImage.src = img.src;
    modalImage.alt = img.alt;
  });
});

const galleryTabs = document.querySelectorAll(".gallery-tab");
const galleryPanels = document.querySelectorAll(".gallery-panel");

galleryTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const target = tab.dataset.gallery;

    galleryTabs.forEach((item) => {
      const isActive = item === tab;
      item.classList.toggle("active", isActive);
      item.setAttribute("aria-selected", isActive ? "true" : "false");
    });

    galleryPanels.forEach((panel) => {
      const match = panel.id === `gallery-${target}`;
      panel.classList.toggle("active", match);
      panel.hidden = !match;
    });
  });
});

if (imageModal && modalImage) {
  imageModal.addEventListener("hidden.bs.modal", () => {
    modalImage.removeAttribute("src");
  });
}

const tabLinks = document.querySelectorAll(".site-tabs .nav-link");

function setActiveTab(id) {
  tabLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === id);
  });
}

function closeMobileNav() {
  const nav = document.getElementById("mainNav");
  const collapse = bootstrap.Collapse.getInstance(nav);
  if (collapse && nav.classList.contains("show")) collapse.hide();
}

tabLinks.forEach((link) => {
  link.addEventListener("click", () => {
    setActiveTab(link.getAttribute("href"));
    closeMobileNav();
  });
});

document.querySelectorAll(".mobile-menu-actions a").forEach((link) => {
  link.addEventListener("click", closeMobileNav);
});

const admissionPopup = document.getElementById("admissionPopup");
const donatePopup = document.getElementById("donatePopup");
const admissionForm = document.getElementById("admissionForm");
const admChildDob = document.getElementById("admChildDob");
const admStandard = document.getElementById("admStandard");
const admStandardError = document.getElementById("admStandardError");

const ALLOWED_STANDARDS = [
  "pg",
  "play school",
  "playschool",
  "nursery",
  "kg",
  "lkg",
  "ukg",
  "std 1",
  "std 2",
  "std 3",
  "std 4",
  "std 5",
  "std 1st",
  "std 2nd",
  "std 3rd",
  "std 4th",
  "std 5th",
  "standard 1",
  "standard 2",
  "standard 3",
  "standard 4",
  "standard 5",
  "grade 1",
  "grade 2",
  "grade 3",
  "grade 4",
  "grade 5",
  "1st",
  "2nd",
  "3rd",
  "4th",
  "5th",
];

function normalizeStandard(value) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function isAllowedStandard(value) {
  const normalized = normalizeStandard(value);
  if (!normalized) return false;
  if (ALLOWED_STANDARDS.includes(normalized)) return true;
  if (/^std\.?\s*[1-5]$/.test(normalized)) return true;
  if (/^standard\s*[1-5]$/.test(normalized)) return true;
  if (/^grade\s*[1-5]$/.test(normalized)) return true;
  if (/^[1-5]$/.test(normalized)) return true;
  return false;
}

function formatDobForMessage(isoDate) {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-");
  if (!y || !m || !d) return isoDate;
  return `${d}-${m}-${y}`;
}

function toLocalDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function setAdmissionDobLimits() {
  if (!admChildDob) return;
  const today = new Date();
  admChildDob.max = toLocalDateString(today);
  const minDate = new Date(today.getFullYear() - 15, today.getMonth(), today.getDate());
  admChildDob.min = toLocalDateString(minDate);
}

const MODAL_TRANSITION_MS = 320;

function openSiteModal(popup, bodyClass) {
  if (!popup) return;
  popup.hidden = false;
  document.body.classList.add(bodyClass);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => popup.classList.add("is-open"));
  });
}

function closeSiteModal(popup, bodyClass) {
  if (!popup || popup.hidden) return;
  popup.classList.remove("is-open");
  window.setTimeout(() => {
    popup.hidden = true;
    document.body.classList.remove(bodyClass);
  }, MODAL_TRANSITION_MS);
}

function openAdmissionPopup() {
  if (!admissionPopup) return;
  closeSiteModal(donatePopup, "donate-open");
  openSiteModal(admissionPopup, "admission-open");
  setAdmissionDobLimits();
  const scroll = admissionPopup.querySelector(".admission-popup-scroll");
  if (scroll) scroll.scrollTop = 0;
  admissionPopup.querySelector("#admParentName")?.focus({ preventScroll: true });
}

function closeAdmissionPopup() {
  closeSiteModal(admissionPopup, "admission-open");
}

document.querySelectorAll(".js-open-admission").forEach((trigger) => {
  trigger.addEventListener("click", (event) => {
    event.preventDefault();
    closeMobileNav();
    openAdmissionPopup();
  });
});

if (admissionPopup) {
  admissionPopup.querySelector(".admission-popup-close")?.addEventListener("click", closeAdmissionPopup);
  admissionPopup.addEventListener("click", (event) => {
    if (event.target === admissionPopup) closeAdmissionPopup();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && admissionPopup.classList.contains("is-open")) closeAdmissionPopup();
  });
}

if (admissionForm) {
  setAdmissionDobLimits();
  admissionForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const standardValue = admStandard?.value || "";
    const standardOk = isAllowedStandard(standardValue);
    if (admStandardError) admStandardError.hidden = standardOk;
    admStandard?.classList.toggle("is-invalid", !standardOk);
    if (!standardOk) {
      admStandard?.focus();
      return;
    }

    const parentName = document.getElementById("admParentName")?.value.trim() || "";
    const phone = document.getElementById("admPhone")?.value.trim() || "";
    const childName = document.getElementById("admChildName")?.value.trim() || "";
    const childDob = formatDobForMessage(admChildDob?.value || "");
    const standard = standardValue.trim();

    const message = [
      "Admission inquiry — Zoraiz English & Islamic School",
      "",
      `Parent / Guardian: ${parentName}`,
      `Phone: ${phone}`,
      `Child's name: ${childName}`,
      `Child's DOB: ${childDob}`,
      `Standard: ${standard}`,
    ].join("\n");

    const waUrl = `https://wa.me/918169416100?text=${encodeURIComponent(message)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
    closeAdmissionPopup();
    admissionForm.reset();
    admStandard?.classList.remove("is-invalid");
    if (admStandardError) admStandardError.hidden = true;
  });

  admStandard?.addEventListener("input", () => {
    if (!admStandard.classList.contains("is-invalid")) return;
    if (isAllowedStandard(admStandard.value)) {
      admStandard.classList.remove("is-invalid");
      if (admStandardError) admStandardError.hidden = true;
    }
  });
}

const contactFormEl = document.getElementById("contactForm");
const contactFormStatus = document.getElementById("contactFormStatus");
if (contactFormEl) {
  contactFormEl.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submitBtn = contactFormEl.querySelector('button[type="submit"]');
    const setStatus = (text, kind) => {
      if (!contactFormStatus) return;
      contactFormStatus.hidden = !text;
      contactFormStatus.textContent = text;
      contactFormStatus.classList.remove("is-success", "is-error", "is-pending");
      if (kind) contactFormStatus.classList.add(`is-${kind}`);
    };

    setStatus("Sending your enquiry…", "pending");
    if (submitBtn) submitBtn.disabled = true;

    try {
      const response = await fetch("https://formsubmit.co/ajax/zoraizschool@gmail.com", {
        method: "POST",
        headers: {
          Accept: "application/json",
        },
        body: new FormData(contactFormEl),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success === "false" || result.success === false) {
        throw new Error(result.message || "Could not send enquiry.");
      }
      contactFormEl.reset();
      setStatus("Thank you. Your enquiry has been sent to the school. We will contact you soon.", "success");
    } catch (error) {
      setStatus("Could not send right now. Please call +91 81694 16100 or email zoraizschool@gmail.com.", "error");
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

const donationFormEl = document.getElementById("donationForm");
if (donationFormEl) {
  donationFormEl.addEventListener("submit", (event) => {
  event.preventDefault();
  window.location.href = "upi://pay?pa=719540001@ubin&pn=" + encodeURIComponent("MS EDUCATION AND WELFARE TRUST") + "&cu=INR";
  });
}

document.querySelectorAll(".faq-list details").forEach((item) => {
  item.addEventListener("toggle", () => {
    if (!item.open) return;
    document.querySelectorAll(".faq-list details").forEach((other) => {
      if (other !== item) other.open = false;
    });
  });
});

if (donatePopup) {
  const closeDonatePopup = () => closeSiteModal(donatePopup, "donate-open");
  donatePopup.querySelector(".donate-popup-close")?.addEventListener("click", closeDonatePopup);
  donatePopup.querySelector(".donate-popup-cta")?.addEventListener("click", closeDonatePopup);
  donatePopup.addEventListener("click", (event) => {
    if (event.target === donatePopup) closeDonatePopup();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && donatePopup.classList.contains("is-open")) closeDonatePopup();
  });
  window.setTimeout(() => openSiteModal(donatePopup, "donate-open"), 400);
}

const inspirationSlider = document.querySelector("[data-inspiration-slider]");
if (inspirationSlider) {
  const frame = inspirationSlider.querySelector(".inspiration-frame");
  const track = inspirationSlider.querySelector(".inspiration-track");
  const slides = [...inspirationSlider.querySelectorAll(".inspiration-slide")];
  const dotsWrap = inspirationSlider.querySelector(".inspiration-dots");
  const prev = inspirationSlider.querySelector(".inspiration-nav.is-prev");
  const next = inspirationSlider.querySelector(".inspiration-nav.is-next");
  let index = 0;
  let timer;

  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Show inspiration ${i + 1}`);
    if (i === 0) dot.classList.add("is-active");
    dot.addEventListener("click", () => goTo(i, true));
    dotsWrap.appendChild(dot);
  });

  const dots = [...dotsWrap.querySelectorAll("button")];

  function slideWidth() {
    return frame?.clientWidth || 0;
  }

  function offset() {
    track.style.transform = `translate3d(-${index * slideWidth()}px, 0, 0)`;
  }

  function goTo(nextIndex, restart) {
    index = (nextIndex + slides.length) % slides.length;
    offset();
    dots.forEach((dot, i) => dot.classList.toggle("is-active", i === index));
    if (restart) start();
  }

  function start() {
    clearInterval(timer);
    timer = setInterval(() => goTo(index + 1), 4500);
  }

  prev.addEventListener("click", () => goTo(index - 1, true));
  next.addEventListener("click", () => goTo(index + 1, true));
  window.addEventListener("resize", offset);
  if (frame && "ResizeObserver" in window) {
    new ResizeObserver(offset).observe(frame);
  }
  slides.forEach((slide) => {
    slide.querySelector("img")?.addEventListener("load", offset, { once: true });
  });
  inspirationSlider.addEventListener("mouseenter", () => clearInterval(timer));
  inspirationSlider.addEventListener("mouseleave", start);
  offset();
  start();
}
