// Raise at Home: demo-class enquiries and free-resource downloads -> this Google Sheet + email to help@raiseathome.com
// Setup: open the Sheet > Extensions > Apps Script > paste this > Deploy > New deployment >
// type "Web app", Execute as "Me", Who has access "Anyone" > Deploy > copy the Web app URL.

const NOTIFY = 'help@raiseathome.com';
const FIELDS = ['Lead type', 'Name', 'Phone', 'Email', 'Country and city', 'Locality', 'Mode of teaching',
                "Child's age", 'Interested in', 'Message', 'Resource', 'Weekly tips', 'Page'];

function doPost(e) {
  const d = JSON.parse(e.postData.contents || '{}');
  if (d.botcheck) return ContentService.createTextOutput('ok');
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) sheet.appendRow(['Received'].concat(FIELDS).concat(['Status']));
  sheet.appendRow([new Date()].concat(FIELDS.map(f => String(d[f] || '').replace(/^[=+\-@]/, "'$&"))).concat(['New']));
  const body = FIELDS.map(f => f + ': ' + (d[f] || '-')).join('\n');
  const opts = { name: 'Raise at Home website' };
  if (d['Email'] && d['Email'] !== 'not given') opts.replyTo = d['Email'];
  MailApp.sendEmail(NOTIFY, d.subject || ('New enquiry: ' + (d['Name'] || '')), body, opts);
  return ContentService.createTextOutput('ok');
}
