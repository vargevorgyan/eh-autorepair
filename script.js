"use strict";

const WEB = "assets/web/";

/* ---------- Masthead: solid after the hero, mobile menu ---------- */

const masthead = document.querySelector("#masthead");
const menuButton = masthead.querySelector(".menu-btn");

function setMenu(open) {
  masthead.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
}
menuButton.addEventListener("click", () =>
  setMenu(menuButton.getAttribute("aria-expanded") !== "true"),
);
masthead
  .querySelectorAll(".masthead__nav a")
  .forEach((link) => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && masthead.classList.contains("is-open")) {
    setMenu(false);
    menuButton.focus();
  }
});

const updateMasthead = () =>
  masthead.classList.toggle("is-solid", window.scrollY > 40);
window.addEventListener("scroll", updateMasthead, { passive: true });
updateMasthead();

/* ---------- Before / after comparison ---------- */

// Crop boxes [x, y, w, h] (fractions of each photo) line up the handheld shots inside the 4:5 frame.
const pairs = {
  "camry-front": {
    caption:
      "Toyota Camry, front bumper. Same car, same spot outside our door.",
    before: {
      src: "f.webp",
      w: 750,
      h: 1000,
      crop: [0, 0.031, 1, 0.938],
      alt: "Before: black Toyota Camry with a scuffed, cracked front bumper, parked outside E.H. Auto Repair",
    },
    after: {
      src: "f2.webp",
      w: 750,
      h: 1000,
      crop: [0.084, 0.063, 0.904, 0.848],
      alt: "After: the same Camry with its front bumper repaired and repainted, outside the shop",
    },
  },
  "camry-rear": {
    caption:
      "Toyota Camry, rear quarter and bumper. Deep scrapes taken out, panel repainted.",
    before: {
      src: "c2.webp",
      w: 900,
      h: 1200,
      crop: [0, 0.031, 1, 0.938],
      alt: "Before: white Toyota Camry with deep scrapes across the rear bumper and quarter panel",
    },
    after: {
      src: "c3.webp",
      w: 900,
      h: 1200,
      crop: [0.359, 0.258, 0.641, 0.601],
      alt: "After: the same Camry's rear corner, smooth and repainted",
    },
  },
};

const compare = document.querySelector("#compare");
const handle = document.querySelector("#compare-handle");
const beforeImg = document.querySelector("#compare-before");
const afterImg = document.querySelector("#compare-after");
const compareCaption = document.querySelector("#compare-caption");
let position = 55;

function describe(value) {
  if (value <= 2) return "Showing the before photo";
  if (value >= 98) return "Showing the after photo";
  return `${Math.round(value)} percent before, ${Math.round(100 - value)} percent after`;
}

function setPosition(value) {
  position = Math.min(100, Math.max(0, value));
  compare.style.setProperty("--pos", `${position}%`);
  compare.dataset.near = position < 12 ? "start" : position > 88 ? "end" : "";
  handle.setAttribute("aria-valuenow", String(Math.round(position)));
  handle.setAttribute("aria-valuetext", describe(position));
}
setPosition(position);

function placeImage(img, photo) {
  const [x, y, w, h] = photo.crop;
  img.style.setProperty("--x", x);
  img.style.setProperty("--y", y);
  img.style.setProperty("--w", w);
  img.style.setProperty("--h", h);
  img.width = photo.w;
  img.height = photo.h;
  img.src = WEB + photo.src;
  img.alt = photo.alt;
}

const pointerPosition = (event) => {
  const rect = compare.getBoundingClientRect();
  return ((event.clientX - rect.left) / rect.width) * 100;
};

compare.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;
  compare.setPointerCapture(event.pointerId);
  compare.classList.add("is-dragging");
  setPosition(pointerPosition(event));
});
compare.addEventListener("pointermove", (event) => {
  if (compare.classList.contains("is-dragging"))
    setPosition(pointerPosition(event));
});
["pointerup", "pointercancel", "lostpointercapture"].forEach((type) => {
  compare.addEventListener(type, () => compare.classList.remove("is-dragging"));
});

handle.addEventListener("keydown", (event) => {
  const steps = {
    ArrowLeft: -5,
    ArrowDown: -5,
    ArrowRight: 5,
    ArrowUp: 5,
    PageDown: -20,
    PageUp: 20,
  };
  if (event.key in steps) setPosition(position + steps[event.key]);
  else if (event.key === "Home") setPosition(0);
  else if (event.key === "End") setPosition(100);
  else return;
  event.preventDefault();
});

const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
document.querySelectorAll(".pair").forEach((button) => {
  button.addEventListener("click", () => {
    const pair = pairs[button.dataset.pair];
    if (!pair || button.getAttribute("aria-pressed") === "true") return;
    document
      .querySelectorAll(".pair")
      .forEach((other) =>
        other.setAttribute("aria-pressed", String(other === button)),
      );
    const swap = () => {
      placeImage(beforeImg, pair.before);
      placeImage(afterImg, pair.after);
      compareCaption.textContent = pair.caption;
      setPosition(55);
      afterImg
        .decode()
        .catch(() => {})
        .finally(() => compare.classList.remove("is-swapping"));
    };
    if (reduceMotion) {
      swap();
      return;
    }
    compare.classList.add("is-swapping");
    setTimeout(swap, 300);
  });
});

/* ---------- Project photos and lightbox ---------- */

const projects = {
  bmw: {
    title: "BMW sedan, front end rebuilt",
    photos: [
      [
        "a.webp",
        "Arrives on a tow dolly",
        "Black BMW sedan on a tow dolly with its front bumper and grille torn away",
      ],
      [
        "a2.webp",
        "Stripped to the damaged structure",
        "The BMW with bumper, grille and headlights removed, exposing the radiator and crash structure",
      ],
      [
        "a3.webp",
        "New structure fitted on the lift",
        "The BMW on a shop lift with the new front structure fitted",
      ],
      [
        "a4.webp",
        "Finished and back home",
        "The finished BMW with a new bumper and grille, parked in a driveway",
      ],
    ],
  },
  sonata: {
    title: "Hyundai Sonata, crushed rear quarter panel",
    photos: [
      [
        "g.webp",
        "Quarter panel crushed behind the rear door",
        "Black Hyundai Sonata in the shop with a crumpled rear quarter panel and the rear wheel removed",
      ],
      [
        "g2.webp",
        "Rebuilt and masked for paint",
        "The Sonata masked off in the paint booth, the repaired panel ready for paint",
      ],
      [
        "g3.webp",
        "Painted and reassembled",
        "The finished Sonata seen from the side, the rear quarter panel smooth and glossy",
      ],
      [
        "g4.webp",
        "Ready for pickup",
        "The finished Sonata from the rear three-quarter view in sunlight",
      ],
    ],
  },
  crv: {
    title: "Honda CR-V, front bumper torn loose",
    photos: [
      [
        "h.webp",
        "Bumper torn loose at the corner",
        "Silver Honda CR-V with the front bumper corner torn loose below the headlight",
      ],
      [
        "h2.webp",
        "Split along the wheel arch",
        "The CR-V's front bumper corner pushed in and split, seen from the side",
      ],
      [
        "h3.webp",
        "Repaired, bumper back in line",
        "The repaired CR-V from the front, bumper and grille back in line",
      ],
    ],
  },
  lexus: {
    title: "Lexus NX, creased rear door and rocker",
    photos: [
      [
        "i.webp",
        "Creased low along the rear door",
        "White Lexus NX with a long crease and scrape along the bottom of the rear door",
      ],
      [
        "i2.webp",
        "Close up of the crease",
        "Close-up of the creased rear door and rocker panel",
      ],
      [
        "i3.webp",
        "Repaired and repainted",
        "The repaired Lexus NX in a parking lot at dusk",
      ],
    ],
  },
  cla: {
    title: "Mercedes-Benz CLA, dented rear door",
    photos: [
      [
        "b.webp",
        "Dent low on the rear door",
        "White Mercedes-Benz CLA with a dent low on the rear door, in front of the wheel arch",
      ],
      [
        "b2.webp",
        "Dent out, door refinished",
        "Close-up of the repaired rear door and wheel arch, smooth and glossy",
      ],
    ],
  },
  mazda: {
    title: "Mazda3, rear door and quarter panel",
    photos: [
      [
        "e.webp",
        "Scraped and dented at the wheel arch",
        "White Mazda3 with a dent and rusted scrape where the rear door meets the quarter panel",
      ],
      [
        "e2.webp",
        "Panel repaired and repainted",
        "The repaired Mazda3, rear door and quarter panel clean and repainted",
      ],
    ],
  },
  glass: {
    title: "White sedan, rear glass and trunk",
    photos: [
      [
        "d.webp",
        "Rear glass shattered, trunk scratched",
        "White sedan with a shattered rear window and scratches across the trunk lid",
      ],
      [
        "d2.webp",
        "New glass, trunk refinished",
        "The same sedan with new rear glass and a refinished trunk lid",
      ],
    ],
  },
};

const lightbox = document.querySelector("#lightbox");
const lbImg = document.querySelector("#lightbox-img");
const lbTitle = document.querySelector("#lightbox-title");
const lbCaption = document.querySelector("#lightbox-caption");
const lbCount = document.querySelector("#lightbox-count");
const lbThumbs = document.querySelector("#lightbox-thumbs");
const lbPrev = lightbox.querySelector(".lightbox__nav--prev");
const lbNext = lightbox.querySelector(".lightbox__nav--next");
let active = null;
let photoIndex = 0;
let opener = null;

function thumbSrc(file) {
  const small = file.replace(".webp", "-560.webp");
  return file === "e.webp" ? WEB + file : WEB + small;
}

function showPhoto(index) {
  const photos = active.photos;
  photoIndex = (index + photos.length) % photos.length;
  const [file, caption, alt] = photos[photoIndex];
  lbImg.classList.add("is-loading");
  const next = new Image();
  next.src = WEB + file;
  next
    .decode()
    .catch(() => {})
    .finally(() => {
      lbImg.src = next.src;
      lbImg.alt = alt;
      lbImg.classList.remove("is-loading");
    });
  lbCaption.textContent = caption;
  lbCount.textContent = `${photoIndex + 1} of ${photos.length}`;
  lbThumbs
    .querySelectorAll("button")
    .forEach((button, i) =>
      button.setAttribute("aria-current", String(i === photoIndex)),
    );
}

function openProject(key, index = 0) {
  active = projects[key];
  if (!active) return;
  opener = document.activeElement;
  lbTitle.textContent = active.title;
  lbThumbs.replaceChildren(
    ...active.photos.map(([file], i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-label", `Photo ${i + 1}`);
      const img = document.createElement("img");
      img.src = thumbSrc(file);
      img.alt = "";
      button.append(img);
      button.addEventListener("click", () => showPhoto(i));
      return button;
    }),
  );
  lbPrev.hidden = lbNext.hidden = active.photos.length < 2;
  showPhoto(index);
  lightbox.showModal();
  document.body.classList.add("has-dialog");
}

document.querySelectorAll("[data-project]").forEach((button) => {
  button.addEventListener("click", () =>
    openProject(button.dataset.project, Number(button.dataset.photo || 0)),
  );
});
lightbox
  .querySelector(".lightbox__close")
  .addEventListener("click", () => lightbox.close());
lbPrev.addEventListener("click", () => showPhoto(photoIndex - 1));
lbNext.addEventListener("click", () => showPhoto(photoIndex + 1));
lightbox.addEventListener("close", () => {
  document.body.classList.remove("has-dialog");
  if (opener && typeof opener.focus === "function") opener.focus();
});
// A click on the dark surround (not on the photo or controls) closes.
lightbox.addEventListener("click", (event) => {
  if (
    event.target === lightbox ||
    event.target.classList.contains("lightbox__stage") ||
    event.target.classList.contains("lightbox__inner")
  ) {
    lightbox.close();
  }
});
lightbox.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") showPhoto(photoIndex - 1);
  if (event.key === "ArrowRight") showPhoto(photoIndex + 1);
});
let touchStart = null;
lightbox.addEventListener(
  "touchstart",
  (event) => {
    const touch = event.changedTouches[0];
    touchStart = { x: touch.clientX, y: touch.clientY };
  },
  { passive: true },
);
lightbox.addEventListener(
  "touchend",
  (event) => {
    if (!touchStart) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchStart.x;
    const dy = touch.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy))
      showPhoto(photoIndex + (dx > 0 ? -1 : 1));
  },
  { passive: true },
);

/* ---------- Opening hours, in Sacramento time ---------- */

const HOURS = {
  0: null,
  1: [10, 19],
  2: [10, 19],
  3: [10, 19],
  4: [10, 19],
  5: [10, 19],
  6: [10, 17],
};
const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function shopClock() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    weekday: "short",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (type) => parts.find((part) => part.type === type)?.value;
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(
    get("weekday"),
  );
  return { day, hour: Number(get("hour")) + Number(get("minute")) / 60 };
}

const formatHour = (hour) => `${hour % 12 || 12} ${hour >= 12 ? "PM" : "AM"}`;

function openStatus({ day, hour }) {
  const today = HOURS[day];
  if (today && hour >= today[0] && hour < today[1])
    return { open: true, text: `Open now, until ${formatHour(today[1])}` };
  if (today && hour < today[0])
    return {
      open: false,
      text: `Closed now, opens at ${formatHour(today[0])} today`,
    };
  for (let offset = 1; offset <= 7; offset += 1) {
    const next = (day + offset) % 7;
    if (HOURS[next]) {
      const when = offset === 1 ? "tomorrow" : DAY_NAMES[next];
      return {
        open: false,
        text: `Closed now, opens ${when} at ${formatHour(HOURS[next][0])}`,
      };
    }
  }
  return null;
}

function renderHours() {
  const clock = shopClock();
  const status = openStatus(clock);
  if (status) {
    document.querySelectorAll("[data-open-status]").forEach((node) => {
      node.textContent = status.text;
      node.parentElement.dataset.shopOpen = String(status.open);
    });
  }
  document.querySelectorAll(".hours tr[data-days]").forEach((row) => {
    const isToday = row.dataset.days.split(",").map(Number).includes(clock.day);
    row.classList.toggle("is-today", isToday);
    const th = row.querySelector("th");
    const tag = th.querySelector(".today-tag");
    if (isToday && !tag)
      th.insertAdjacentHTML(
        "beforeend",
        '<span class="today-tag">Today</span>',
      );
    if (!isToday && tag) tag.remove();
  });
}
try {
  renderHours();
  setInterval(renderHours, 60000);
} catch {
  // The static hours in the markup stay.
}

document.querySelector("#current-year").textContent = String(
  new Date().getFullYear(),
);

/* ---------- Phone dock: hidden while the hero actions or the form are on screen ---------- */

const dock = document.querySelector("#dock");
if ("IntersectionObserver" in window) {
  const watched = new Map();
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => watched.set(entry.target, entry.isIntersecting));
    dock.classList.toggle("is-hidden", [...watched.values()].some(Boolean));
  });
  [
    document.querySelector("#hero-actions"),
    document.querySelector("#book"),
  ].forEach((node) => observer.observe(node));
}

/* ---------- Booking form (same contract as the live site) ---------- */

const bookingForm = document.querySelector("#booking-form");
const formMessage = document.querySelector("#form-message");
const formResult = document.querySelector("#form-result");
const submitButton = bookingForm.querySelector('button[type="submit"]');
const fields = bookingForm.elements;
const bookingConfig = window.EH_BOOKING_CONFIG || {};
const turnstileSiteKey =
  typeof bookingConfig.turnstileSiteKey === "string"
    ? bookingConfig.turnstileSiteKey.trim()
    : "";
const SUBMIT_LABEL = "Send booking request";
let turnstileToken = "";
let turnstileWidgetId = null;
let attempted = false;

document.querySelectorAll("[data-service]").forEach((link) => {
  link.addEventListener("click", () => {
    fields.service.value = link.dataset.service;
    if (attempted) validateField("service");
  });
});

const messageCount = document.querySelector("#f-message-count");
fields.message.addEventListener("input", () => {
  messageCount.textContent = String(fields.message.value.length);
});

const showBookingError = (message) => {
  formMessage.textContent = message;
};

if (typeof bookingConfig.apiUrl === "string" && bookingConfig.apiUrl.trim()) {
  try {
    const apiUrl = new URL(bookingConfig.apiUrl.trim());
    if (apiUrl.protocol !== "https:")
      throw new Error("The booking API must use HTTPS.");
    bookingConfig.apiUrl = apiUrl.toString();
  } catch {
    bookingConfig.apiUrl = "";
  }
}

function resetTurnstile() {
  turnstileToken = "";
  if (turnstileWidgetId !== null && window.turnstile)
    window.turnstile.reset(turnstileWidgetId);
}

if (turnstileSiteKey) {
  const script = document.createElement("script");
  script.src =
    "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
  script.async = true;
  script.defer = true;
  script.onload = () => {
    if (!window.turnstile) {
      showBookingError(
        "Spam protection did not load. Call (916) 256-5196 to book.",
      );
      return;
    }
    turnstileWidgetId = window.turnstile.render("#turnstile-widget", {
      sitekey: turnstileSiteKey,
      theme: "dark",
      callback(token) {
        turnstileToken = token;
        formMessage.textContent = "";
      },
      "expired-callback"() {
        turnstileToken = "";
      },
      "error-callback"() {
        turnstileToken = "";
        showBookingError(
          "Spam protection could not be verified. Reload the page and try again, or call us.",
        );
      },
    });
  };
  script.onerror = () =>
    showBookingError(
      "Spam protection did not load. Call (916) 256-5196 to book.",
    );
  document.head.append(script);
}

/* Keep digits and one leading +, so "(916) 256-5196" and "+1 916 256 5196" both work. */
function normalizePhone(raw) {
  const trimmed = String(raw || "").trim();
  const digits = trimmed.replace(/\D/g, "");
  return trimmed.startsWith("+") ? `+${digits}` : digits;
}

const validators = {
  name: (value) => (value.trim() ? "" : "Enter your name."),
  phone: (value) => {
    if (!value.trim()) return "Enter a phone number so we can call you back.";
    if (!/^[+0-9 ().-]*$/.test(value.trim()))
      return "Use only numbers, like (916) 256-5196.";
    const digits = normalizePhone(value).replace("+", "");
    if (digits.length < 7 || digits.length > 15)
      return "Enter a phone number with 7 to 15 digits, like (916) 256-5196.";
    return "";
  },
  email: (value) => {
    if (!value.trim()) return "Enter your email address.";
    const valid =
      !fields.email.validity.typeMismatch &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
    return valid ? "" : "Enter an email address like name@example.com.";
  },
  service: (value) => (value ? "" : "Choose the service you need."),
};

function validateField(name) {
  const input = fields[name];
  const message = validators[name](input.value);
  const error = document.querySelector(`#${input.id}-error`);
  error.textContent = message;
  input.setAttribute("aria-invalid", String(Boolean(message)));
  return !message;
}

Object.keys(validators).forEach((name) => {
  const input = fields[name];
  const event = input.tagName === "SELECT" ? "change" : "input";
  input.addEventListener(event, () => {
    if (attempted || input.getAttribute("aria-invalid") === "true")
      validateField(name);
  });
  input.addEventListener("blur", () => {
    if (attempted && input.value) validateField(name);
  });
});

bookingForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  attempted = true;
  const invalid = Object.keys(validators).filter(
    (name) => !validateField(name),
  );
  if (invalid.length) {
    showBookingError(
      invalid.length === 1
        ? "Check the highlighted field."
        : `Check the ${invalid.length} highlighted fields.`,
    );
    fields[invalid[0]].focus();
    return;
  }
  if (!bookingConfig.apiUrl) {
    showBookingError(
      "Online booking is not available right now. Call (916) 256-5196 to book.",
    );
    return;
  }
  if (!turnstileSiteKey || !turnstileToken) {
    showBookingError(
      "Complete the spam protection check above the button, then send again.",
    );
    return;
  }

  const data = new FormData(bookingForm);
  const payload = {
    name: String(data.get("name") || "").trim(),
    email: String(data.get("email") || "").trim(),
    phone: normalizePhone(data.get("phone")),
    service: String(data.get("service") || ""),
    message: fields.message.value.trim(),
    website: String(data.get("website") || ""),
    turnstileToken,
  };

  submitButton.disabled = true;
  submitButton.textContent = "Sending request…";
  formMessage.textContent = "";

  try {
    const response = await fetch(bookingConfig.apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.success) {
      throw new Error(
        result.errorMessage ||
          "The request did not go through. Try again, or call (916) 256-5196.",
      );
    }
    bookingForm.reset();
    attempted = false;
    messageCount.textContent = "0";
    Object.keys(validators).forEach((name) => {
      fields[name].removeAttribute("aria-invalid");
      document.querySelector(`#${fields[name].id}-error`).textContent = "";
    });
    bookingForm.hidden = false;
    formResult.hidden = true;
    formMessage.textContent = "";
    resetTurnstile();
    fields.name.focus();
    document.querySelector("#result-title").textContent =
      "Booking request sent";
    document.querySelector("#result-text").textContent =
      result.message ||
      "We received your request and will call or email you to set a time for the estimate.";
    bookingForm.hidden = true;
    formResult.hidden = false;
    formResult.focus();
  } catch (error) {
    console.error("Booking request failed:", error);
    showBookingError(
      error instanceof Error
        ? error.message
        : "Could not reach the booking server. Call (916) 256-5196.",
    );
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = SUBMIT_LABEL;
    resetTurnstile();
  }
});

document.querySelector("#reset-form").addEventListener("click", () => {
  bookingForm.reset();
  attempted = false;
  messageCount.textContent = "0";
  Object.keys(validators).forEach((name) => {
    fields[name].removeAttribute("aria-invalid");
    document.querySelector(`#${fields[name].id}-error`).textContent = "";
  });
  bookingForm.hidden = false;
  formResult.hidden = true;
  formMessage.textContent = "";
  resetTurnstile();
  fields.name.focus();
});
