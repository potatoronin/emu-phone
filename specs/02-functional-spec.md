# 02 — Functional spec

The first two phases make the N-Gage QD interface usable on the device screen described in [01 — Look and feel](01-look-and-feel.md). Both phases use the same screen, menu navigation, and input mapping.

## Phase 1 — Home, Menu, Calendar

### Home screen

- Start on the home screen when the app loads. Show the current local time and date from the device running the app.
- Update the clock as time passes and the date at local midnight. Use the screen layout and pixel styling from the look and feel spec.
- Show a Menu action. Clicking the on-screen action or the drawn Menu key opens the menu. The keyboard shortcut is `M`.

### Menu

- Show a grid with these items in order: **Ngage Arena**, **Contacts**, **Calendar**, **Telephone**, **Messaging**, **Web**, **Files**.
- Highlight one item at a time. Arrow keys and the drawn D-pad move the highlight between available grid cells. Clicking an item selects and opens it if available.
- `Enter` or the drawn OK key opens the highlighted item. `Escape`, the right softkey, or the drawn End key returns to Home.
- Only **Calendar** opens in this phase. The other items can be highlighted, but activating them keeps the menu visible.

### Calendar

- Open a month view for the current local date. Show the month and year, weekday headings, and a distinct highlight on today.
- Use the device's local calendar date on each open. If the date changes while Calendar is open, update the today marker.
- Allow browsing months with visible previous and next controls or the left and right arrow keys. Crossing December or January updates the year.
- `Escape`, the right softkey, or End returns to the menu with Calendar highlighted. No event editing is required in this phase.

### Phase 1 acceptance

1. Loading the app shows Home with the current local date and time.
2. Menu opens by mouse and keyboard, shows all seven items, and supports directional selection.
3. Calendar opens and highlights today's actual date. Previous and next month work across year boundaries.
4. The other six items leave the menu open when activated. Back returns from Calendar to Menu and from Menu to Home.

## Phase 2 — Playable Game

### Menu and launch

- Append **Game** as the last menu item. Selecting it opens the game on the device screen.
- Show a short start screen with the controls. Click Start or press `Enter` or OK to begin.
- Use a small original Snake game as the initial game. Draw the playfield, score, and game messages inside the device screen.

### Play

- The snake moves one cell at a time on a rectangular grid. Collecting a token grows the snake by one cell and increases the score by one.
- Place each token in an empty cell. Filling the board wins the game. Hitting a wall or the snake's body ends the round.
- Use arrow keys or click the drawn D-pad to steer. Reject an immediate reversal into the snake's body. Accept at most one direction change per movement step.
- Pause when the app loses focus or the tab is hidden. Show a pause message and require Start or `Enter` to resume.
- At the end of a round, show the score and offer Restart. Restart clears the board and score.
- `Escape` or the right softkey exits the game and returns to the menu with Game highlighted. The drawn controls provide the same actions for mouse users.

### Phase 2 acceptance

1. Game appears after Files and opens from the menu using mouse or keyboard.
2. A player can start, steer, collect a token, and restart using either input method.
3. Collisions end the round, pausing stops movement, and exiting returns to the menu.
4. The Phase 1 menu and Calendar continue to work as specified.
