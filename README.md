<p align="center"><img src="assets/icon.svg" width="112" alt="Pluck icon" /></p>

<h1 align="center">Pluck</h1>

<p align="center">
  Paste a link, take the video, its sound, its words or its cover.<br />
  A very small Mac app around <a href="https://github.com/yt-dlp/yt-dlp">yt-dlp</a>, written in <a href="https://github.com/anomalyco/blood">Blood</a>.
</p>

<p align="center">
  <a href="https://pluck.srlgpta.xyz"><b>Website</b></a> ·
  <a href="https://github.com/saral-gupta7/pluck/releases/latest/download/pluck-macos-arm64.dmg"><b>Download for Mac</b></a> (3 MB, Apple silicon, macOS 15)
</p>

![Pluck asking to update its tools, choosing a part of a film, fetching it, and showing the subtitles of another](design/screens.jpg)

## What it does

- **Video.** Choose the size, up to the best there is. Up to 1080p you get H.264 and AAC where the site has them, which every Mac plays.
- **Sound.** MP3 or M4A.
- **Words.** The subtitles as plain text or as an SRT file. You can read, scroll and copy them in the window as soon as they are there.
- **Cover.** The thumbnail as JPG, PNG or HEIC, and as WebP where the site has one.
- **Only a part.** Pull the two ends under the picture. Works for video and sound.

A petal falls for every tenth of the way. Everything lands in Downloads, and nothing there is ever overwritten.

## The tools it needs

Pluck uses three programs: `yt-dlp` to fetch, `ffmpeg` to join and convert, and `deno`, which yt-dlp needs for YouTube.

- **When one is missing**, Pluck shows the exact `brew install` line and runs it when you press Install. Without [Homebrew](https://brew.sh), it sends you there first.
- **When one is old**, Pluck asks you to update it before you start, because sites change often and an old yt-dlp is the usual reason a download fails. It checks about once a day. “Not now” skips it until you next open Pluck.
- The three dots at the top right show the versions and check again.

Nothing is installed or updated without a press.

## Keys

| | |
| --- | --- |
| `⌘V` | paste a link |
| `Enter` | the large button |
| `←` `→` | video, sound, words, cover |
| `↑` `↓` | size or format, or scroll the words |
| `Space` | the next page of the words |
| `⌘C` | copy the words, or the link |
| `Esc` | back, or stop |
| `⌘N` | another link |

## Install

Open the disk image and drag Pluck to Applications. The app is not signed with an Apple certificate, so the first time you have to allow it in System Settings, Privacy & Security.

## Without the window

```sh
/Applications/Pluck.app/Contents/MacOS/pluck --pull LINK --kind sound --form mp3 --from 60 --to 95
```

`--help` lists the rest.

## Limits

- Sites that want you signed in don’t work.
- One link at a time. From a playlist it takes the first.
- Live streams have to be over first.

Take only what you may take: your own uploads, free licences, or whatever the law where you live allows.

## Build it

```sh
blood check && blood test
scripts/mac.sh        # out/pluck-macos-arm64.dmg
```

`core/` talks to the tools, `app/` is the window, `mac/` is the little that needs macOS itself. The tests use a pretend Homebrew and a pretend yt-dlp, so they change nothing on your Mac and need no network.

## Licence

MIT. The typeface is Geist, under the OFL. The pictures show Big Buck Bunny, the subtitles are those of Sintel, and the film on the website also shows Spring, all by Blender, CC BY.
