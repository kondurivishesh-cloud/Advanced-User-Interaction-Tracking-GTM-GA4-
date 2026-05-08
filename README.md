# NovaTech – Advanced User Interaction Tracking
## GTM + GA4 Integration Guide

---

## Folder Structure

```
AdvancedUserInteractionTracking/
├── index.html   ← Page structure + GTM snippet
├── style.css    ← All styling
├── script.js    ← All tracking logic (dataLayer pushes)
└── README.md    ← This guide
```

---

## Events Tracked

| Event Name      | Trigger                        | Extra Parameters                          |
|-----------------|--------------------------------|-------------------------------------------|
| `page_view`     | Page loads                     | `page_title`, `page_location`             |
| `buy_click`     | "Buy Now" button clicked       | `product_name`, `value`, `currency`       |
| `contact_click` | "Contact Us" button clicked    | `click_text`, `click_location`            |
| `form_submit`   | Form submitted (valid)         | `form_id`, `form_name`, `has_message`     |
| `scroll_50`     | User scrolls 50% down the page | `scroll_depth`, `scroll_unit`             |

---

## Step-by-Step: Connect GTM to This Site

### Step 1 – Create a GTM Account & Container

1. Go to [tagmanager.google.com](https://tagmanager.google.com)
2. Click **Create Account** → name it (e.g. "NovaTech Demo")
3. Under Container Settings:
   - Container name: `novatech-demo`
   - Target platform: **Web**
4. Click **Create** → accept the TOS
5. Copy your **Container ID** (looks like `GTM-ABC1234`)

### Step 2 – Add the GTM Snippet to index.html

In `index.html`, find both occurrences of `GTM-XXXXXXX` and replace with your real Container ID:

```html
<!-- In <head> -->
'GTM-XXXXXXX'   →   'GTM-ABC1234'

<!-- In <body> noscript -->
?id=GTM-XXXXXXX  →  ?id=GTM-ABC1234
```

---

## Step-by-Step: Create GTM Triggers

In GTM, go to **Triggers → New** for each event below.

### Trigger 1 — page_view

| Field         | Value                     |
|---------------|---------------------------|
| Trigger Type  | Custom Event              |
| Event Name    | `page_view`               |
| Fires On      | All Custom Events         |

### Trigger 2 — buy_click

| Field         | Value                     |
|---------------|---------------------------|
| Trigger Type  | Custom Event              |
| Event Name    | `buy_click`               |
| Fires On      | All Custom Events         |

> **Alternative:** Use a **Click – All Elements** trigger filtered to  
> `Click ID` equals `buyBtn`

### Trigger 3 — contact_click

| Field         | Value                     |
|---------------|---------------------------|
| Trigger Type  | Custom Event              |
| Event Name    | `contact_click`           |
| Fires On      | All Custom Events         |

### Trigger 4 — form_submit

| Field         | Value                     |
|---------------|---------------------------|
| Trigger Type  | Custom Event              |
| Event Name    | `form_submit`             |
| Fires On      | All Custom Events         |

> **Alternative:** Use a **Form Submission** trigger filtered to  
> `Form ID` equals `formSubmit`

### Trigger 5 — scroll_50

| Field         | Value                     |
|---------------|---------------------------|
| Trigger Type  | Custom Event              |
| Event Name    | `scroll_50`               |
| Fires On      | All Custom Events         |

> **Alternative:** Use GTM's built-in **Scroll Depth** trigger  
> set to 50% vertical scroll depth.

---

## Step-by-Step: Create GTM Tags (Send to GA4)

### Tag 1 — GA4 Configuration Tag (do this FIRST)

1. Tags → New → **Google Analytics: GA4 Configuration**
2. Measurement ID: paste your GA4 Measurement ID (e.g. `G-XXXXXXXXXX`)
   - Find it in GA4: Admin → Data Streams → your stream
3. Trigger: **All Pages** (built-in)
4. Save as "GA4 – Config"

### Tag 2 — GA4 Event Tag (repeat for each event)

Create one tag per event. Example for `buy_click`:

1. Tags → New → **Google Analytics: GA4 Event**
2. Configuration Tag: select "GA4 – Config" (from Tag 1)
3. Event Name: `buy_click`
4. **Event Parameters** (click "Add Row"):

   | Parameter Name | Value                     |
   |----------------|---------------------------|
   | product_name   | `{{DLV - product_name}}`  |
   | value          | `{{DLV - value}}`         |
   | currency       | `{{DLV - currency}}`      |

5. Trigger: select the `buy_click` trigger you made above
6. Save as "GA4 – buy_click"

Repeat for: `contact_click`, `form_submit`, `scroll_50`, `page_view`

---

## Step-by-Step: Create dataLayer Variables in GTM

To pass event parameters into GA4 tags, create a GTM Variable for each:

1. Variables → User-Defined Variables → New
2. Variable Type: **Data Layer Variable**
3. Data Layer Variable Name: e.g. `product_name`
4. Data Layer Version: Version 2
5. Save as `DLV - product_name`

Repeat for: `value`, `currency`, `form_id`, `form_name`, `scroll_depth`, `click_location`

---

## Step-by-Step: Verify with GTM Preview Mode

1. In GTM, click **Preview** (top right)
2. Enter your local URL (e.g. `http://127.0.0.1:5500/index.html` if using VS Code Live Server)
3. GTM Tag Assistant opens in a new tab showing your site
4. In the Tag Assistant panel:
   - Click **Buy Now** → you should see `buy_click` in the left sidebar
   - Click the event → check the **Tags Fired** tab to confirm the GA4 tag ran
   - Check **Data Layer** tab to inspect the full payload

---

## Step-by-Step: Verify in GA4 DebugView

1. In GA4: Admin → DebugView
2. Open your site (the one with GTM preview active)
3. Interact with the page
4. Events appear in DebugView within 5–10 seconds
5. Click any event to expand its parameters

---

## How to Run This Project Locally

### Option A – VS Code Live Server (recommended)
1. Open the `AdvancedUserInteractionTracking` folder in VS Code
2. Install the **Live Server** extension
3. Right-click `index.html` → **Open with Live Server**
4. Site opens at `http://127.0.0.1:5500`

### Option B – Python (no install needed on Mac/Linux)
```bash
cd AdvancedUserInteractionTracking
python3 -m http.server 8080
# Open: http://localhost:8080
```

### Option C – Node.js
```bash
npx serve .
# Open: http://localhost:3000
```

---

## Quick Debug Reference

Open DevTools Console (F12) and try these:

```javascript
// See all dataLayer pushes so far
__dl()

// Manually push a test event
dataLayer.push({ event: 'test_event', source: 'console' })

// Inspect just event names
dataLayer.map(d => d.event)
```

---

## Common Mistakes & Fixes

| Problem | Cause | Fix |
|---------|-------|-----|
| GTM Preview not connecting | Wrong URL format | Use exact URL from Live Server including port |
| Events not showing in GA4 | Config tag missing | Ensure GA4 Config tag fires on All Pages |
| dataLayer is undefined | Script order wrong | `script.js` loads after GTM snippet ✓ (already correct) |
| scroll_50 fires on page load | Short page | Add more content so page is scrollable |
| Form event fires on invalid submit | Validation skipped | Our script validates before pushing — check console warnings |
