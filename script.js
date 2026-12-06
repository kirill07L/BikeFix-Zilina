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

  if (input.closest(".order-form") && !value.toLowerCase().endsWith("@gmail.com")) {
    return "V e-mailovej adrese chýba @gmail.com.";
  }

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
  if (!domain.includes(".")) return "Chýba bodka v doméne, napríklad @gmail.com.";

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

    if (/[0-9]/.test(character)) {
      sanitized += character;
    } else if (character === "+" && sanitized.length === 0) {
      sanitized += character;
    } else if (
      character === " " &&
      /[0-9]$/.test(sanitized) &&
      !sanitized.endsWith(" ") &&
      (/[0-9]/.test(value.slice(index + 1)) || index === value.length - 1)
    ) {
      sanitized += character;
    }
  }

  return sanitized;
};

const setupPhoneInput = (form) => {
  const phoneInput = form.querySelector('input[name="phone"]');
  if (!phoneInput) return;

  const updatePhoneValidity = () => {
    phoneInput.setCustomValidity(
      /\d/.test(phoneInput.value) ? "" : "Zadajte telefónne číslo obsahujúce aspoň jednu číslicu."
    );
  };

  const normalizePhoneInput = () => {
    phoneInput.value = sanitizePhoneNumber(phoneInput.value).trimEnd();
    if (!/\d/.test(phoneInput.value)) phoneInput.value = "";
    updatePhoneValidity();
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

  phoneInput.addEventListener("blur", normalizePhoneInput);
  form.addEventListener("submit", normalizePhoneInput);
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

  orderForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!orderForm.reportValidity()) return;

    const submitButton = orderForm.querySelector(".order-submit");
    submitButton.disabled = true;
    submitButton.textContent = "Požiadavka odoslaná";
    orderForm.querySelector(".order-success").hidden = false;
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
