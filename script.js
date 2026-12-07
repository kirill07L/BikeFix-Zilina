const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (menuToggle && navLinks) {
  const closeMenu = () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Otvoriť navigáciu");
    navLinks.classList.remove("is-open");
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Otvoriť navigáciu" : "Zavrieť navigáciu");
    navLinks.classList.toggle("is-open", !isOpen);
  });

  navLinks.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) closeMenu();
  });
}

document.querySelectorAll("[data-comparison]").forEach((comparison) => {
  const photo = comparison.querySelector(".comparison-photo");
  const image = photo.querySelector("img");
  const secondImage = image.cloneNode(false);
  const toggles = comparison.querySelectorAll(".comparison-toggle");
  let visibleImage = image;
  let visibleState = "before";
  let requestId = 0;

  image.classList.add("is-visible");
  secondImage.removeAttribute("src");
  secondImage.removeAttribute("alt");
  secondImage.setAttribute("aria-hidden", "true");
  secondImage.classList.add("is-hidden");
  photo.append(secondImage);

  const updateToggles = (state) => {
    toggles.forEach((toggle) => {
      const isActive = toggle.dataset.state === state;
      toggle.classList.toggle("is-active", isActive);
      toggle.setAttribute("aria-pressed", String(isActive));
    });
  };

  const preload = (source) => new Promise((resolve) => {
    const preloadedImage = new Image();
    preloadedImage.onload = () => resolve(true);
    preloadedImage.onerror = () => resolve(false);
    preloadedImage.src = source;

    if (preloadedImage.complete) resolve(preloadedImage.naturalWidth > 0);
  });

  toggles.forEach((toggle) => {
    toggle.addEventListener("click", async () => {
      const state = toggle.dataset.state;
      const source = image.dataset[`${state}Src`];
      const alt = image.dataset[`${state}Alt`];
      const currentRequestId = ++requestId;

      updateToggles(state);
      if (state === visibleState) return;

      const loaded = await preload(source);
      if (currentRequestId !== requestId) return;
      if (!loaded) {
        updateToggles(visibleState);
        return;
      }

      const incomingImage = visibleImage === image ? secondImage : image;
      incomingImage.src = source;
      incomingImage.alt = alt;
      incomingImage.removeAttribute("aria-hidden");
      void incomingImage.offsetWidth;
      incomingImage.classList.remove("is-hidden");
      incomingImage.classList.add("is-visible");
      visibleImage.classList.remove("is-visible");
      visibleImage.classList.add("is-hidden");
      visibleImage.setAttribute("aria-hidden", "true");
      visibleImage = incomingImage;
      visibleState = state;
    });
  });
});

if (!document.body.classList.contains("home-page")) {
  const backToTop = document.createElement("button");
  backToTop.className = "back-to-top";
  backToTop.type = "button";
  backToTop.setAttribute("aria-label", "Prejsť na začiatok stránky");
  backToTop.innerHTML = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 19V5M5 12l7-7 7 7"/>
    </svg>
  `;
  document.body.append(backToTop);

  const updateBackToTop = () => {
    backToTop.classList.toggle("is-visible", window.scrollY > 300);
  };

  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  window.addEventListener("scroll", updateBackToTop, { passive: true });
  updateBackToTop();
}

const getEmailError = (input) => {
  const value = input.value.trim();

  if (!value) return "Zadajte e-mailovú adresu.";

  if (!value.includes("@")) return "V e-mailovej adrese chýba znak @.";

  const atCount = (value.match(/@/g) || []).length;
  if (atCount > 1) return "E-mailová adresa môže obsahovať iba jeden znak @.";

  const [localPart, domain] = value.split("@");
  if (!localPart) return "Chýba časť pred znakom @.";
  if (!domain) return "Chýba doména po znaku @, napríklad gmail.com.";
  if (/\s/.test(value)) return "E-mailová adresa nesmie obsahovať medzery.";
  if (!/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(localPart)) {
    return "Časť pred znakom @ obsahuje nepovolený znak.";
  }
  if (localPart.startsWith(".") || localPart.endsWith(".") || localPart.includes("..")) {
    return "Časť pred znakom @ nie je správne tvorená.";
  }
  if (!domain.includes(".")) return "Chýba bodka v doméne, napríklad @firma.sk.";

  const domainParts = domain.split(".");
  if (domainParts.some((part) => !part)) {
    return "Doména nie je úplná; chýba časť, napríklad .com alebo .sk.";
  }
  if (!/^[A-Za-z0-9.-]+$/.test(domain) || domain.startsWith("-") || domain.endsWith("-")) {
    return "Doména obsahuje nepovolený znak alebo nemá správny formát.";
  }
  if (domainParts[domainParts.length - 1].length < 2) {
    return "Chýba platná koncovka domény, napríklad .com alebo .sk.";
  }

  return "";
};

const setupEmailValidation = (form) => {
  if (!form) return;

  const emailInputs = form.querySelectorAll('input[type="email"]');

  emailInputs.forEach((input) => {
    const updateEmailError = () => {
      const error = getEmailError(input);
      input.setCustomValidity(error);

      const errorElement = document.getElementById(input.getAttribute("aria-describedby"));
      if (errorElement) {
        errorElement.textContent = error;
        errorElement.hidden = !error;
      }
    };

    input.addEventListener("input", updateEmailError);
    input.addEventListener("blur", updateEmailError);
  });

  form.addEventListener("submit", (event) => {
    emailInputs.forEach((input) => {
      const error = getEmailError(input);
      input.setCustomValidity(error);

      const errorElement = document.getElementById(input.getAttribute("aria-describedby"));
      if (errorElement) {
        errorElement.textContent = error;
        errorElement.hidden = !error;
      }
    });
  });
};

const sanitizePhoneNumber = (value) => {
  let sanitized = "";

  for (let index = 0; index < value.length; index += 1) {
    const character = value[index];

    if (character === "+" && index === 0) {
      sanitized += character;
    } else if (/\d/.test(character)) {
      sanitized += character;
    } else if (
      character === " " &&
      sanitized.length > 1 &&
      /\d$/.test(sanitized) &&
      !sanitized.endsWith(" ")
    ) {
      sanitized += character;
    }
  }

  return sanitized;
};

const getPhoneError = (value) => {
  if (!value) return "Zadajte telefónne číslo.";
  if (!value.startsWith("+")) {
    return "Telefónne číslo musí obsahovať znamienko + na začiatku (napr. +421 900 000 000).";
  }
  if ((value.match(/\+/g) || []).length !== 1) {
    return "Znamienko + môže byť iba raz a výhradne na začiatku.";
  }
  if (!/^\+[0-9][0-9 ]*$/.test(value)) {
    return "Telefónne číslo môže obsahovať iba znamienko +, číslice a medzery.";
  }
  if (!/[0-9]/.test(value.slice(1))) {
    return "Za znamienkom + musia nasledovať číslice.";
  }
  return "";
};

const setupPhoneInput = (form) => {
  const phoneInput = form.querySelector('input[name="phone"]');
  if (!phoneInput) return;

  const errorElement = document.getElementById(phoneInput.getAttribute("aria-describedby"));

  const updatePhoneValidity = () => {
    const error = getPhoneError(phoneInput.value);
    phoneInput.setCustomValidity(error);
    if (errorElement) {
      errorElement.textContent = error;
      errorElement.hidden = !error;
    }
  };

  phoneInput.addEventListener("input", () => {
    const caretPosition = phoneInput.selectionStart ?? phoneInput.value.length;
    const sanitized = sanitizePhoneNumber(phoneInput.value);
    const sanitizedCaretPosition = sanitizePhoneNumber(phoneInput.value.slice(0, caretPosition)).length;

    if (phoneInput.value !== sanitized) {
      phoneInput.value = sanitized;
      phoneInput.setSelectionRange(sanitizedCaretPosition, sanitizedCaretPosition);
    }

    updatePhoneValidity();
  });

  phoneInput.addEventListener("paste", () => {
    window.requestAnimationFrame(updatePhoneValidity);
  });

  phoneInput.addEventListener("blur", updatePhoneValidity);
  form.addEventListener("submit", updatePhoneValidity);
};

const showOrderToast = ({ type, title, message }) => {
  const existingToast = document.querySelector(".order-toast");
  if (existingToast) existingToast.remove();

  const toast = document.createElement("div");
  toast.className = `order-toast ${type === "error" ? "is-error" : ""}`;
  toast.setAttribute("role", type === "error" ? "alert" : "status");
  toast.setAttribute("aria-live", type === "error" ? "assertive" : "polite");

  const icon = type === "error"
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 17h.01"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16.5 9"/></svg>';

  toast.innerHTML = `
    <span class="order-toast-icon">${icon}</span>
    <div class="order-toast-copy">
      <strong>${title}</strong>
      ${message ? `<p>${message}</p>` : ""}
    </div>
    <button class="order-toast-close" type="button" aria-label="Zavrieť oznámenie">×</button>
  `;

  document.body.append(toast);

  let closeTimer;
  const closeToast = () => {
    clearTimeout(closeTimer);
    toast.classList.remove("is-visible");
    toast.classList.add("is-leaving");
    window.setTimeout(() => toast.remove(), 220);
  };

  toast.querySelector(".order-toast-close").addEventListener("click", closeToast);
  requestAnimationFrame(() => toast.classList.add("is-visible"));
  closeTimer = window.setTimeout(closeToast, 5000);
};

const orderForm = document.querySelector(".order-form");

if (orderForm) {
  setupEmailValidation(orderForm);
  setupPhoneInput(orderForm);
  const preferredDate = orderForm.querySelector("#preferred-date");

  if (preferredDate) {
    const formatDate = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    };

    const today = new Date();
    const latestDate = new Date(2027, 11, 31);

    preferredDate.min = formatDate(today);
    preferredDate.max = formatDate(latestDate);
  }

  orderForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const phoneInput = orderForm.querySelector('input[name="phone"]');
    const phoneError = getPhoneError(phoneInput.value);
    phoneInput.setCustomValidity(phoneError);

    const phoneErrorElement = document.getElementById(phoneInput.getAttribute("aria-describedby"));
    if (phoneErrorElement) {
      phoneErrorElement.textContent = phoneError;
      phoneErrorElement.hidden = !phoneError;
    }

    if (!orderForm.reportValidity()) return;

    const submitButton = orderForm.querySelector(".order-submit");
    const successMessage = orderForm.querySelector(".order-success");
    const errorMessage = orderForm.querySelector(".order-error");
    const emailInput = orderForm.querySelector('input[name="email"]');
    const replyToInput = orderForm.querySelector('input[name="_replyto"]');
    const phoneConfirmationInput = orderForm.querySelector('input[name="phone_confirmation_not_needed"]');

    successMessage.hidden = true;
    errorMessage.hidden = true;
    replyToInput.value = emailInput.value.trim();
    submitButton.disabled = true;
    submitButton.textContent = "Odosielanie...";

    try {
      const formData = new FormData(orderForm);
      formData.set("phone_confirmation_not_needed", phoneConfirmationInput.checked ? phoneConfirmationInput.value : "Nie");
      const response = await fetch(orderForm.action, {
        method: "POST",
        body: formData,
        headers: { Accept: "application/json" }
      });

      if (!response.ok) throw new Error("Formspree request failed");

      orderForm.reset();
      successMessage.hidden = true;
      submitButton.textContent = "Odoslané";
      showOrderToast({
        type: "success",
        title: "Objednávka bola úspešne odoslaná!",
        message: "Ďakujeme za vašu požiadavku. Čoskoro vás budeme kontaktovať a potvrdíme termín."
      });
    } catch (error) {
      errorMessage.hidden = true;
      submitButton.disabled = false;
      submitButton.innerHTML = 'Odoslať požiadavku <span aria-hidden="true">→</span>';
      showOrderToast({
        type: "error",
        title: "Objednávku sa nepodarilo odoslať. Skúste to znova.",
        message: ""
      });
    }
  });
}

const contactForm = document.querySelector(".contact-form");

if (contactForm) {
  setupEmailValidation(contactForm);
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;

    const submitButton = contactForm.querySelector("button");
    submitButton.disabled = true;
    submitButton.textContent = "Správa odoslaná";
  });
}

const faqItems = document.querySelectorAll(".faq-list details");

faqItems.forEach((item) => {
  item.addEventListener("toggle", () => {
    if (!item.open) return;

    faqItems.forEach((otherItem) => {
      if (otherItem !== item) otherItem.open = false;
    });
  });
});
