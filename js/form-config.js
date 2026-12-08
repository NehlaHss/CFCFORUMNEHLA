/* ==========================================================================
   FEEDBACK FORM — configuration only (no logic here).
   Matches the Google Sheet "CFC_Vos_Avis_Reponses", tab "Reponses":
     A Horodatage (added by the script) · B Ancienneté au club · C Département
     D Ce que vous appréciez au CFC · E Ce que vous aimeriez voir davantage
     F Note de communication · G Idée pour s'impliquer · H Suggestion libre · I Nom (facultatif)
   `column` = exact header in row 1 of "Reponses".
   `value`  = exact text written in the sheet (the "Resume" tab counts these values).
   To edit a question: change its labels. To add/remove one: add/remove the column
   in the sheet AND the matching entry in apps-script/Code.gs (ALLOWED).
   ========================================================================== */

/* Paste the Web App URL of the deployed Google Apps Script here
   (it looks like https://script.google.com/macros/s/XXXX/exec).
   While empty, the form shows a polite "opening soon" message. */
window.GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzUexJ7-aBJZSBxbaj_soSABDnpMvSJj1W1vf53pxz_1rrkTm5p4ICDySdT6eTqmeK4lQ/exec";

window.FORM_CONFIG = {
  languageColumn: null,           // the sheet has no language column
  timestampColumn: "Horodatage",  // filled by the Apps Script, not by the browser

  questions: [
    {
      id: "q1", column: "Ancienneté au club", type: "single", required: true,
      label: { fr: "Ancienneté au club", ar: "أقدميتكم في النادي", en: "Time in the club" },
      options: [
        { value: "Moins de 3 mois", fr: "Moins de 3 mois", ar: "أقل من ثلاثة أشهر", en: "Less than 3 months" },
        { value: "De 3 à 12 mois", fr: "De 3 à 12 mois", ar: "من ثلاثة إلى اثني عشر شهرًا", en: "3 to 12 months" },
        { value: "Plus d'un an", fr: "Plus d'un an", ar: "أكثر من سنة", en: "More than a year" }
      ]
    },
    {
      id: "q2", column: "Département", type: "single", required: true,
      label: { fr: "Département", ar: "القسم", en: "Department" },
      options: [
        { value: "FA", fr: "FA – Formation et Activités", ar: "التكوين والأنشطة", en: "FA – Training and Activities" },
        { value: "RE", fr: "RE – Relations extérieures", ar: "العلاقات الخارجية", en: "RE – External Relations" },
        { value: "HR", fr: "HR – Ressources humaines", ar: "الموارد البشرية", en: "HR – Human Resources" },
        { value: "MC", fr: "MC – Marketing et Communication", ar: "التسويق والاتصال", en: "MC – Marketing and Communication" },
        { value: "IT", fr: "IT – Cellule IT", ar: "خلية الإعلام الآلي", en: "IT – IT Unit" },
        { value: "Pas encore de département", fr: "Pas encore de département", ar: "لم أنضم إلى قسم بعد", en: "No department yet" }
      ]
    },
    {
      id: "q3", column: "Ce que vous appréciez au CFC", type: "long", required: false,
      label: { fr: "Ce que vous appréciez au CFC", ar: "ما الذي تقدّرونه في النادي", en: "What you appreciate at the CFC" }
    },
    {
      id: "q4", column: "Ce que vous aimeriez voir davantage", type: "long", required: false,
      label: { fr: "Ce que vous aimeriez voir davantage", ar: "ما الذي تودّون رؤيته أكثر", en: "What you'd like to see more of" }
    },
    {
      id: "q5", column: "Note de communication", type: "rating", required: false, max: 5,
      label: { fr: "Note de communication", ar: "تقييم التواصل", en: "Communication rating" }
    },
    {
      id: "q6", column: "Idée pour s'impliquer", type: "long", required: false,
      label: { fr: "Idée pour s'impliquer", ar: "فكرة للمشاركة أكثر", en: "An idea to get more involved" }
    },
    {
      id: "q7", column: "Suggestion libre", type: "long", required: false,
      label: { fr: "Suggestion libre", ar: "اقتراح حر", en: "Open suggestion" }
    },
    {
      id: "q8", column: "Nom (facultatif)", type: "short", required: false, maxLength: 80,
      label: { fr: "Nom (facultatif)", ar: "الاسم (اختياري)", en: "Name (optional)" }
    }
  ]
};
