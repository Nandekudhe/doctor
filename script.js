(() => {
  "use strict";

  const header = document.getElementById("site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const stickyCta = document.getElementById("sticky-cta");
  const appointmentSection = document.getElementById("appointment");
  const form = document.getElementById("appointment-form");
  const confirmation = document.getElementById("booking-confirmation");
  const summaryList = document.getElementById("confirmation-summary");
  const resetBookingBtn = document.getElementById("reset-booking-btn");
  const dateInput = document.getElementById("appointment-date");
  const serviceSelect = document.getElementById("medical-service");
  const mapPreviewBtn = document.getElementById("map-preview-btn");
  const mapDirectionsToast = document.getElementById("map-directions-toast");
  const currentYearEl = document.getElementById("current-year");

  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  /* ---------------------------------------------------------
     Set minimum appointment date to today (local time)
     --------------------------------------------------------- */
  const getTodayISO = () => {
    const now = new Date();
    const offsetMs = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offsetMs).toISOString().split("T")[0];
  };

  if (dateInput) {
    const todayISO = getTodayISO();
    dateInput.min = todayISO;
  }

  /* ---------------------------------------------------------
     Mobile Navigation Drawer
     --------------------------------------------------------- */
  const setDrawerOpen = (isOpen) => {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    mobileDrawer.hidden = !isOpen;
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const currentlyOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setDrawerOpen(!currentlyOpen);
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setDrawerOpen(false);
        menuToggle.focus();
      }
    });
  }

  /* ---------------------------------------------------------
     Header Scroll State & Sticky Appointment CTA
     --------------------------------------------------------- */
  let appointmentInView = false;

  const updateScrollUI = () => {
    const scrollY = window.scrollY || window.pageYOffset;

    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 18);
    }

    if (stickyCta) {
      const shouldShow = scrollY > 420 && !appointmentInView;
      stickyCta.classList.toggle("is-visible", shouldShow);
    }
  };

  window.addEventListener("scroll", updateScrollUI, { passive: true });

  if (appointmentSection && "IntersectionObserver" in window) {
    const bookingObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          appointmentInView = entry.isIntersecting;
          updateScrollUI();
        });
      },
      { threshold: 0.2 }
    );
    bookingObserver.observe(appointmentSection);
  }

  updateScrollUI();

  /* ---------------------------------------------------------
     Active Navigation Link Highlight
     --------------------------------------------------------- */
  const navLinks = Array.from(document.querySelectorAll(".desktop-nav .nav-link"));
  const trackedSections = navLinks
    .map((link) => {
      const id = link.getAttribute("href");
      return id ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if (trackedSections.length > 0 && "IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const targetHref = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle("is-active", link.getAttribute("href") === targetHref);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    trackedSections.forEach((section) => navObserver.observe(section));
  }

  /* ---------------------------------------------------------
     Subtle Scroll Reveal Animations
     --------------------------------------------------------- */
  const revealElements = Array.from(document.querySelectorAll("[data-reveal]"));
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-revealed"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = Number(entry.target.getAttribute("data-reveal-delay") || 0);
            window.setTimeout(() => {
              entry.target.classList.add("is-revealed");
            }, delay);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* ---------------------------------------------------------
     Service Card -> Pre-select Service in Booking Form
     --------------------------------------------------------- */
  document.querySelectorAll("[data-select-service]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const selected = trigger.getAttribute("data-select-service");
      if (serviceSelect && selected) {
        if (confirmation && !confirmation.hidden && form) {
          confirmation.hidden = true;
          form.hidden = false;
        }
        serviceSelect.value = selected;
        clearFieldError(serviceSelect);
      }
    });
  });

  /* ---------------------------------------------------------
     Appointment Form Validation & Demo Confirmation
     --------------------------------------------------------- */
  const fieldErrorMap = {
    "patient-name": "error-patient-name",
    "phone-number": "error-phone-number",
    "email-address": "error-email-address",
    "medical-service": "error-medical-service",
    "appointment-date": "error-appointment-date",
    "appointment-time": "error-appointment-time",
  };

  function clearFieldError(inputEl) {
    if (!inputEl) return;
    inputEl.classList.remove("is-invalid");
    const errorId = fieldErrorMap[inputEl.id];
    const errorEl = errorId ? document.getElementById(errorId) : null;
    if (errorEl) errorEl.textContent = "";
  }

  function setFieldError(inputEl, message) {
    if (!inputEl) return;
    inputEl.classList.add("is-invalid");
    const errorId = fieldErrorMap[inputEl.id];
    const errorEl = errorId ? document.getElementById(errorId) : null;
    if (errorEl) errorEl.textContent = message;
  }

  const formatReadableDate = (isoDate) => {
    if (!isoDate) return "";
    const parts = isoDate.split("-");
    if (parts.length !== 3) return isoDate;
    const dateObj = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return dateObj.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (form) {
    Object.keys(fieldErrorMap).forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("input", () => clearFieldError(el));
        el.addEventListener("change", () => clearFieldError(el));
      }
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const nameEl = document.getElementById("patient-name");
      const phoneEl = document.getElementById("phone-number");
      const emailEl = document.getElementById("email-address");
      const serviceEl = document.getElementById("medical-service");
      const dateEl = document.getElementById("appointment-date");
      const timeEl = document.getElementById("appointment-time");
      const messageEl = document.getElementById("additional-message");

      let firstInvalid = null;

      const nameVal = nameEl.value.trim();
      if (nameVal.length < 2) {
        setFieldError(nameEl, "Please enter the patient's full name.");
        firstInvalid = firstInvalid || nameEl;
      }

      const phoneVal = phoneEl.value.trim();
      const digitsOnly = phoneVal.replace(/\D/g, "");
      if (digitsOnly.length < 7) {
        setFieldError(phoneEl, "Please enter a valid phone number.");
        firstInvalid = firstInvalid || phoneEl;
      }

      const emailVal = emailEl.value.trim();
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(emailVal)) {
        setFieldError(emailEl, "Please enter a valid email address.");
        firstInvalid = firstInvalid || emailEl;
      }

      const serviceVal = serviceEl.value;
      if (!serviceVal) {
        setFieldError(serviceEl, "Please select a medical service.");
        firstInvalid = firstInvalid || serviceEl;
      }

      const dateVal = dateEl.value;
      if (!dateVal) {
        setFieldError(dateEl, "Please choose a preferred date.");
        firstInvalid = firstInvalid || dateEl;
      } else if (dateVal < getTodayISO()) {
        setFieldError(dateEl, "Please select today or a future date.");
        firstInvalid = firstInvalid || dateEl;
      }

      const timeVal = timeEl.value;
      if (!timeVal) {
        setFieldError(timeEl, "Please select a preferred time slot.");
        firstInvalid = firstInvalid || timeEl;
      }

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const summaryRows = [
        { label: "Patient Name", value: nameVal },
        { label: "Phone (Demo)", value: phoneVal },
        { label: "Email (Demo)", value: emailVal },
        { label: "Requested Service", value: serviceVal },
        { label: "Preferred Date", value: formatReadableDate(dateVal) },
        { label: "Preferred Time", value: timeVal },
      ];

      const notesVal = messageEl ? messageEl.value.trim() : "";
      if (notesVal) {
        summaryRows.push({ label: "Notes", value: notesVal });
      }

      if (summaryList) {
        summaryList.innerHTML = "";
        summaryRows.forEach(({ label, value }) => {
          const wrapper = document.createElement("div");
          const dt = document.createElement("dt");
          const dd = document.createElement("dd");
          dt.textContent = label;
          dd.textContent = value;
          wrapper.appendChild(dt);
          wrapper.appendChild(dd);
          summaryList.appendChild(wrapper);
        });
      }

      form.hidden = true;
      if (confirmation) {
        confirmation.hidden = false;
        confirmation.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }

  if (resetBookingBtn && form && confirmation) {
    resetBookingBtn.addEventListener("click", () => {
      form.reset();
      Object.keys(fieldErrorMap).forEach((id) => clearFieldError(document.getElementById(id)));
      confirmation.hidden = true;
      form.hidden = false;
      const nameEl = document.getElementById("patient-name");
      if (nameEl) nameEl.focus();
    });
  }

  /* ---------------------------------------------------------
     Google Maps Placeholder Directions Toggle
     --------------------------------------------------------- */
  if (mapPreviewBtn && mapDirectionsToast) {
    mapPreviewBtn.addEventListener("click", () => {
      const isHidden = mapDirectionsToast.hidden;
      mapDirectionsToast.hidden = !isHidden;
      mapPreviewBtn.textContent = isHidden ? "Hide Info" : "Directions Info";
    });
  }
})();
