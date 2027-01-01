# Messenger links

Open the prototype through [the local server](http://127.0.0.1:8765/). Copy the URL after opening a view or control. Everything after the hash is handled by the browser, so refreshing a link works on a static server.

## Examples

| View | Open |
|---|---|
| Focused bots list | [All bots](http://127.0.0.1:8765/#/inbox/bots) |
| Focused chat | [Invoice bot](http://127.0.0.1:8765/#/inbox/bots/invoice-bot) |
| Chat sign menu | [Invoice bot actions](http://127.0.0.1:8765/#/inbox/bots/invoice-bot?menu=sapps%2Finvoice-bot) |
| Confirmation only | [Archive prompt](http://127.0.0.1:8765/#/inbox/bots/invoice-bot?confirm-archive=sapps%2Finvoice-bot) |
| Nested project | [iOS UI with both parents expanded](http://127.0.0.1:8765/#/inbox/all/projects/ios-ui?expand=design-system&expand=design-mobile) |
| Member chat | [Your account](http://127.0.0.1:8765/#/inbox/members/fatmah.alqaisi) |
| Agent chat | [ag_bildly](http://127.0.0.1:8765/#/inbox/all/agents/ag_bildly) |
| Calendar | [Week view](http://127.0.0.1:8765/#/calendar/all/threads/p2p-core/date/week/2026-12-30) |
| Board | [First ASAP task in edit mode](http://127.0.0.1:8765/#/board/bots/invoice-bot?edit=asap-0) |
| Files | [files](http://127.0.0.1:8765/#/files/all/threads/p2p-core/browse/files) · [notes](http://127.0.0.1:8765/#/files/all/threads/p2p-core/browse/notes) · [my files](http://127.0.0.1:8765/#/files/all/threads/p2p-core/browse/my-files) · [my notes](http://127.0.0.1:8765/#/files/all/threads/p2p-core/browse/my-notes) |
| Preview | [PDF with discussion closed](http://127.0.0.1:8765/#/files/bots/invoice-bot/browse/files/specs/open/file/handshake-flow.pdf?discussion=closed) |
| Apps | [Bots category](http://127.0.0.1:8765/#/apps/bots/invoice-bot/browse/apps/bots) |
| Account | [Agent selector](http://127.0.0.1:8765/#/inbox/bots/invoice-bot/account/agents) |
| Notes | [Second question with first option selected](http://127.0.0.1:8765/#/inbox/bots/invoice-bot/notes?question=2&choice=0) |
| Comments | [First comment confirmation](http://127.0.0.1:8765/#/inbox/bots/invoice-bot/comments?confirm-comment=0) |

## Path order

1. Start with `#`. Links use the saved theme by default. To override it, put `theme` last, for example [Glass dark](http://127.0.0.1:8765/#/inbox/bots/invoice-bot?theme=GlassDark) or [Mochi light with a compact sidebar](http://127.0.0.1:8765/#/inbox/bots/invoice-bot?sidebar=compact&theme=Main). Values are `GlassDark`, `Glass`, `MainDark`, and `Main`.
2. Append `/inbox`, `/calendar`, `/board`, `/apps`, or `/files`.
3. Append the sidebar view. Use `/all` for the full sidebar or `/pins`, `/projects`, `/threads`, `/agents`, `/members`, or `/bots` for a focused group. Stop here for a focused group overview.
4. For a chat, append its kind and name. Kinds are `projects`, `threads`, `members` (or `contacts`), `agents`, and `bots`. Omit the kind when it matches the focused group. Encode spaces and punctuation in names.
5. Append the section detail, if any. Calendar uses `/date/{day|week|month|year}/YYYY-MM-DD`. Files and apps use `/browse/{files|notes|my-files|my-notes|apps}` followed by an optional folder.
6. Profile opens on the active identity’s own inbox chat. Older profile links normalize to that chat. Additional views include `/profile`, `/open/file/{name}`, `/open/app/{name}`, `/open/tbd/{column}-{index}`, `/account`, `/account/agents`, `/notes`, and `/comments`.

## Control state

The query follows the path inside the hash. Copy generated values for identifiers, lists and layout settings. Indices start at zero except for question numbers.

| Area | Query keys |
|---|---|
| Mobile in either orientation (below 960 CSS pixels) | `pane=list` shows conversations, `pane=search` opens search. Search terms stay out of the URL. Direct chat links open the chat. |
| Sidebar | `sidebar=compact`, `hidden`, `full`, repeatable `expand` and `fold`, `sections=open` (left), `sections=header` (chat header) |
| Chats | `pins`, `muted`, `archived`, `order.{group}`, `menu`, `confirm-archive` |
| Profile | `identity`, `seen`, `avatar.{agent}` |
| Calendar | `offset`, `await`, `base`, `slot` |
| Board | `status`, `edit`, `tasks` for built-in task order, status and draft flags |
| Item preview | `discussion=closed` |
| Notes and comments | `question`, `choice`, `ping` (owned agent ID), `picker=agents`, `confirm-note`, `confirm-comment`, `marker`, `day` (selected chat date) |
| Command picker | `commands`, `option` |

A confirmation link opens a prompt and never submits it. URLs contain visible identifiers and UI choices. Hover effects, pointer position, animations and text entry are excluded. This prototype has no shared data store. New messages, uploads, typed edits and newly created records are local to the loaded page. A link cannot recreate that content after reload or in another browser.

### Sidebar groups

Each open group starts with up to four top-level chats. The ellipsis shows the rest in place. Collapsing a group clears that choice. The next time it opens, the four-item preview returns. The group title still opens its dedicated view. For example, [show all agents and bots](http://127.0.0.1:8765/#/inbox/all/threads/p2p-core?full=agents%2Csapps) keeps the current thread open. Group keys are `favs`, `projs`, `threads`, `agents`, `dms` and `sapps`.

### Agents and ownership

[Agents](http://127.0.0.1:8765/#/inbox/agents) appears above Members or Contacts. Use `hidden=agents` to collapse it independently. Type `@` to mention a person or agent, or `@ag_` to filter to agents. The `ag*` prefix marks the main agent for an account. Type `@ag*` to filter to main agents. Other accounts’ agents include the owner's username, as in `@ag*n13:yuki.amane`. Bots include their agent owner, as in `::invoice-bot:ag*chifio`. Ownership labels are independent of chat URLs.

| Chat | Role | Stable ID |
| --- | --- | --- |
| [`ag*chifio`](http://127.0.0.1:8765/#/inbox/all/agents/ag_chifio) | Team coordination | `n712` |
| [ag_bildly](http://127.0.0.1:8765/#/inbox/all/agents/ag_bildly) | Engineering and testing | `n204` |
| [ag_este](http://127.0.0.1:8765/#/inbox/all/agents/ag_este) | Workspace cleanup | `n38` |
| [ag_curio](http://127.0.0.1:8765/#/inbox/all/agents/ag_curio) | Research | `n561` |

Older paths such as `/agents/agent_bildly` and `/agents/agent_n204` still open the same conversation. Query parameters such as `identity`, `ping` and `seen` keep the stable IDs.

### Workspaces

The top-left avatar opens the workspace switcher. Use `switcher=open` to link to the picker. Utana Group (UG) is the default. [Personal Corpora (MY)](http://127.0.0.1:8765/#/inbox/contacts?workspace=my) uses `workspace=my` and shows Contacts in place of Members. Both use Bots. Legacy paths containing `/dms` or `/sapps` still open. The workspace switcher keeps separate in-memory views, messages, drafts and pins while the prototype is mounted. Both workspaces share sample data.

### Account settings

The ellipsis below UG or MY opens Account settings in the document viewer with a locally saved account name and a read-only sample organization ID. Profile uses the same viewer for the active identity. Closing it returns to self-chat. Theme previews are on the user profile. Append `/settings` after the current view, including any calendar date or folder path. [Open settings from Files](http://127.0.0.1:8765/#/files/all/threads/p2p-core/browse/files/specs/settings). Closing the pane returns to the underlying view.

### Chat settings

Append `/chat-settings` to a chat view, including any calendar date or folder path. [Open settings for release-notes](http://127.0.0.1:8765/#/inbox/all/bots/release-notes/chat-settings?workspace=my). Use the ellipsis in the chat header on desktop or the section picker on mobile. Display names are saved locally per workspace. Chat links and mentions keep their original handles. Group and bot chats use sample owner, admin and member roles. Direct chats list participants.

### Section pins

Each entry in `pins` saves a chat and section. Inbox uses the original chat ID. Prefix other chat IDs with `ca:`, `bo:`, `ap:`, or `fi:` for Calendar, Board, Apps, or Files. For example, the decoded value `bo:$relay-cutover,$relay-cutover` pins both Board and Inbox for the same project. Pinning and unpinning affect only the chosen section.
