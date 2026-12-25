# Maestro to e2e: `release_tests`

Source: `.maestro/release_tests` (23 flows). Maestro stays as it is; this suite sits beside it.
18 flows are ported, 5 are not.

## Setup

- App: 7.252.0, the `duckduckgo-ios-app` artifact of DuckDuckGo's CI run 51722127767 (commit `21805d6ea`)
- Simulator: iPhone 16, iOS 27.2. CI uses iOS 18.2, which could not be downloaded.
- e2e 0.26.1, @e2e-dev/mobile 0.13.1, Maestro 2.13.0, Apple M5 Pro
- Run: `IOS_DEVICE=<simulator name> IOS_APP=<path to DuckDuckGo.app> npx e2e run`

## Status

Each run starts from a reinstalled app.

| Flow | Maestro here | e2e |
| --- | --- | --- |
| The 14 flows in the timing table | 3/3 | 3/3 |
| firebutton | fails | 3/3 |
| tab-switcher-selection | fails | 3/3 |
| tabswitcher | fails | 3/3 |
| ai-chat | fails | 10/11, one unexplained failure: the keyboard's Go key was not found |
| application-lock | fails | not ported |
| password-authentication | fails | not ported |
| password-management | fails | not ported |
| password-autofill | fails | not ported |
| ai-chat-ipad | fails (iPad simulator) | not ported |

Maestro's failures are on iOS 27.2, not on the iOS version DuckDuckGo runs the flows on.

- `application-lock`, `password-authentication`, `password-management`: Apple's passcode sheet is not in the
  accessibility tree on this iOS version, for either runner.
- `password-autofill`: Maestro stops at "Use a strong password from DuckDuckGo?". It needs the passcode sheet later too.
- `ai-chat-ipad`: Maestro does not find `Settings.AIFeatures.Picker.SearchOnly`.

## Timing

Three rounds of the 14 flows Maestro passes here. One command per runner per round, same build and simulator,
alternating order. Wall clock, including runner startup.

| Round | First | Maestro | e2e |
| --- | --- | --- | --- |
| 1 | Maestro | 992 s | 657 s |
| 2 | e2e | 996 s | 642 s |
| 3 | Maestro | 997 s | 630 s |
| Median | | 996 s | 642 s |

Both runners passed 42 of 42. An earlier set gave 995, 996, 995 s for Maestro (42/42) and 675, 654, 698 s for e2e
(41/42). Its e2e failure was the `press('Enter')` problem below, and the tests changed after it.

Median seconds per flow, without runner startup:

| Flow | Maestro | e2e |
| --- | --- | --- |
| ai-chat-iphone-ipad-flag | 72 | 45 |
| ai-chat-settings | 74 | 25 |
| autoclear | 85 | 52 |
| backbutton-close-tab | 49 | 33 |
| backgrounding | 69 | 50 |
| bookmarks-multi | 112 | 79 |
| bookmarks | 104 | 84 |
| browsing | 27 | 15 |
| content-blocking | 115 | 55 |
| emailprotection | 35 | 15 |
| favorites | 66 | 43 |
| local-storage | 74 | 61 |
| refresh | 29 | 16 |
| tabs | 76 | 61 |

## Differences from the Maestro flows

- Asserts that only wait for the next tap's target are gone; a tap waits for its target. The other checks are kept.
- `autoclear` and `backgrounding`: Maestro swipes around the home screen and taps the app icon. The port reopens
  the app, after a 6 s wait in `autoclear`, which needs more than 5 s of real time.
- `ai-chat`, `tab-switcher-selection` and `tabswitcher` use the controls iOS 26 and later show, so they are not in the
  timing and may need changes for iOS 18.
- `setup()` reinstalls the app. `app.clearState()` keeps the app group container, where bookmarks are stored.
- `tapUntil` and `tapAway` repeat taps the app drops during animations (see `.maestro/AGENTS.md`).
- `submit()` taps the keyboard's Go key. `press('Enter')` waits for the app to go idle and sometimes hangs while a page loads.
