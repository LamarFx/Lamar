# Lamar's portfolio

Plain HTML, CSS and JavaScript. There is nothing to install or build: open `index.html` in a browser to see it.

| What | Where |
|---|---|
| Home page | `index.html` |
| Project pages | `projects/` |
| Colours, fonts and layout | `css/style.css` (colours are at the top) |
| Menu, theme, motion, contact form | `js/main.js` |
| 3D objects | `js/src/scene.js` (source) and `js/scene.js` (the copy the site loads) |
| Photos, screenshots, illustrations | `assets/images/` |

The header and footer are repeated in every page, so change them in all five files.

## Common changes

**Add a project screenshot.** Put the image in `assets/images/` (about 1600 x 1000, WebP or JPG, under 300 KB). Replace the illustration's file name in `index.html` and in that project's page, and update `width`, `height` and `alt`.

**Add the GSSM-ITC status or website.** Search for `EDIT` in `index.html` and `projects/gssm-itc.html`.

**Show that you are available.** Search for `OPTIONAL` in `index.html` and remove the comment marks around that line.

**Add a project.** Copy a file in `projects/`, then copy one `<article class="project">` block in `index.html` and link it to the new file.

## Contact details and form

The form opens WhatsApp or the visitor's email app with the message filled in, and they press send. No account is needed.

The WhatsApp number and email are at the top of `js/main.js`. They also appear as links in the HTML, so search every page for `233559673990` and `dataport2026` when you change them.

## Publish changes

The site is live at https://lamarfx.github.io/Lamar/, from the `main` branch of the `LamarFx/Lamar` repository.

1. In the repository, open the folder that holds the file you changed.
2. Choose **Add file > Upload files** and drag in the new version.
3. Commit. The site updates in a minute or two.

If you move to your own domain, replace `https://lamarfx.github.io/Lamar/` in `index.html` and in each file in `projects/`.

## Change the 3D objects

Edit `js/src/scene.js`, then rebuild the copy the site loads. This needs [Node.js](https://nodejs.org). From this folder:

```
npm install --no-save three esbuild
npx esbuild js/src/scene.js --bundle --minify --format=iife --target=es2022 --outfile=js/scene.js
```

Do not upload the `node_modules` folder this creates. Nothing else on the site needs a build.

## Credits

Archivo is used under the SIL Open Font License (licence in `assets/fonts/`). Three.js is used under the MIT License.
