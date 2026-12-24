# Justeena & Jobin — Wedding Invitation

## Files
- `index.html` — page structure and invitation text
- `styles.css` — responsive burgundy, gold and ivory design
- `script.js` — opening sequence, heart reveal, countdown, calendar actions, wishes and lightweight effects
- `assets/church.webp` — the church photograph supplied for this invitation

## Deploy free with Netlify (phone-friendly)
1. Extract this ZIP.
2. Open Netlify and sign in.
3. Choose **Add new site → Deploy manually**.
4. Upload the extracted `justeena-jobin-wedding` folder (or drag the folder contents into the deploy area).
5. Netlify will provide a free `*.netlify.app` address. You can change the site name in **Site configuration → Site details → Change site name**.

Keep `index.html`, `styles.css`, `script.js`, and the `assets` folder together. Do not upload only the HTML file.

## Guest wishes: important limitation
The included guestbook saves wishes in the visitor's browser using localStorage. It is not shared between visitors or devices. For a public, shared guestbook, connect a database such as Supabase:
1. Create a Supabase project.
2. Create a `wishes` table with columns: `id` (uuid primary key, default `gen_random_uuid()`), `name` (text), `message` (text), and `created_at` (timestamptz, default `now()`).
3. Enable Row Level Security. Add a SELECT policy for public reads and an INSERT policy for public inserts, with sensible length checks and spam protection.
4. Add your Supabase project URL and anon key to a client integration in `script.js`, then replace the localStorage read/write logic with Supabase queries. Never put a service-role key in frontend code.

The shared guestbook is deliberately not claimed as enabled because it requires your own Supabase project credentials and database policies.

## Music
The music control generates a soft, simple ambient note sequence after a visitor taps it. It does not autoplay and does not require an external copyrighted music track. To use a real instrumental track, add a properly licensed audio file and wire it to an audio element.
