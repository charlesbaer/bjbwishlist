# Holiday Wish Lists

A static page on GitHub Pages. Purchases are saved in a Google Sheet through a small
Apps Script web app. It costs $0 to run.

Two lists share one engine, one Apps Script deployment and one Google Sheet:

| List | Page | Settings and gifts | Sheet tab |
|---|---|---|---|
| BJB's Wish List | `/` | `index.html` | Purchases |
| SMB's Wish List | `/smb/` | `smb/index.html` | SMB Purchases |

The shared logic (loading, marking, undo, artwork) is in `assets/wishlist.js`.

```
Browser ──GET (every 30s)──▶ Apps Script web app ──▶ Google Sheet "Purchases" tab
        ──POST mark/undo──▶   (lock + duplicate check)
```

- **No double purchases.** The script holds a lock and refuses to mark an item that's
  already marked, so the second person who clicks sees "Someone already marked this one."
- **Emails stay private.** Browsers only get masked emails (`al•••@example.com`).
  The full email is only in your Sheet.
- **Undo.** Only the browser that marked an item can undo it, using a token it saved when
  it marked the item. You can fix anything else by editing or deleting the row in the Sheet.
- **Junk protection.** The script only accepts well-formed item ids and stops accepting new
  rows after 300. The page ignores ids that aren't in its list.

## 1. Create the backend (about 10 minutes)

1. Open the Google Sheet **BJB Wish List storage**.
2. Open **Extensions → Apps Script**. Delete the starter code, paste in
   [`apps-script/Code.gs`](apps-script/Code.gs), and save.
3. Click **Deploy → New deployment**. Click the gear icon, choose **Web app**, and set:
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Click **Deploy** and approve the permissions prompt. Google warns that the app isn't
   verified because it's your own script: click **Advanced → Go to … (unsafe)**.
5. Copy the **Web app URL**. It ends in `/exec`.
6. Optional check: open that URL in a browser. You should see
   `{"ok":true,"purchases":{}}`, and a **Purchases** tab appears in the Sheet.

> If you change `Code.gs` later, use **Deploy → Manage deployments → Edit → Version: New version**.
> That keeps the same URL. A *new deployment* gets a new URL.

## 2. Point the pages at it

In [`assets/wishlist.js`](assets/wishlist.js), set:

```js
const API_URL = 'https://script.google.com/macros/s/XXXX/exec';
```

## 3. Publish on GitHub Pages

This repo is public, so Pages is free.

1. Go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
2. Merge to `main`. The workflow `.github/workflows/pages.yml` publishes the pages
   and `assets/`, but not the Apps Script source. You can also run it by hand from the **Actions** tab.
3. The lists appear at `https://charlesbaer.github.io/bjbwishlist/` and `…/bjbwishlist/smb/`.

## Adding or changing gifts

Edit the `items` list in that list's page (`index.html` or `smb/index.html`) and nothing
else. Merge to `main` and the site updates within a minute. The script never needs
redeploying for gift changes.

- Each `id` must be unique within its list and use lowercase letters, digits and dashes.
- Don't rename an `id` after someone has marked that item purchased. The purchase is
  stored under the id, so renaming it would make the gift look unbought.
- `art` picks a drawing from `ART` in `assets/wishlist.js`, for example `gift`, `ornament`,
  `airpods`, `hoody`, `camera`, `blanket`, `insoles`, `pants` or `hoodie2`. Without one, the
  card shows a wrapped present.

## Adding another list

1. Copy `smb/` to a new folder and change `list`, the title and the theme.
2. Add the list and its Sheet tab name to `LISTS` in `apps-script/Code.gs`, then redeploy
   the script: Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy.
3. Add the folder to the `paths` and `cp` lines in `.github/workflows/pages.yml`.

## Shutting it down in January

- Turn off Pages in **Settings → Pages**, or delete the repo.
- Archive the Apps Script deployment: **Deploy → Manage deployments → Archive**.
- Keep or delete the Sheet.
