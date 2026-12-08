/**
 * CFC – "Vos avis" backend (Google Apps Script, bound to the Google Sheet "CFC_Vos_Avis_Reponses").
 *
 * What it does
 *   • Receives one JSON submission per POST from the website.
 *   • Validates it against ALLOWED below.
 *   • Writes ONE new row in the "Reponses" tab, matching columns by their
 *     header text in row 1 — never by position, never over an existing row.
 *   • Never touches "Resume" or "Guide": the Resume formulas update by themselves.
 *   • Rejects duplicates (same submissionId within 6 hours) and serialises
 *     concurrent submissions with a lock.
 *
 * Setup: see README.md → "Brancher le formulaire à Google Sheets".
 */

const SHEET_RESPONSES = 'Reponses';
const HEADER_ROW = 1;
const TIMESTAMP_HEADER = 'Horodatage';
const TIMESTAMP_FORMAT = 'dd/MM/yyyy HH:mm';

/* Must match row 1 of "Reponses" and js/form-config.js (`column`).
   The single-choice values must match the labels counted in the "Resume" tab.
   type: single = one value · rating = whole number · text = free text */
const ALLOWED = {
  'Ancienneté au club': { type: 'single', required: true, values: ['Moins de 3 mois', 'De 3 à 12 mois', "Plus d'un an"] },
  'Département': { type: 'single', required: true, values: ['FA', 'RE', 'HR', 'MC', 'IT', 'Pas encore de département'] },
  'Ce que vous appréciez au CFC': { type: 'text', required: false, maxLength: 2000 },
  'Ce que vous aimeriez voir davantage': { type: 'text', required: false, maxLength: 2000 },
  'Note de communication': { type: 'rating', required: false, min: 1, max: 5 },
  "Idée pour s'impliquer": { type: 'text', required: false, maxLength: 2000 },
  'Suggestion libre': { type: 'text', required: false, maxLength: 2000 },
  'Nom (facultatif)': { type: 'text', required: false, maxLength: 80 }
};

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    if (!e || !e.postData || !e.postData.contents) return reply_({ ok: false, error: 'empty_request' });

    let body;
    try { body = JSON.parse(e.postData.contents); } catch (err) { return reply_({ ok: false, error: 'invalid_json' }); }

    const answers = body.answers || {};
    const submissionId = String(body.submissionId || '').slice(0, 80);

    // 1) Validate every expected field.
    const clean = {};
    for (const column in ALLOWED) {
      const rule = ALLOWED[column];
      const result = check_(rule, answers[column]);
      if (!result.ok) return reply_({ ok: false, error: 'invalid_field', field: column });
      clean[column] = result.value;
    }

    // 2) Duplicate guard (double click, retry after a slow network…).
    const cache = CacheService.getScriptCache();
    if (submissionId && cache.get('sub_' + submissionId)) return reply_({ ok: true, duplicate: true });

    // 3) Write one row, under a lock so two members never get the same row.
    lock.waitLock(20000);
    const sheet = SpreadsheetApp.getActive().getSheetByName(SHEET_RESPONSES);
    if (!sheet) return reply_({ ok: false, error: 'sheet_not_found' });

    const lastCol = sheet.getLastColumn();
    const headers = sheet.getRange(HEADER_ROW, 1, 1, lastCol).getValues()[0].map(function (h) { return String(h).trim(); });

    const tsCol = headers.indexOf(TIMESTAMP_HEADER);
    if (tsCol < 0) return reply_({ ok: false, error: 'missing_header', field: TIMESTAMP_HEADER });
    const cells = [[tsCol, new Date()]];
    for (const column in clean) {
      const idx = headers.indexOf(column);
      if (idx < 0) return reply_({ ok: false, error: 'missing_header', field: column });
      cells.push([idx, clean[column]]);
    }

    // Only the mapped cells are written: any other column (e.g. a formula) is left untouched.
    const target = firstEmptyRow_(sheet, tsCol + 1);
    cells.forEach(function (c) { sheet.getRange(target, c[0] + 1).setValue(c[1]); });
    sheet.getRange(target, tsCol + 1).setNumberFormat(TIMESTAMP_FORMAT);
    SpreadsheetApp.flush();

    if (submissionId) cache.put('sub_' + submissionId, '1', 21600); // 6 h
    return reply_({ ok: true, row: target });
  } catch (err) {
    console.error(err);
    return reply_({ ok: false, error: 'server_error' });
  } finally {
    try { lock.releaseLock(); } catch (e2) { /* not held */ }
  }
}

/** Quick health check: open the Web App URL in a browser. */
function doGet() {
  const sheet = SpreadsheetApp.getActive().getSheetByName(SHEET_RESPONSES);
  return reply_({ ok: !!sheet, service: 'CFC – Vos avis', sheet: SHEET_RESPONSES });
}

/* ---------- helpers ---------- */

function check_(rule, raw) {
  const empty = raw === undefined || raw === null || String(raw).trim() === '';
  if (empty) return rule.required ? { ok: false } : { ok: true, value: '' };

  if (rule.type === 'single') {
    const v = String(raw).trim();
    return rule.values.indexOf(v) >= 0 ? { ok: true, value: v } : { ok: false };
  }
  if (rule.type === 'multi') {
    const parts = String(raw).split(',').map(function (s) { return s.trim(); }).filter(String);
    for (let i = 0; i < parts.length; i++) if (rule.values.indexOf(parts[i]) < 0) return { ok: false };
    const unique = parts.filter(function (p, i) { return parts.indexOf(p) === i; });
    return unique.length ? { ok: true, value: unique.join(', ') } : (rule.required ? { ok: false } : { ok: true, value: '' });
  }
  if (rule.type === 'rating') {
    const n = Number(raw);
    return (Number.isInteger(n) && n >= rule.min && n <= rule.max) ? { ok: true, value: n } : { ok: false };
  }
  // free text: trim, cap length, neutralise spreadsheet formula injection
  let t = String(raw).trim().slice(0, rule.maxLength || 2000);
  if (/^[=+\-@]/.test(t)) t = "'" + t;
  return { ok: true, value: t };
}

/** First row (after the header) whose timestamp cell is empty — never overwrites. */
function firstEmptyRow_(sheet, col) {
  const last = Math.max(sheet.getLastRow(), HEADER_ROW);
  if (last === HEADER_ROW) return HEADER_ROW + 1;
  const values = sheet.getRange(HEADER_ROW + 1, col, last - HEADER_ROW, 1).getValues();
  for (let i = values.length - 1; i >= 0; i--) {
    if (String(values[i][0]).trim() !== '') return HEADER_ROW + 2 + i; // row right after the last filled one
  }
  return HEADER_ROW + 1;
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Run once from the editor to test without the website (adds one test row — delete it afterwards). */
function testInsert() {
  const fake = { postData: { contents: JSON.stringify({ submissionId: 'test-' + Date.now(), answers: {
    'Ancienneté au club': 'De 3 à 12 mois', 'Département': 'HR', 'Ce que vous appréciez au CFC': 'TEST',
    'Ce que vous aimeriez voir davantage': 'TEST', 'Note de communication': 4, "Idée pour s'impliquer": 'TEST',
    'Suggestion libre': 'TEST', 'Nom (facultatif)': ''
  } }) } };
  Logger.log(doPost(fake).getContent());
}
