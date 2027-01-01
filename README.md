# Review Exact Copies · Telegram Web A

Catch the same photo twice in an album before sending it. Select a JPEG or PNG and a renamed copy, then choose **Review** in the attachment preview. Tap either file to inspect its dimensions, size and format. **Cancel** keeps both. **Remove copy** drops only the later selection from this draft. The original files stay on the device.

This is a proposed feature for Web A 13.0.9, based on [Ajaxy/telegram-tt at 5ccf8da8](https://github.com/Ajaxy/telegram-tt/tree/5ccf8da8192c3013ef64609d4624dc94b33a3c6a). The upstream build in `dist/` predates the feature. Run from source using the [local setup](#local-setup) and [dev server](#dev-mode) below.

### How it works

- [Attachment preview](src/components/middle/composer/AttachmentModal.tsx) opens the [review sheet](src/components/middle/composer/AttachmentCopyReview.tsx) for new photo drafts. It uses the existing draft update and URL cleanup path.
- [Local comparison](src/components/middle/composer/helpers/findExactPhotoCopy.ts) groups original files by size and checks equal-size candidates byte for byte in 256 KiB chunks. It performs no uploads. A changed draft invalidates its previous result.
- Review one pair at a time. The scan skips edited photos, spoilers, files sent as documents and unreadable files. Re-encoded or visually similar photos only match if their bytes are identical.

### Verification

Run `npm test -- findExactPhotoCopy` for the [focused tests](src/components/middle/composer/helpers/findExactPhotoCopy.test.ts). For a manual check, attach three distinct photos plus a renamed copy of the first. Cancel once, verify all four remain, then review and remove the copy. The first three should remain in order. Attach two different photos with the same filename to verify that names alone never trigger a match.

The submission video places the working Web A dialogs inside a phone frame. The opening selection screen and camera transitions are presentation elements. [GPL-3.0-or-later](LICENSE).

---

# Telegram Web A

This project won the first prize 🥇 at [Telegram Lightweight Client Contest](https://contest.com/javascript-web-3) and now is an official Telegram client available to anyone at [web.telegram.org/a](https://web.telegram.org/a).

According to the original contest rules, it has nearly zero dependencies and is fully based on its own [Teact](https://github.com/Ajaxy/teact) framework (which re-implements React paradigm). It also uses a custom version of [GramJS](https://github.com/gram-js/gramjs) as an MTProto implementation.

The project incorporates lots of technologically advanced features, modern Web APIs and techniques: WebSockets, Web Workers and WebAssembly, multi-level caching and PWA, voice recording and media streaming, cryptography and raw binary data operations, optimistic and progressive interfaces, complicated CSS/Canvas/SVG animations, reactive data streams, and so much more.

Feel free to explore, provide feedback and contribute.

## Local setup

```sh
mv .env.example .env

npm i
```

Obtain API ID and API hash on [my.telegram.org](https://my.telegram.org) and populate the `.env` file.

## Dev mode

```sh
npm run dev
```

### Invoking API from console

Start your dev server and locate GramJS worker in the console context.

All constructors and functions available in global `GramJs` variable.

Run `npm run gramjs:tl full` to get access to all available Telegram methods.

Example usage:
``` javascript
await invoke(new GramJs.help.GetAppConfig())
```

### Dependencies
* [GramJS](https://github.com/gram-js/gramjs) ([MIT License](https://github.com/gram-js/gramjs/blob/master/LICENSE))
* [fflate](https://github.com/101arrowz/fflate) ([MIT License](https://github.com/101arrowz/fflate/blob/master/LICENSE))
* [cryptography](https://github.com/spalt08/cryptography) ([Apache License 2.0](https://github.com/spalt08/cryptography/blob/master/LICENSE))
* [emoji-data](https://github.com/iamcal/emoji-data) ([MIT License](https://github.com/iamcal/emoji-data/blob/master/LICENSE))
* [twemoji-parser](https://github.com/jdecked/twemoji-parser) ([MIT License](https://github.com/jdecked/twemoji-parser/blob/master/LICENSE.md))
* [tlottie](https://github.com/dkaraush/tlottie) ([MIT License](https://github.com/dkaraush/tlottie/))
* [tinyasr](https://github.com/dkaraush/tinyasr) ([GPL-3.0-or-later](https://github.com/dkaraush/tinyasr/blob/main/LICENSE))
* [tinylid](https://github.com/dkaraush/tinylid)
* [opus-recorder](https://github.com/chris-rudmin/opus-recorder) ([Various Licenses](https://github.com/chris-rudmin/opus-recorder/blob/master/LICENSE.md))
* [qr-code-styling](https://github.com/kozakdenys/qr-code-styling) ([MIT License](https://github.com/kozakdenys/qr-code-styling/blob/master/LICENSE))
* [music-metadata](https://github.com/Borewit/music-metadata) ([MIT License](https://github.com/Borewit/music-metadata/blob/master/LICENSE.txt))
* [Tiptap](https://github.com/ueberdosis/tiptap) ([MIT License](https://github.com/ueberdosis/tiptap/blob/main/LICENSE.md))
* [marked](https://github.com/markedjs/marked) ([MIT License](https://github.com/markedjs/marked/blob/master/LICENSE.md))
* [lowlight](https://github.com/wooorm/lowlight) ([MIT License](https://github.com/wooorm/lowlight/blob/main/license))
* [idb-keyval](https://github.com/jakearchibald/idb-keyval) ([Apache License 2.0](https://github.com/jakearchibald/idb-keyval/blob/main/LICENCE))
* [fastText](https://github.com/facebookresearch/fastText) ([MIT License](https://github.com/facebookresearch/fastText/blob/main/LICENSE)) and its [language identification model](https://fasttext.cc/docs/en/language-identification.html) ([CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/))
* fastblur

## Bug reports and Suggestions
If you find an issue with this app, let Telegram know using the [Suggestions Platform](https://bugs.telegram.org/c/4002).
