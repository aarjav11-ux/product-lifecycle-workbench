# PLW · Product Lifecycle Workbench

A single-page tool that walks a product from strategy and discovery through prioritisation, build, launch and measurement.

Live: https://aarjav11-ux.github.io/product-lifecycle-workbench/

Work is saved in the visitor's browser. If they enter their name and email, progress also auto-saves to the owner's Google Sheet (one row per person and product, updated as they go); Submit marks the row "Submitted". Visitors can choose to keep their work private instead. Sheet script: `apps-script.js`.

## Accounts (optional, free)

Visitors can sign in with Google or an emailed sign-in link to save their products to their own account and open them on any device. This uses Firebase on the free Spark plan (no card, no pausing; usage stops for the month rather than billing if the free quota is ever exceeded).

Setup, once:
1. Create a Firebase project and add a Web app. Paste its config (`apiKey`, `authDomain`, `projectId`, `appId`) into `FIREBASE_CONFIG` in `index.html`. Leaving `apiKey` empty turns accounts off and the page works as before.
2. Authentication → Sign-in method: enable **Google**, and **Email/Password** with **Email link (passwordless sign-in)**.
3. Authentication → Settings → Authorized domains: add `aarjav11-ux.github.io`.
4. Firestore Database → create it, then paste `firebase/firestore.rules` into the Rules tab and publish. Each user can only read and change `users/{their uid}/products/*`.

Products are still kept in the browser too. On sign-in, products from the account and from the browser are merged (newest wins). The example product is never uploaded. Submit still sends to the owner's Google Sheet.
