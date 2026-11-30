"use strict";

const projects = [
  { id: "a", images: ["assets/projects/a.jpg", "assets/projects/a2.jpg", "assets/projects/a3.jpg", "assets/projects/a4.jpg"] },
  { id: "b", images: ["assets/projects/b.jpg", "assets/projects/b2.jpg"] },
  { id: "c", images: ["assets/projects/c.jpg", "assets/projects/c2.jpg", "assets/projects/c3.jpg"] },
  { id: "d", images: ["assets/projects/d.jpg", "assets/projects/d2.jpg"] },
  { id: "e", images: ["assets/projects/e.jpg", "assets/projects/e2.jpg"] },
  { id: "f", images: ["assets/projects/f.jpg", "assets/projects/f2.jpg"] },
  { id: "g", images: ["assets/projects/g.jpg", "assets/projects/g2.jpg", "assets/projects/g3.jpg", "assets/projects/g4.jpg"] },
  { id: "h", images: ["assets/projects/h.jpg", "assets/projects/h2.jpg", "assets/projects/h3.jpg"] },
  { id: "i", images: ["assets/projects/i.jpg", "assets/projects/i2.jpg", "assets/projects/i3.jpg"] },
];

const projectGrid = document.querySelector("#projects-grid");
const lightbox = document.querySelector("#lightbox");
const lightboxImage = document.querySelector("#lightbox-image");
const lightboxCounter = document.querySelector("#lightbox-counter");
const thumbnails = document.querySelector("#lightbox-thumbnails");
let activeProjectIndex = -1;
let activePhotoIndex = 0;
let touchStart = null;
let previousFocus = null;

function renderProjects() {
  projectGrid.innerHTML = projects.map((project, index) => `
    <button class="project-card" type="button" data-project="${index}" aria-label="View project ${project.id}, ${project.images.length} photos">
      <span class="project-cover">
        <img src="${project.images[0]}" alt="Automotive repair project ${project.id}" loading="lazy">
        <span class="photo-count">${project.images.length} ${project.images.length === 1 ? "photo" : "photos"}</span>
      </span>
      <span class="project-caption"><small>View project gallery</small><span aria-hidden="true">›</span></span>
    </button>
  `).join("");
}

function showPhoto() {
  const project = projects[activeProjectIndex];
  if (!project) return;
  const src = project.images[activePhotoIndex];
  lightboxImage.src = src;
  lightboxImage.alt = `Project ${project.id}, photo ${activePhotoIndex + 1}`;
  lightboxCounter.textContent = `Project ${project.id.toUpperCase()} · Photo ${activePhotoIndex + 1} of ${project.images.length}`;
  thumbnails.replaceChildren();

  if (project.images.length > 1) {
    project.images.forEach((image, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-label", `View photo ${index + 1}`);
      button.setAttribute("aria-pressed", String(index === activePhotoIndex));
      const thumbnail = document.createElement("img");
      thumbnail.src = image;
      thumbnail.alt = "";
      button.append(thumbnail);
      button.addEventListener("click", () => {
        activePhotoIndex = index;
        showPhoto();
      });
      thumbnails.append(button);
    });
  }

  const hasMultiple = project.images.length > 1;
  document.querySelector(".lightbox-prev").hidden = !hasMultiple;
  document.querySelector(".lightbox-next").hidden = !hasMultiple;
  thumbnails.hidden = !hasMultiple;
}

function openLightbox(index) {
  activeProjectIndex = index;
  activePhotoIndex = 0;
  previousFocus = document.activeElement;
  showPhoto();
  lightbox.hidden = false;
  document.body.classList.add("no-scroll");
  lightbox.querySelector(".lightbox-close").focus();
}

function closeLightbox() {
  lightbox.hidden = true;
  document.body.classList.remove("no-scroll");
  activeProjectIndex = -1;
  if (previousFocus && typeof previousFocus.focus === "function") previousFocus.focus();
}

function movePhoto(direction) {
  const project = projects[activeProjectIndex];
  if (!project || project.images.length < 2) return;
  activePhotoIndex = (activePhotoIndex + direction + project.images.length) % project.images.length;
  showPhoto();
}

renderProjects();
document.querySelector("#current-year").textContent = String(new Date().getFullYear());

const menuToggle = document.querySelector(".menu-toggle");
const mobileMenu = document.querySelector("#mobile-menu");
menuToggle.addEventListener("click", () => {
  const expanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!expanded));
  menuToggle.setAttribute("aria-label", expanded ? "Open menu" : "Close menu");
  mobileMenu.hidden = expanded;
});
mobileMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mobileMenu.hidden = true;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
  });
});
window.addEventListener("scroll", () => {
  document.querySelector(".site-header").classList.toggle("is-scrolled", window.scrollY > 20);
}, { passive: true });

projectGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-project]");
  if (button) openLightbox(Number(button.dataset.project));
});
document.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
document.querySelector(".lightbox-prev").addEventListener("click", () => movePhoto(-1));
document.querySelector(".lightbox-next").addEventListener("click", () => movePhoto(1));
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});
document.addEventListener("keydown", (event) => {
  if (lightbox.hidden) return;
  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") movePhoto(-1);
  if (event.key === "ArrowRight") movePhoto(1);
});
lightbox.addEventListener("touchstart", (event) => {
  const touch = event.changedTouches[0];
  touchStart = { x: touch.clientX, y: touch.clientY };
}, { passive: true });
lightbox.addEventListener("touchend", (event) => {
  if (!touchStart) return;
  const touch = event.changedTouches[0];
  const deltaX = touch.clientX - touchStart.x;
  const deltaY = touch.clientY - touchStart.y;
  touchStart = null;
  if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) movePhoto(deltaX > 0 ? -1 : 1);
}, { passive: true });

const bookingForm = document.querySelector("#booking-form");
const formMessage = document.querySelector("#form-message");
const formResult = document.querySelector("#form-result");
const submitButton = bookingForm.querySelector('button[type="submit"]');
const bookingConfig = window.EH_BOOKING_CONFIG || {};
const turnstileSiteKey = typeof bookingConfig.turnstileSiteKey === "string"
  ? bookingConfig.turnstileSiteKey.trim()
  : "";
let turnstileToken = "";
let turnstileWidgetId = null;
let turnstileReady = false;

function showBookingError(message) {
  formMessage.textContent = message;
}

if (typeof bookingConfig.apiUrl === "string" && bookingConfig.apiUrl.trim()) {
  try {
    const apiUrl = new URL(bookingConfig.apiUrl.trim());
    if (apiUrl.protocol !== "https:") throw new Error("The booking API must use HTTPS.");
    bookingConfig.apiUrl = apiUrl.toString();
  } catch {
    bookingConfig.apiUrl = "";
  }
}

if (turnstileSiteKey) {
  const turnstileScript = document.createElement("script");
  turnstileScript.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
  turnstileScript.async = true;
  turnstileScript.defer = true;
  turnstileScript.onload = () => {
    if (!window.turnstile) {
      showBookingError("Spam protection did not load. Please call us to book.");
      return;
    }
    turnstileWidgetId = window.turnstile.render("#turnstile-widget", {
      sitekey: turnstileSiteKey,
      callback(token) {
        turnstileToken = token;
        turnstileReady = true;
        formMessage.textContent = "";
      },
      "expired-callback"() {
        turnstileToken = "";
        turnstileReady = false;
      },
      "error-callback"() {
        turnstileToken = "";
        turnstileReady = false;
        showBookingError("Spam protection could not be verified. Please try again.");
      },
    });
  };
  turnstileScript.onerror = () => {
    showBookingError("Spam protection did not load. Please call us to book.");
  };
  document.head.append(turnstileScript);
}

bookingForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!bookingForm.reportValidity()) return;
  if (!bookingConfig.apiUrl) {
    showBookingError("Online booking is not configured yet. Please call us directly.");
    return;
  }
  if (!turnstileSiteKey || !turnstileReady || !turnstileToken) {
    showBookingError("Complete the spam protection check and try again.");
    return;
  }

  const formData = new FormData(bookingForm);
  const rawPhone = String(formData.get("phone") || "").trim();
  const phone = (rawPhone.startsWith("+") ? "+" : "") + rawPhone.replace(/\D/g, "");
  if (!/^[+0-9 ().-]*$/.test(rawPhone) || !/^\+?[0-9]{7,15}$/.test(phone)) {
    showBookingError("Enter a phone number, for example (916) 256-5196.");
    bookingForm.elements.phone.focus();
    return;
  }

  const payload = {
    name: String(formData.get("name") || "").trim(),
    email: String(formData.get("email") || "").trim(),
    phone,
    service: String(formData.get("service") || ""),
    message: String(formData.get("message") || "").trim(),
    website: String(formData.get("website") || ""),
    turnstileToken,
  };

  submitButton.disabled = true;
  submitButton.textContent = "Sending Request...";
  formMessage.textContent = "";

  try {
    const response = await fetch(bookingConfig.apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.success) {
      throw new Error(result.errorMessage || "Sorry, there was an error sending your request. Please try again.");
    }

    document.querySelector("#result-title").textContent = "Booking Request Sent";
    document.querySelector("#result-text").textContent = result.message || "Thank you! Your inquiry was received. Our team will contact you shortly to confirm your appointment.";
    bookingForm.hidden = true;
    formResult.hidden = false;
  } catch (error) {
    console.error("Error submitting booking:", error);
    showBookingError(error instanceof Error ? error.message : "Unable to connect to the server. Please try again.");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Submit Booking Request";
    turnstileToken = "";
    turnstileReady = false;
    if (turnstileWidgetId !== null && window.turnstile) {
      window.turnstile.reset(turnstileWidgetId);
    }
  }
});

document.querySelector("#reset-form").addEventListener("click", () => {
  bookingForm.reset();
  bookingForm.hidden = false;
  formResult.hidden = true;
  formMessage.textContent = "";
  turnstileToken = "";
  turnstileReady = false;
  if (turnstileWidgetId !== null && window.turnstile) {
    window.turnstile.reset(turnstileWidgetId);
  }
  bookingForm.elements.name.focus();
});
