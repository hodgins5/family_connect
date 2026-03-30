# Hodgins Family Connect — Setup Guide

Your live URL once deployed: **https://hodgins5.github.io/family_connect/**

---

## Prerequisites — Installing Node.js and Git on Windows

### Install Node.js (this also installs npm)
1. Go to https://nodejs.org and download the **LTS** version (the big green button)
2. Run the installer — click Next through all the defaults
3. On the "Tools for Native Modules" screen, check **"Automatically install the necessary tools"** if it appears
4. Finish the installer, then **close and reopen PowerShell completely**
5. Verify it worked by running:
   ```powershell
   node --version
   npm --version
   ```
   Both should print a version number (e.g. `v20.x.x` and `10.x.x`). If they don't, restart your computer and try again.

### Install Git
1. Go to https://git-scm.com/downloads and download the Windows installer
2. Run it — click Next through all the defaults
3. Close and reopen PowerShell after it finishes
4. Verify:
   ```powershell
   git --version
   ```

---

## Step 1 — Create the GitHub Repository

1. Go to https://github.com/new
2. Set:
   - **Repository name**: `family_connect`
   - **Visibility**: Public *(required for free GitHub Pages)*
   - **Do NOT** check "Add a README" or any other initializers
3. Click **Create repository**
4. Copy the URL shown — it will be `https://github.com/hodgins5/family_connect.git`

---

## Step 2 — Enable GitHub Pages

1. In your new repository, go to **Settings → Pages** (left sidebar)
2. Under **Source**, select **GitHub Actions**
3. Click **Save**

---

## Step 3 — Set Up Firebase

Firebase is the free database that keeps family data in sync across all devices.

1. Go to https://console.firebase.google.com
2. Click **Create a project**
3. Name it `family-connect` (or anything you like)
4. Disable Google Analytics (optional, not needed)
5. Click **Create project**

### 3a — Create the Firestore Database
1. In your project, click **Firestore Database** in the left menu
2. Click **Create database**
3. Choose **Start in test mode** (good for getting started — we'll secure it later)
4. Pick a region close to NC, e.g. `us-east1`
5. Click **Enable**

### 3b — Get Your Config Keys
1. In Firebase, click the **gear icon** → **Project settings**
2. Scroll down to **Your apps** → click the **</>** (Web) icon
3. Register your app with nickname `family-connect-web`
4. Copy the `firebaseConfig` object that appears — it looks like:
   ```js
   const firebaseConfig = {
     apiKey: "AIza...",
     authDomain: "family-connect-....firebaseapp.com",
     projectId: "family-connect-...",
     storageBucket: "family-connect-....appspot.com",
     messagingSenderId: "1234567890",
     appId: "1:1234567890:web:abc123"
   };
   ```

### 3c — Paste Config into the App
Open the file `src/firebase/config.js` and replace the placeholder values with your real ones:
```js
const firebaseConfig = {
  apiKey: "your-real-api-key-here",
  authDomain: "your-real-auth-domain-here",
  // ... etc
};
```

---

## Step 4 — Push the App to GitHub

Open **PowerShell** (search for it in the Start menu) and run these commands one at a time. Copy and paste them exactly.

```powershell
# 1. Navigate into the project folder
#    (adjust this path to wherever your "Family Connect" folder actually is)
cd "$env:USERPROFILE\OneDrive\Documents\Family Connect\family_connect"

# 2. Install dependencies (downloads React, Firebase, etc.)
npm install

# 3. Initialize git and make your first commit
git init
git add .
git commit -m "Initial commit — Hodgins Family Connect"

# 4. Connect to your GitHub repo and push
git remote add origin https://github.com/hodgins5/family_connect.git
git branch -M main
git push -u origin main
```

> **Tip on the folder path:** If you're not sure where the folder is, right-click the `family_connect` folder in File Explorer, choose **"Copy as path"**, and paste it after `cd ` in step 1.

> **Git may ask for GitHub login:** A browser window will pop up asking you to sign in to GitHub. Do that and it will finish the push automatically.

> **If `npm install` is slow:** That's normal — it's downloading ~200MB of packages. Wait for it to finish before running the next command.

---

## Step 5 — Wait for Deployment

1. Go to your repo on GitHub: https://github.com/hodgins5/family_connect
2. Click the **Actions** tab
3. You'll see a workflow running — it takes about 1–2 minutes
4. Once it shows a green ✅, your app is live at:
   **https://hodgins5.github.io/family_connect/**

---

## Step 6 — Share with Family

Send everyone this link:
```
https://hodgins5.github.io/family_connect/
```

Works on any phone or computer — no app install needed!

---

## Making Changes Later

After editing any file, push updates with:
```bash
git add .
git commit -m "Update description here"
git push
```
GitHub Actions will automatically redeploy within ~2 minutes.

---

## Firebase Security (Optional — do this when ready)

The database starts in "test mode" which lets anyone read/write. To lock it down:

1. In Firebase Console → **Firestore Database** → **Rules** tab
2. Replace the rules with:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true; // Keep open for family use
    }
  }
}
```
This is fine for a private family app. If you ever want to add real login, ask and I can help set that up.
