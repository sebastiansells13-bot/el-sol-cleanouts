# Editing the El Sol website

You can update the site's text without touching any code.

## 1. Log in

1. Go to <https://app.pagescms.org/edit/sebastiansells13-bot/el-sol-cleanouts>
2. Sign in with your GitHub account. Your web developer has to add you to the repository first.

## 2. What you can edit

- **Business Info:** business name, phone, email, hours, service area, social links.
  Phone, email and hours only appear on the site once you fill them in. Turn on
  **Accepts Text Messages** to add a "Text" button next to the phone number, and fill in
  **WhatsApp Number** to add a WhatsApp button. Add your **Google Business Profile** link
  under Social Links once it's set up.
- **Home Page → Trust Points:** the short facts under the main buttons. Only add things
  that are true and you can back up. Add "Licensed & insured" or "Free estimates" only
  once they are.
- **Home Page:** the big headline, intro, the "How it works" steps, and the banner
  at the bottom of each page.
- **Services:** the four service types. Each has an optional short label (like "House" or
  "Storage units", used in the footer, home page cards and lists; blank uses the full name),
  a short summary (home page card), a
  full description and bullet points (Services page), and an icon.
- **About Page:** your intro, story, and the three "What you can count on" points.
- **FAQ:** add, edit, reorder or remove questions.
- **Service Pages:** the Estate, House, Business, Industrial and Storage Unit
  Cleanouts pages: headline, intro, sections, bullet points and questions. Spanish versions are under **Service
  Pages (Español)**. Don't change a page's **Page Key** or **Web Address** once it's live.
  Changing the address breaks links people have saved. Each page can also list **What to
  Send for an Estimate**, a one-line **Estimate Box Text**, and a **Related Page Key**
  (e.g. `storage` on the estate page) to link the two.
- **Business Info → Communities Served:** the towns listed on the Service Area page. Keep
  it to places you really take jobs.
- **Reviews:** paste real reviews exactly as the customer wrote them (from Google, a text,
  etc.), and pick the language they wrote in. A review appears only after you check
  **Customer Agreed in Writing**. Rules: post genuine reviews, good or bad; never offer
  anything in exchange for one; no reviews from staff or family; don't change the
  wording; and get the customer's written OK to show it with their name. The "What
  customers say" section appears once at least one review is checked.
- **Job Photos:** before/after or finished-job photos. The "Recent jobs" section on the
  home page appears once you add the first photo. Only use photos of your own jobs, and
  ask the customer first. Fill in the photo description, which is read aloud to visitors
  who can't see the image.
- **Crew:** optional. Add team members with a photo and short bio, and they appear on
  the About page.
- **News Posts:** announcements and finished jobs. Add a title, date, short description,
  optional cover photo, and the text.

### English and Spanish

The site has an English version and a Spanish version (`/es/`). Visitors switch with the
**Español / English** button in the menu.

- Sections marked **(Español)**, like **Home Page (Español)**, **Services (Español)**,
  **About Page (Español)** and **FAQ (Español)**, hold the Spanish text. When you change
  something in English, make the same change in the Spanish section, or the two
  versions will drift apart.
- In **Business Info**, the fields marked "(Spanish)" are the Spanish tagline, service
  area and hours. Phone, email and social links are shared by both versions.
- **News Posts (Español)** holds Spanish posts. To link a post with its translation, give
  both the same **Translation Key** (for example `launch`). The language button then
  jumps between them.
- The Spanish pages have Spanish web addresses (`/es/servicios/`, `/es/contacto/` and
  so on). Ask your developer if you want one changed.
- Nothing is translated automatically. Whatever you type is what visitors see.

The **Formspree Form ID** field turns on the estimate request form on the Contact page.
Leave it for your developer to set up.
Until it's set, the Contact page shows a short "coming soon" note. Once you add a phone
number or email in Business Info, that note shows them too.

## 3. Making a change

1. Click the section you want to edit
2. Change the fields (required ones are marked)
3. Click **Save**

The site rebuilds automatically. Changes show up in 1–3 minutes. Refresh the page if you
don't see them right away.

## 4. Photos

- Use the upload button in an image field instead of pasting a link
- Photos under about 500KB upload fastest. The site shrinks them further when it publishes.
- Wide (landscape) photos work best for news post covers
- Only post photos you took or have permission to use, and get the customer's OK
  before posting photos of their property

## 5. Getting help

If something looks wrong after saving, contact your developer rather than editing files
directly on GitHub.

## 6. Privacy notice

The site has a privacy notice (linked in the footer and under the estimate form). It
describes exactly what the site does today: the estimate form is processed by Formspree,
and the site has no ads, analytics or cookies. If you ever want to add something like
Google Analytics, a chat widget or an embedded map, ask your developer. The notice has to
be updated first.
