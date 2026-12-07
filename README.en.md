# Yahoo! Mail Japan Redesign: no ads, modern UI, dark mode

[日本語](README.md) | **English**

A userscript that gives Yahoo! Mail Japan (desktop web, `mail.yahoo.co.jp`) a clean, modern interface and removes every ad and promo on the page.

**Install: [GreasyFork](https://greasyfork.org/scripts/609514) (recommended) · [from GitHub](https://raw.githubusercontent.com/JovanCai/yahoo-mail-japan-ui/main/yahoo-mail-japan-ui.user.js)** (needs Tampermonkey or Violentmonkey)

## Features

**Ad removal**
- The fake-mail ad at the top of the message list
- The large side-column ad (the whole column goes, so the list gets wider)
- The ad below the message body in the reading pane
- Header promo text, PayPay points, coupon links and the web search box (can be turned off)

**New interface**
- One-row header; the Calendar link moves into it, saving a full row
- Sidebar with a segmented Mail / Contacts switch, a prominent Compose button and a rounded highlight for the current folder
- Folder and toolbar icons replaced with a consistent line-icon set
- Message list and reading pane as rounded cards; round sender avatars
- Selected mail gets an accent background and side bar; unread mail is bold with a dot
- Larger subject and more line spacing in the reading pane
- Toolbar buttons get icons; Reply and its ▼ become one split button
- Reply / Report / More menus get icons, roomier rows and shortcut key chips
- The Move dialog's folder list gets icons and a clear selected state
- While you scroll down through a message, the list scrolls up only until the open mail's row reaches the top, then that row stays pinned (preview "below, scrolling" mode; can be turned off)
- Consistent font stack and slim scrollbars

**Readability**
- All UI text meets a 4.5:1 contrast ratio (WCAG AA) in both light and dark themes
- In HTML mail, text that nearly matches its background (contrast below 3:1, no explicit color) is switched to white or black
- Sender initial avatars keep their hue but are darkened until white letters are readable
- The header username adapts to its length: circle for 1–2 characters, pill for longer names, ellipsis with a tooltip when too long

**Settings** (gear button in the header, or "Appearance settings" in the userscript menu)
- Theme: system / light / dark
- 6 accent colors, each readable with white text
- Density: comfortable / compact
- Toggles: hide ads, hide header promos, round avatars, new icons, pin the open mail while reading
- UI language: 日本語 / 中文 / English / same as browser (Japanese by default)

## How it works

Yahoo Mail uses styled-components, so class names are build-time hashes. The script:

- anchors layout on stable hooks: `data-cy` attributes, header ids and the `tagYads*` ad container ids;
- reads Yahoo's own style rules to tell each row's and folder's original state (selected, read, unread) and tags them with its own classes;
- remaps every color in Yahoo's style rules: the red/pink brand color becomes your accent, and in dark mode lightness is inverted. Menus, dialogs and the compose screen follow automatically.
- HTML message bodies stay on white so senders' hard-coded colors stay readable.

It only changes how the page looks. It does not read or send any mail content and makes no network requests.

## License

[MIT](LICENSE)
