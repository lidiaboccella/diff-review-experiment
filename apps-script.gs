/**
 * Google Apps Script for the code review study: saves the data in this Google Sheet
 * and assigns participants to the counterbalancing sequences.
 *
 * Setup: in a new Google Sheet open Extensions > Apps Script, replace the content of
 * Code.gs with this file, save, then Deploy > New deployment > Web app with
 * "Execute as: Me" and "Who has access: Anyone". Put the web app URL (ending in /exec)
 * in CONFIG.SHEET_URL in app.js.
 *
 * GET  ?action=assign&track=code|text   ->  {"ok": true, "sequence": n}
 *      n = 0, 1, 2, 3, 4, ... separately for each track (the app uses n % 4 -> A, B, C, D)
 * POST body (sent as text/plain): {"participant_id", "track", "header": [...], "rows": [[...], ...]}
 *      -> {"ok": true} after appending the rows to the sheet "data"
 */

const SHEET_NAME = "data";
const TRACKS = ["code", "text"];
const MAX_ROWS = 40; // one participant sends 18 rows

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action !== "assign" || TRACKS.indexOf(p.track) < 0) {
    return json({ ok: false, error: "bad request" });
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const props = PropertiesService.getScriptProperties();
    const key = "next_" + p.track;
    const n = Number(props.getProperty(key) || 0);
    props.setProperty(key, String(n + 1));
    return json({ ok: true, sequence: n });
  } finally {
    lock.releaseLock();
  }
}

function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (error) {
    return json({ ok: false, error: "invalid JSON" });
  }
  const header = body.header;
  const rows = body.rows;
  const valid =
    Array.isArray(header) &&
    header[0] === "participant_id" &&
    Array.isArray(rows) &&
    rows.length > 0 &&
    rows.length <= MAX_ROWS &&
    TRACKS.indexOf(body.track) >= 0 &&
    typeof body.participant_id === "string" &&
    rows.every(function (r) { return Array.isArray(r) && r.length === header.length; });
  if (!valid) return json({ ok: false, error: "bad data" });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const book = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);

    if (sheet.getLastRow() === 0) {
      write(sheet, 1, [header]);
      sheet.setFrozenRows(1);
    } else {
      const existing = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String);
      if (existing.join("\u0001") !== header.map(String).join("\u0001")) {
        return json({ ok: false, error: "the columns differ from the sheet" });
      }
      // The same participant may arrive twice if the app retried a request: keep one copy.
      if (sheet.getLastRow() > 1) {
        const found = sheet
          .getRange(2, 1, sheet.getLastRow() - 1, 1)
          .createTextFinder(body.participant_id)
          .matchEntireCell(true)
          .findNext();
        if (found) return json({ ok: true, duplicate: true });
      }
    }
    write(sheet, sheet.getLastRow() + 1, rows);
    return json({ ok: true, rows: rows.length });
  } finally {
    lock.releaseLock();
  }
}

// Writes the values as plain text, so that Sheets does not turn "18-24" into a date
// or a comment starting with "=" into a formula.
function write(sheet, startRow, values) {
  const clean = values.map(function (row) {
    return row.map(function (v) {
      const s = v === null || v === undefined ? "" : String(v);
      return /^[=+\-@]/.test(s) ? "'" + s : s;
    });
  });
  const range = sheet.getRange(startRow, 1, clean.length, clean[0].length);
  range.setNumberFormat("@");
  range.setValues(clean);
}

function json(object) {
  return ContentService.createTextOutput(JSON.stringify(object)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
