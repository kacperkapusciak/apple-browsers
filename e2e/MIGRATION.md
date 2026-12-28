# Maestro to e2e: DuckDuckGo for iOS

Source: `.maestro` (139 flows). Maestro stays as it is; this suite sits beside it.

**116 of the 139 flows are ported and proven.** Proven means the test passed three runs in a row, each from a
reinstalled app. The other 23 are listed under [Exceptions](#exceptions).

| `.maestro` folder | Flows | Proven | Tests |
| --- | --- | --- | --- |
| `ad_click_detection_flow_tests` | 14 | 14 | `tests/ad-click` |
| `browser_features` | 17 | 17 | `tests/browser`, `tests/ipad/duck-ai` |
| `data_clearing_tests` | 3 | 2 | `tests/data-clearing` |
| `duckplayer_classic` | 10 | 0 | |
| `duckplayer_native` | 10 | 0 | |
| `ipad_duckai` | 1 | 0 | `tests/ipad/duck-ai` |
| `onboarding_tests` | 3 | 2 | `tests/onboarding` |
| `privacy_tests` | 15 | 15 | `tests/privacy` |
| `release_tests` | 23 | 23 | `tests/release`, `tests/ipad/duck-ai` |
| `security_tests` | 8 | 8 | `tests/security` |
| `sync_tests` | 6 | 6 | `tests/sync` |
| `ui_test_overrides` | 1 | 1 | `tests/overrides` |
| `unified_toggle_input` | 28 | 28 | `tests/duck-ai` |
| Total | 139 | 116 | |

One test per flow, except that onboarding 01 and 02 are one test.

## Setup

- App: 7.252.0, the `duckduckgo-ios-app` artifact of DuckDuckGo's CI run 51722127767 (commit `21805d6ea`)
- iPhone 16 and iPad simulators on iOS 27.2. DuckDuckGo's CI uses iOS 18.2, which Apple no longer offers for download.
- e2e 0.26.1, @e2e-dev/mobile 0.13.1, Maestro 2.13.0, Apple M5 Pro

## Running

```sh
export IOS_APP=<path to DuckDuckGo.app>
IOS_DEVICE=<iPhone simulator> CODE=<recovery code> npx e2e run
IPAD_DEVICE=<iPad simulator> npx e2e run --config e2e.ipad.config.ts
```

`CODE` is only for `tests/sync/shared-account`: the recovery code of a Sync account on the development server. CI
creates one with the [sync_crypto action](https://github.com/duckduckgo/sync_crypto/tree/main/action), and so can you.
The tests use live sites, so they need a steady connection.

## Exceptions

| Flows | Why |
| --- | --- |
| 20, `duckplayer_classic` and `duckplayer_native` | The app hides Duck Player on iOS 18.4 and later. Not included: proving them needs an older iOS. |
| `ipad_duckai_bar_controls` | The iOS driver leaves out elements that hang outside their scroll view, so e2e cannot see the four controls ([e2e#4440](https://github.com/e2e-inc/e2e/issues/4440)). Maestro passes. Marked as an expected failure. |
| `data_clearing_tests/01_fire_proofing` | The debug build crashes on `assertObjectDeallocated` at the second fire button, in Maestro too. Skipped. |
| `onboarding_tests/03` | Not ported. The Dock step at the end of the journey seems to be gone from the app. |

## Differences from the Maestro flows

- **Face ID instead of a passcode.** iOS 26 and later leave the passcode sheet out of the accessibility tree
  ([e2e#4375](https://github.com/e2e-inc/e2e/issues/4375)). The flows that type a passcode use Face ID here, so the
  passcode sheet itself is not tested.
- **Onboarding follows today's screens.** The flows expect a button and app variants that no longer exist. 01 and 02
  differed only in a Dock step that everyone now gets.
- **A shorter bookmarklet in privacy 12.** iOS reports only the first 512 characters of a field, so `fill` cannot
  confirm a longer one.
- **Changed labels and ids.** Some controls have other names in this version or on iOS 26 and later. These tests may
  need changes for iOS 18.
- **Safe search is reset first** in data clearing 02. The simulator keeps duckduckgo.com's cookies outside the app, so
  they survive a reinstall.
- `autoclear` and `backgrounding`: Maestro swipes around the home screen and taps the app icon. The port reopens
  the app, after a 6 s wait in `autoclear`, which needs more than 5 s of real time.
- Asserts that only wait for the next tap's target are gone; a tap waits for its target. The other checks are kept.
- `setup()` reinstalls the app. `app.clearState()` keeps the app group container, where bookmarks are stored.
- `tapUntil` and `tapAway` repeat taps the app drops during animations (see `.maestro/AGENTS.md`).
- `submit()` taps the keyboard's Go key. `press('Enter')` waits for the app to go idle and sometimes hangs while a page
  loads ([fix](https://github.com/e2e-inc/e2e/pull/4371)).

## Timing

Only these 14 flows were timed: the ones in `release_tests` that Maestro passes here. Three rounds. One command per runner per round, same build and simulator,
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
