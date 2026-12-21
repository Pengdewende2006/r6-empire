// Configuration publique Supabase (clé "publishable"/anon :
// conçue pour être publique, protégée par les règles RLS en base).
window.R6_CONFIG = {
  supabaseUrl: "https://cnqxetydedufdobqphty.supabase.co",
  supabaseKey: "sb_publishable_9ZgqjP4y3zseEi-kykB4Hw_MG55ATMQ"
};

window.r6db = null;

// Icônes Lucide (CDN) : convertit les <i data-lucide> en SVG.
// Sans danger si le CDN est injoignable (les textes restent affichés).
window.refreshIcons = function () {
  if (window.lucide) window.lucide.createIcons();
};
window.addEventListener("DOMContentLoaded", () => window.refreshIcons());

window.getR6Db = function () {
  if (!window.supabase) return null;
  if (!window.r6db) {
    window.r6db = window.supabase.createClient(
      window.R6_CONFIG.supabaseUrl,
      window.R6_CONFIG.supabaseKey
    );
  }
  return window.r6db;
};
