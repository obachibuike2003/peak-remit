# Peak Remit design notes

Read this before changing any screen. Front end only: all data is fake and comes from
`src/services/bank.ts`. The app never collects or saves a real BVN, NIN, PIN or card number.

## Look

Based on the goals app reference the owner approved, recoloured to red and white.

- Shine and fonts follow the owner's second reference, Eazy2buy (2026-12-27).
- Fonts: Outfit for headings, buttons and big amounts; Plus Jakarta Sans for the rest. Set a
  `variant`, never `fontWeight`. Outfit has no naira sign, so `assets/fonts` holds our own copy with
  it added (`scripts/make-heading-font.py`).
- Gloss: `Gloss` fills red buttons and anything switched on, `Bubble` is the glass circle behind
  icons and keypad keys, `CardShine` is the red card with rings, a gold corner and moving light.
- Bottom tabs: floating white bar with an icon and a name; the open tab is red.
- White and red only: pure white page and cards, soft shadows with faint neutral outlines, no grey
  page. Gold appears only as the light in the corner of red cards. White is the default even when the phone is in dark mode; dark mode is an in-app switch.
- Text is near-black `#141414`. Bright red `#E8102E` (the owner asked for brighter than the
  brief's `#C8102E`) is the only accent.
- Green is used only for successful payments. Failed and error states use an icon and words.
- Tokens live in `src/theme/tokens.ts`. No colour values in screen files.
- Service, goal and transaction icons: thin red Ionicons outlines in a pale red glass bubble, always
  through `Art`. The profile face is Fluent Emoji (MIT, `assets/avatar/LICENSE.txt`). Everything else uses Ionicons. Styling: `StyleSheet` and `useTheme()`.

## Screen map

```
tabs (5): Home, Payments, Cards, Ajo (Personal) or Bot (Business), Profile

(auth)        welcome (opening + 3 slides), sign-in, forgot-passcode,
              phone?purpose=signup|login, code?purpose=signup|device|reset, identity,
              selfie, passcode?purpose=signup|reset, pin, success
(tabs)
  index       Home      -> transactions, services, customize
  payments    Payments  -> (transfer), (bills), transactions
  cards       Cards     -> card/[id] -> card/limit, card/replace; card/new
  bot         Bot       -> bot/connect, bot/pin (turns it on), bot/fix, bot/pay (USDT on Bybit, acted out; Orders, Insights, Transfers and Settings switch inside the tab)
autopay       (from All services) -> autopay/[id], autopay/send, and the pay/ forms with auto=1
savings       (from All services) -> goal/[id], goal/new, spend-save
spend-save    (Home icon) -> spend-save/out. Off at first. After a successful payment, 1, 2, 5 or 10% moves to a pot (`services/spend-save.ts`). Each account has its own pot
  profile     Profile   -> account/tier, account/security -> account/change-code, notifications/settings,
                           support -> support/chat, support/report, support/dispute/[id]; invite
  Home bell             -> notifications
  Profile, Payments (Business) -> P2P autopay (Bot tab), Business details (Level 3 to 5) and Orders to deliver (vendor side of Pay on delivery)
  Home switch           -> Personal or Business account, each with its own balance and history
  Freezing the account and the daily limit of each account level are enforced in `services/bank.ts`,
  so every payment follows them. PinSheet asks for the PIN for changes that are not payments.
send          index (person), amount, review, pin, result. Withdraw reuses it with the
              person's own account
pay           airtime, data, electricity, tv, education, flights, international, then one shared
              review, pin, result. Goals, locks, ajo and stocks use the same three pages
transactions, transaction/[id], receipt/[id], statement
goal/[id], goal/new, goal/move (in or out), goal/auto, locked, locked/new, budget
ajo (My circles | Join public), ajo/[id], ajo/new (private or public), ajo/join/[id], ajo/verify
stocks, stocks/[ticker], stocks/trade
services (every service icon), customize (pick up to 11 icons for Home, three rows with More)
card/[id] -> card/limit, card/replace; card/new
support, report, dispute/[id], referrals
```

- Payment flows are their own groups. A result screen cannot go back into the flow, so a
  payment is never sent twice by accident.
- Every core screen is at most two taps from a tab.

## Stages (stop for approval after each)

1. Screen map, theme, reusable components, Home and Goal details as the look sample
2. Welcome, onboarding and login
3. Home, transfers and transactions
4. Bills, savings and budgeting
5. Cards, support, referrals and profile
6. Dark mode check, accessibility, testing and polish

