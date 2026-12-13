/**
 * Nazariya enquiry form -> Google Sheet + instant notifications
 * Paste into the Apps Script project (replace everything), then:
 *   1. Fill in the NOTIFY settings below.
 *   2. Run testNotify() once from the editor and approve the new permissions (send email + external requests).
 *   3. Deploy > Manage deployments > pencil icon > Version: "New version" > Deploy.
 */
const SHEET_ID = '1Vs1uz5wRaHvVNqLp0k4tH7-REbi0wbgan26tD02oRAo';
const HEADERS  = ['Timestamp', 'Name', 'Email', 'Phone', 'Brand / Company', 'Services', 'Other detail', 'Message'];

/* ---------- NOTIFICATIONS (leave a channel blank to switch it off) ---------- */
const NOTIFY = {
  // Email: comma-separated for more than one person. Blank = the Google account that owns this script.
  EMAIL: '',

  // Telegram (free, official). Create a bot with @BotFather, paste its token; chat id = your numeric id (or a group's).
  TELEGRAM_BOT_TOKEN: '',
  TELEGRAM_CHAT_ID: '',

  // WhatsApp via CallMeBot (free but UNOFFICIAL; sends to your own number only). Phone in international format, e.g. 91XXXXXXXXXX.
  CALLMEBOT_PHONE: '',
  CALLMEBOT_APIKEY: ''
};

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

    notify_(row);                                              // never blocks or fails the submission
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

/* ---------- notifications ---------- */
function notify_(row) {
  const [ts, name, email, phone, company, services, other, message] = row;
  const sheetUrl = 'https://docs.google.com/spreadsheets/d/' + SHEET_ID + '/edit';
  const lines = [
    'New Nazariya enquiry',
    '',
    'Name: ' + name,
    'Email: ' + email,
    'Phone: ' + (phone || '-'),
    'Brand / Company: ' + (company || '-'),
    'Services: ' + (services || '-'),
    (other ? 'Other: ' + other : null),
    'Message: ' + (message || '-'),
    '',
    'Sheet: ' + sheetUrl
  ].filter(l => l !== null);
  const text = lines.join('\n');

  attempt_('email', () => {
    const to = NOTIFY.EMAIL || Session.getEffectiveUser().getEmail();
    const opts = { name: 'Nazariya website' };
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) opts.replyTo = email;   // hitting Reply goes straight to the lead
    MailApp.sendEmail(to, 'New enquiry: ' + String(name).replace(/[\r\n]+/g, ' ').slice(0, 60), text, opts);
  });

  if (NOTIFY.TELEGRAM_BOT_TOKEN && NOTIFY.TELEGRAM_CHAT_ID) attempt_('telegram', () => {
    UrlFetchApp.fetch('https://api.telegram.org/bot' + NOTIFY.TELEGRAM_BOT_TOKEN + '/sendMessage', {
      method: 'post', muteHttpExceptions: true,
      payload: { chat_id: NOTIFY.TELEGRAM_CHAT_ID, text: text, disable_web_page_preview: 'true' }
    });
  });

  if (NOTIFY.CALLMEBOT_PHONE && NOTIFY.CALLMEBOT_APIKEY) attempt_('whatsapp', () => {
    const short = 'New Nazariya enquiry\n' + name + ' | ' + email + (phone ? ' | ' + phone : '') +
                  '\n' + (services || '-') + '\n' + String(message || '').slice(0, 300);
    UrlFetchApp.fetch('https://api.callmebot.com/whatsapp.php?phone=' + encodeURIComponent(NOTIFY.CALLMEBOT_PHONE) +
      '&text=' + encodeURIComponent(short) + '&apikey=' + encodeURIComponent(NOTIFY.CALLMEBOT_APIKEY),
      { muteHttpExceptions: true });
  });
}

function attempt_(label, fn) {          // one channel failing must not stop the others or the form
  try { fn(); } catch (err) { console.error('Notify ' + label + ' failed: ' + err); }
}

// Spreadsheet formula-injection guard: a leading = + - @ would otherwise run as a formula.
function clean_(v) {
  v = (v == null ? '' : String(v)).trim().slice(0, 5000);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Run once (Run > testWrite): adds a "Test Lead" row AND fires the notifications. */
function testWrite() {
  const r = doPost({ parameter: { name: 'Test Lead', email: 'test@example.com', phone: '9999999999', message: 'Editor test' },
                     parameters: { services: ['Branding', 'Other'] } });
  Logger.log(r.getContent());
}

/** Run once (Run > testNotify): sends only the notifications (no sheet row) and approves the permissions. */
function testNotify() {
  notify_([new Date(), 'Test Lead', 'test@example.com', '9999999999', 'Test Co', 'Branding', '', 'Notification test']);
  Logger.log('Notifications sent. Check your inbox / Telegram / WhatsApp.');
}
