// Raise at Home: website forms -> this Google Sheet + email to help@raiseathome.com
//  - demo-class enquiries and free-resource downloads (first tab)
//  - teacher applications from the Careers page ("Teacher applications" tab; resume saved to Drive and attached to the email)
// Setup: open the Sheet > Extensions > Apps Script > paste this > Deploy > New deployment >
// type "Web app", Execute as "Me", Who has access "Anyone" > Deploy > allow access > copy the Web app URL.
// After changing this script: Deploy > Manage deployments > Edit (pencil) > Version: New version > Deploy (the URL stays the same).

const NOTIFY = 'help@raiseathome.com';
const FIELDS = ['Lead type', 'Name', 'Phone', 'Email', 'Country and city', 'Locality', 'Mode of teaching',
                "Child's age", 'Interested in', 'Message', 'Resource', 'Weekly tips', 'Page'];
const CAREER = ['Name', 'Email', 'Phone', 'Message', 'Country', 'State', 'City', 'Locality',
                'Convenient travel distance', 'Mode of teaching', 'Device', 'Language', 'Submitted_from'];
const RESUME_FOLDER = 'RAH teacher resumes';
const safe = v => String(v || '').replace(/^[=+\-@]/, "'$&");

function doPost(e) {
  const d = JSON.parse(e.postData.contents || '{}');
  if (d.botcheck) return ContentService.createTextOutput('ok');
  if (d.kind === 'career') return career(d);
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) sheet.appendRow(['Received'].concat(FIELDS).concat(['Status']));
  sheet.appendRow([new Date()].concat(FIELDS.map(f => safe(d[f]))).concat(['New']));
  const body = FIELDS.map(f => f + ': ' + (d[f] || '-')).join('\n');
  const opts = { name: 'Raise at Home website' };
  if (d['Email'] && d['Email'] !== 'not given') opts.replyTo = d['Email'];
  MailApp.sendEmail(NOTIFY, d.subject || ('New enquiry: ' + (d['Name'] || '')), body, opts);
  return ContentService.createTextOutput('ok');
}

function career(d) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('Teacher applications') || ss.insertSheet('Teacher applications');
  if (sheet.getLastRow() === 0) sheet.appendRow(['Received'].concat(CAREER).concat(['Resume', 'Status']));
  let blob = null, link = '';
  const r = d.resume || {};
  if (r.data && r.data.length < 7.5e6) {
    const name = (d['Name'] || 'Applicant') + ' - ' + String(r.name || 'resume').replace(/[\\/:*?"<>|]/g, '_');
    blob = Utilities.newBlob(Utilities.base64Decode(r.data), r.type || 'application/octet-stream', name);
    const it = DriveApp.getFoldersByName(RESUME_FOLDER);
    const folder = it.hasNext() ? it.next() : DriveApp.createFolder(RESUME_FOLDER);
    link = folder.createFile(blob).getUrl();
  }
  sheet.appendRow([new Date()].concat(CAREER.map(f => safe(d[f]))).concat([link || 'No file', 'New']));
  const rows = CAREER.map(f => [f, d[f] || '']).concat([['Resume', link ? 'Attached (also saved in Drive: ' + link + ')' : 'No file received']]);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const body = 'Raise at Home received a new message.\n\n' + rows.map(([k, v]) => k + '\n' + v).join('\n\n');
  const html = '<p>Raise at Home received a new message.</p>' + rows.map(([k, v]) => '<p style="margin:0 0 14px"><b>' + esc(k) + '</b><br>' + esc(v).replace(/\n/g, '<br>') + '</p>').join('');
  const opts = { to: NOTIFY, subject: d.subject || ('Teacher application: ' + (d['Name'] || '')), body: body, htmlBody: html, name: 'Raise at Home website' };
  if (d['Email'] && /@/.test(d['Email'])) opts.replyTo = d['Email'];
  if (blob) opts.attachments = [blob];
  MailApp.sendEmail(opts);
  return ContentService.createTextOutput('ok');
}
