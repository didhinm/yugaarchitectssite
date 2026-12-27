# Content guide: projects, hero images and publishing

How to add and update content on yugaarchitects.in without touching the design code.

---

## 1. How publishing works

All work happens on `main`. The live site changes only when you **tag a release**.

| Action | Goes live? |
|---|---|
| Push commits to `main` | **No.** Commit freely |
| Push a release tag, e.g. `v1.2.0-2027-01-15` | **Yes.** That version deploys to https://yugaarchitects.in in about a minute |

**Tag names** are the version number followed by the release date: `vMAJOR.MINOR.PATCH-YYYY-MM-DD`. Raise the version from the last release:

- **PATCH** (`v1.1.0` → `v1.1.1`): small fixes, such as a typo or a swapped photo
- **MINOR** (`v1.1.1` → `v1.2.0`): new content, such as a project or a new section
- **MAJOR** (`v1.2.0` → `v2.0.0`): a redesign

**Preview locally (full site):**

```bash
npm run dev:site
```

Then open http://localhost:4321.

**Check before publishing:**

```bash
npm run check
npm run build
```

Both must finish with no errors.

**Publish a release:** commit your work on `main`, find the last version, then tag the new one with today's date:

```bash
git checkout main
git push
git fetch --tags
git tag --sort=-v:refname
git tag -a v1.2.0-2027-01-15 -m "Add the Laterite House project"
git push origin v1.2.0-2027-01-15
```

Watch it under GitHub repo → **Actions** → "Deploy to GitHub Pages". If the tag name is wrong or the commit isn't on `main`, the run stops with a message and the live site stays as it was. Never move or reuse a tag; make a new one.

**Roll back to a previous release:** GitHub repo → **Actions** → "Deploy to GitHub Pages" → **Run workflow** → open the **Tags** tab and pick the older release → **Run workflow**. The site switches back in about a minute. To go forward again, run it on the newer tag or publish a new release.

> `LAUNCHED` in `site-mode.mjs` must stay `true`. Setting it to `false` and publishing brings back the "Unearthing soon" holding page on every URL.

---

## 2. Add a new project

1. **Copy the template folder** `templates/project/` to `src/content/projects/<slug>/`.
   The slug is the web address: lowercase words joined by hyphens, e.g. `laterite-house` → `/projects/laterite-house/`.
2. **Add the photos** to `src/content/projects/<slug>/images/` and delete the `README.txt` there.
3. **Fill in `index.md`.** Every field is explained in the template. The essentials:
   - `title`, `slug` (same as the folder name), `type`, `typeLabel`, `location`, `status`, `order`
   - `cover` + `coverAlt`: the main photo and its description
   - `lead`: the opening paragraph
   - `gallery`: the other photos, in order, each with a description and a layout (`full`, `pair` or `inset`)
   - the write-up below the second `---` line
4. **Preview** with `npm run dev:site` and open `/projects/<slug>/`.
5. **Commit on `main`**, then **publish** when it's ready (section 1).

**Choosing layouts**
- Landscape photo → `full`
- Two portrait photos → both `pair`, one after the other. They sit side by side, uncropped if they are the same shape, otherwise cropped to 4:5.
- A single portrait photo → `inset`. It's automatically sized to fit the screen.

**Photo checklist**
- At least 2000 px on the long side (2400 px or more is ideal)
- No house numbers, name plates or identifiable people unless the client has agreed
- Every photo has a description (`alt`) of what the space is, e.g. "Verandah with built-in stone benches". Avoid "image of…".

---

## 3. Update an existing project

All project files live in `src/content/projects/<slug>/`:

| To change… | Edit |
|---|---|
| Text, facts, write-up | `index.md` |
| Swap a photo | Replace the file in `images/` with the same name, or update the file name in `index.md` |
| Add a gallery photo | Add the file to `images/`, then add a line under `gallery:` in `index.md` |
| Reorder projects | Change `order:` (1 = first) |
| Change the status | `status: completed`, `ongoing` or `unbuilt` (also sets the filter on the Projects page) |
| Hide a project | `draft: true` |
| Remove a project | Delete its folder |
| Change the grid crop | `coverFocus: "left% top%"`, e.g. `"30% 50%"` shifts the crop to the left |

If you rename a project's `slug`, rename its folder to match. Its web address changes too.

---

## 4. Update the home page hero slideshow

Hero photos live in **`src/assets/hero/`**. Every image in that folder appears in the slideshow automatically.

**Add or replace hero images**
1. Put the images in `src/assets/hero/`, named so they sort in the order you want:
   ```
   01-facade.jpg
   02-pool-deck.jpg
   03-brick-entrance.webp
   04-skylight-atrium.webp
   ```
2. Add a description for each one in **`src/data/hero.ts`**, inside `heroDetails`. Copy this template for each image:
   ```ts
   '05-new-photo.jpg': {
     alt: 'Describe what the photo shows',
   },
   ```
   The name in quotes must match the file name exactly.
3. To remove an image, delete the file and its entry in `heroDetails`.

**Timing:** in `src/data/hero.ts`, `heroSettings`:
```ts
intervalSeconds: 3,   // seconds each slide stays up
fadeMs: 1000,         // cross-fade length in milliseconds
```

**How photos are arranged:** the hero runs edge to edge and shows each photo whole, so cut landscape photos to a 3:2 shape (e.g. 2400 × 1600 px) before adding them, keeping the logo in; other shapes leave white space. Two upright photos cut to 3:4 fill a slide together: give them the same number with a letter (`12a-…`, `12b-…`). Keep slide 01 a single photo so the page loads fast.

**Phones:** the hero is a tall 3:4 frame showing one photo at a time. For each landscape photo, add a 3:4 cut (e.g. 1350 × 1800 px) with the same filename in `src/assets/hero/phone/`, framed on the building with the logo whole. Without one, the wide photo is cropped to its centre.

---

## 5. Other content

| What | Where |
|---|---|
| Founder portrait | Drop one image into `src/assets/founder/` (4:5 portrait works best). The Founder page and home teaser pick it up automatically. |
| Founder bio | `src/pages/founder.astro` (text) and `src/data/founder.ts` (role, summary, credentials) |
| Phone, email, address, hours, Instagram | `src/data/site.ts` |
| Services and process text | `src/data/site.ts` (`services`, `process`) |
| Studio / About text | `src/pages/studio.astro` |
| Contact form options (project types, timelines) | `src/data/site.ts` (`form`) |
