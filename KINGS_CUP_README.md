# King's Cup — Build Spec

A standalone, single-page web app for the drinking card game King's Cup. Dark maximalist folk-baroque aesthetic — think Mexican sacred hearts, jester energy, jewel tones on near-black, gold ornament. No backend. No dependencies beyond vanilla HTML/CSS/JS. Fully playable on mobile and desktop.

---

## Project Structure

```
kings-cup/
├── index.html
├── style.css
├── game.js
├── rules.js
├── cards/
│   ├── card-back.svg          ← default illustrated back (royal crest)
│   ├── hearts/
│   │   ├── A.svg
│   │   ├── 2.svg
│   │   └── ... (2 through K)
│   ├── diamonds/
│   ├── spades/
│   └── clubs/
└── assets/
    ├── crown.svg
    └── fonts/                 ← optional local fallback fonts
```

Card art folder is stubbed out — the game works without it and falls back to programmatic card rendering. Drop in illustrated SVGs later and they auto-load.

---

## Core Game Logic

### The Deck

Standard 52-card deck. 4 suits × 13 ranks.

```
Suits:  hearts, diamonds, spades, clubs
Ranks:  A, 2, 3, 4, 5, 6, 7, 8, 9, 10, J, Q, K
```

On page load, build the deck as an array of objects and shuffle with Fisher-Yates:

```js
const SUITS = ['hearts', 'diamonds', 'spades', 'clubs'];
const RANKS = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];

function buildDeck() {
  const deck = [];
  for (const suit of SUITS)
    for (const rank of RANKS)
      deck.push({ rank, suit });
  return shuffle(deck);
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
```

### Game State

Keep all state in a single object. Never scatter state across DOM attributes.

```js
const state = {
  deck: [],          // cards not yet drawn, shuffled
  drawn: [],         // cards already drawn, in order
  rules: {},         // rank → { name, text } — editable per session
  kingsDrawn: 0,     // track how many Kings have appeared (0–4)
  active: false,     // false = setup/end screen, true = playing
};
```

### Drawing a Card

```js
function drawCard() {
  if (state.deck.length === 0) return endGame();
  const card = state.deck.pop();
  state.drawn.push(card);
  if (card.rank === 'K') state.kingsDrawn++;
  renderCard(card);
  renderRule(card);
  updateProgress();
  addToHistory(card);
  if (state.deck.length === 0) endGame();
}
```

### King's Cup Special Logic

The 4th King triggers a special "skull it" screen. Track with `state.kingsDrawn`.

```js
if (card.rank === 'K' && state.kingsDrawn === 4) {
  showKingsCupModal(); // dramatic full-screen overlay
}
```

---

## Default Rules

Stored in `rules.js` as a plain object. User can override any rule mid-game via the Rules tab — changes persist for the session only (no localStorage required).

```js
const DEFAULT_RULES = {
  'A':  { name: 'Waterfall',            text: 'Everyone drinks! Keep going until the person before you stops.' },
  '2':  { name: 'You',                  text: 'Point at someone. They drink. Thy royal decree is law.' },
  '3':  { name: 'Me',                   text: 'Take a sip, brave soul. The court watches in silence.' },
  '4':  { name: 'Floor',                text: 'Last person to touch the floor drinks. Dignity is optional.' },
  '5':  { name: 'Guys',                 text: 'All gentlemen of the court drink forthwith.' },
  '6':  { name: 'Chicks',               text: 'All ladies of the court drink forthwith.' },
  '7':  { name: 'Heaven',               text: 'Last one to raise their hand to the heavens drinks.' },
  '8':  { name: 'Mate',                 text: 'Choose a drinking partner. You drink together henceforth.' },
  '9':  { name: 'Rhyme',                text: 'Say a word. Everyone rhymes in turn. Fail? Drink.' },
  '10': { name: 'Categories',           text: 'Name a category. Go around until someone fails. They drink.' },
  'J':  { name: 'Never Have I Ever',    text: 'Three fingers up. Say things you\'ve done. Lose a finger per sin. Zero fingers? Drink.' },
  'Q':  { name: 'Question Master',      text: 'You are the Question Master. Anyone who answers your questions must drink.' },
  'K':  { name: 'King\'s Cup',          text: 'Pour some of your drink into the King\'s Cup. The 4th King must drink the whole cup.' },
};
```

---

## UI Structure

Three tab views. No page reloads. Show/hide with JS.

### Tab 1 — Play (default)

```
┌─────────────────────────────────────┐
│           ♛  King's Cup             │  ← title, royal serif font
│    "Draw a card. Face thy fate."    │
├─────────────────────────────────────┤
│                                     │
│         [ card display area ]       │  ← 120×170px card, centered
│      click card OR button to draw   │
│                                     │
├─────────────────────────────────────┤
│  ┌───────────────────────────────┐  │
│  │  Rule Name (serif, prominent) │  │  ← rule reveal panel
│  │  Rule text (smaller, muted)   │  │
│  └───────────────────────────────┘  │
│                                     │
│  [ Draw from the deck ]  [ Reset ]  │  ← action buttons
│                                     │
│  Cards remaining: 47                │
│  ♥ ♥ ♥ ♥ ♥ ... (pip tracker)       │  ← suit-by-suit drawn indicator
└─────────────────────────────────────┘
```

### Tab 2 — Rules

Grid of 13 cards (one per rank). Each has:
- Rank badge (styled like a playing card corner)
- Rule name
- Rule description
- Edit pencil icon

Clicking the pencil opens an inline edit form (no modal — inline below the grid). Save updates `state.rules[rank]` in memory.

### Tab 3 — History

Scrollable list of every card drawn this session, newest first. Each row shows:
- Card (rank + suit symbol, coloured red or black)
- Rule name and text

---

## Card Rendering

### Fallback (no illustration files)

Render cards programmatically with HTML/CSS. Each card is a `<div>` with:
- Dark navy background (`#0F1F35`)
- Gold border (`1.5px solid #D9A431`) with inset outline for double-rule effect
- Rank in top-left and bottom-right corners in `Cinzel` font, gold
- Large rank in centre, gold
- Large suit symbol below rank, coloured per suit (magenta / purple / teal / emerald)
- No light backgrounds anywhere

```html
<div class="card suit-hearts">
  <div class="corner top">A♥</div>
  <div class="rank">A</div>
  <div class="suit">♥</div>
  <div class="corner bottom">A♥</div>
</div>
```

### With Illustration Files (future)

When a card is drawn, attempt to load the SVG:

```js
function getCardImage(rank, suit) {
  const path = `cards/${suit}/${rank}.svg`;
  const img = new Image();
  img.onload = () => showIllustrated(img);
  img.onerror = () => showFallback(rank, suit); // graceful fallback
  img.src = path;
}
```

This means illustrated cards can be added one at a time. Partial illustration sets work fine — any missing card falls back to the programmatic version automatically.

---

## Aesthetic — Dark Maximalist Folk-Baroque

The visual tone sits at the intersection of three references:

1. **Mexican sacred heart folk art** — ornate flaming hearts, thorns, gold crowns, wings, jewel embellishments, on deep black backgrounds. Maximalist and devotional.
2. **Court jester / harlequin** — black and white diamond geometry, bells, high-contrast graphic illustration style. Comical but with edge.
3. **Cathedral / baroque architecture** — deep navy midnight blue, crimson red, gold leaf. Rich, saturated, theatrical.

Everything is dark-background first. Jewel tones pop against near-black. Gold is used for ornament, not fill.

### Colour Palette

| Token          | Hex       | Usage                                           |
|----------------|-----------|-------------------------------------------------|
| Void           | `#0D0D0D` | Page background, card backs                     |
| Midnight Navy  | `#0F1F35` | Secondary backgrounds, panels                   |
| Magenta        | `#AA1068` | Hearts suit, accents, CTA buttons               |
| Purple         | `#4E1A81` | Diamonds suit, rule name highlights             |
| Gold           | `#D9A431` | Borders, ornamental accents, rank labels        |
| Deep Gold      | `#A67A1A` | Hover states, secondary gold                    |
| Teal           | `#169A80` | Clubs suit, progress pips, tab active state     |
| Emerald        | `#1A6B3A` | Spades suit, success states                     |
| Crimson        | `#8B1A1A` | Danger states, King's Cup modal accent          |
| Off-White      | `#F0EAD6` | All body text, card rank text on dark bg        |
| Muted Cream    | `#A89880` | Secondary text, captions, muted labels          |

**Rule:** never use a light background. The page background is always `#0D0D0D` or `#0F1F35`. Cards and panels sit on dark surfaces. Text is always light.

### Typography

- **Title:** Load `Cinzel Decorative` from Google Fonts. Use for "King's Cup" heading only. Gold (`#D9A431`), large.
- **Rule names:** `Cinzel` (regular weight) from Google Fonts. Off-white. 18px.
- **Body / rule text:** System serif (`Georgia`) or `IM Fell English` from Google Fonts. Off-white. 14px, `line-height: 1.6`. Slightly italic for flavour.
- **Card rank labels:** `Cinzel`, 32–36px, gold (`#D9A431`).
- **UI labels / tabs / buttons:** System sans-serif. Muted cream. 13px.

### Copy Voice

The jester speaks with theatrical flair — mock-formal, absurd, slightly threatening. Like a very confident fool who has the King's ear.

- "Point thy finger. They drink. The decree stands." (for the 2)
- "Touch the floor or face the consequences. Dignity perished long ago." (for the 4)
- "The cup fills. The court trembles. Who drew the final King?" (for the 4th King)
- "Thou art now the Question Master. Wield this power carelessly." (for the Q)

### Card Back Design

The default card back (shown before drawing) should feel like a grimoire cover:
- Background: `#0D0D0D`
- Central motif: a jester hat (harlequin diamonds, black and white, bells at the tips) — either inline SVG or a clean Unicode/CSS approximation
- Border: thin gold (`#D9A431`) double-rule rectangle inset from the edge
- No gradients — flat, high-contrast, graphic

### Card Face Design (Fallback — no illustrations)

When no illustration SVG exists for a card, render programmatically:
- Background: `#0F1F35` (midnight navy)
- Border: `1.5px solid #D9A431`
- Rank corners: `Cinzel`, gold
- Suit symbol large: colour-coded per suit (see palette above)
- Hearts (`#AA1068`) / Diamonds (`#4E1A81`) / Clubs (`#169A80`) / Spades (`#1A6B3A`)

### Decorative Elements

- Use Unicode suit symbols `♥ ♦ ♠ ♣` — colour them per the palette above, not traditional red/black
- Thin gold double-border on cards: `border: 1.5px solid #D9A431; outline: 1px solid #A67A1A; outline-offset: -4px`
- `border-radius: 10px` on cards, `12px` on panels
- Rule reveal panel: dark navy bg (`#0F1F35`), gold left border (`3px solid #D9A431`), off-white text
- Progress pips: drawn pips use the suit colour; undrawn pips are `#1A1A1A` with a `#D9A431` border

### King's Cup Modal — Sacred Heart Energy

When the 4th King is drawn, the modal should feel like a sacred heart devotional image meets a drinking game consequence:
- Background overlay: `rgba(0,0,0,0.92)`
- Central panel: `#0F1F35` with gold border
- Large flaming heart motif at the top — inline SVG, simplified sacred heart: a heart shape with small flame lines above it, gold crown sitting on top, thorns around the base. Keep it flat/graphic, not photo-realistic.
- Text: "The Final King" in Cinzel Decorative, gold
- Subtext in IM Fell English italic, off-white
- Dismiss button: magenta (`#AA1068`) background, off-white text, gold border

### Illustration Style Guide (for when you draw the 52 cards)

Your card illustrations should follow the sacred heart folk art reference:

- **Background per suit:**
  - Hearts: deep black `#0D0D0D` — hearts are the star
  - Diamonds: deep purple-black `#0A0514`
  - Clubs: deep teal-black `#041412`
  - Spades: deep navy `#04080F`
- **Number cards (2–10):** Arrange the suit symbols ornately on the card, each one illustrated (not just a Unicode character). Each pip can have small decorative detail — thorns, leaves, tiny flames.
- **Face cards (J, Q, K):** Full illustrated portrait in the folk-baroque style. The Jester (J) should lean into the harlequin diamond aesthetic — black and white costume, bells. The Queen (Q) and King (K) should feel maximalist and ornate.
- **Aces:** The most dramatic card in each suit. Full bleed illustration. The Ace of Hearts is the sacred heart — flames, crown, thorns, the works. Ace of Spades is the death card — ornate, dark, commanding.
- **Colour palette for illustrations:** Draw from the app palette above. Gold ornament everywhere. Jewel tones for the suit symbols. Black backgrounds. White line detail for highlights.
- **Line style:** Bold outlines, flat fills with minimal shading, high contrast. Closer to woodblock print or tattoo flash than painterly illustration.

---

## Progress Tracker

Below the draw button, show a visual representation of how many cards from each suit have been drawn.

Each suit gets a row of 13 small squares (pips):
- Drawn pip: filled with the suit's jewel colour (magenta / purple / teal / emerald)
- Remaining pip: `#1A1A1A` fill with `#D9A431` gold border — dark, not pale

```
♥  [■][■][■][ ][ ][ ][ ][ ][ ][ ][ ][ ][ ]   3 drawn
♦  [■][ ][ ][ ][ ][ ][ ][ ][ ][ ][ ][ ][ ]   1 drawn
♠  [■][■][ ][ ][ ][ ][ ][ ][ ][ ][ ][ ][ ]   2 drawn
♣  [ ][ ][ ][ ][ ][ ][ ][ ][ ][ ][ ][ ][ ]   0 drawn
```

---

## King's Cup Modal

When the 4th King is drawn, show a dramatic full-screen overlay (not `position: fixed` — use a tall flex container that expands in-flow). Content:

```
    ♛  [sacred heart SVG motif]  ♛

     THE FINAL KING HAS FALLEN

  The cup fills. The court trembles.
  Thou must drain the King's Cup entire.
  May fortune favour the brave. Or the foolish.

         [ I have survived ]
```

Button dismisses the overlay and returns to the game (deck is now empty anyway).

---

## Custom Illustrated Cards — How to Add Them Later

This is fully supported. Here's the plan:

### File format

Each card is a standalone SVG file. Recommended canvas size: `120 × 170` (matching the display card size, or a clean multiple like `240 × 340` for high-DPI).

File naming convention (must match exactly):

```
cards/hearts/A.svg
cards/hearts/2.svg
cards/hearts/10.svg
cards/hearts/J.svg
cards/hearts/Q.svg
cards/hearts/K.svg
cards/diamonds/A.svg
... (and so on for spades, clubs)
```

### What to put in the SVG

Each card SVG is the full illustration — background, artwork, rank labels, everything. You have complete creative control. The game code just drops it into the card display area as an `<img>` tag.

You can illustrate them one at a time. The game gracefully falls back to the programmatic version for any card that doesn't have an SVG yet. So you can ship with 0 illustrations and add them incrementally.

### Swapping in illustrations

No code changes needed. Just drop the SVG files into the right folder and the game picks them up automatically via the `getCardImage()` function described above.

### Tips for the dark folk-baroque illustration style

- All cards have dark backgrounds — never parchment or white
- Suit colour coding: Hearts = magenta, Diamonds = purple, Clubs = teal, Spades = emerald
- Gold (`#D9A431`) is your ornamental workhorse — use it for borders, crowns, halos, outlines
- Start with the Ace of Hearts (sacred heart) and the King — those two establish the whole visual language
- Face cards (J, Q, K) are the showstoppers — invest the most detail here
- Number cards: arrange illustrated suit pips ornately, each pip with small decorative detail
- Keep rank labels consistent across all cards (corner position, font, gold colour) so players can fan-read the hand
- Line style: bold flat outlines, minimal shading, high contrast — woodblock print or tattoo flash energy
- The Jester (J) should feature the harlequin diamond costume and bells from your reference image

---

## Interactions & UX Details

| Action | Behaviour |
|--------|-----------|
| Click card or "Draw" button | Draws next card, animates card flip |
| Click "New game" | Reshuffles full 52-card deck, resets all state, clears history |
| Click pencil on a rule | Opens inline edit form below grid |
| Save rule edit | Updates `state.rules[rank]`, closes form, re-renders grid |
| Cancel rule edit | Closes form, no changes |
| Deck exhausted | Draw button disabled, message: "The deck is spent!" |
| 4th King drawn | Kings Cup modal appears before returning to game |

### Card flip animation

On draw, the card does a quick CSS 3D flip:
- Front half: shows the card back (0° → 90°, scale X collapses)
- Back half: reveals the new card face (90° → 0°, scale X expands)

Keep it under 300ms. Snappy, not slow.

```css
.card-flip {
  animation: flip 280ms ease-in-out;
}

@keyframes flip {
  0%   { transform: rotateY(0deg); }
  50%  { transform: rotateY(90deg); }
  100% { transform: rotateY(0deg); }
}
```

---

## Mobile Considerations

- Card area must be tappable, minimum 44px touch target
- All text minimum 13px
- Rule reveal panel should be immediately visible below the card without scrolling on a standard phone viewport (use `min-height: 90px` on the panel so it doesn't collapse)
- Tab bar works well as a sticky bottom nav on mobile — consider moving it there
- Test with iOS Safari — avoid `position: fixed` anywhere

---

## What This App Does NOT Need

- No backend
- No database
- No localStorage (session-only is fine — rules reset on refresh, which is expected)
- No npm, no build step, no bundler
- No external JS libraries
- No authentication
- No analytics

Ship it as a single `index.html` if you want. Or split into HTML/CSS/JS for maintainability. Either works.

---

## Acceptance Criteria

- [ ] Full 52-card deck, no duplicates, proper shuffle
- [ ] All 13 rules display correctly on draw
- [ ] Rules are editable mid-game
- [ ] 4th King triggers Kings Cup modal
- [ ] Progress tracker updates after every draw
- [ ] History tab shows all drawn cards in reverse order
- [ ] New game resets everything cleanly
- [ ] Illustrated SVGs load if present, fall back gracefully if not
- [ ] Works on mobile (iOS Safari + Android Chrome)
- [ ] Dark mode only — no light mode variant (the aesthetic demands it)
- [ ] No JS errors in console during normal play
