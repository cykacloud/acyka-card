<div align="center">

<img src="assets/banner.svg" width="100%" alt="Acyka card: what you are watching, on your README" />

**What you are watching on Acyka, as a picture.**

It goes wherever a picture goes: a GitHub profile, a forum, a site of your own.

[**acyka.dev**](https://acyka.dev) · [make yours](https://acyka.dev/en/card) · [Acyka](https://acyka.cc)

</div>

<p align="center"><img src="assets/card.svg" width="480" alt="An example: himmel is watching Frieren right now" /></p>
<p align="center"><img src="assets/badge.svg" alt="The same as a line" /></p>

## Put it on your page

Change `NICKNAME` to yours on [acyka.cc](https://acyka.cc):

```markdown
[![What I am watching](https://card.acyka.dev/NICKNAME.svg)](https://acyka.cc/@NICKNAME)
```

| Address | What it is |
|---|---|
| `card.acyka.dev/NICKNAME.svg` | the card |
| `card.acyka.dev/badge/NICKNAME.svg` | one line, as tall as a badge |
| `?lang=ru` | the same in Russian |

While something plays the card says so and its bars move. Otherwise it shows the newest
anime on your list of what you watch. It is redrawn once a minute at most, and GitHub may
hold a picture a little longer.

## What it shows of you

Only what a stranger sees on your profile. If you hide your activity or your lists in the
settings of Acyka, the card does not have them either: it asks the public API with no
sign-in, and the API answers `null`. There is nothing to turn off here.

## Run your own

```bash
bun install
bun start        # http://localhost:3000/NICKNAME.svg
```

or

```bash
docker build -t acyka-card . && docker run -p 3000:3000 acyka-card
```

It needs no keys. With `ACYKA_ID` and `ACYKA_SECRET` of an application from the
[console](https://console.acyka.dev/new) it may ask 300 times a minute instead of 60.

## How it is made

| File | |
|---|---|
| [`src/who.ts`](src/who.ts) | the one question to the API: who it is, what plays, what is on the list |
| [`src/draw.ts`](src/draw.ts) | the SVG, with no library: a server cannot measure text, so the widths of the letters are in a table |
| [`src/pictures.ts`](src/pictures.ts) | the poster, made small and put inside: an SVG in an `<img>` may not load anything |
| [`src/keep.ts`](src/keep.ts) | the memory, so a popular README asks once a minute and not once a visitor |

A name comes from somebody else, so every letter of it is escaped before it is drawn, and
the answer has a `Content-Security-Policy` that runs nothing.

`bun test` checks all of that. The letters are [Onest](https://github.com/googlefonts/onest), under the SIL Open Font License.

## Others like it

| | |
|---|---|
| [acyka-telegram-starter](https://github.com/cykacloud/acyka-telegram-starter) | A Telegram bot, TypeScript |
| [acyka-discord-starter](https://github.com/cykacloud/acyka-discord-starter) | A Discord bot, TypeScript |
| [acyka-web-starter](https://github.com/cykacloud/acyka-web-starter) | A page with no server, TypeScript |
| [acyka-terminal](https://github.com/cykacloud/acyka-terminal) | A command line, Python |
| [acyka-apple-login](https://github.com/cykacloud/acyka-apple-login) | Signing in on iPhone, iPad and Mac, Swift |
| [acyka-android-login](https://github.com/cykacloud/acyka-android-login) | Signing in on Android, Kotlin |
| [acyka-sdk](https://github.com/cykacloud/acyka-sdk) | The API itself in six languages |

MIT. Take it, rename it, and make it yours.
