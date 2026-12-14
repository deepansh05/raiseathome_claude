# Switch on parent login (about 15 minutes, free)

Parent login uses Firebase on the free **Spark** plan. No card is needed. The free plan covers
50,000 page reads and 20,000 saves a day, far more than RAH needs.

1. Go to https://console.firebase.google.com and sign in with the RAH Google account.
   Click **Create a project**, name it `raise-at-home`, and turn Google Analytics off.
2. **Build > Authentication > Get started.** Under *Sign-in method*, turn on **Google** and **Email/Password**.
3. In Authentication > **Settings > Authorized domains**, add `raiseathome.com`, `www.raiseathome.com`,
   `preview.raiseathome.com` and `deepansh05.github.io`. (`www.raiseathome.com` is the live site from 14 Dec 2026.).
4. **Build > Firestore Database > Create database.** Choose a location close to most families
   (for example `asia-south1`, Mumbai) and start in **production mode**.
5. Open the **Rules** tab, replace everything with the contents of `firebase/firestore.rules`, and press **Publish**.
6. **Project settings** (gear icon) > *Your apps* > the web icon `</>`. Name it `website`, skip hosting,
   and copy the `firebaseConfig` values (apiKey, authDomain, projectId, appId and the rest).
   These values are public by design. The rules in step 5 are what keep data private.
7. Paste them into `FIREBASE = {...}` in `src/build.py`, rebuild (`python3 -I src/build.py`) and commit.

## The team page

`admin.html` (not linked in the menu) shows every family's monthly plan, lets the team confirm it,
ask for changes, cancel a class on RAH's side, download the month as CSV, and send the confirmation on WhatsApp.

- **Teachers tab:** add each teacher with a short intro, teaching days and hours (India time). Assign a teacher
  on a family's card. The parent then sees only that teacher, and can pick only times inside that teacher's hours
  (shown in the parent's own time zone). Two classes for the same teacher at the same time are flagged as a clash.
- **Invoices:** on a family's card, enter the rate per class, number of classes and GST % (default 18), then
  *Create invoice*. Numbers follow the founder's desk series (INVRAH + month + year + running number) and can be edited.
  The parent can download it (same layout as the founder's desk invoice, `src/invoice-template.html`) and pay by UPI
  app or QR. When they tap *I have paid*, the card shows their UPI reference: check the bank, then *Mark as paid*.
Only team members listed in Firebase can open it (the list is kept out of this public repo):
Firestore Database > Data > **Start collection** (or **Add document**) > collection ID `admins` >
document ID = the person's email in lowercase (for example `raiseathome@gmail.com`) > add any field, such as
`name` = their name > Save. To remove someone, delete their document. They must log in with that email,
and the email must be verified (Google sign-in always is).

## Trying it before Firebase is set up

Open `my-classes.html?preview=1` or `admin.html?preview=1`. Any login works and everything is saved
only in that browser, so nothing reaches RAH.

## Rules parents see

`CANCELS_PER_MONTH` (2) and `NOTICE_HOURS` (48) in `src/build.py`. A cancelled class gives one make-up
class, which the parent books themselves for any day until the end of the next month. After two
cancellations, or within two days of a class, the parent sees a friendly note and a WhatsApp button.
Notifications of new plans, cancellations and make-ups go to help@ through the same Google Sheet / Web3Forms
setting as the demo form (`SHEET_URL` or `FORM_KEY`).
