/**
 * Lógica interactiva común — Landings de Captación JGM
 * - Sincroniza precio y duración desde window.JGM_CONFIG
 * - Pre-selecciona el rol en el formulario desde tarjetas/botones CTA
 * - Valida el formulario corto, dispara evento Lead (Meta Pixel) y redirige a WhatsApp
 * - Gestiona sticky CTA móvil y acordeón FAQ
 */
(function () {
  "use strict";

  const cfg = window.JGM_CONFIG || {
    pixelId: "1458978582522782",
    whatsappNumber: "56956571600",
    whatsappDisplay: "+56 9 5657 1600",
    precioConsultaTexto: "$30.000",
    precioConsultaNumero: 30000,
    duracionConsulta: "30 minutos",
    moneda: "CLP",
    notaAgenda: "Sujeto a disponibilidad de agenda, confirmada directamente por WhatsApp."
  };

  /* 1. Sincronizar precio, duración, teléfono y nota de agenda */
  function syncConfigTokens() {
    document.querySelectorAll("[data-jgm-precio]").forEach(function (el) {
      el.textContent = cfg.precioConsultaTexto;
    });
    document.querySelectorAll("[data-jgm-duracion]").forEach(function (el) {
      el.textContent = cfg.duracionConsulta;
    });
    document.querySelectorAll("[data-jgm-whatsapp]").forEach(function (el) {
      el.textContent = cfg.whatsappDisplay;
    });
    document.querySelectorAll("[data-jgm-nota-agenda]").forEach(function (el) {
      el.textContent = cfg.notaAgenda;
    });
    document.querySelectorAll("[data-jgm-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  /* 2. Scroll suave hacia #agendar-consulta + pre-selección de rol + foco visual */
  function focusLeadForm(chosenRole) {
    const rolSelect = document.getElementById("campo-rol");
    const formCard = document.getElementById("jgm-form-card");
    const targetSection = document.getElementById("agendar-consulta");
    const nombreInput = document.getElementById("campo-nombre");

    if (rolSelect && chosenRole) {
      const match = Array.from(rolSelect.options).find(function (opt) {
        return (
          opt.value.toLowerCase() === chosenRole.toLowerCase() ||
          opt.text.toLowerCase().includes(chosenRole.toLowerCase())
        );
      });
      if (match) {
        rolSelect.value = match.value;
      }
    }

    if (targetSection) {
      targetSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    if (formCard) {
      formCard.classList.remove("is-highlighted");
      void formCard.offsetWidth;
      formCard.classList.add("is-highlighted");
      setTimeout(function () {
        formCard.classList.remove("is-highlighted");
      }, 1900);
    }

    if (nombreInput) {
      setTimeout(function () {
        nombreInput.focus({ preventScroll: true });
      }, 650);
    }
  }

  function setupRoleSelectors() {
    const rolSelect = document.getElementById("campo-rol");
    const targetSection = document.getElementById("agendar-consulta");

    // Todos los botones/enlaces que apuntan a #agendar-consulta
    document.querySelectorAll('a[href="#agendar-consulta"], [data-select-rol]').forEach(function (btn) {
      btn.addEventListener("click", function (ev) {
        if (!targetSection) return;
        ev.preventDefault();
        const chosenRole = btn.getAttribute("data-select-rol") || "";
        focusLeadForm(chosenRole);
      });
    });

    // Pills de rol sincronizadas con el <select> si existen
    document.querySelectorAll(".jgm-role-pill").forEach(function (pill) {
      pill.addEventListener("click", function () {
        const val = pill.getAttribute("data-rol-value");
        if (rolSelect && val) {
          rolSelect.value = val;
        }
        document.querySelectorAll(".jgm-role-pill").forEach(function (p) {
          p.classList.toggle("active", p === pill);
        });
      });
    });

    if (rolSelect) {
      rolSelect.addEventListener("change", function () {
        document.querySelectorAll(".jgm-role-pill").forEach(function (p) {
          p.classList.toggle("active", p.getAttribute("data-rol-value") === rolSelect.value);
        });
      });
    }
  }

  /* 3. Validación y envío del formulario -> Meta Pixel Lead -> WhatsApp */
  function setupLeadForm() {
    const form = document.getElementById("jgm-lead-form");
    if (!form) return;

    const successPanel = document.getElementById("jgm-form-success");
    const waBackupLink = document.getElementById("jgm-wa-backup-link");
    const summaryText = document.getElementById("jgm-success-summary");
    const errorBox = document.getElementById("jgm-form-error");
    const submitBtn = form.querySelector("button[type='submit']");

    let isSubmitting = false;

    function showError(msg, field) {
      if (errorBox) {
        errorBox.textContent = msg;
        errorBox.hidden = false;
      }
      if (field) {
        field.classList.add("is-invalid");
        field.focus();
      }
    }

    function clearErrors() {
      if (errorBox) {
        errorBox.textContent = "";
        errorBox.hidden = true;
      }
      form.querySelectorAll(".is-invalid").forEach(function (el) {
        el.classList.remove("is-invalid");
      });
    }

    form.querySelectorAll("input, select").forEach(function (el) {
      el.addEventListener("input", function () {
        el.classList.remove("is-invalid");
        if (errorBox && !errorBox.hidden) {
          errorBox.hidden = true;
        }
      });
    });

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (isSubmitting) return;

      clearErrors();

      const nombreField = document.getElementById("campo-nombre");
      const whatsappField = document.getElementById("campo-whatsapp");
      const ciudadField = document.getElementById("campo-ciudad");
      const rolField = document.getElementById("campo-rol");

      const nombre = nombreField ? nombreField.value.trim() : "";
      const whatsapp = whatsappField ? whatsappField.value.trim() : "";
      const ciudad = ciudadField ? ciudadField.value.trim() : "";
      const rol = rolField ? rolField.value.trim() : "Por definir";

      const digitsOnly = whatsapp.replace(/\D/g, "");

      if (nombre.length < 2) {
        showError("Por favor, ingresa tu nombre para poder dirigirnos a ti.", nombreField);
        return;
      }
      if (digitsOnly.length < 8) {
        showError("Por favor, ingresa un número de WhatsApp válido (al menos 8 dígitos).", whatsappField);
        return;
      }
      if (ciudad.length < 2) {
        showError("Por favor, indícanos tu ciudad o comuna.", ciudadField);
        return;
      }

      isSubmitting = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.dataset.originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = "Abriendo WhatsApp confidencial...";
      }

      const landingTitle = form.getAttribute("data-landing-title") || "Defensa Penal Especializada";
      const landingSlug = form.getAttribute("data-landing-slug") || "defensa-penal";

      // Disparo oficial del evento Cliente Potencial (Lead) en Meta Pixel
      try {
        if (typeof window.fbq === "function") {
          window.fbq("track", "Lead", {
            content_name: landingTitle,
            content_category: landingSlug,
            value: cfg.precioConsultaNumero,
            currency: cfg.moneda,
            status: rol
          });
        }
      } catch (err) {
        // No bloquear el flujo hacia WhatsApp si un bloqueador impide fbq
      }

      const mensaje = [
        "Hola, vengo desde la página de " + landingTitle + ".",
        "Quisiera consultar disponibilidad de agenda para la evaluación de " +
          cfg.duracionConsulta +
          " (valor " +
          cfg.precioConsultaTexto +
          ").",
        "",
        "• Nombre: " + nombre,
        "• WhatsApp: " + whatsapp,
        "• Ciudad: " + ciudad,
        "• Situación: " + rol
      ].join("\n");

      const waUrl =
        "https://wa.me/" + cfg.whatsappNumber + "?text=" + encodeURIComponent(mensaje);

      if (waBackupLink) {
        waBackupLink.setAttribute("href", waUrl);
      }
      if (summaryText) {
        summaryText.textContent =
          "Gracias, " +
          nombre +
          ". Registramos tu solicitud para " +
          landingTitle +
          " (" +
          rol +
          "). Si WhatsApp no se abre automáticamente, presiona el botón de abajo.";
      }

      // Mostrar confirmación y abrir WhatsApp tras 250ms para asegurar envío del Pixel
      form.hidden = true;
      if (successPanel) {
        successPanel.hidden = false;
      }

      setTimeout(function () {
        const opened = window.open(waUrl, "_blank", "noopener,noreferrer");
        if (!opened) {
          // En algunos navegadores móviles el popup puede ser bloqueado; dejamos el botón directo listo
          // y también intentamos redirección solo si estamos en móvil pequeño.
          if (window.matchMedia("(max-width: 767px)").matches) {
            window.location.href = waUrl;
          }
        }
      }, 250);

      // Permitir re-envío si el usuario vuelve a editar
      const resetBtn = document.getElementById("jgm-form-reset");
      if (resetBtn && !resetBtn.dataset.bound) {
        resetBtn.dataset.bound = "1";
        resetBtn.addEventListener("click", function () {
          if (successPanel) successPanel.hidden = true;
          form.hidden = false;
          isSubmitting = false;
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = submitBtn.dataset.originalText || "Solicitar Evaluación por WhatsApp";
          }
        });
      }
    });
  }

  /* 4. Barra sticky móvil y visibilidad */
  function setupStickyCta() {
    const sticky = document.getElementById("jgm-sticky-mobile");
    const hero = document.getElementById("hero");
    const contact = document.getElementById("agendar-consulta");
    if (!sticky || !hero) return;

    function update() {
      const heroRect = hero.getBoundingClientRect();
      const contactRect = contact ? contact.getBoundingClientRect() : null;
      const pastHero = heroRect.bottom < 120;
      const inContact = contactRect && contactRect.top < window.innerHeight - 100 && contactRect.bottom > 80;
      sticky.classList.toggle("is-visible", pastHero && !inContact);
    }

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();
  }

  /* 5. Acordeón FAQ suave (cierra los demás al abrir uno) */
  function setupFaqAccordion() {
    const items = document.querySelectorAll(".jgm-faq-item");
    items.forEach(function (item) {
      item.addEventListener("toggle", function () {
        if (item.open) {
          items.forEach(function (other) {
            if (other !== item && other.open) {
              other.open = false;
            }
          });
        }
      });
    });
  }

  /* 6. Contadores numéricos animados al hacer scroll */
  function setupCounters() {
    const cards = document.querySelectorAll(".jgm-stats-card");
    if (!cards.length) return;

    const reducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function formatValue(val, fmt) {
      if (fmt === "es-CL") {
        return Math.round(val).toLocaleString("es-CL");
      }
      return String(Math.round(val));
    }

    function animateCounter(el) {
      if (el.dataset.animated === "1") return;
      el.dataset.animated = "1";

      const target = parseInt(el.getAttribute("data-target") || "0", 10);
      const fmt = el.getAttribute("data-format") || "es-CL";
      if (isNaN(target) || target <= 0) return;

      if (reducedMotion) {
        el.textContent = formatValue(target, fmt);
        return;
      }

      const duration = 1450;
      const startTime = performance.now();

      function tick(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = target * eased;
        el.textContent = formatValue(current, fmt);

        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = formatValue(target, fmt);
        }
      }

      requestAnimationFrame(tick);
    }

    if (!("IntersectionObserver" in window)) {
      cards.forEach(function (card) {
        card.querySelectorAll(".jgm-counter").forEach(animateCounter);
      });
      return;
    }

    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.querySelectorAll(".jgm-counter").forEach(animateCounter);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );

    cards.forEach(function (card) {
      io.observe(card);
    });
  }

  /* 7. Animación de entrada discreta al hacer scroll */
  function setupReveal() {
    const nodes = document.querySelectorAll(".jgm-reveal");
    if (!nodes.length || !("IntersectionObserver" in window)) {
      nodes.forEach(function (n) {
        n.classList.add("is-in");
      });
      return;
    }
    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );
    nodes.forEach(function (n) {
      io.observe(n);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    syncConfigTokens();
    setupRoleSelectors();
    setupLeadForm();
    setupStickyCta();
    setupFaqAccordion();
    setupCounters();
    setupReveal();
  });
})();
