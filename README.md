# Lamar's portfolio

Plain HTML, CSS and JavaScript. There is nothing to install or build: open `index.html` in a browser to see it.

| What | Where |
|---|---|
| Home page | `index.html` |
| Project pages | `projects/` |
| Colours, fonts and layout | `css/style.css` (colours are at the top) |
| Menu, theme, contact form | `js/main.js` |
| Photos, screenshots, illustrations | `assets/images/` |

The header and footer are repeated in every page, so change them in all five files.

## Common changes

**Add a project screenshot.** Put the image in `assets/images/` (about 1600 x 1000, WebP or JPG, under 300 KB). Replace the illustration's file name in `index.html` and in that project's page, and update `width`, `height` and `alt`.

**Add the GSSM-ITC status or website.** Search for `EDIT` in `index.html` and `projects/gssm-itc.html`.

**Show that you are available.** Search for `OPTIONAL` in `index.html` and remove the comment marks around that line.

**Add a project.** Copy a file in `projects/`, then copy one `<article class="project">` block in `index.html` and link it to the new file.

## Contact form

The form opens the visitor's email app with their message filled in. It needs no account, but the visitor has to press send.

To receive messages directly:

1. Create a free form at https://formspree.io.
2. In `index.html`, paste its address into `data-endpoint` on the contact form.
3. Send yourself a test message from the live site.

The button, confirmation and error messages change automatically.

## Publish changes

The site is live at https://lamarfx.github.io/Lamar/, from the `main` branch of the `LamarFx/Lamar` repository.

1. In the repository, open the folder that holds the file you changed.
2. Choose **Add file > Upload files** and drag in the new version.
3. Commit. The site updates in a minute or two.

If you move to your own domain, replace `https://lamarfx.github.io/Lamar/` in `index.html` and in each file in `projects/`.

## Fonts

Bricolage Grotesque and Instrument Sans are used under the SIL Open Font License. The licences are in `assets/fonts/`.
