# Trishi's birthday website — by Ash

Animated Shinchan-themed birthday website with **three original gifts** plus a separate interactive **Fun Zone**.

## Live website
https://notharsha674.github.io/trishi/

## Original birthday flow
Welcome → Shinchan reaction → gift selection → birthday card/cake, 10 photos, long Hinglish note → final greeting.

## New interactive Fun Zone
The **FUN ZONE** button is on the gift screen, and the Menu provides quick access.

### Games

### Six additional playable mini-games (v10)
- **Tic-Tac-Toe:** play X against a computer with win/block logic and a round scoreboard
- **Rock Paper Scissors:** play against the computer; wins, losses and ties
- **Reaction Speed:** wait for green then tap; records fastest time locally
- **Catch the Cake:** catch a moving cake in a 3×3 grid for 20 seconds; local high score
- **Guess the Number:** higher/lower hints, 1–50, seven attempts
- **Word Scramble:** 12 shuffled words, hints, skips, scoring and replay

The original Memory Match, Tap Challenge, and This or That brought the total to nine playable games. Choose a game using the picker on the Games tab. Use the visible **🎮 Games** button at the top-left, or **🎮 PLAY MINI GAMES** on the gifts screen. The old nonfunctional video-reference footer text was removed.
- Memory Match: six pairs of cards, shuffle and move counter
- Ten-second Tap Game: target moves every tap, timer, local personal best
- This or That: eight rounds of rapid choices

### Random
- Friendly roast roulette
- Hype generator
- Funny fictional fortune cookies
- Would You Rather: eight repeatable dilemmas

### Photos
- Photo slideshow: previous, next, random, autoplay and stop
- Link back to original hanging polaroid photo gallery and zoom

### Extras
- Scratch card, with a touch/mouse interaction and accessible reveal button
- Choose the birthday plan
- Website star rating (saved locally on this browser, not collected)
- Note to yourself (saved in this browser; never sent to Ash)
- Song seek bar (existing play/pause and volume remain available)
- Copy website link
- Confetti trigger

Additional Easter egg: click/tap Shinchan five times. Keyboard shortcut: **?** opens the Fun Zone. Existing Escape navigation is preserved.

## Running locally
Keep `index.html`, `style.css`, `script.js`, `funzone.css`, `funzone.js`, and `assets/` in the same relative positions. Open `index.html` in a browser.

## GitHub Pages
Select `main` + `/ (root)` in Settings → Pages.

## Notes
- The music was already present in this repository. Browser autoplay with sound may require the visitor's first click.
- Never publish photos or recordings without permission. Public GitHub Pages makes assets accessible to visitors.
- A local rating or note is not shared to the website owner. This is a static site with no backend.
- If a change looks stale, do a hard refresh (Ctrl + Shift + R).

## Optional private response dashboard + email alerts (setup required)

A new opt-in form lets visitors choose **only** their This-or-That / Would-You-Rather answers, completed game scores, and optional site rating, inspect a preview, then press Send with explicit consent and a private invite code. No automatic transmission, no personal note sharing.

Ash's authenticated dashboard page: https://notharsha674.github.io/trishi/ash-dashboard.html

**Not connected yet.** The frontend, owner-only database SQL, backend Edge Function and email integration source are committed, but need a personal Supabase project, Resend credentials, the owner's Auth UUID, and a shared private invitation code. See [SETUP-PRIVATE-DASHBOARD.md](SETUP-PRIVATE-DASHBOARD.md). Never commit any private credentials.

## Extra arcade games — v12

Five new fully local, replayable mini-games are in the Games tab:

- **2048:** Number merge with keyboard arrows, on-screen directions and touch swipes; local high score
- **Sequence Recall:** Repeat expanding colour sequences; records the longest completed sequence
- **Typing Sprint:** 30 seconds of typing with WPM, accuracy and a personal best
- **Math Dash:** Ten multiple-choice addition, subtraction and multiplication questions
- **Emoji Decode:** Ten emoji-to-phrase puzzles, shuffled options and a score

This brings the visible game picker to **14 choices**. There's also a **Local Arcade Records** panel showing personal bests stored in the visitor's browser. No scores or typing text are uploaded automatically. The separate opt-in sharing screen can include results from the five new games only after the visitor explicitly selects game scores and sends them. The response form operates separately and still requires explicit review, invite code and consent for every submission.


## ❄ Yeon's Frost Mix — playlist + private on-device player

Reachable via the **❄ Playlist** button, Gifts, Menu, or Fun Zone footer. It has a subtle winter-blue design, snow toggle, shuffle, saved favourites, a copyable tracklist and **18 song entries**.

The original 12 curated songs remain, and two extra entries represent the actual audio files the owner supplied:
- **It's You — Ali Gatie**, separate from the Chinese OST song listed under Li Yuchun
- **My Dear — Element Eleéeh**, separate from the Chinese OST song listed under Zhang Yihao

The supplied **Kho Gaye Hum Kahan** file identifies itself as a movie trailer rather than the song, so it is deliberately not auto-matched. A supplied hashed filename could not be identified; attach it manually to an appropriate entry only after checking what it contains.

### Play selected files *on your own device* (not public hosting)
1. Open the **❄ Playlist** page.
2. Choose **Choose audio files (MP3 / M4A)** and select audio you are authorized to use. The browser matches recognizable filenames; it does not send anything to any server.
3. Tap a track, then **Play selected**, or use the controls to pause, seek, set volume and go to previous/next loaded files.
4. For an unrecognized filename, highlight the correct track and use **Attach a file to the highlighted song**.
5. The persistent music button will control the loaded playlist audio while that local player is active. **Original song** switches back to the birthday song.

The File API uses temporary `blob:` object URLs; no uploaded audio is committed to GitHub or kept after the browser session. A person on another device must select their own music files for local playback or use the YouTube/Spotify links. Seventeen tracks have an in-page YouTube player and direct YouTube fallback (the original birthday song plays natively). An external provider may still restrict embedding or autoplay. This does not download or copy the commercial audio.

**Copyright:** Do not publish commercial audio files to a publicly accessible website without the necessary rights/permissions. This private file-picker feature does not grant public distribution rights.

Music selection, local filenames, and favourites are not shared through the Supabase birthday response form.

### Streaming playback in the public birthday website

- The current GitHub Pages site offers in-page playback for **17 songs** through YouTube's embedded player, with **Open on YouTube** and Spotify options where available.
- An in-page video may still be blocked by a rights holder or the browser; Open on YouTube is the fallback.
- The uploaded commercial MP3/M4A files have **not** been committed to the public repository. The file picker remains a private, device-only option for audio files the listener may lawfully play.
- Neither listening history nor selected local files are shared with the private responses database.

## Less intrusive music playback — December 1, 2026

The Frost playlist now has an optional **Apple Music preview** button for matching tracks with Apple Music song IDs. When pressed, the official embedded player loads only for that song and the birthday audio and YouTube player are paused. Visitors can close the player or open the same track on Apple Music.

Apple says visitors not signed in typically receive **about 30 seconds of preview**, while signed-in subscribers may play full songs without leaving the website. This is **not** a free full-track ad-free download service, and availability may depend on the region. YouTube, Spotify and on-device file playback remain alternatives. Commercial audio files are not uploaded to the public GitHub Pages repository.

This is a static-code integration; confirm the Apple Music embed works in a real browser, especially on mobile, before sharing widely.

## December 1 update — improved Listen here and Song Duel

- All 18 playlist entries now have a consistent **Listen here** action: 17 songs open the selected YouTube music player within the website and the original birthday song uses the existing audio player.
- Three previously missing First Frost tracks now have linked videos: Silence Wang's **Like a Sunny Day, Like a Rainy Day** (YOUKU), Li Yuchun's **It's You**, and Zhang Yihao's **My Dear**. The separately supplied Element Eleéeh track was corrected to a matching video.
- Four additions with music videos: **Kasoor** (Prateek Kuhad), **Khoj (Passing By)** (When Chai Met Toast), **Iktara** (Kavita Seth) and **Baarishein (Acoustic)** (Anuv Jain).
- The player now loads on demand from the selected song, scrolls into view, passes the site's origin to YouTube, and offers a direct YouTube fallback if embedding or autoplay is restricted.
- The background birthday song stops when opening another player, and can be resumed explicitly.
- **Song Duel** shows two random songs. Picking one selects it and records a local vote. A rematch button and Listen to pick button make this replayable. No votes leave the browser.
- All existing gifts, photographs, 14 arcade games, and opt-in private submissions are unchanged.

YouTube/Apple Music player embeds depend on the provider and browser and cannot promise uninterrupted or ad-free full-song playback. No commercial audio files were uploaded to public GitHub Pages.

## Video-ID correction — December 1, 2026

The playlist was showing unrelated videos because some song-to-video IDs were guessed rather than confirmed against titled sources. Corrected five video links:
- **Like a Sunny Day, Like a Rainy Day — Silence Wang** → `4yoonTVKKHs` (linked from the song's CPOP HOME entry)
- **It's You — Li Yuchun (The First Frost)** → `EGD-rOV_tM8` (linked from CPOP HOME)
- **My Dear — Zhang Yihao (The First Frost)** → `9CqyDL3CNTs` (linked from CPOP HOME)
- **Alag Aasmaan — Anuv Jain** → `vA86QFrXoho` (verified official artist-channel video)
- **My Dear — Element Eleéeh** → `g0dNcA7c188` (verified official lyric video)

The embedded player now displays the selected song and artist, and the HTML forces a cache refresh for the corrected playlist script. Music playback remains subject to provider availability and embedding restrictions.

## December 1 — Song Duel repair and ad-free local playback

Song Duel is now a separate `frost-duel.js` module and sits **above the track list**. A vote highlights the chosen winner, updates an in-browser top-three scoreboard, and stays visible until **Next duel**. **Reset votes** clears only local Song Duel votes, not any website answers submitted to Ash.

**Listen here** now prefers the local device MP3/M4A file player rather than automatically opening a YouTube video. The user clicks **Load your MP3 / M4A songs** to select music files on their own device; songs matching recognized filenames can then play without video advertisements. **Other platforms (may show ads)** is folded away as an optional fallback. The originally provided birthday song is preserved, and the selected local songs are not sent to Ash, Supabase, GitHub, YouTube or Apple Music.

The public GitHub Pages site does **not** contain commercial recordings. A friend on another device must choose their own audio files or use an authorized music service. Do not imply that local audio is available to anyone who opens the URL.
