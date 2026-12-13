/**
 * Nazariya enquiry form -> Google Sheet
 * Paste into the Apps Script project behind the form's /exec URL (replace everything),
 * then: Deploy > Manage deployments > pencil icon > Version: "New version" > Deploy.
 * (Saving alone does NOT update the live /exec URL.)
 */
const SHEET_ID = '1Vs1uz5wRaHvVNqLp0k4tH7-REbi0wbgan26tD02oRAo';
const HEADERS  = ['Timestamp', 'Name', 'Email', 'Phone', 'Brand / Company', 'Services', 'Other detail', 'Message'];

function doGet() {                      // open the /exec URL in a browser to confirm it is alive
  return json_({ ok: true, status: 'Nazariya enquiry endpoint is live' });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const p = (e && e.parameter) || {};
    const multi = (e && e.parameters) || {};

    if (p['bot-field']) return json_({ ok: true });            // honeypot: pretend success, store nothing

    const services = (multi['services'] || multi['services[]'] || []).join(', ');
    const row = [
      new Date(),
      clean_(p.name), clean_(p.email), clean_(p.phone), clean_(p.company),
      services, clean_(p['other-detail']), clean_(p.message)
    ];
    if (!row[1] || !row[2]) return json_({ ok: false, error: 'Name and email are required' });

    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheets()[0];   // first tab (gid=0)
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
    sheet.appendRow(row);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

// Spreadsheet formula-injection guard: a leading = + - @ would otherwise run as a formula.
function clean_(v) {
  v = (v == null ? '' : String(v)).trim().slice(0, 5000);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Run once from the editor (Run > testWrite) to grant permissions and confirm a row lands in the sheet. */
function testWrite() {
  const r = doPost({ parameter: { name: 'Test Lead', email: 'test@example.com', message: 'Editor test' },
                     parameters: { services: ['Branding', 'Other'] } });
  Logger.log(r.getContent());
}
