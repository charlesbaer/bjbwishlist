/**
 * Holiday Wish List — purchase tracker backend.
 *
 * Paste this file into a Google Sheet's Apps Script editor (Extensions → Apps Script)
 * and deploy it as a web app: Execute as "Me", Who has access "Anyone".
 * One deployment serves every list. Each list's purchases live in its own tab (see LISTS).
 *
 * GET  ?list=<list> → { ok, purchases: { <itemId>: { date, email (masked), item } } }
 * POST (body is JSON sent as text/plain so browsers skip the CORS preflight)
 *   { list, action: "mark", id, item, date, email } → { ok, token } (token lets that browser undo)
 *   { list, action: "undo", id, token }             → { ok }
 * A missing list means "bjb", so pages published before lists existed keep working.
 */

// Gift lists live only in each list's page. This script accepts any well-formed item id,
// so adding or removing gifts never requires redeploying it.
var ID_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;
var MAX_ROWS = 300; // guard against someone filling the Sheet with junk

// Each list and the Sheet tab that stores its purchases. Add a line here for a new list.
var LISTS = {
  bjb: 'Purchases',
  smb: 'SMB Purchases'
};
var HEADERS = ['Item ID', 'Item', 'Date purchased', 'Email', 'Marked at', 'Undo token'];

function listName_(list) {
  var name = String(list || 'bjb');
  return Object.prototype.hasOwnProperty.call(LISTS, name) ? name : null;
}

function getSheet_(list) {
  var tab = LISTS[list];
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(tab);
  if (!sheet) {
    sheet = ss.insertSheet(tab);
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/** Returns data rows (without header) as arrays, plus their 1-based sheet row numbers. */
function readRows_(sheet) {
  var last = sheet.getLastRow();
  if (last < 2) return [];
  var values = sheet.getRange(2, 1, last - 1, HEADERS.length).getValues();
  return values.map(function (v, i) { return { row: i + 2, v: v }; })
               .filter(function (r) { return r.v[0] !== '' && r.v[0] != null; });
}

function maskEmail_(email) {
  var parts = String(email).split('@');
  if (parts.length !== 2 || !parts[1]) return 'someone';
  return parts[0].slice(0, 2) + '•••@' + parts[1];
}

function formatDate_(d) {
  if (Object.prototype.toString.call(d) === '[object Date]') {
    return Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  }
  return String(d);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  var list = listName_(e && e.parameter && e.parameter.list);
  if (!list) return json_({ ok: false, error: 'unknown_list' });
  var purchases = {};
  readRows_(getSheet_(list)).forEach(function (r) {
    var id = String(r.v[0]);
    if (!ID_RE.test(id) || purchases[id]) return;
    purchases[id] = { date: formatDate_(r.v[2]), email: maskEmail_(r.v[3]), item: String(r.v[1]) };
  });
  return json_({ ok: true, purchases: purchases });
}

function doPost(e) {
  var body;
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return json_({ ok: false, error: 'bad_request' });
  }
  var list = listName_(body.list);
  if (!list) return json_({ ok: false, error: 'unknown_list' });
  var id = String(body.id || '');
  if (!ID_RE.test(id)) return json_({ ok: false, error: 'bad_item' });

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return json_({ ok: false, error: 'busy' });
  try {
    var sheet = getSheet_(list);
    var rows = readRows_(sheet);
    var existing = rows.filter(function (r) { return String(r.v[0]) === id; })[0];

    if (body.action === 'mark') {
      var date = String(body.date || '');
      var email = String(body.email || '').trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return json_({ ok: false, error: 'bad_date' });
      if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return json_({ ok: false, error: 'bad_email' });
      }
      if (existing) return json_({ ok: false, error: 'already_purchased' });
      if (rows.length >= MAX_ROWS) return json_({ ok: false, error: 'full' });
      var item = String(body.item || id).slice(0, 120);
      var token = Utilities.getUuid();
      // Prefix with ' so Sheets keeps the text as typed instead of reinterpreting it.
      sheet.appendRow([id, "'" + item, "'" + date, email, new Date(), token]);
      return json_({ ok: true, token: token });
    }

    if (body.action === 'undo') {
      if (!existing) return json_({ ok: true });
      if (!body.token || String(body.token) !== String(existing.v[5])) {
        return json_({ ok: false, error: 'forbidden' });
      }
      sheet.deleteRow(existing.row);
      return json_({ ok: true });
    }

    return json_({ ok: false, error: 'bad_action' });
  } finally {
    lock.releaseLock();
  }
}
