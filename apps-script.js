// Google Apps Script for the "Product Lifecycle Workbench Submissions" Sheet.
// One row per person + product (matched by ID). Auto-saves update that row; Submit marks it "Submitted".
// Long text is split across cells (50,000-char cell limit).
const NOTIFY_TO = Session.getEffectiveUser().getEmail();
const CHUNK = 45000;
const HEAD = ['First seen', 'Last update', 'Name', 'Email', 'Product', 'Status', 'Progress', 'Last phase', 'Note',
  'Brief (Markdown)', 'Brief cont.', 'Data (JSON) 1', 'Data 2', 'Data 3', 'Data 4', 'Data 5', 'Data 6', 'ID'];
const ID_COL = HEAD.length, STATUS_COL = 6;
function chunks(s, n) { const out = []; s = String(s || ''); for (let i = 0; i < s.length; i += CHUNK) out.push(s.slice(i, i + CHUNK)); while (out.length < n) out.push(''); return out.slice(0, n); }
function doPost(e) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheets()[0];
    if (sheet.getRange(1, 1).getValue() !== HEAD[0]) { sheet.getRange(1, 1, 1, HEAD.length).setValues([HEAD]); sheet.setFrozenRows(1); }
    const d = JSON.parse(e.postData.contents);
    const status = d.status === 'submitted' ? 'Submitted' : 'In progress';
    const id = String(d.id || ('noid-' + new Date().getTime()));
    const now = new Date();
    let row = 0, prevStatus = '';
    if (sheet.getLastRow() > 1) {
      const hit = sheet.getRange(2, ID_COL, sheet.getLastRow() - 1, 1).createTextFinder(id).matchEntireCell(true).findNext();
      if (hit) { row = hit.getRow(); prevStatus = sheet.getRange(row, STATUS_COL).getValue(); }
    }
    // Once submitted, a later auto-save doesn't flip it back to In progress.
    const finalStatus = (prevStatus === 'Submitted' && status !== 'Submitted') ? 'Submitted' : status;
    const vals = [d.name, d.email, d.product, finalStatus, d.progress, d.phase, d.note || ''].concat(chunks(d.brief, 2), chunks(d.data, 6), [id]);
    if (row) sheet.getRange(row, 2, 1, vals.length + 1).setValues([[now].concat(vals)]);
    else { sheet.appendRow([now, now].concat(vals)); row = sheet.getLastRow(); }
    sheet.getRange(row, 1, 1, HEAD.length).setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP).setVerticalAlignment('top');
    sheet.setRowHeightsForced(row, 1, 21);
    const isNew = !prevStatus, justSubmitted = status === 'Submitted' && prevStatus !== 'Submitted';
    if (isNew || justSubmitted) {
      try {
        MailApp.sendEmail(NOTIFY_TO, (justSubmitted ? 'Workbench submitted · ' : 'Workbench started · ') + (d.product || 'Untitled') + ' · ' + (d.name || ''),
          ['Name: ' + d.name, 'Email: ' + d.email, 'Product: ' + d.product, 'Status: ' + finalStatus, 'Progress: ' + d.progress, 'Note: ' + (d.note || '-'), 'Row: ' + row, '', 'Open the sheet: ' + ss.getUrl()].join('\n'));
      } catch (err) {}
    }
    return ContentService.createTextOutput(JSON.stringify({ ok: true, row: row })).setMimeType(ContentService.MimeType.JSON);
  } finally { lock.releaseLock(); }
}
