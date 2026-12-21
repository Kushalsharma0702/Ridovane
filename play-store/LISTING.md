# Ridovane: Google Play listing, ready to paste

Everything in a code block can be copied straight into Play Console. Character limits are Google's.

## Main store listing

**App name** (max 30): 

```
Ridovane: GPS Bike Speedometer
```

**Short description** (max 80):

```
GPS bike speedometer with ride badges, achievements and private ride history.
```

**Full description** (max 4000):

```
Ridovane is a GPS speedometer for your bike rides. See your live speed on a clean dial, record every ride, and turn it into a badge you can share.

LIVE RIDE DASHBOARD
• Live GPS speed on a round dial
• Distance, average speed, top speed and ride time
• Pause, resume and finish any ride
• Keeps recording when the screen is locked (a notification shows while a ride is recording)

SHARE YOUR RIDE
• Create a ride badge sized for WhatsApp Status and Instagram Stories
• Big distance, your top speed and a tagline written for that ride
• Optional route shape drawn from your GPS track: no map, and the start and end are hidden for privacy
• Share to any app, or save the image to your gallery

ACHIEVEMENTS
• 11 achievements for distance, total kilometres, riding streaks, and early-morning or night rides
• Achievements reward distance and consistency, never speed

RIDE HISTORY
• Every finished ride saved with distance, average speed, top speed and time
• Make a badge from any past ride

PRIVATE BY DESIGN
• No account or sign-up
• No ads and no analytics
• Your rides and locations stay on your phone
• You choose what to share

BATTERY AWARE
• The screen refreshes only while a ride is recording and visible

GOOD TO KNOW
• Ridovane uses your phone's GPS, so speed and distance are estimates. It is not a calibrated vehicle speedometer, and accuracy drops in tunnels, dense areas or with a weak signal.
• Ridovane asks for location access "all the time" so a ride keeps recording when the screen is locked or you switch apps. Location is used only to record your ride and stays on your device.
• Please keep your phone securely mounted and your eyes on the road.
```

**App category:** Health & Fitness (alternative: Sports). **Type:** App. **Free or paid:** Free.

**Tags:** pick up to five that fit from Play's list, such as cycling, fitness tracker, and speedometer-type tags.

**Contact details:** email (required, shown publicly), website (optional), phone (optional).

**Privacy policy URL:** the public link to your hosted [PRIVACY.md](../PRIVACY.md) (see the guide, step 3).

## Graphics (in `graphics/`)

| Play Console slot | File | Size |
|---|---|---|
| App icon | `app-icon-512.png` | 512 × 512 |
| Feature graphic | `feature-graphic-1024x500.jpg` | 1024 × 500 |
| Phone screenshots (upload all 5, in this order) | `phone-01-live-speed.jpg` … `phone-05-private-by-design.jpg` | 1080 × 1920 |

Screenshots 1 to 4 are real screens from the app (with demo ride data) inside a phone frame. Screenshot 5 is a promotional card.

## First release

**Release name:** `1 (1.0.0)`

**Release notes** (shown to testers and users):

```
<en-US>
First release of Ridovane.
• Live GPS speed on a round dial
• Ride badges you can share to WhatsApp Status and Instagram
• 11 achievements
• Private ride history stored on your phone
</en-US>
```

## App content answers

**App access:** all functionality is available without logging in.

**Ads:** No, the app does not contain ads.

**Target audience:** choose 18 and over to avoid the extra Families policy requirements. (You can pick teen groups too; do not include under 13.)

**Content rating** (questionnaire, category "Utility, Productivity, Communication, or Other"): answer **No** to violence, sexual content, language, controlled substances, gambling, and user-generated content. Answer **No** to "shares the user's location with other users" (the app never shares location). Expect a rating of Everyone / 3+.

**News app / COVID-19 / Government / Financial features:** No to all.

**Health apps form (if shown):** the app records distance and speed only. It uses no Health Connect data and no health permissions. Choose the option closest to "activity or fitness tracking" if asked.

**Data safety form** (the app sends nothing off the device):

| Question | Answer |
|---|---|
| Does your app collect or share any of the required user data types? | **No.** Google counts data as "collected" only when it leaves the device. Ridovane stores location and rides only on the device and sends nothing anywhere. |
| Is all of the user data encrypted in transit? | Not applicable (no data is transmitted). |
| Do you provide a way for users to request data deletion? | Not applicable. Users delete rides in the app, and uninstalling removes everything. |
| Privacy policy URL | your hosted policy link |

If you later add analytics, crash reporting, cloud sync or ads, you must update this form first.

## Sensitive permission declarations

### Background location (App content, Sensitive app permissions, Location)

**Which feature needs background location?**

```
Ridovane records a bike ride: speed, distance and route. A rider starts a ride, then locks the screen or switches to another app such as music or navigation, with the phone mounted on the handlebar or in a pocket. The ride must keep recording while the app is not on screen, otherwise distance and speed stop updating and the ride is wrong or lost.
```

**Why can't this work with foreground-only location?**

```
Foreground location stops as soon as the screen locks or the app is switched away from. Since riders are not looking at the phone while riding, the recording would stop in normal use. Background location runs only while the rider has an active ride, behind a visible "Ridovane is recording your ride" notification, and stops when the ride is paused or finished.
```

**How is the user told?** An in-app disclosure ("Location while you ride") appears before the system permission prompt. It says the location is collected to measure speed, distance and route, that this continues when the app is closed or not in use, and that the data stays on the phone. The user can choose "No thanks".

**Demo video:** see the shot list in the guide, step 6.

### Foreground service (App content, Foreground service permissions)

- **Type:** Location
- **Description:** same text as the first answer above. The service starts when the user taps Start Ride and stops on Pause or Finish.
- **Video:** the same demo video.

## Store listing translations

Optional. Play can auto-translate; a Hindi (hi-IN) or other local listing helps if you mainly expect users in one country.
