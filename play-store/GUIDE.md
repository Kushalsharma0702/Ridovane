# Publishing Ridovane on Google Play: step by step

Written for a first-time publisher. Budget about **3 to 4 weeks** from today if you have a personal developer account, because Google requires a 14-day test before production (step 9).

Google changes the Play Console screens and some rules often. Where this guide says "check", compare it with what the console shows. Facts I confirmed in December 2026 are marked ✔. Facts I could only confirm from secondary sources are marked ⚠.

## What is already done

| Item | Status |
|---|---|
| App ID | `com.aurocode.Ridovane` (**cannot be changed after your first upload**; if the capital R was a typo, change it in `app.json` before building) |
| Target Android version | API 36 ✔ meets Google's requirement for new apps (API 36 or higher since 31 Aug 2026) |
| 16 KB memory-page support | ✔ checked with Android's zipalign tool |
| Upload format | ✔ a `.aab` builds successfully |
| Permissions | Cleaned up: no "draw over other apps", no photo-reading permissions |
| Location disclosure | ✔ shown in-app before any system prompt, with Google's required wording |
| Store text | [LISTING.md](LISTING.md) |
| Graphics | [graphics/](graphics/): icon, feature graphic, 5 phone screenshots |
| Privacy policy | [../PRIVACY.md](../PRIVACY.md), needs your name, email and date |

## What only you can do

1. Pay for and verify the developer account.
2. Fill in the privacy policy and host it at a public link.
3. Sign in to Expo and run the build.
4. Click through Play Console and record the demo video.
5. Find testers (personal accounts).
6. **Test on a real phone.** I tested only on an Android emulator with simulated GPS. Distance and speed accuracy, battery use, Share to WhatsApp or Instagram, and real background tracking are untested.

---

## Step 1. Create the developer account (day 0)

1. Go to <https://play.google.com/console/signup> and sign in with the Google account you want to own the app permanently.
2. Choose **Personal** or **Organization**.
   - **Personal:** simplest. Subject to the closed-test rule in step 9.
   - **Organization:** needs a D-U-N-S number. ⚠ Organization accounts are exempt from the closed-test rule.
3. Pay the one-time registration fee (US$25 ✔).
4. Verify identity. Expect to provide a government ID, phone number and address. ⚠ Google may also ask you to confirm using an Android phone through the Play Console app.
5. ⚠ If you are in the EU/EEA offering the app there, you will be asked whether you are a "trader". Traders' contact details are shown publicly.

Verification can take from hours to several days. Do this first.

## Step 2. Fill in your privacy policy (any day)

Open [../PRIVACY.md](../PRIVACY.md) and replace the three bracketed items (date, your name or company, your email). Read the whole policy once. It states that nothing leaves the phone, which is true for the current app.

## Step 3. Put the privacy policy online

Play needs a public web link (not a PDF, no login). Easiest options:

- **Google Sites:** create a site, paste the policy text, click Publish, copy the URL.
- **GitHub Pages:** create a repository, add the policy as `index.md`, then Settings → Pages → deploy from the main branch. The URL looks like `https://yourname.github.io/ridovane/`.

Open the link in a private browser window to confirm it loads. You will paste the same link in the store listing (step 8), the Data safety form, and later in the app's store page.

## Step 4. Build the upload file (.aab)

A local build on this Mac is signed with a debug key, which Play rejects. Use Expo's build service, which creates and stores a proper signing key for you.

```bash
cd /Users/kushal/Downloads/RideMeter
npm install -g eas-cli
eas login                      # create a free account at expo.dev first
git init && git add -A && git commit -m "Ridovane 1.0.0"   # EAS needs a git repository
eas init                       # links the project and writes the project ID
eas build --platform android --profile production
```

- When asked "Generate a new Android Keystore?", answer **Yes**.
- The build runs in the cloud; wait for it to finish (a free account may queue for a while). Download the `.aab` from the link it prints.
- **Back up your signing key:** `eas credentials` → Android → production → download the keystore. Keep it somewhere safe. (Play also keeps its own app-signing key, so a lost upload key can be reset, but it is a hassle.)
- The version code goes up automatically on each build.

I did a local test build of the same project: the file is about 53 MB, well under Play's limit.

## Step 5. Create the app in Play Console

1. Play Console → **Create app**.
2. App name: `Ridovane: GPS Bike Speedometer`. Default language: English. **App**, **Free**.
3. Accept the declarations (developer program policies, US export laws).

## Step 6. Record the demo video (needed for location approval)

Google reviews two sensitive permissions in this app: **background location** and the **foreground service (location)**. Both need a short video, usually uploaded to YouTube as **Unlisted**, with the link pasted into the declaration form. Record it on a real Android phone, with the app installed from your build.

Shot list (about 40 seconds, no editing needed):

1. Fresh install (location not yet allowed). Open the app and tap **Start Ride**.
2. The **"Location while you ride"** message appears. Pause on it for a few seconds so it is readable. Tap **Agree**.
3. Allow **precise** location, then on the next screen choose **"Allow all the time"**.
4. The ride starts. Pull down the notification shade to show **"Ridovane is recording your ride"**.
5. Press the power button to lock the screen. Wait about 15 seconds (move around or ride a little).
6. Unlock. Show that distance and time have kept increasing.
7. Tap **Finish**.

Then use the answers in [LISTING.md](LISTING.md#sensitive-permission-declarations).

## Step 7. App content forms

In Play Console → **Policy and programs → App content**, complete each item. The answers are in [LISTING.md](LISTING.md#app-content-answers):

- Privacy policy (your link from step 3)
- App access (no login needed)
- Ads (none)
- Content rating questionnaire
- Target audience
- Data safety
- Sensitive permissions: **background location** and **foreground service** (video from step 6)
- Health apps form, if shown

## Step 8. Main store listing

**Grow → Store presence → Main store listing:**

1. Paste the app name, short description and full description from [LISTING.md](LISTING.md).
2. Upload from `play-store/graphics/`:
   - App icon: `app-icon-512.png`
   - Feature graphic: `feature-graphic-1024x500.jpg`
   - Phone screenshots: `phone-01` through `phone-05` in order
3. Choose the category (Health & Fitness) and add your contact email.
4. Save.

Tablet screenshots are optional.

Why my screenshots are 1080 × 1920 and not the phone's native 1080 × 2400: ⚠ Play only accepts screenshots whose long side is at most twice the short side, and the raw emulator screenshots are slightly taller than that. If you replace them with your own, use 9:16 images.

## Step 9. Closed test (the 14-day requirement for personal accounts)

⚠ Personal developer accounts created after 13 November 2023 must run a **closed test** with at least **12 testers opted in for 14 continuous days** before applying for production. Sources disagree on what happens if the count dips below 12, so **recruit 15 to 20** and keep them opted in. The console shows exactly what it requires.

1. **Test and release → Testing → Closed testing → Create track.**
2. **Testers:** create an email list (testers need Google accounts) or a Google Group.
3. **Countries:** pick where testers are.
4. **Create release:** upload the `.aab`, use the release name and notes from [LISTING.md](LISTING.md), then save.
5. Send for review and publish the test (a first review can take a few days).
6. Copy the **opt-in link** and send it to your testers. Each tester must open the link, tap **Become a tester**, and install the app from Play Store.
7. Ask testers to open the app a few times during the 14 days, and to send feedback to you directly.

Where to find testers: friends, family, riding groups, college or work groups. Ask them to stay opted in for the full 14 days.

## Step 10. Apply for production and release

1. After the 14 days with enough testers, open the Play Console **Dashboard** and use **Apply for production**.
2. Answer the questions about your test (how you recruited testers, what feedback you got, what you changed).
3. Google reviews the application (typically a few days; ⚠ it can take longer).
4. When approved: **Production → Create new release →** add the same or a newer `.aab` → **Next → Start rollout**.
5. Google reviews the first production release. The review of the background-location declaration is usually the slowest part. Keep your email (and the Play Console inbox) open for questions.

## Step 11. After launch

- Check **Android vitals** (crashes and ANRs) weekly.
- Reply to reviews. Add the "Hundred Club" or route-badge screenshots to your marketing.
- For updates, change the code, then `eas build --platform android --profile production` again and upload the new `.aab` (versionCode rises automatically). Update `version` in `app.json` for visible versions.
- If you add anything that sends data off the phone (analytics, crash reporting, ads, cloud sync), update the privacy policy and Data safety form **before** releasing.

## Common rejections and fixes

| Reason | Fix |
|---|---|
| Background location: "no prominent disclosure" | Already handled in-app. Make sure the demo video shows the **"Location while you ride"** screen clearly. |
| Background location: "feature not clearly user-visible" | Show the notification and the ride continuing in the video. |
| Privacy policy not reachable or not matching | Use a public HTTPS link. Make sure the policy text matches Data safety. |
| Data safety mismatch | The app sends nothing, so answer "no data collected". Re-check after any new library. |
| Metadata policy (misleading claims) | Keep the description factual; the current text says speeds are estimates. Avoid words like "best" or "#1". |
| Package name conflict | The ID `com.aurocode.Ridovane` must not be used by another app. |

## Final checklist

- [ ] Developer account verified
- [ ] Privacy policy filled in and live at a public link
- [ ] Tested on a real phone: ride with the screen locked for 10+ minutes, compare distance with a known route, check battery use
- [ ] Tested **Share** to WhatsApp Status and Instagram, and **Save to phone**
- [ ] `.aab` built with EAS, keystore backed up
- [ ] Demo video uploaded (Unlisted) and linked
- [ ] All App content forms completed
- [ ] Store listing text and 5 screenshots, icon and feature graphic uploaded
- [ ] Closed test running with 15+ testers opted in for 14 days
- [ ] Applied for production

## Not covered

- **iPhone / App Store.** The app code supports iOS but I have not built or tested it there.
- **Paid apps or in-app purchases.** The app is free with no purchases.
- **Trademark checks** for "Ridovane": search USPTO, IP India and WIPO before launch (see the naming discussion).

Old files you can delete: the `screenshots/` folder and `dist/RideMeter-1.0.0.apk` still show the previous name.
