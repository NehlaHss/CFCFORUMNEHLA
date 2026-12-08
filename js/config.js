/* ==========================================================================
   SITE CONFIGURATION — edit this file to update facts that are still
   "à confirmer". Nothing here needs any code change elsewhere.
   ========================================================================== */
window.SITE = {
  /* ---- Brand files (replace the placeholders with the real files) ------ */
  images: {
    portrait: "assets/brand/portrait.webp",          // original professional portrait
    portraitCut: "assets/brand/portrait-cut.webp",   // background removed (hero, Ma candidature)
    portraitFace: "assets/brand/portrait-face.webp", // square face crop (round avatars)
    logoCFC: "assets/brand/logo-cfc.png",            // full official logo, transparent
    logoMasterclass: "assets/brand/logo-masterclass.png"
  },

  /* ---- Official CFC slogan (shown as provided, not translated). null hides it. */
  slogan: {
    main: "تكوَّنْ لِتكُون", mainLang: "ar",
    quote: null, quoteLang: "en"   // optional second line under the slogan (null = hidden)
  },

  /* ---- Presentation details: "à confirmer". Leave null until confirmed. - */
  presentation: {
    date: null,   // e.g. { fr: "Mardi 15 décembre 2026", ar: "الثلاثاء 15 ديسمبر 2026", en: "Tuesday 15 December 2026" }
    time: null,   // e.g. "14:00"
    place: null,  // e.g. { fr: "Amphi A, ENSM", ar: "المدرج أ، المدرسة", en: "Lecture hall A, ENSM" }
    link: null    // optional online link, e.g. "https://meet.google.com/..."
  },

  linkedin: "https://www.linkedin.com/in/nehla-baha-houssous-30846b2a1/",

  /* ---- Galleries: shown in this order, without captions (as requested) - */
  photos: ["p01","p02","p03","p04","p05","p06","p07","p08","p09","p10","p11","p12","p13","p14"],
  certificates: ["c01","c02","c03","c04","c05","c06","c07","c08","c09","c10","c11","c12","c13"]
};
