# AirAware design

Design file: pending (Figma file to be created at publish time; this document is the design spec the code was built from).

## Identity: "breathing room"

- **Palette**: deep indigo `#2B2D6E` primary, sky `#38BDF8` accent, mint `#2DD4A8` highlight, on a soft sky to lavender to mint aurora gradient. One strong theme color (indigo) used with discipline; sky and mint only for the dial, actions and fresh states.
- **Display font**: Fraunces 700 via `@expo-google-fonts/fraunces` for headlines, screen titles, the dial number and big figures. A serif display face, deliberately unlike the geometric sans of the previous app.
- **Layout structure**: data hero up top (the circular air dial), inputs in soft stacked sheets below, generous whitespace, few elements per screen.
- **Navigation**: top segmented tabs in a frosted pill track (Air, Plan, Coach, Rooms) plus a circular settings button. No bottom dock.
- **Hero treatment**: big circular SVG air dial with a breathing scale animation, score in huge Fraunces type, band pill and CO2 estimate band beneath.
- **Card shapes**: room cards as soft stacked sheets (white sheet resting on a lavender under-sheet, 30px radius); two layer frosted glass for hero and profile surfaces (outer shadow, inner clipped blur, so Android never paints a hard plate).
- **Buttons**: fully round pills, indigo or sky gradient fill, glass edge highlight, soft colored glow, spring press to 0.95 with haptics. Chips are pills with a filled indigo selected state and a pop on select.
- **Refresh motif**: rising bubbles. Three glass bubbles rise and swell inside a pill well; native pull to refresh uses the same control, web uses the header button.
- **Motion**: Reanimated springs everywhere, staggered card rises, dial ring sweep, gentle breathing scale on the dial, bouncing dots while the coach writes. No linear fades for state changes.

## Screen inventory (full flow)

1. **Welcome** (`/welcome`): mark, kicker, display headline, intro, then exactly four entries: Continue with Google, Create account (display name, email, password, confirm with match check), Log in (with Forgot password reset flow), Continue without an account (guest, this visit only). Disclaimer at the foot.
2. **Air check / home** (`/`): dial hero in glass, room name, room type chips, size/people/windows/time steppers, ventilation chips, activity chips, air feel chips, See my action plan, Save this room, how it works, disclaimer. Reuse banner when a saved room or history entry loads.
3. **Action plan** (`/plan`): smaller dial plus headline, ordered action sheets with minute pills, room checklist with tick boxes and count, next steps.
4. **Room detail** (`/detail`): dial, band, full input and estimate table, top three score movers.
5. **Coach** (`/coach`): kind chips (plain words plan, fresh air message, room checklist), optional note, DEMO or LIVE badge on results, tips, ask a question box.
6. **Rooms / history** (`/history`): saved room sheets with score and band, use and delete, history list with one tap reuse, clear history, empty states with a next step.
7. **Settings** (`/settings`): profile card (picture, name, email, sign in method, password reset, sign out) or guest account card, your rooms, history with reuse and clear, help and about with version from app config.
8. **Help** (`/help`): plain answers, disclaimer, back to air check.
9. **States**: loading dots for coach and auth, error and message lines in place, saved and reuse confirmations where the user is looking, empty states for saved rooms and history.

## Transition and animation plan

- Welcome to Air: fade into the aurora, dial springs in with a stagger, bubbles idle.
- Air to Plan to Coach to Rooms: top segmented tab press pops the selected pill; screens fade with staggered sheet rises.
- Chip select: scale pop with overshoot settle, filled indigo state, light haptic.
- Dial: ring sweeps to the new score as inputs change; whole dial breathes slowly (scale 1 to 1.025) like a resting breath.
- Checklist tick: box fills mint, text strikes through, count updates in place.
- History or saved room reuse: navigates to Air with a reuse banner at the top and the dial already showing the loaded room, so the change is visible where the user lands.
- Refresh: bubbles rise and swell while refreshing; content settles with a spring.
- Buttons: spring compress to 0.95, glow tightens, haptic tap; loading shows bouncing dots, never a frozen button.

## Responsive

Breakpoints from `useResponsive`: compact under 600 (phones 360/390/430), medium 600 to 840 (foldable folded, content cap 640), wide 840 to 1280 (tablet and foldable unfolded, two pane: dial and inputs beside ventilation and actions), desktop 1280 and up (centered shell, cap 1120). No horizontal scrolling; tap targets at least 44px; layouts reflow on resize and rotation.

## Quality and distinctness check

Scored against the eight shared premium rules (bold display type, one theme color, everything rounded, hero plus sheet, whitespace, recurring micro components, editorial composition, big number typography) and for distinctness from the previous app (cream paper, deep green and coral, a geometric sans, bottom dock with raised centre button, transit route list, train refresh).

| Screen | Premium quality | Distinctness |
| --- | --- | --- |
| Welcome | 9/10 serif display headline, aurora, pill entries, restraint | 10/10 no cream, no dock, bubbles mark |
| Air check | 9/10 dial hero, big number, stacked sheets, chips | 10/10 circular dial vs leave by time, top tabs |
| Action plan | 9/10 numbered sheets, minute pills, checklist | 9/10 ordered air actions vs station route list |
| Room detail | 8/10 quiet table, big dial | 9/10 estimate transparency table is new |
| Coach | 8/10 kind chips, badge, dots | 8/10 same coach pattern, new palette and type |
| Rooms | 8/10 stacked sheets, score figures | 9/10 room sheets vs trip cards |
| Settings | 8/10 glass cards on aurora | 9/10 top tabs replace the dock |
| Help | 8/10 sheet Q and A | 8/10 new subject, palette and type |

No screen could be mistaken for the previous app: different font family, palette, navigation chrome, hero, card shape and refresh motif.
