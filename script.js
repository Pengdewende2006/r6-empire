"use strict";

// --- CHARGEMENT DYNAMIQUE DES DONNÉES ET THÈME ---

window.addEventListener("DOMContentLoaded", () => {
  applyBrandingSettings();
  applyThemePreference();
  loadPublicContent();
  initReveal();
  initCounters();
});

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
  if (savedTheme === "light") {
    document.body.classList.add("light-theme");
  } else {
    document.body.classList.remove("light-theme");
  }
}

function toggleTheme() {
  if (document.body.classList.contains("light-theme")) {
    document.body.classList.remove("light-theme");
    localStorage.setItem("r6_theme", "dark");
  } else {
    document.body.classList.add("light-theme");
    localStorage.setItem("r6_theme", "light");
  }
}

function applyBrandingSettings() {
  const settings = JSON.parse(localStorage.getItem("r6_settings") || "{}");
  if (settings.logoText) {
    document.querySelectorAll(".logo").forEach(el => {
      el.innerHTML = `⚡ ${settings.logoText}`;
    });
  }
  if (settings.primaryColor) {
    document.documentElement.style.setProperty('--primary', settings.primaryColor);
  }
}

function loadPublicContent() {
  // 1. Tarifs
  const savedPrices = JSON.parse(localStorage.getItem("r6_prices") || "{}");
  if (savedPrices.price1 && document.getElementById("price1")) document.getElementById("price1").textContent = savedPrices.price1;
  if (savedPrices.price2 && document.getElementById("price2")) document.getElementById("price2").textContent = savedPrices.price2;
  if (savedPrices.price3 && document.getElementById("price3")) document.getElementById("price3").textContent = savedPrices.price3;

  // 2. Services
  const customServices = JSON.parse(localStorage.getItem("r6_services") || "[]");
  const servicesGrid = document.getElementById("servicesGrid");
  if (customServices.length > 0 && servicesGrid) {
    servicesGrid.innerHTML = customServices.map(s => `
      <div class="card">
        <div class="service-icon">${s.icon || '🛠️'}</div>
        <h3>${s.title}</h3>
        <p>${s.desc}</p>
        <a href="#contact" class="btn btn-outline" style="width: 100%;">Commander</a>
      </div>
    `).join('');
  }

  // 3. Portfolio
  const customPortfolio = JSON.parse(localStorage.getItem("r6_portfolio") || "[]");
  const portfolioGrid = document.getElementById("portfolioGrid");
  if (customPortfolio.length > 0 && portfolioGrid) {
    portfolioGrid.innerHTML = customPortfolio.map(p => `
      <div class="portfolio-item" data-category="${p.category}">
        <div class="portfolio-img">${p.img || '🎨 Réalisation'}</div>
        <div class="portfolio-content">
          <h3>${p.title}</h3>
          <p>${p.desc}</p>
          <span class="badge badge-info">${p.category}</span>
        </div>
      </div>
    `).join('');
  }

  // 4. Actualités
  const customNews = JSON.parse(localStorage.getItem("r6_news") || "[]");
  const newsGrid = document.getElementById("newsGrid");
  if (customNews.length > 0 && newsGrid) {
    newsGrid.innerHTML = customNews.map(n => `
      <div class="card">
        <span class="badge badge-success">${n.badge || 'Annonce'}</span>
        <h3 style="margin-top: 10px;">${n.title}</h3>
        <p>${n.desc}</p>
        <small style="color: var(--muted);">${n.date}</small>
      </div>
    `).join('');
  }

  // 5. Projets en production
  const requests = JSON.parse(localStorage.getItem("r6_requests") || "[]");
  const productionList = document.getElementById("productionList");
  if (requests.length > 0 && productionList) {
    const activeReqs = requests.slice(-3).reverse();
    productionList.innerHTML = activeReqs.map(r => `
      <div class="card">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
          <strong>${r.service} (${r.id})</strong>
          <span class="badge badge-warning">${r.status}</span>
        </div>
        <p>Client : ${r.name}</p>
        <p style="font-size: 0.85rem; color: var(--muted); margin-top: 5px;">${r.msg ? r.msg.substring(0, 60) : ''}...</p>
      </div>
    `).join('');
  }

  // 6. Avis clients dynamiques
  const customReviews = JSON.parse(localStorage.getItem("r6_reviews") || "[]");
  const reviewsGrid = document.getElementById("reviewsGrid");
  if (customReviews.length > 0 && reviewsGrid) {
    reviewsGrid.innerHTML = customReviews.map(rev => `
      <div class="card">
        <p>${'⭐'.repeat(rev.rating)}</p>
        <p>"${rev.comment}"</p>
        <strong>— ${rev.name}</strong>
      </div>
    `).join('') + reviewsGrid.innerHTML;
  }
}

// Filtrage du portfolio
function filterPortfolio(category) {
  const buttons = document.querySelectorAll(".filter-btn");
  buttons.forEach(btn => btn.classList.remove("active"));
  if (event && event.target) event.target.classList.add("active");

  const items = document.querySelectorAll(".portfolio-item");
  items.forEach(item => {
    if (category === 'all' || item.dataset.category === category) {
      item.style.display = "block";
    } else {
      item.style.display = "none";
    }
  });
}

// Gestion formulaire contact
function handleContact(e) {
  e.preventDefault();
  const name = document.getElementById("contactName").value;
  const info = document.getElementById("contactInfo").value;
  const service = document.getElementById("contactService").value;
  const msg = document.getElementById("contactMsg").value;

  const requests = JSON.parse(localStorage.getItem("r6_requests") || "[]");
  const newReq = {
    id: "R6-" + Math.floor(1000 + Math.random() * 9000),
    name,
    info,
    service,
    msg,
    date: new Date().toLocaleDateString("fr-FR"),
    status: "En attente"
  };
  requests.push(newReq);
  localStorage.setItem("r6_requests", JSON.stringify(requests));

  alert(`Merci ${name} ! Votre demande (${newReq.id}) a bien été envoyée à l'équipe R6 Empire. Nous vous contacterons très rapidement.`);
  document.getElementById("contactForm").reset();
}

// Modal devis personnalisé
function openDevisModal() {
  const details = prompt("Décrivez brièvement votre projet sur-mesure (besoins, délais, budget indicatif) :");
  if (details) {
    const name = prompt("Votre nom / entreprise :");
    const contact = prompt("Votre email ou téléphone :");
    if (name && contact) {
      const requests = JSON.parse(localStorage.getItem("r6_requests") || "[]");
      const newReq = {
        id: "R6-DEVIS-" + Math.floor(1000 + Math.random() * 9000),
        name,
        info: contact,
        service: "Devis Personnalisé",
        msg: details,
        date: new Date().toLocaleDateString("fr-FR"),
        status: "Devis demandé"
      };
      requests.push(newReq);
      localStorage.setItem("r6_requests", JSON.stringify(requests));
      alert("Votre demande de devis personnalisé a été enregistrée avec succès ! Notre équipe va l'analyser et vous soumettre une proposition.");
    }
  }
}
