# workcat.js

A pixel cat for your website. It walks, sits and naps along the bottom of the page.

![Five pixel cats: black, orange tabby, calico, tuxedo and a sleeping grey tabby](cats.png)

**[Design your cat and copy the code](https://workcat.app/en/website-cat/)**

## Add it

1. Download [`workcat.js`](workcat.js) and upload it next to your page.
2. Paste this just before `</body>`:

```html
<script src="workcat.js"></script>
```

It is one file (8 KB gzipped) with no dependencies, and it makes no network requests of its own. It works wherever you can add a script tag to your HTML.

### Without uploading a file

Paste this line instead:

```html
<script src="https://cdn.jsdelivr.net/gh/edgethink00/workcat.js@1.0.0/workcat.js"></script>
```

This loads the file from [jsDelivr](https://www.jsdelivr.com/), a free public CDN, so your visitors' browsers connect to jsDelivr and it can see their IP addresses. If you'd rather not have that, upload the file yourself as above. The line is fixed to version 1.0.0, so the cat won't change until you change the number.

## Options

Add any of these to either script tag:

| Attribute | Values | Default |
|---|---|---|
| `data-fur` | a color like `#a3a199` | `#eba65c` |
| `data-marking` | `solid`, `tabby`, `tuxedo`, `calico`, `points` | `tabby` |
| `data-mark` | a color for the markings | picked to suit the coat |
| `data-eyes` | `dark`, `green`, `amber`, `blue` | `dark` |
| `data-extra` | `none`, `bow`, `scarf`, `bell`, `crown` | `none` |
| `data-extra-color` | a color for the accessory | `#c9483f` |
| `data-size` | `64`, `96`, `128` (pixels) | `64` |
| `data-wander` | `off` keeps the cat in one place | on |
| `data-hide-label` | text for the hide button, for sites not in English | `Hide the cat` |

```html
<script src="workcat.js" data-fur="#33332f" data-marking="solid" data-eyes="amber" data-extra="bell"></script>
```

## How it treats your visitors

- The cat looks for a spot without buttons or links. If there isn't one, it turns see-through. Clicks on the cat still reach your page. While you scroll, it can pass in front of text, as anything fixed to the bottom of the window does.
- It disappears during full-screen video, when it would cover the box someone is typing in, and in print.
- Clicking the cat shows a small × that hides it. The × can also be reached with the Tab key. The choice is kept in `localStorage` as `workcat-hidden`, only on your site.
- If the visitor's device is set to reduce motion, the cat sits still.
- No cookies, no analytics.

To give visitors a switch of their own, add this attribute to any button:

```html
<button type="button" data-workcat-toggle>Cat on / off</button>
```

From your own scripts: `Workcat.show()`, `Workcat.hide()`, `Workcat.toggle()`, and `Workcat.set({ fur: "#a3a199", marking: "tuxedo" })`.

If your site has a Content Security Policy, allowing the script file itself is enough. For the jsDelivr line, that means adding `https://cdn.jsdelivr.net` to `script-src`. The cat adds no `<style>` tags.

## Examples

Open the pages in [`examples`](examples): a nearly empty page, a long article and a small personal site.

## License

The code is [MIT](LICENSE). The cat drawings are free to show on any website, personal or commercial, as part of this script: see [ART-LICENSE.md](ART-LICENSE.md). You don't have to credit anyone. If you'd like to:

```html
<p>Cat by <a href="https://workcat.app/en/website-cat/">Workcat</a></p>
```

Made by the people behind [Workcat](https://workcat.app/en/), a desktop cat for Mac and Windows. Built with help from AI coding tools.

## Build from source

With Node.js and npm, run `node scripts/build-web-cat.mjs workcat.js` from the repository root.
