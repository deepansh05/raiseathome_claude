# Switch on parent login (about 15 minutes, free)

Parent login uses Firebase on the free **Spark** plan. No card is needed. The free plan covers
50,000 page reads and 20,000 saves a day, far more than RAH needs.

1. Go to https://console.firebase.google.com and sign in with the RAH Google account.
   Click **Create a project**, name it `raise-at-home`, and turn Google Analytics off.
2. **Build > Authentication > Get started.** Under *Sign-in method*, turn on **Google** and **Email/Password**.
3. In Authentication > **Settings > Authorized domains**, add `raiseathome.com`, `www.raiseathome.com`,
   `preview.raiseathome.com` and `deepansh05.github.io`.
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
Only emails in `ADMIN_EMAILS` (in `src/build.py`) can open it, and the email must be verified.
After changing that list, rebuild and paste the new `firebase/firestore.rules` into Firebase again.

## Trying it before Firebase is set up

Open `my-classes.html?preview=1` or `admin.html?preview=1`. Any login works and everything is saved
only in that browser, so nothing reaches RAH.

## Rules parents see

`CANCELS_PER_MONTH` (2) and `NOTICE_HOURS` (48) in `src/build.py`. A cancelled class gives one make-up
class, which the parent books themselves for any day until the end of the next month. After two
cancellations, or within two days of a class, the parent sees a friendly note and a WhatsApp button.
Notifications of new plans, cancellations and make-ups go to help@ through the same Google Sheet / Web3Forms
setting as the demo form (`SHEET_URL` or `FORM_KEY`).
