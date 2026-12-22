"use strict";

// --- CHARGEMENT DYNAMIQUE DYNAMIQUE (Supabase, avec repli local) ---

window.addEventListener("DOMContentLoaded", () => {
  applyBrandingSettings();
  applyThemePreference();
  loadPublicContent();
  initReveal();
  initCounters();
  initHeroMedia();
  initParallax();
});

// --- Vidéo hero : pause hors écran, respect des préférences utilisateur ---
function initHeroMedia() {
  const video = document.querySelector(".hero-video");
  if (!video) return;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  if (reducedMotion || saveData) {
    video.removeAttribute("autoplay");
    video.setAttribute("preload", "none");
    return;
  }
  if (!("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const p = video.play();
        if (p && p.catch) p.catch(() => {});
      } else {
        video.pause();
      }
    });
  }, { threshold: 0.05 });
  observer.observe(video);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) video.pause();
  });
}

// --- Parallaxe léger des photos À propos ---
function initParallax() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const items = document.querySelectorAll("[data-parallax]");
  if (!items.length) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    const center = window.innerHeight / 2;
    items.forEach(img => {
      const rect = img.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const speed = parseFloat(img.dataset.parallax) || 0.05;
      const delta = (rect.top + rect.height / 2 - center) * speed;
      const clamped = Math.max(-18, Math.min(18, delta));
      img.style.transform = `scale(1.12) translateY(${clamped.toFixed(1)}px)`;
    });
  };
  const onScroll = () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
}

// --- Animations d'apparition au scroll ---
function initReveal() {
  const targets = document.querySelectorAll(
    "section h2, .section-subtitle, .card, .pricing-card, .portfolio-item, .hero-stats .stat"
  );
  targets.forEach((el, i) => {
    el.setAttribute("data-reveal", "");
    el.style.setProperty("--d", (i % 3) * 0.08 + "s");
  });

  if (!("IntersectionObserver" in window)) {
    targets.forEach(el => el.classList.add("visible"));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  targets.forEach(el => observer.observe(el));
}

// --- Compteurs animés du hero ---
function initCounters() {
  const counters = document.querySelectorAll(".counter[data-count]");
  if (!counters.length) return;
  const animate = (el) => {
    const target = parseInt(el.dataset.count, 10) || 0;
    const suffix = el.dataset.suffix || "";
    const duration = 1400;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (!("IntersectionObserver" in window)) {
    counters.forEach(animate);
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animate(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });
  counters.forEach(el => observer.observe(el));
}

function applyThemePreference() {
  const savedTheme = localStorage.getItem("r6_theme") || "dark";
  document.body.classList.toggle("light-theme", savedTheme === "light");
}

function toggleTheme() {
  const isLight = document.body.classList.toggle("light-theme");
  localStorage.setItem("r6_theme", isLight ? "light" : "dark");
}

function applyBrandingSettings() {
  const settings = JSON.parse(localStorage.getItem("r6_settings") || "{}");
  applyBranding(settings.logoText, settings.primaryColor);
}

function applyBranding(logoText, primaryColor) {
  if (logoText) {
    document.querySelectorAll(".logo").forEach(el => {
      el.innerHTML = `<i data-lucide="zap"></i> ${logoText}`;
    });
  }
  if (primaryColor) {
    document.documentElement.style.setProperty("--primary", primaryColor);
  }
  if (window.refreshIcons) window.refreshIcons();
}

// Nom d'icône Lucide (base) ou ancien emoji/markup -> élément <i data-lucide>
function iconHtml(name) {
  if (!name) return '<i data-lucide="wrench"></i>';
  if (name.startsWith("<")) return name;
  return `<i data-lucide="${name}"></i>`;
}

async function loadPublicContent() {
  // Repli local immédiat (tarifs/branding précédemment enregistrés)
  const savedPrices = JSON.parse(localStorage.getItem("r6_prices") || "{}");
  applyPrices(savedPrices);

  const db = window.getR6Db ? window.getR6Db() : null;
  if (!db) return;

  try {
    const [params, services, portfolio, news, reviews, production] = await Promise.all([
      db.from("parametres").select("*").eq("id", 1).maybeSingle(),
      db.from("services").select("*").eq("actif", true).order("ordre"),
      db.from("portfolio").select("*").order("created_at", { ascending: false }),
      db.from("actualites").select("*").order("created_at", { ascending: false }),
      db.from("avis").select("*").order("created_at", { ascending: false }),
      db.from("production_public").select("*").limit(3)
    ]);

    if (params.data) {
      applyBranding(params.data.logo_text, params.data.primary_color);
      applyPrices({
        price1: params.data.prix_starter,
        price2: params.data.prix_brand,
        price3: params.data.prix_empire
      });
      applyContactInfo(params.data.whatsapp, params.data.contact_email);
    }

    if (services.data && services.data.length) {
      const grid = document.getElementById("servicesGrid");
      if (grid) {
        grid.innerHTML = services.data.map(s => `
          <div class="card">
            <div class="service-icon">${iconHtml(s.icon)}</div>
            <h3>${s.titre}</h3>
            <p>${s.description || ""}</p>
            <a href="#contact" class="btn btn-outline" style="width: 100%;">Commander</a>
          </div>`).join("");
      }
    }

    if (portfolio.data && portfolio.data.length) {
      const grid = document.getElementById("portfolioGrid");
      if (grid) {
        grid.innerHTML = portfolio.data.map(p => `
          <div class="portfolio-item" data-category="${p.categorie}">
            <div class="portfolio-img">${p.image_url ? `<img src="${p.image_url}" alt="${p.titre}" style="width:100%;height:100%;object-fit:cover;">` : `<i data-lucide="image"></i> ${p.visuel || "Réalisation"}`}</div>
            <div class="portfolio-content">
              <h3>${p.titre}</h3>
              <p>${p.description || ""}</p>
              <span class="badge badge-info">${p.categorie}</span>
            </div>
          </div>`).join("");
      }
    }

    if (news.data && news.data.length) {
      const grid = document.getElementById("newsGrid");
      if (grid) {
        grid.innerHTML = news.data.map(n => `
          <div class="card">
            <span class="badge badge-success">${n.badge || "Annonce"}</span>
            <h3 style="margin-top: 10px;">${n.titre}</h3>
            <p>${n.description || ""}</p>
            <small style="color: var(--muted);">${new Date(n.created_at).toLocaleDateString("fr-FR")}</small>
          </div>`).join("");
      }
    }

    if (reviews.data && reviews.data.length) {
      const grid = document.getElementById("reviewsGrid");
      if (grid) {
        grid.innerHTML = reviews.data.map(rev => `
          <div class="card">
            <p>${'<i data-lucide="star" class="star-filled"></i>'.repeat(rev.note)}</p>
            <p>"${rev.commentaire}"</p>
            <strong>— ${rev.nom}</strong>
          </div>`).join("");
      }
    }

    const productionList = document.getElementById("productionList");
    if (productionList && production.data) {
      productionList.innerHTML = production.data.length
        ? production.data.map(r => `
          <div class="card">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
              <strong>${r.service} (${r.reference})</strong>
              <span class="badge badge-warning">${r.statut}</span>
            </div>
            <p>Client : ${r.client_name}</p>
          </div>`).join("")
        : `<div class="card"><p style="margin:0;">Aucune commande en production pour le moment.</p></div>`;
    }
  } catch (err) {
    console.warn("Supabase non disponible, contenu local conservé :", err);
  }

  initReveal();
  if (window.refreshIcons) window.refreshIcons();
}

// Coordonnées publiques éditables dans l'admin (table parametres)
function applyContactInfo(whatsapp, email) {
  if (whatsapp) {
    const phoneEl = document.getElementById("contactPhoneValue");
    if (phoneEl) phoneEl.textContent = whatsapp;
    const digits = whatsapp.replace(/[^\d]/g, "");
    if (digits) {
      const waUrl = "https://wa.me/" + digits;
      const directBtn = document.getElementById("whatsappDirectBtn");
      if (directBtn) directBtn.href = waUrl;
      const floatBtn = document.getElementById("whatsappFloat");
      if (floatBtn) floatBtn.href = waUrl;
    }
  }
  if (email) {
    const emailEl = document.getElementById("contactEmailValue");
    if (emailEl) emailEl.textContent = email;
  }
}

function applyPrices(prices) {
  if (prices.price1 && document.getElementById("price1")) document.getElementById("price1").textContent = prices.price1;
  if (prices.price2 && document.getElementById("price2")) document.getElementById("price2").textContent = prices.price2;
  if (prices.price3 && document.getElementById("price3")) document.getElementById("price3").textContent = prices.price3;
}

// Filtrage du portfolio
function filterPortfolio(category) {
  const buttons = document.querySelectorAll(".filter-btn");
  buttons.forEach(btn => btn.classList.remove("active"));
  if (event && event.target) event.target.classList.add("active");

  const items = document.querySelectorAll(".portfolio-item");
  items.forEach(item => {
    item.style.display = (category === "all" || item.dataset.category === category) ? "block" : "none";
  });
}

function makeReference() {
  return "R6-" + Math.floor(1000 + Math.random() * 9000);
}

// Gestion formulaire contact -> commande en base (repli local si hors ligne)
async function handleContact(e) {
  e.preventDefault();
  const name = document.getElementById("contactName").value.trim();
  const info = document.getElementById("contactInfo").value.trim();
  const service = document.getElementById("contactService").value;
  const msg = document.getElementById("contactMsg").value.trim();
  const reference = makeReference();

  const order = {
    reference,
    client_name: name,
    client_contact: info,
    client_email: info.includes("@") ? info : null,
    service,
    details: msg,
    statut: "En attente"
  };

  const db = window.getR6Db ? window.getR6Db() : null;
  let saved = false;
  if (db) {
    const { error } = await db.from("commandes").insert(order);
    saved = !error;
    if (error) console.warn("Insertion commande impossible :", error.message);
  }
  if (!saved) {
    const requests = JSON.parse(localStorage.getItem("r6_requests") || "[]");
    requests.push({ ...order, id: reference, name, info, msg, date: new Date().toLocaleDateString("fr-FR") });
    localStorage.setItem("r6_requests", JSON.stringify(requests));
  }

  alert(`Merci ${name} ! Votre demande (${reference}) a bien été envoyée à l'équipe R6 Empire. Nous vous contacterons très rapidement.`);
  document.getElementById("contactForm").reset();
}

// Devis personnalisé
async function openDevisModal() {
  const details = prompt("Décrivez brièvement votre projet sur-mesure (besoins, délais, budget indicatif) :");
  if (!details) return;
  const name = prompt("Votre nom / entreprise :");
  const contact = prompt("Votre email ou téléphone :");
  if (!name || !contact) return;

  const reference = makeReference();
  const order = {
    reference,
    client_name: name,
    client_contact: contact,
    client_email: contact.includes("@") ? contact : null,
    service: "Devis Personnalisé",
    details,
    statut: "Devis demandé"
  };

  const db = window.getR6Db ? window.getR6Db() : null;
  let saved = false;
  if (db) {
    const { error } = await db.from("commandes").insert(order);
    saved = !error;
  }
  if (!saved) {
    const requests = JSON.parse(localStorage.getItem("r6_requests") || "[]");
    requests.push({ ...order, id: reference, name, info: contact, msg: details, date: new Date().toLocaleDateString("fr-FR") });
    localStorage.setItem("r6_requests", JSON.stringify(requests));
  }
  alert("Votre demande de devis personnalisé a été enregistrée avec succès ! Notre équipe va l'analyser et vous soumettre une proposition.");
}
