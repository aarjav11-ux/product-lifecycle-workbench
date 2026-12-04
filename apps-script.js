// Google Apps Script for the "Product Lifecycle Workbench Submissions" Sheet.
// One row per submission; long text is split across cells (50,000-char cell limit).
const NOTIFY_TO = Session.getEffectiveUser().getEmail();
const CHUNK = 45000;
function chunks(s, n) { const out = []; s = String(s || ''); for (let i = 0; i < s.length; i += CHUNK) out.push(s.slice(i, i + CHUNK)); while (out.length < n) out.push(''); return out.slice(0, n); }
function doPost(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheets()[0];
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Received', 'Name', 'Email', 'Product', 'Steps done', 'Note', 'Status', 'Brief (Markdown)', 'Brief cont.', 'Data (JSON) 1', 'Data 2', 'Data 3', 'Data 4', 'Data 5', 'Data 6']);
    sheet.setFrozenRows(1);
  }
  const d = JSON.parse(e.postData.contents);
  sheet.appendRow([new Date(), d.name, d.email, d.product, d.done, d.note, 'new'].concat(chunks(d.brief, 2), chunks(d.data, 6)));
  try {
    MailApp.sendEmail(NOTIFY_TO, 'New Workbench submission · ' + (d.product || 'Untitled') + ' · ' + (d.name || ''),
      ['Name: ' + d.name, 'Email: ' + d.email, 'Product: ' + d.product, 'Steps done: ' + d.done, 'Note: ' + (d.note || '-'), '', 'Open the sheet: ' + ss.getUrl()].join('\n'));
  } catch (err) {}
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}
