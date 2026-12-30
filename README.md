# An Abundance of Caution

**[Play it here](https://abundance-of-caution.vercel.app)**

A very dry game about security incidents. **The Family:** pass the phone around, answer five scams each, and find out who should not be on the internet. **The Shop, The Consultants, The Council:** survive one working day each. Being careless and locking everything down both lose; six sensible choices out of eight wins.

| Command | What it does |
|---|---|
| `npm install` | First-time setup |
| `npm run dev` | Play it on this computer |
| `npm run phone` | Also open it to phones on the same Wi-Fi (use the "Network" address it prints) |
| `npm test` | Play the whole game automatically, using your installed Chrome |
| `npm run build` | Make the files for the web in `dist/` |

**Change the jokes:** edit `src/family.json` or `src/work.json`. In `work.json`, each scene has one `safe`, one `lax` and one `strict` choice. In `family.json`: Each scam needs exactly one choice marked `"safe": true`. `{parent}`, `{kid}` and `{helper}` change to suit the player.

**Art:** `art/` holds the pictures. `art/source/` holds the Blender (Python) scripts that made them.

**Privacy:** no server, accounts, cookies or tracking. The game in progress is kept in the browser tab only.

**Live site:** https://abundance-of-caution.vercel.app

**Deploy:** pushing to GitHub does not update the live site. After `npm test`, publish with the Vercel CLI (`vercel login` once):

```sh
VITE_SITE_URL=https://abundance-of-caution.vercel.app/ npm run build
cd dist && vercel deploy --prod --yes --project abundance-of-caution
```
