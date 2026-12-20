# 01 — Look and Feel

> **Thesis:** Ngage should feel like a Nokia N-Gage QD on a desk in 2004. The shell, the 176×208 screen, the keys, and the Series 60 UI are the product. A real ARM9 / Symbian stack is not.

The initial release scope is defined in [02 — Functional spec](02-functional-spec.md). The broader interactions below describe the longer-term design.

Reference device: **Nokia N-Gage QD**, announced 14 April 2004, on sale 26 May 2004. Codename Starlight / Aquarius. Symbian OS 6.1, Series 60 1st Edition Feature Pack 1. Nokia also read “QD” as the face itself: the round pad plus OK make a **Q** on the left, the keypad makes a **D** on the right.

This is the second deck. The original N-Gage (the taco, side-talking, battery-out card swap) is only a contrast when a detail would otherwise drift back to it.

---

## 1. What “real” means here

Realism is judged by eye and hand, in this order:

1. **The object.** Proportions, materials, and where each key sits.
2. **The glass.** Chunky pixels, 4096 colours, plastic cover, backlight.
3. **The UI.** Series 60 panes, bitmap text, orange/grey palette, softkeys.
4. **The rituals.** Power on, menu, insert a card, play, exit, eject.
5. **The sound.** A small back speaker and hard key clicks.

A pretty game drawn in a modern UI, with the N-Gage logo pasted on, fails. A stiff shell with a correct idle screen and a letterboxed game passes.

---

## 2. The object

### Body

| | |
|---|---|
| Size | 118 × 68 × 22 mm |
| Weight | 143 g — a dense little brick, not a sticker |
| Screen glass | 35 × 41 mm, about 17.5% of the face |
| Resolution | 176 × 208, square pixels, ~130 ppi |
| Panel | TFT, 4096 colours (12-bit), backlit |

The face is a wide rounded rectangle. The **screen is a portrait rectangle in the middle** (taller than it is wide). It is not a GBA-style landscape panel. Controls sit on either side of that portrait glass, so both thumbs land without turning the deck.

Front, gaming hold:

```text
                               NOKIA
        [ clear dome  ]   +------------------+   [ edit ] [ C ]
        [  4-way pad  ]  (|                  |)  [ 1 ][ 2 ][ 3 ]      :
        [   no click  ]  (|   176 × 208      |)  [ 4 ][ 5 ][ 6 ]   earpiece
        [ OK  ✓       ]  (|   portrait LCD   |)  [ 7 ][ 8 ][ 9 ]      :
        [ Menu        ]  (|                  |)  [ * ][ 0 ][ # ]
        [ Left select ]   +------------------+   [ Right select ]
        [ Call        ]          N·GAGE          [ End ]
```

The right cluster is busier than the left. The glass stays centred, with **NOKIA** above it and the **N·GAGE** wordmark below (red N, white GAGE). Curved silver strips sit on both sides of the glass. Keys are small, raised, and distinct under the thumb.

The keypad is not a grid. Its rows are bent into an arc around a point left of the screen, so the right cluster reads as a **D**. The left keys bend the opposite way around the pad, which reads as a **Q**. In phone mode the deck is held upright with the right end at the top, so the **earpiece slots sit on the right end of the body**, past the keypad.

Reference sketches: [Realistic front](sketch-front-realistic.jpg) and [In-game front](sketch-front-game.jpg).

### Colourways

Launch finish is the default: **orange and silver**.

- Dark grey body with an olive cast.
- Dark navy face plate around the screen and keys.
- Keys in two tones: light silver (outer key columns, Call, End, C) and dark navy (middle column 2-5-8-0, Edit, Menu, both selects). Silver keys carry dark legends; navy keys carry white ones.
- Orange is an accent, not the key colour: the marks on the **clear domed D-pad**, and the legends on **5 and 7**, the two game keys. Those keys are slightly translucent.
- The OK key is a small grey dome with a check mark.

**Silver Edition** (August 2005) is a second skin: silver body, fewer orange accents. The on-screen palette changes with the shell (see §5). More skins wait until these two read correctly against photos.

Plastics, not metal and not glass:

- Body is matte.
- Silver reads as metallic paint on plastic: soft highlight, no chrome mirror.
- Orange keys are solid plastic, slightly warm, not neon and not red.
- Screen cover is plastic. It hazes, it reflects a room as a broad gradient, and it can show a fine scratch. It does not look like a phone made after 2010.

### Edges and back

These are part of the object even when the camera is mostly on the face. A straight-on front view is the default. A slight angle should reveal thickness and the flaps.

| Part | Where | Behaviour we show |
|---|---|---|
| Earpiece | On the face, right end, past the keypad | Phone hold is upright, right end up. No side-talking |
| Microphone | Side | Small hole, not a hero detail |
| Loudspeaker | Back | Game and ring audio come from here |
| Power | Right edge, easy to miss | Press-and-hold |
| Headset + charger | Under a flap on the top edge | Flap opens; no USB data |
| Game / MMC slot | Under a flap on the bottom edge | Hot-swap. Battery stays in |
| Battery door | Back, BL-5C | Closed. We do not make the user open it |
| SIM | Under the back cover | Present as a mark, not a flow |

The bottom flap is the important one. Opening it, seating a card, and closing it should be a small mechanical scene: hinge, tick, card groove.

---

## 3. The glass

The LCD is a 176×208 bitmap. Everything on it — idle, menus, games — is drawn at that size and then scaled up.

### Scaling

- **Nearest neighbour only.** Integer scale (3×, 4×, 5×) so every pixel is the same square.
- Smooth, bilinear, or “HD” filtering is a failure.
- The shell may be a sharp high-resolution drawing. The pixels inside the glass may not.
- Text is a hard bitmap font. No anti-aliasing, no hinting blur.

### Colour and light

- Quantize to **12-bit**: 16 levels per channel. Photographs and game art band a little. Flat UI can sit on those steps cleanly.
- Black is a backlight black, slightly green-grey, never `#000000`.
- White is a cool TFT white, not paper and not OLED.
- The launch UI accent is the same orange family as the D-pad marks and the 5 / 7 legends. Tune the hex against a photo; do not invent a second orange.
- Backlight is even enough to read, with a weak falloff toward the corners.
- In a dim room the screen is the light source. In a bright room it washes out. Offer a brightness control that actually dulls the panel (Tools → Settings → Device → Display → Brightness).
- A few stuck or hot pixels are allowed as a rare, stable speck. They are a property of this kind of panel, not a glitch to animate.

### Cover

One soft reflection across the plastic lens. Finger oil at most. No scanlines, no CRT mask, no heavy bloom. This is an LCD.

### Two ways to fill it

| Mode | When | Picture |
|---|---|---|
| **Full portrait** | Phone UI, and games that use the whole panel | All 176×208 |
| **Letterbox** | Many action games | A wide band in the middle, black bars above and below, about a third of the height unused |

The bars are part of the N-Gage look. Do not crop them out, and do not rotate the shell to fake a landscape console. The deck stays Q-left, screen, D-right. The game decides whether it letterboxes.

Games hide the status and softkey panes. The phone UI does not.

---

## 4. Keys and how they feel

The QD split the old 5-way click. The pad only points. **OK is its own key**, with a check mark. Pressing the pad must never fire OK. That mistake is the original N-Gage.

| Control | Role |
|---|---|
| D-pad | 4 directions in the phone UI. Games may treat diagonals as 8-way. No center click |
| OK | Accept, open, select. On the idle screen, starts the inserted game |
| Menu | Opens the main menu grid |
| Left / right select | The on-screen softkey labels. Left is usually Options, Select, or a shortcut. Right is usually Back, Exit, Cancel, or a shortcut |
| Call / End | Phone theatre: answer, reject, end |
| Edit / Clear | Text: edit menu, delete. Clear also backs out of notes |
| 0–9, *, # | Dialing, text, and extra game buttons |
| Two primary game keys | The pair Nokia marked for play. Other number keys are per game |
| Power | Side. Hold to switch on or off |

On screen, softkey labels stay **left label / right label** in the bottom strip, even though the physical keys live in the side clusters. The link is colour and position, not “the key is under the word”.

Presses:

- Short travel. The cap moves a little and lights a shade darker.
- Click on the way down, not on release.
- D-pad, OK, and number keys do not share one sound. The pad is duller. OK is cleaner. Number keys are tighter and slightly higher.
- Key repeat exists for lists and text, with a short delay then a steady tick.
- Keypad lock is a real state. Idle shows the lock mark. A game card insert unlocks it. While locked, the idle screen still offers the lock gesture, not a dead panel.

Keyboard and mouse both drive the same keys. Clicking a drawn key and pressing the mapped key look identical.

---

## 5. Series 60 on this deck

QD cannot install Series 60 themes (that arrives with S60 2nd Edition). It has **colour palettes**. The shell and the palette are a pair.

| Shell | Palette |
|---|---|
| Orange and silver (default) | Orange / grey. Title band and list highlight in the shell orange. Grey surfaces, black text |
| Silver Edition | Grey, with magenta as the alternate. Less orange chrome |

Icons and most static colours stay put when the palette changes. Highlights, title band, and emphasis move. Hidden palettes (pink, red, and the blue/brown one) are optional later. They are not the default, and they should look like Nokia experiments, not a theme shop.

### Panes

Portrait layout, full pixel area, from the Series 60 style guide:

```text
+----------------------------------+
| signal          title     battery|  status pane
| context    app title      navi   |
+----------------------------------+
|                                  |
|            main pane             |
|     list, grid, idle, game       |
|                                  |
+----------------------------------+
| Options          ▲▼        Back |  control pane (softkeys)
+----------------------------------+
```

- **Status pane** (top): title, small context icon, navi (tabs or a view name), signal bars, battery or up to three status icons. Battery is an idle-screen mark. In an app, that corner becomes the universal indicators (message, headset, card busy, keypad lock, alarm).
- **Main pane:** the content.
- **Control pane** (bottom): left softkey label, right softkey label. If a list scrolls, small up/down arrows sit between them. This is arrows, not a modern scrollbar. S60 scrollbars come later.

Exact pixel heights should be tuned to a reference idle and menu shot. The structure above is fixed. A reasonable starting split is a status band near the top fifth and a control strip of about one text line (~20 px). Adjust until it matches the photo, then freeze it.

### Drawing rules

- One list row is highlighted with a **full-width bar** in the palette colour. Text and icon sit on the bar. One item is always focused.
- Rows in a list share one height. Focus moves one row per pad press. No inertia, no bounce.
- The menu is a **grid**: icon over a short label, filled left to right, then down. Focus moves in four directions. Empty cells are skipped.
- Options open a **pop-up list** above the control pane. Left softkey becomes Select, right becomes Cancel. The pop-up does not cover the softkey strip.
- Right softkey is Back, or Exit on the root of an app. Back walks up one level.
- OK opens or accepts. It does not also mean Options. If there is nothing to open, OK opens the options menu.
- Notes and queries are plain centered text with Yes/No or OK/Cancel. They pop. They do not slide in from the side.
- Transitions are instant, or a single short wipe. No shared-element transitions, no blur, no spring.

### Idle screen

This is the face of the phone, and it has to be right.

- Signal strength, top left.
- Battery, top right, unless a status icon replaces it.
- Operator name. With the General profile, the date replaces the profile name.
- Clock, analogue or digital, large enough to be the focal point.
- Optional wallpaper, dithered into 4096 colours, behind the clock.
- Left and right softkey shortcuts, user-assignable. The physical Menu key opens the grid. Menu is not only a softkey.
- New message, missed call, and keypad-lock notes appear here in the Series 60 way: a short line and a Show / OK action.

### Main menu

A grid of the built-in apps, plus the inserted game as the **last** icon. Names are short. Icons are small, slightly beveled, early-2000s Nokia: simple shapes, a few flat colours, readable at ~30 px. They are not iOS glyphs and not flat SVG line icons.

Minimum set, so the deck feels like a phone that plays games:

| Icon | What it needs to do |
|---|---|
| Game (the card) | Launch the inserted game. Absent when no card is in |
| N-Gage / Arena | A launcher face: card title, start, a dead-end multiplayer row. Bluetooth is theatre |
| Contacts | A short list. Enough to look real |
| Messaging | Inbox with one or two notes. Opening one is enough |
| Call log / dialler | A number on the idle or a dial screen, then a call screen |
| Tools → Settings | Palette, brightness, wallpaper, clock type, softkey shortcuts |
| Profiles | General plus one quieter profile. Changes the idle label and mutes key tones |

Anything else can be a grid icon that opens a “not on this deck” note. Do not invent a music player or a radio. QD shipped without MP3 and without FM.

### Phone theatre

Calls are a skin, not a network.

- Incoming: full-screen name or number, ring from the back speaker, Call and End do the obvious thing.
- In call: number, a running timer, volume on left/right.
- Signal and battery are props. They can dip. They do not need a radio.
- PIN on boot is optional flavour: four stars, then OK. Lock code factory default in the real manual is 12345. Skip both until the idle screen is solid.

---

## 6. Game cards

A card is a small original game (or a demo) that draws into the 176×208 buffer and reads the deck’s keys. Commercial N-Gage ROMs are not the goal.

### The ritual

This sequence is the product. Play it out; do not fade-cut past it.

1. Idle or any app is up.
2. Bottom flap opens.
3. Card slides in. **Every open app closes.**
4. Flap closes.
5. If it is a game card, the game **starts on its own** and the keypad unlocks.
6. Its icon is added as the last menu item.
7. Leaving the game returns to idle. OK on idle starts that game again.
8. Eject is explicit: exit the game first, then Remove card, then wait until the screen says the card can come out. Pulling it mid-write is a warning state (card icon blinking, top right), not a silent unmount.

High scores and settings live on the deck, not on the card. That matches the real machine, and it gives the deck a reason to remember something.

### Inside a game

- Framebuffer only. No HTML overlay for score or pause.
- Pause and quit use the deck: a game menu on the same glass, or Menu / a softkey if the game leaves room. A desktop Esc menu painted outside the LCD breaks the spell.
- Primary actions sit on the two game keys. The pad moves. OK is start / confirm, and it must not be required for every jump.
- Letterbox when the playfield is wide. Full panel when the game is a portrait puzzle, list, or board.
- Art is drawn for 176×208 and 4096 colours. Painting at 1080p and shrinking will look like a photo of a screen, which is the wrong kind of real.

### Audio in game

Same back speaker as the UI. Narrow band, a little rasp, quiet-room loud. Headset mode cleans it up and lowers the speaker. Still not hi-fi. Music and effects should be written for that speaker: short, mid-heavy, a few channels. A streaming soundtrack mixed for headphones will sound like a different device.

---

## 7. Sound and power

| Event | Sound |
|---|---|
| Key down | Click, per key family (§4) |
| Softkey confirm / error | Two short UI tones, distinct |
| Menu open | Light tick |
| Power on | Short Nokia-like sting, then silence into idle. No cinematic logo boom |
| Card seated | Mechanical tick, then the game’s own start |
| Ring | A monophonic or simple polyphonic tone from the back speaker. Profiles can mute it |
| Low battery | A sparse chirp and a battery note on idle |
| Charging | Battery icon scrolls. The deck stays usable |

The speaker is on the back, so the on-screen deck should not appear to sing from the glass. Headset is a flap-and-plug gesture that swaps the output.

Power key, hold:

1. Blank glass, a beat.
2. Nokia hands, small, centered, on the real panel.
3. A brief N-Gage mark, orange on black, inside the same 176×208. Not a fullscreen site hero.
4. Idle.

Shutdown is the reverse, shorter: a note, backlight dies, glass goes to the off colour (dark green-black under the plastic).

---

## 8. Camera and desk

Default: the deck fills the view, front on, screen large enough that pixels read as pixels. A contact shadow grounds it. Background is a plain desk, lighter than the olive body, so the shell outline reads and the orange accents stay small.

Allowed camera moves:

- A few degrees of tilt to show the top flap, bottom flap, right-edge power key, and thickness.
- A closer crop on the glass while a game is playing, shell still visible at the edges.

Avoid:

- Spinning the deck like a product configurator.
- Exploded diagrams.
- Hands, unless added later as a separate layer.
- A UI frame (browser chrome, a “library” sidebar) that competes with the shell. Library and settings live **on the glass** or in a quiet overlay that looks like it is outside the product, dimmed, and easy to dismiss.

---

## 9. Out of scope

- Symbian, EKA2, ARM9 timing, SDK compatibility, and commercial cartridges.
- The original taco shell, side-talking, and battery-out card swaps.
- USB file transfer, MP3, FM radio, camera. QD dropped or never had these.
- Real GSM, GPRS, or Bluetooth. Multiplayer can be a menu that looks right and stops.
- Downloadable themes, widgets, and a modern launcher.
- CRT shaders, LCD subpixel toys turned up high, and smooth upscaling.

---

## 10. Done when

Check these against photos of an orange QD and a Series 60 1.x idle/menu shot. If a row fails, the spec is not met.

| Check | Pass |
|---|---|
| Silhouette | Wide body, portrait glass in the centre, pad left, keypad right |
| Pad | Round, 4-way, does not click in. OK is the check key beside it |
| Materials | Matte olive-grey body, navy plate, silver and navy keys, clear D-pad, plastic lens |
| Keypad | Curved D arc, not a grid. 5 and 7 have orange legends |
| Branding | NOKIA above the glass, N·GAGE below. Earpiece on the right end |
| Pixels | 176×208, integer nearest neighbour, hard text |
| Colour | 4096 steps, orange highlight matches the shell accents |
| Idle | Clock, signal, battery, two softkeys, Menu opens a grid |
| List | One solid highlight bar, no momentum |
| Letterbox | A wide game keeps black bars inside the portrait glass |
| Card | Flap, insert, apps die, game boots, icon lands last in the menu |
| Eject | Exit game, then the “card can be removed” note, then it leaves |
| Speaker | Thin, back-of-device, clicks differ by key |
| Wrong device | Nobody would mistake it for a GBA, a taco N-Gage, or a smartphone skin |
