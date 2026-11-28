# For My Puthi — Cloudflare Pages project

A soft-pink romantic surprise website with:
- Public love letters
- Hidden messages
- Scratch cards
- Shared bucket list
- Music player (paste a direct audio URL)
- Relationship timeline
- Password-protected admin dashboard

## 1) Create the Cloudflare D1 database

In Cloudflare Dashboard:
1. Go to **Workers & Pages → D1 SQL Database**.
2. Create a database named `puthi-surprise`.
3. Open its **Console** and run the contents of `schema.sql`.

Or with Wrangler:
```bash
npx wrangler d1 create puthi-surprise
npx wrangler d1 execute puthi-surprise --remote --file=./schema.sql
```

## 2) Connect the database

Open `wrangler.toml` and replace `REPLACE_WITH_YOUR_D1_DATABASE_ID` with your database ID.

## 3) Set the admin password

In Cloudflare Dashboard:
1. Open **Workers & Pages → your Pages project → Settings → Variables and Secrets**.
2. Add an encrypted secret named `ADMIN_PASSWORD`.
3. Choose a strong password. This is the password for `/admin.html`.

You can also add a secret named `SITE_TITLE` if desired, but it is optional.

## 4) Deploy to Cloudflare Pages

The easiest method:
1. Upload this project to a GitHub repository.
2. In Cloudflare, create a Pages project connected to that repository.
3. Framework preset: **None**.
4. Build command: leave empty.
5. Build output directory: `public`.
6. Deploy.

The `functions/` directory and `wrangler.toml` must remain at the project root (not inside `public`).

For a direct upload, use Wrangler from this project:
```bash
npm install -g wrangler
npx wrangler pages project create puthi-surprise
npx wrangler pages deploy public
```
For Functions + D1, Git integration is the recommended deployment route. If using Wrangler deploy, deploy from the project root with the Pages project setup and confirm the Functions directory is included.

## 5) Add your first content

Visit `https://YOUR-SITE.pages.dev/admin.html`, enter your admin password, and add letters, hidden notes, scratch-card messages, bucket-list items, timeline events and a music URL.

## Important notes
- The admin password is checked on the server. Content is stored in D1, so Puthi can see published updates from her own device.
- Do not put private or sensitive information in public letters.
- For the music player, use a direct audio file URL (for example an MP3 URL you own or have permission to use). Streaming-site page URLs usually will not play in an HTML audio player.
- This starter does not upload audio or photos. Add publicly accessible image/audio URLs that you own or have permission to use.
- Change the sample wording and dates from the admin dashboard before sharing.
 