# Messenger links

Open the prototype through [the local server](http://127.0.0.1:8765/). Copy the URL after opening a view or control. Everything after the hash is handled by the browser, so refreshing a link works on a static server.

## Examples

| View | Open |
|---|---|
| Focused Sapps list | [All Sapps](http://127.0.0.1:8765/#/inbox/sapps) |
| Focused chat | [Invoice bot](http://127.0.0.1:8765/#/inbox/sapps/invoice-bot) |
| Chat sign menu | [Invoice bot actions](http://127.0.0.1:8765/#/inbox/sapps/invoice-bot?menu=sapps%2Finvoice-bot) |
| Confirmation only | [Archive prompt](http://127.0.0.1:8765/#/inbox/sapps/invoice-bot?confirm-archive=sapps%2Finvoice-bot) |
| Nested project | [iOS UI with both parents expanded](http://127.0.0.1:8765/#/inbox/all/projects/ios-ui?expand=design-system&expand=design-mobile) |
| Direct message | [Your account](http://127.0.0.1:8765/#/inbox/dms/fatmah.alqaisi) |
| Agent chat | [Agent n13](http://127.0.0.1:8765/#/inbox/dms/agents/agent_n13) |
| Calendar | [Week view](http://127.0.0.1:8765/#/calendar/all/threads/p2p-core/date/week/2026-12-30) |
| Board | [First ASAP task in edit mode](http://127.0.0.1:8765/#/board/sapps/invoice-bot?edit=asap-0) |
| Files | [files](http://127.0.0.1:8765/#/files/all/threads/p2p-core/browse/files) · [notes](http://127.0.0.1:8765/#/files/all/threads/p2p-core/browse/notes) · [my files](http://127.0.0.1:8765/#/files/all/threads/p2p-core/browse/my-files) · [my notes](http://127.0.0.1:8765/#/files/all/threads/p2p-core/browse/my-notes) |
| Preview | [PDF with discussion closed](http://127.0.0.1:8765/#/files/sapps/invoice-bot/browse/files/specs/open/file/handshake-flow.pdf?discussion=closed) |
| Apps | [Bots category](http://127.0.0.1:8765/#/apps/sapps/invoice-bot/browse/apps/bots) |
| Account | [Agent selector](http://127.0.0.1:8765/#/inbox/sapps/invoice-bot/account/agents) |
| Notes | [Second question with first option selected](http://127.0.0.1:8765/#/inbox/sapps/invoice-bot/notes?question=2&choice=0) |
| Comments | [First comment confirmation](http://127.0.0.1:8765/#/inbox/sapps/invoice-bot/comments?confirm-comment=0) |

## Path order

1. Start with `#`. Links use the saved theme by default. To override it, put `theme` last, for example [Glass dark](http://127.0.0.1:8765/#/inbox/sapps/invoice-bot?theme=GlassDark) or [Mochi light with a compact sidebar](http://127.0.0.1:8765/#/inbox/sapps/invoice-bot?sidebar=compact&theme=Main). Values are `GlassDark`, `Glass`, `MainDark`, and `Main`.
2. Append `/inbox`, `/calendar`, `/board`, `/apps`, or `/files`.
3. Append the sidebar view. Use `/all` for the full sidebar or `/pins`, `/projects`, `/threads`, `/dms`, or `/sapps` for a focused group. Stop here for a focused group overview.
4. For a chat, append its kind and name. Kinds are `projects`, `threads`, `dms`, `agents`, and `sapps`. Omit the kind when it matches the focused group. Encode spaces and punctuation in names.
5. Append the section detail, if any. Calendar uses `/date/{day|week|month|year}/YYYY-MM-DD`. Files and apps use `/browse/{files|notes|my-files|my-notes|apps}` followed by an optional folder.
6. Profile opens on the active identity’s own inbox chat. Older profile links normalize to that chat. Additional views include `/profile`, `/open/file/{name}`, `/open/app/{name}`, `/open/tbd/{column}-{index}`, `/account`, `/account/agents`, `/notes`, and `/comments`.

## Control state

The query follows the path inside the hash. Copy generated values for identifiers, lists and layout settings. Indices start at zero except for question numbers.

| Area | Query keys |
|---|---|
| Sidebar | `sidebar=compact`, `hidden`, repeatable `expand` and `fold`, `sections=open` (left), `sections=header` (chat header) |
| Chats | `pins`, `muted`, `archived`, `order.{group}`, `menu`, `confirm-archive` |
| Profile | `identity`, `seen`, `avatar.{agent}` |
| Calendar | `offset`, `await`, `base`, `slot` |
| Board | `status`, `edit`, `tasks` for built-in task order, status and draft flags |
| Item preview | `discussion=closed` |
| Notes and comments | `question`, `choice`, `confirm-note`, `confirm-comment`, `marker` |
| Command picker | `commands`, `option` |

A confirmation link opens a prompt and never submits it. URLs contain visible identifiers and UI choices. Hover effects, pointer position, animations and text entry are excluded. This prototype has no shared data store. New messages, uploads, typed edits and newly created records are local to the loaded page. A link cannot recreate that content after reload or in another browser.

### Section pins

Each entry in `pins` saves a chat and section. Inbox uses the original chat ID. Prefix other chat IDs with `ca:`, `bo:`, `ap:`, or `fi:` for Calendar, Board, Apps, or Files. For example, the decoded value `bo:$relay-cutover,$relay-cutover` pins both Board and Inbox for the same project. Pinning and unpinning affect only the chosen section.
