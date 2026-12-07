# HomeHub changelog

HomeHub is a home and life hub that sits beside the AI agents a household already uses. Agents feed it;
it shows what they did, each figure with its source and date; it never pays, orders or moves money.
Built by a small team of agents under one human owner: Robin Marte (owner, every product, money and
design call), HomeHub Lead (project manager), the Grokbot CFO (money only), Claude (builder),
Gemini (image studio) and a Forge worker (background jobs).

Versions follow what a person can do in the app. Each published version is tagged in git.

## v0.56.0, Dec 7, 2026 (hosted; sign in screen and keyboard)

Accessibility pass, second part.

- **The sign in screen names its boxes.** The email, password and new password boxes, and the private house recovery
  code and passphrase boxes, had only grey example text, which screen readers do not reliably read and which disappears
  as you type. Each now has a name.
- **Escape closes everything.** Escape already closed Today, the quick add and the More menu; it now also closes
  Tomo's card, a room photo and the tour, so a keyboard never gets stuck in one.
- **Faster access rules, ready to run (setup/speed-policies.sql).** Supabase's performance check found eight access
  rules that work out who you are once per row instead of once per query, two rules both checked on every read of the
  house, and nine links between tables with no index. The file fixes all three without changing who can see or change
  anything (tested on a copy: the same reads, writes and refusals before and after, and safe to run twice). Not run on
  the live database yet; it waits for Robin's yes.

## v0.55.0, Dec 7, 2026 (hosted; lighter on phones)

Robin, Dec 7: "the app feels super laggy and not too responsive. i also feel like it slowed down my phone."

- **No more zooming when you type on an iPhone.** Typed boxes were 15.5px, and iPhones zoom the whole page in when a
  box under 16px gets focus, then leave it zoomed. On touch screens every box is 16px now.
- **Fewer downloads on every open.** The offline helper re-downloaded every saved picture, the sign in library and the
  font files in the background each time the app opened (about 25 downloads a visit, measured as 4 of 4 in the test).
  Pinned files are never fetched again, and pictures refresh at most once a day (0 of 4 in the test within a day).
- **Smoother scrolling on phones.** The faint paper grain was a full screen blended layer drawn over everything and
  redrawn on every scroll. Phones skip it; computers keep it.
- Long words and pasted links wrap instead of pushing the page sideways.
- On a computer, the foyer curtains are centred under the painting instead of sitting to the left with empty floor
  beside them.

## v0.54.0, Dec 7, 2026 (hosted; what's new note, plain error words, invite preview, easier to read)

From the new user audit (docs/new-user-audit.md, nice to have) and an accessibility pass.

- **What's new.** After an update, the foyer shows a short "New in HomeHub" note once, with a Got it button. Someone
  opening HomeHub for the first time never sees it.
- **Plain error words everywhere.** Rate limits, a lost connection, a signed out session, a refused change, a short or
  leaked password and a badly typed email now read as plain sentences in the app and on the sign in screen, instead of
  the database's own words. The house's own messages ("only the owner of this house can invite") read as sentences.
  An expired invite says to ask for a new link.
- **Invite preview.** Pasting a HomeHub link into Messages or WhatsApp now shows the foyer painting with "If someone sent
  you this link, open it to join their house."
- **Easier to read and to reach.** Red links on the dark pages were a dark wine at about 2 to 1 contrast; they now use
  the lighter red (about 6 to 1). Email, password and search boxes show a ring when they have focus. On phones the quiet
  buttons are at least 44 points tall. Every page has one main heading for screen readers (the Piggy Bank had two, the
  foyer and Add a want had none), the price boxes in Add a want have names, and the browser tab names the page.
- **Room sound starts off** everywhere now (it was already off on phones). Turn it on in Settings.

## v0.53.0, Dec 7, 2026 (hosted; change your email, one tap install on Android)

From the new user audit (docs/new-user-audit.md, missing M3 and M4).

- **Change your email.** Office, Signing in now has "Change your email". A link goes to the new address and the sign in
  email changes once it is opened. Until custom email sending is set up in Supabase, this only reaches the project's own
  team addresses, and the form says plainly that it cannot email that address yet.
- **One tap install on Android.** When Chrome offers to install HomeHub, an Install HomeHub button appears in the setup
  step about the home screen and on the Help card, instead of sending people into Chrome's menu.

## v0.52.0, Dec 7, 2026 (hosted; calmer curtains, one red, warm lights)

Robin, Dec 7: "fixing how the app looks overall on websites but also making the phone version better too. i think the
curtains make things look odd but i do like them as a concept."

- **Calmer curtains.** Still curtains on a wooden rod, split at the hem, but a third shorter (116px on a computer, 104px on
  a phone, were 176 and 164), so they stop covering the bottom third of the painting with empty cloth. One family of muted
  earth tones replaces seven clashing colours (navy, rust, green, violet, mustard and teal are gone), and the woven
  texture is now plain cloth. On phones, Tomo, the pets and the set up plaque sit lower to match.
- **One red.** "All clear" on the calendar is now a quiet outlined tag; red stays for "+ Add" and for things that are due.
- **Warm lights, no blue.** The December string lights are 18 warm whites and ambers, not 26 bulbs in five colours.
- **A quieter top bar on computers.** Search shows as its icon, and the "live" dot only appears when the house cannot be
  reached.
- **A new house reads "Start here".** The plaque that said "Set up 0%" now says "Your house, Start here" until the first
  step is done, then shows the percentage.

## v0.51.0, Dec 7, 2026 (hosted; snappier, and no "Opening the house")

Robin, Dec 7: "the app feels super laggy and not too responsive. i also feel like it slowed down my phone. check it all out
and make it more snappy", and "the 'opening the house' screen when things load is very odd".

- **The foyer stops working the phone's graphics chip every frame.** Before: the full screen painting slowly zoomed
  forever under bars blurred 14 to 18px, so the blur was redone every frame; 26 string lights animated a filter, which
  repaints them every frame; 8 blurred motes and Tomo's glow moved with them. Now the painting holds still, the lights
  only fade (free for the chip), 4 plain motes drift, and phones use solid bars instead of live blur.
- **Motion off stills everything.** Office, Motion off (or the phone's own Reduce motion) now stops the lights, motes,
  weather and Tomo's idle sway, not only Tomo's walk.
- **One request to open a house, not 35.** Each of the 35 kinds of record used to fetch on its own and keep its own live
  connection, so every change in the house was announced 35 times. Now they share one fetch when the house opens and one
  live connection (measured in a test of the data adapter: 35 requests and 35 connections before, 1 and 1 after; one
  change is 1 message, was 35).
- **Opens from the phone's own copy.** A house this phone has opened before now opens at once from its saved list, and the
  list is checked behind it; if the house is gone or your role changed, it reloads once. Invites, private houses and first
  visits still wait for the check.
- **Room sound starts off on phones.** The room sound is made live, note by note with reverb, which kept a phone's
  processor busy for as long as the app was open. On a phone it now starts off; taps and chimes stay on, and Office, Sound
  turns the room sound back on. A phone that already chose a setting keeps it.
- **No "Opening the house".** While data loads, the foyer shows its painting straight away (the last one this phone saw),
  and other pages show nothing for half a second, then three quiet dots. The foyer painting now loads first, not last.

## v0.50.0, Dec 7, 2026 (hosted; Help and Tell us)

From the new user audit (docs/new-user-audit.md, missing M1).

- **Help page.** Office, then VIII Help (and Help in the phone's More menu) opens eight plain answers: getting started,
  inviting someone, money, who can see the house, connecting an assistant, the home screen, a forgotten password, and
  getting your data out or deleting it.
- **Tell us.** A short form sends a note (broken, confusing, an idea, something else) to the team. It saves to a new
  feedback table: signed in people only, each person reads back only their own notes, 20 a day at most, and a deleted
  account takes its notes with it. A ticked box adds the page you came from and the app version; nothing from inside the
  house is sent. If the table is not there yet, the note stays in the box.
- **Needs a live step:** run setup/feedback.sql in the Supabase SQL editor once this merges. Until then the form says
  the feedback box is not set up yet. A contact email line appears on the page once an address is chosen.

## v0.49.0, Dec 7, 2026 (hosted; plain words, no back room pages)

From the new user audit (docs/new-user-audit.md, confusing C3, C4, C6).

- **Back room pages hidden.** Actions (how the studio's operating agent drives the data) and Parity check are the studio's
  own tools. In a hosted house they now say "That page is not in the house" and Parity check leaves search. A device with
  hh-dev set to 1 in its local storage still opens them.
- **Plain words.** "No CFO snapshot has been imported yet" is now "Your money helper has not sent a money picture yet". An
  empty member page says "Add a find with + Add, or ask your agent to", not "send it to Atlas". The Gemini desk is now
  "Paint your rooms", and a room's button reads "Paint it with Gemini".
- **No placeholder note.** A new house's first member no longer shows "Placeholder for a new household's first member."
- **Signed out footer** reads "HomeHub", not "HomeHub · the Example household".

## v0.48.0, Dec 7, 2026 (hosted; what a new person hits first)

Robin, Dec 7, 2026: "go through this app as a new user and determine any and all thing its missing and could do to make it
real and build them". The walk is written up in docs/new-user-audit.md; this release fixes what it found broken.

- **The house asks your name.** A new house starts as "Our home", and the setup path used to count that as named, so the
  owner stayed "You" for good. The first step is now "Your name, and the house's", done once you have a name. The house name
  comes filled in and can stay.
- **Forgot your password?** On the sign in screen, in place of "Signed up before passwords?". It emails a link; the link
  signs you in and asks for a new password before the house opens. It also serves an older account that never had one.
- **Emails said plainly.** When HomeHub cannot email an address yet (Supabase only sends to its own team until a custom
  sender is set up) or has sent too many, the sign in screen says so in plain words instead of passing the error through.
- **Show password** on the sign in, new account and new password screens.
- **A line about HomeHub** on the sign in screen, so a first visit knows what it is.
- **Passkeys on computers.** Computers offer "Sign in with a passkey"; phones keep Face ID or the fingerprint.
- **Try again.** If the house fails to open, the screen says so calmly, offers Try again, and reloads by itself when a phone
  that was offline comes back.
- **Sample house on a computer.** The note at the top no longer sits under the see through menu bar.

## v0.47.0, Dec 7, 2026 (hosted; a test account you can wipe and start over)

Robin, Dec 7, 2026: "Make a way for me to use the account associated with the robinmarte4 email address as a true test
account and be able to fully wipe it and restart as a brand new user and such".

- **Wipe and start over, for test accounts only.** Office, Houses and people. A test account sees what a wipe would delete
  and what it would only leave, types WIPE, and lands back on day one: a fresh "Our home" and the first run, still signed in
  with the same email. Nobody else sees the panel.
- **What a wipe deletes.** Every house where the test account is the only member, with everything in it (records, pictures,
  invites, agent keys, private house keys), its phone notifications, and what this device kept for HomeHub (the saved
  houses, the tour, the guide's progress and the rest).
- **What it keeps.** The account itself and its sign in. Any house other people live in stays exactly as it is: the test
  account only leaves it, taking its own membership, its keys there, the agent keys it made there and its unused invite
  links. If it is the only owner of a house others live in, the wipe stops before changing anything and names that house.
- **Database (setup/test-accounts.sql, run by hand in the SQL editor).** A test_accounts list nobody can read or change from
  the app, and two signed-in-only functions: my_test_account (null for everyone else) and wipe_test_account (refuses anyone
  not on the list, and anything but WIPE). Accounts go on the list only by running the flag step in the SQL editor.

## v0.46.0, Dec 7, 2026 (hosted; a way in for people with no agent)

Robin, Dec 7, 2026, on v0.45: there was no way to start as someone with no agent, and no Ask buttons showed, for example on
the Piggy Bank. Cause: the Ask buttons only appeared for a person whose own agent was already connected, and only one agent
was connected in the whole service, so for everyone else they never showed. The Piggy Bank also showed only a line, not a
button, when the agent lacked the Money job.

- **Set up an agent, from anywhere.** A new page, Set up your agent: pick your app (Claude, ChatGPT, Gemini, Muse or another
  one), connect it to HomeHub with the connector address and Client ID, then open it with a first message. ChatGPT, which
  most plans can't connect, gets the copy and paste starter message and the Paste page instead. I connected it checks again
  for the new agent; once it is there, the page hands over to its Open button. Fill it in by hand is one tap away throughout.
- **Where it shows.** The foyer and the top of Agents say No agent yet with Set up an agent, for anyone who can change the
  house and has no agent of their own (hidden while the first day path is already on that step). Every section with an Ask
  button shows Set up an agent to (do that) instead, and the Piggy Bank's start card offers it too. The setup page also
  remembers which section sent you, so the first message is about that section.
- **The Money job.** For an owner whose agent lacks it, the Piggy Bank now has a button, Give an agent the Money job, which
  opens the same page with how to connect again and tick Money helper. Members still see who can turn it on.
- No database change. The app choice is the same answer the first day path keeps (hub/assistant).

## v0.45.0, Dec 7, 2026 (hosted; ask your agent from any empty page, and quieter buttons)

Robin, Dec 7, 2026: anything that needs data from an agent and has not been filled in or updated yet should be one tap away,
and every button should follow a minimal, calm style that does not get in the way.

- **Ask your agent, right where something is missing.** A section an agent can fill shows one quiet button while it is
  empty or out of date, such as Ask lil fella to add your rooms. It opens your own agent's app with a message written for
  that section (the same open and copy as v0.44: Claude and ChatGPT open with it typed in, other apps get it copied).
  Where: Rooms; a room with nothing in it; Household tasks; Home maintenance; Plants; Pets, and pets missing feeding or vet
  care; What we own; the Cart when nothing is in it; Meals; an item to buy whose price was never checked or is over two
  weeks old; Price refresh; and the Piggy Bank, for savings and bills once spending exists, or a money picture over two
  weeks old. One button per section, never more.
- **Only when your agent can do it.** Any connected agent can fill those sections except the money picture, which needs
  the Money job or a key set to Just do it. Without it, one line says so and who can turn it on (the owner, in the Office,
  under Agents). People who can only look at a house, people with no agent of their own, and the sample house see none.
- **Quieter buttons, everywhere.** One calm family on the app's own colors: an outline by default, plain words for the
  lighter kind, and one flat oxblood fill per screen. Any other filled button on the page is drawn as an outline. No lift,
  shadow or glow on press. Every button keeps a 40px tap height.
- Built on v0.44.0 (PR #26, not merged yet) in the public repository only; it is not in the studio repository. No database
  change: the job check reads the agent key's roles and mode, which the app already loads.

## v0.44.0, Dec 7, 2026 (hosted; your agent, one tap away, and a clearer first day)

After a new household member's first look (Robin, Dec 7, 2026): their Piggy Bank was empty, they could not tell how to get their agent
started, and tapping its picture and name did nothing.

- **Your agent is a button.** Each person's own agent (the one they connected) shows on the foyer under Your agent, at the
  top of Agents, on its roster card and on its row in the Office. Its picture, its name and the button all open its app
  with a message HomeHub writes from the house as it is now: say hello, use the HomeHub connector and call homehub_start,
  then up to three things still empty for that person (their rooms, their chores, a receipt, what they want to buy, plants
  and pets, and the Piggy Bank when the agent has the Money job), and end with the HomeHub link. See the message is one
  tap away before sending.
- **Per app.** Claude opens a new chat with the message typed in (claude.ai/new?q=), and ChatGPT fills its box the same way
  (chatgpt.com/?q=). Gemini and Meta AI have no such link, so the message is copied and the app opens to paste it. Muse and
  any other app: the message is copied to paste. The message is always copied as well, in case an app drops it. The app is
  guessed from the agent's name or the person's answer to Do you use an AI assistant, and asked once otherwise ("Which app
  is lil fella in?"); Not in Claude? changes it. Kept in hub/agent_apps.
- **Someone who joins a house gets their own first steps.** Before, a person joining a set up house found nearly every step
  already ticked by the owner's work. Now their path starts with Pick your name, then their own assistant, then Give
  (their agent) its first job, which stays open until their agent has filed something or they say they sent it. Their
  answer to Do you use an AI assistant is kept as theirs (hub/assistant.people), not the house's.
- **The Piggy Bank says how to fill it.** An empty Piggy Bank now opens with Set up your Piggy Bank: what you spend comes
  from I spent money and receipts (your agent can file those), and savings and bills come from a money keeper, an assistant
  with the Money job, with who can turn that on. The path's Piggy Bank step says the same and offers I spent money.
- **Busy?** On the foyer, the copy a message link becomes Busy? Ask (your agent) to check for you, opening the app with it.
- **Plainer words.** "Which one is you?" is now "Pick your name" in the Office and "Pick your name so the house knows it's
  you." from Tomo; "That is me" is "Save"; "Someone new: add me" is "I'm not on the list: add me"; "Who is this?" on a
  shared phone is "Who's using this phone?". Also: "Put it on the note" is "Add this chore", "The Fridge is empty on paper"
  is "Nothing is in the Fridge yet", "No plants filed in the live space yet" is "No plants added yet", "No care profile
  filed in the live data" is "No care profile yet", "Nothing owned is on record here yet" is "Nothing you own is listed
  here yet", "Requested, pending a render" is "Asked for, not painted yet", "Core buys, verdicted" is "Main buys, with a
  verdict", "Owned stack" is "Already owned", "Hanging it up" is "Saving your photo", "Find, if bought" is "Which find this
  is, if you bought one".
- Built on v0.43.0 (Tomo's wardrobe, PR #25), straight into hosted; not yet in the studio repo.
- Data: hub/agent_apps and hub/assistant.people. No database change.

## v0.43.0, Dec 7, 2026 (hosted; Tomo's wardrobe, earned and seasonal)

- **Tomo gets a wardrobe.** In the Office, under The guide, Make Tomo yours now has his wardrobe: the hats and scarves the
  house has found, each saying how it arrived, with Put on and Take off. What he wears is the house's, shared by everyone in
  it, and every change shows in the activity with Undo ("Robin gave Tomo the winter scarf"). He wears it everywhere he
  appears: the foyer, his glimpses, the tour, the rest note. Only found pieces show, with one line that more arrives with
  the seasons and the keeping. Nothing can be bought, and nothing found is ever taken away.
- **Earned by keeping the house.** A kept week is a finished Monday to Sunday week with three or more chores due, every one
  ticked off by that Sunday. The first kept week brings a woven hat; four kept weeks, any four, bring a deep green keeper's
  scarf. Missing a week takes nothing away, and it counts weeks already on record.
- **Arriving with the seasons.** A red knit scarf in winter (December to February), a blossom scarf in spring, a straw hat in
  summer and a persimmon scarf in autumn, by the month in the house's time zone. Each stays once it has come.
- **He says so once.** A new piece shows in Tomo's bubble for two weeks, in each person's tone, with Put it on.
- **Drawn for now.** The pieces are drawn in code over his paintings, on every pose but the night cap one; he holds the bell
  and the letter where a scarf would sit, so those two poses show the hat only. His lantern colour is baked under the cloth,
  so a moss lantern never turns a red scarf brown. Gemini's paintings can replace the drawings later.
- Fixed: with a coloured lantern chosen, the lantern picker showed every choice in the current colour instead of its own.
- Data: found pieces and what he wears live in hub/guide (wardrobe.found, wardrobe.wear). No database change.

## Database lockdown, Dec 7, 2026 (Supabase only; nothing changes in the app)

- **House functions need a signed in person.** Starting a house, inviting, joining, listing, renaming and picking the
  default house could be called by anyone who was not signed in. Each already said no inside, but now the database says no
  first. Signed in people, the home connector setup and the Connect page work exactly as before.
- **The private house guards can't be called from outside.** They still run on every write, so a private house still only
  takes sealed records and no agent keys.
- **The agent helpers have a fixed search path.** Nothing a caller sets can stand in for HomeHub's own tables.
- **Kept open on purpose:** agent hello, read and write (an agent's key is its password), the tester log, and the digest's
  read (it has its own read key). Tables with no policies stay closed to everyone; only HomeHub's own functions reach them.
- The change is `setup/supabase-lockdown.sql`, run once in the Supabase SQL editor; it is safe to run twice.

## v0.42.0, Dec 6, 2026 (hosted; any assistant at all, sentences for the budget, and Tomo made yours)

- **Any assistant works, even a plain chat app.** Picking an assistant now gives its own setup, checked Dec 6, 2026: Claude
  (Customize, Connectors, Add custom connector; the free plan allows one), Gemini (on a computer, Settings, Connected Apps,
  Add a custom app; then it works on the phone; adults in the US with a personal Google account), Muse (a custom
  connector), ChatGPT (only work plans take connectors, so copy and paste). Every one also gets copy and paste, which works
  with any chat app: copy a starter message once, the assistant ends its replies with a short HOMEHUB note, paste the reply
  into HomeHub, tick what to keep, and Add. Needs, chores, things to buy, money spent and budget changes all come through.
  Lines with what looks like a card number are left out, unknown lines are shown and never guessed, pasted spending waits
  in To review, and one Undo takes it all back. It is also on the + sheet (Paste from my assistant) and in the Office.
- **The budget box reads normal sentences.** "I want to spend 50 less on eating out this month", "let's keep groceries
  under $450", "cut eating out in half", "bump groceries up a little", "I don't want a fun budget anymore", "set groceries
  and eating out to 300 each", "four hundred fifty for groceries", "groceries 100 a week", "go back to the automatic
  budget". A kind with no action borrows the one beside it; anything it cannot place is said back.
- **Make Tomo yours, step one.** In the Office, under The guide: how he talks to you (Quiet, Warm or Playful, just for you;
  warnings and money read plainly in every tone), his lantern (cream, persimmon, moss, plum or amber, shared by the house)
  and where he rests (by the door or any room; that room's page says so, and the sleeping glimpse says where). Shared
  changes show in the activity with Undo. Hats, scarves and little things he carries come next, earned and seasonal,
  never bought.
- **The + sits dead center.** It is drawn as two crossing bars at the exact middle of the circle instead of a typed plus
  that floated high, and the circle is centered in the bar both ways.

## v0.41.0, Dec 6, 2026 (hosted; a house that works with no assistant, and a budget that makes itself)

- **Works straight out of the box, no assistant needed.** Tomo's path now asks "Do you use an AI assistant?" with three
  answers. Not yet is a full answer, not a skip: the house says what it does on its own (reads receipts for free, makes the
  budget, keeps the daily list) and the step is done. Yes, I use one asks which (Muse, ChatGPT, Claude, Gemini or another)
  and shows how to connect it, says plainly that not every app takes connectors yet, and can still go back to not yet.
  I run my own model points to the Office. The answer is kept per house.
- **The home connector is a download.** A private house, or someone running their own model, gets five plain steps in the
  Office and the connector as one file from the site, with its guides inside, so it works on any computer with Node. It
  serves the agent on that same computer at localhost, behind a pairing code, and Tailscale Funnel reaches it from a phone.
- **A budget that makes itself.** With no money keeper sending budgets, the Piggy Bank makes this month's budget from the
  house's own spending: each kind gets the average of the last full months on record (up to three), rounded up to the
  next $10, and the card names the months it came from. Spent, left or over, days to go, and a bar per kind.
- **Change it in your own words.** One box: "groceries 450", "less eating out", "more groceries", "no fun", "start over".
  Less and more move a tenth, always by at least $5. Words it cannot place are said back, never guessed. Every change
  shows what it was before and what the month is now, with Undo. When the money keeper sends this month's budgets, its
  card shows and the made one steps aside.
- **The bottom bar sits right.** On phones the capsule now lines up with the page's own edges instead of poking past them,
  stays a centered capsule up to 440px wide on bigger windows, spaces its five spots evenly, and shows the current page
  as a soft glow behind its icon instead of a wide pill that made the bar look lopsided.

## v0.40.0, Dec 6, 2026 (hosted; the Piggy Bank as a money app, and an easier house)

- **The Piggy Bank opens on one big number.** Spent this week, with Month and Year one tap away, the way Robinhood puts
  your number first. A week runs Monday to Sunday; a month and a year are the calendar ones. Under it, one plain line
  compares with the same point last time ("$12.40 less than last week by this point") and a line chart draws this period
  against the last one, dotted. Where it went opens by kind, by card or account, and by person. Every figure is a plain
  sum of the house's own dated records: receipts, drop ins with a price, things bought, and purchases people add.
- **To review, day by day.** Like Copilot's daily review: the last thirty days of spending that nobody has looked at yet,
  grouped under Today, Yesterday and the day's name, each with its total. Each row shows the card or account it came out
  of and who spent it, or says plainly that it is not noted. Tap one to set the card, the person and what it was, then
  Looks right; every move can be undone. All look right clears a whole run at once. Latest lists what has been looked at.
- **I spent money.** Five quick screens: how much, where and when, paid with (card names only; a number is refused), who,
  and what it was. It lands counted in this week and this month.
- **Something to buy, one question at a time.** The eleven field find form became five short screens: what it is, which
  room, about how much, where you found it, who it is for. A typed price notes who typed it and when. The full form is one
  tap away for anyone who likes it.
- **The house says what changed.** After adding a purchase, filing a find or filing a receipt, a small sheet lists each
  change in one line (where it went, what the week is now, what is waiting), with See it links and Undo.
- **The + takes the house's colour.** In a garden or workshop house, the main button in the bottom bar follows the taste
  like the other main buttons.

## v0.39.0, Dec 6, 2026 (hosted; t120 stage three)

- **The deep interface.** A taste the house has kept for a month or more, with a room of its own, now reaches the shapes,
  the materials and the small sounds. A garden house softens: rounder cards, a faint dappled leaf grain, a moss edge, a
  leafy rustle through doors, a hollow bamboo knock when something is kept, softer plucks and wind chimes. A workshop house
  sharpens: tight corners, a faint pegboard grid, a brass edge, a door that ends on a latch, a small metal click, kalimba
  tines and a brass bell. Never louder or longer than the plain house. Tomo says why the first time it shows. It sits
  behind the same Office page, What the house has learned, which now names the bar (16 or more records across four weeks)
  and still offers Remove, Pause and Reset to the plain house. Nothing new is read or stored beyond hub/identity. (t120)

## v0.38.0, Dec 6, 2026 (hosted; batch b015, A house that keeps itself)

- **The foyer answers what needs you today, and why.** Next up became the daily answer: chores on or past their day, lines
  waiting in To check, an assistant's changes still inside their seven day Undo window, plants past their own watering
  day, care rounds and cabinet counts that are due, and bills from the money picture, each with its reason in one plain
  line. A bill the money keeper marks as not covered is raised early, even weeks out. When nothing needs anyone, the foyer
  says the house is kept and names what was kept last. Nothing is invented: an empty house says nothing needs you. (t114)
- **Two habits the house keeps, once you say yes.** The evening note (after 7 PM the foyer shows what tomorrow holds, and
  one ring at 9 PM when it holds something) and the Sunday reset (a page for the week's receipts that closes the week and
  opens the letter, with a ring Sunday at 10 AM). Offered once in a house with records. Each is one tap on or off in the
  Office, Reminders, and off means off: the 9 PM ring now goes only to houses that said yes. (t114)
- **The Piggy Bank reads ahead.** The next two weeks of bills in date order, checking after each one lands, and the one
  warning that matters, named with the bill, the date and the gap, all from the money picture with its source and date.
  Checking after is plain subtraction of those figures, labeled as such. A missing figure is named, with who sends it. (t115)
- **The kitchen loop closes.** A receipt that brings something home takes it off the list. Cooked asks how much you used and
  takes only that off the stock; what runs out goes on the list with its reason, and so does anything you mark Running low.
  The list shows the last price paid where a receipt carries one. Stock never moves on its own. Every move can be undone
  under What the kitchen did. (t116)
- **Care loops.** Watering moves a plant on by its own rhythm; a plant with none learns one only from a plain pattern in its
  own log, named, with Undo. Pets get care rounds (grooming, a flea treatment) on the days you set. Cabinet items can keep a
  count with a low mark you choose; crossing it raises one notice and offers the list, never advice. (t117)
- **Tomo at work.** The foyer shows a small glimpse of Tomo at the work the house really did today: carrying a receipt to
  the kitchen, sweeping after chores, watering in the garden, sitting with the Piggy Bank before a bill, taking what an
  assistant brought, asleep once the house is closed. Tap him for the cause and the time. A quiet day, he rests by the
  door. A new Motion switch in the Office hides the glimpses. (t118)
- **The house becomes yours.** Over weeks of keeping, the house learns its strongest taste from what is inside it (a garden
  house or a workshop house, for now) and dresses for it: first the accents and the foyer's light, then a room that fills
  with its kind of thing. Tomo says why the first time. Office, The guide, What the house has learned lists each taste and
  the records it came from, with Remove, Pause and Reset to the plain house. Once the house is sure, Tomo offers a name that
  fits, once. Nothing is read from outside the house and nothing joins the tester log. (t120)
- Fixed: the bill line in the morning ring never showed its amount.

## v0.37.0, Dec 5, 2026 (hosted, and the home connector)

- **Private houses now match: changes go straight in, with Undo.** Robin's call, the same rule as v0.35.0. An assistant
  that reaches a private house through the household's own computer no longer leaves suggestions waiting. Every change it
  makes, removals included, goes straight into the house with its name on it, sealed with the house key on that computer
  like everything else. Each change keeps a sealed copy of what was there before, so Office, Needs your OK lists it and
  Undo puts it back the way it was, through the same lock. The checks stay: a note on every change, at most 25 a call,
  and no money figure without its source and date.
- **The home connector says so.** What it tells an assistant when it says hello, its connect page and the Agents card
  now say changes apply at once and the household can undo any of them. The "Just do it" box on its connect page now
  only lets an assistant see the money picture. The household's computer needs the update before this takes effect there.
- **Promises corrected.** The trust page, the terms, the guide connected assistants read (now version 4) and the message
  for a key based assistant no longer say a private house, or a removal, waits for a yes.

## v0.36.0, Dec 5, 2026 (hosted, and live artifact)

- **A sample house at the front door.** Someone arriving at HomeHub without an account can tap "Look around a sample
  house first" on the sign in screen and walk through an example house straight away. Everything in it is example data,
  nothing is kept on their phone, and "Make my own house" takes them back to sign up.
- **Signed out is not an error.** Before someone signs in, HomeHub says they are signed out instead of waiting a minute
  and blaming a weak signal. A signed in house that truly cannot be reached still says so.
- **What the house never does, inside the app.** The trust page now sits beside the privacy policy and terms, linked from
  the sign in screen, the Office and the sample house. It matches the app as it stands: what an assistant adds goes in
  with its name and Undo, and in a private house it still waits for a person.
- **Old promises corrected.** Tomo's setup, the end of the guided setup, the terms and the guide connected assistants read
  no longer say that an assistant's changes wait for a yes. The guide assistants receive is now version 3.

## v0.35.0, Dec 5, 2026 (hosted, and live artifact)

- **What your assistant adds goes straight into the house, with Undo.** Robin's call: nothing waits for a yes anymore.
  Every change an assistant makes applies at once, with its name on it, and keeps a copy of what was there before.
  Office, Needs your OK, lists the last 7 days of what it did; Undo puts any one change back the way it was. Suggestions
  still waiting from before get one "Add them all" tap. The connect page no longer asks how it should work with you.
- **Tomo opens with what your assistant did.** The first thing on the home screen after an assistant adds things is
  "lil fella added 6 things to your house. Take a look?", even while setup is still going.
- **Plain words.** Drop it in is now Add receipt; finds are wants; To review is To check; we need is the shopping list;
  Lived in is Set up; the note by the front door is today's list; Bells and keys is Reminders and sign in; the money
  keeper is the money helper; Request a mockup is Picture it in my room; the Spark shelf is the Ideas shelf. The household
  cards no longer show "0 for · 0 found", and the last few spots that still said the CFO now name your own helper.

## v0.34.0, Dec 5, 2026 (hosted, and live artifact)

- **Help improve HomeHub (off by default).** A switch in the Office, under The guide, lets a tester share contents free
  notes about what they did and where something was confusing or broke: which views they opened, how long a setup step
  took, dead ends and errors. Never what is inside the house: no items, money, notes, names, receipts or photos, and no
  keystrokes. Turned on once, it does not ask again, and it can be turned off any time. The privacy policy now says this
  plainly.
- Reports are kept for 30 days and are readable only by the team, and only once a private key is set.

## v0.33.0, Dec 5, 2026 (hosted, and live artifact)

- **Your assistant sets up the house for you.** After you tap Allow, HomeHub hands you one message to paste into a new
  chat with your assistant. It then asks a few easy questions at a time (your rooms, who lives there, the chores you
  always forget, plants and pets, what you are saving for) and fills in the house while you talk. The questions live in
  HomeHub's connector, so they get better without anyone pasting anything again. The same message is in Tomo's setup
  path, as a new step once an assistant is connected, and in the Office.
- **Every change points you home.** Whenever an assistant changes the house, HomeHub hands it links to the right room
  or page, and asks it to end its reply with one, so you can see what it did.
- **The house stays alive between visits.** A connected assistant offers, once, to schedule an evening note of what is
  due tomorrow and a Sunday reset that asks for the week's receipts. It sets up only what you say yes to.
- **Always a next step.** Once setup is done, the foyer opens with Next up: one thing worth doing now, with the reason,
  in Tomo's words (suggestions waiting, receipt lines to check, chores due, a thirsty plant, the weekly letter). With
  nothing due, it suggests the next way to fill the house. Two smaller ideas sit under it, and a copy button asks your
  assistant to check the house for you.
- **While you were out** now says when your assistant filled things in.
- The key route says plainly that it only works for assistants that can make web requests on their own.

## v0.32.0, Dec 4, 2026 (hosted, and live artifact)

- **Connecting an assistant works when its app asks for a Client ID.** Gio's assistant reported that its connector card
  would not go on without a Client ID, and HomeHub had none to give. HomeHub now has a public one: type `homehub` and
  leave the secret empty. The connect page then asks what you call your assistant, so its own name shows in the house.
  Apps that publish their own details at a link (the newer way to connect) now work with the address alone, alongside
  the apps that register themselves.
- **You can see where Allow sends you.** The connect page names the app or site you go back to, with a plain line to tap
  Not now if it is not your assistant.
- **No more dead end on the connect page.** Opened on its own, it now shows the steps, the address and Client ID to copy,
  what to do if the phone app has no custom connector option (add it on the assistant's website or computer app), and the
  key route for assistants with no connectors. The same help is in Tomo's setup step, the Office, the setup page and the
  guide for assistants.

## v0.31.0, Dec 4, 2026 (hosted, and live artifact)

- **Tomo walks a new person through setting up, one step at a time.** Gio found the house overwhelming: four different
  first run pieces were stacked on the foyer at once. They are replaced by one path. It opens with what the house can do
  for you, then shows a single step in Tomo's words, saying why it matters and what it unlocks, with the one thing to tap:
  name the house, open up your rooms (one tap each), bring your people in, drop in your first receipt, add one thing to
  keep up with, connect the assistant you already use, let Tomo reach you, and meet the Piggy Bank. Steps already true tick
  themselves, so someone joining a set up house sees only their own. Skip anything; hide it all; Tomo's bubble always
  offers Finish setting up, and the house remembers where each person is on every device. Tomo's lantern intro now points
  at the path first.
- **A note from Tomo on each main page.** The first time you open Rooms, a room, Cart, Piggy Bank, Today, Chores, the
  Office, Add, the Garden, What you own, Helpers or Care, one short card says what the page is for and the first thing to
  do there. Tap it away and it stays away.
- **The foyer starts calm.** The money and price cards wait until there is something to show instead of reading Unknown
  and Never, and the old "bring your house in" nudge is gone.
- **Neutral until you connect.** The app no longer names an AI company, an agent or one person by default. Money comes
  from "your money keeper" and reading from "the house reader" until a household connects an assistant or picks one for
  that job, and then its own name shows. Item pages, screenshots and the setup page no longer mention anyone by name.
- **Plain words about where your house lives.** The Office no longer explains the services behind the app or what is not
  finished yet, and the workshop's internal tools are gone from the phone apps. The privacy policy still names who stores
  data, as a privacy policy must.

## v0.30.1, Dec 4, 2026 (hosted, and live artifact)

- **The app opens again after the first visit.** Since v0.28.0, the part of the app that keeps a copy on the phone was
  handing back a copy that the browser refuses, so every full reload went to a "site may be down or moved" page. Gio saw
  it the moment she tapped Terms; after that, opening the app at all failed. The saved copy is now stored the way phones
  accept it, the old saved copies are cleared, and Terms, Privacy and the setup pages come straight from the site, with a
  calm "this page needs a connection" note and a way back if the phone is offline.

## v0.30.0, Dec 4, 2026 (hosted, and live artifact)

- **The house has sound now, and it stays quiet.** Each place has one calm bed of sound, made on the device, with no sound
  files and nothing sent anywhere. Outside is heard through the window and follows the same weather, season and time of day
  the foyer paints: rain only when it really rains (with far thunder in a storm), wind on winter days, birds on mild days,
  crickets on summer nights. The garden hears it open; deeper rooms hear it muffled. Each room adds at most one sound of its
  own: a low simmer in the kitchen, the Forge's fan in the lab, a slow drip in the bathroom, the fire in the office, a wall
  clock in the Piggy Bank, the warm hush of the living room. Walking between places crossfades over about two seconds.
- **Five small moments, and nothing on ordinary taps.** A cloth swish through a door or curtain, a soft wooden tock when a
  chore, house care, a plant or a meal is kept, plucked notes as a receipt fills the house (a bell too when Lived in goes up),
  a bell when Tomo lights the house, and a low bell when the house is closed for the night. Tabs, typing and buttons stay silent.
- **Easy to quiet.** A speaker button sits beside search at the top. The Office, chapter VI, has Sound, Room sounds, Small
  moments and a volume slider, kept on this device. Nothing plays until the first tap. On iPhone it plays as ambient sound:
  the silent switch mutes it and music from other apps keeps playing. It pauses when the app goes to the background.

## v0.29.0, Dec 4, 2026 (hosted, and live artifact)

- **Tomo's lantern intro is for newcomers only.** It used to start whenever the browser had forgotten that you had seen it,
  which happened on claude.ai and in the iPhone app. Now the house itself remembers, for each person, once they finish or
  skip it. It plays by itself only in a house less than a day old, or for someone who has just joined through an invite.
  Anyone can still replay it from Tomo.

## v0.28.0, Dec 4, 2026 (hosted, and live artifact)

- **Opens on a weak signal.** The phone apps now open straight from what is already saved on the phone, instead of waiting
  on the network first. On a weak connection a request can hang rather than fail, and the app used to wait on it forever.
  Pictures and fonts come from the phone too and refresh quietly in the background.
- **Update no longer empties the app.** Tapping Update used to throw away everything the phone had saved and download it
  all again, which on a weak signal left an empty page. Now it brings in the new version, keeps what is already there, and
  reloads once the new version is ready.
- **Try again.** If the house data still cannot be reached, there is a Try again button instead of a dead end.

## v0.27.0, Dec 4, 2026 (hosted, and live artifact)

- **Piggy Bank is back in the phone bar, with More beside it.** The phone bar is now Home, Rooms, Add, Piggy Bank and More,
  with Add still exactly in the middle. More opens a small card just above the bar with Cart, Today, Office and Close the
  house. Tap outside it to close it. When you are on one of those pages, More is the tab that glows. Computers keep the
  full row of tabs.
- On the smallest phones the bar tightens slightly so Piggy Bank's name fits.

## v0.26.0, Dec 4, 2026 (hosted, and live artifact)

- **Add sits in the middle on phones.** The phone bar now has four tabs, Home, Rooms, Cart and Office, with the red Add
  button exactly centred between them. Piggy Bank is still one tap away on its own door in the foyer, and stays in the bar
  on computers.
- **The bar's pictures show on iPhone.** The little tab pictures went missing in the installed iPhone app; they now load
  straight away and draw without the shadow effect that iPhone dropped.
- **Add opens a quick sheet.** On phones, tapping Add opens a sheet right under your thumb: type a line, pick We need, To
  do, To buy or House care (or let Claude sort it where that is available), and Send. Receipts and screenshots are one tap
  away, and the full find form is still there for prices, rooms and links.

## v0.25.0, Dec 4, 2026 (hosted, and live artifact)

- **A calmer tab bar on phones.** The bar is now a floating rounded capsule just above the home indicator, see through with a
  soft blur, with the Add button inside it instead of poking out. The page fades gently to dark behind it, so there is no hard
  line and no empty band above it. The page you are on gets a soft lamp glow. Labels fit on every phone, down to the
  iPhone SE.
- **Nothing hidden under the top bar.** In the installed iPhone app the top bar slid down over the first part of the page,
  cutting off "Good morning" and the house switch. The page now starts below the status bar, and the foyer painting starts
  right under the top bar. The status bar strip matches the top bar.

## v0.24.0, Dec 4, 2026 (hosted, and live artifact)

- **New paintings from the Gemini studio.** The Office opens on a painted archaeologist's study, with the master book on the
  desk. The foyer's drop box is a woven basket on a brass hook, and Lived in hangs in a little wooden frame. Tomo, in his
  nightcap, closes the door on the Close the house page. The weekly letter is on aged paper. Gio's welcome page opens with
  Tomo waving from a lit doorway, and the store banner is a painted foyer.
- Every painting was made from words only, with no photo from any home, so they ship in the free app.

## v0.23.0, Dec 4, 2026 (hosted, and live artifact)

- **Tabs at the bottom on phones.** Home, Rooms, Cart, Piggy Bank and Office sit under your thumb, with a round Add button
  raised in the middle. Notes from Tomo appear just above the bar.
- **Today's note opens in place.** Tap the date note in the foyer and a sheet slides up with what is due today. Tick things
  off right there; it stays open until you close it, and "See all of today" goes to the full page.
- **No sideways wiggle.** The page can no longer slide or bounce left and right on iPhone or Android. Rows meant to scroll
  sideways, like the doors, still do.
- **Edge to edge on the phone apps.** The installed iPhone and Android apps were showing a thin dark border around the whole
  app. It is gone, so the art reaches the edges as it does on claude.ai.

## v0.22.0, Dec 4, 2026 (hosted, and live artifact)

- **Fewer words.** The 35 longest lines people read were rewritten to one short sentence each: the drop box, adding a want,
  the cart, rooms, the Office chapters, private houses, agents and the letter. "Let Claude sort it" is now "Sort it for me".
- **Undo.** Ticking a chore shows "Ticked off. Undo" for a few seconds; Undo puts it back, and removes the next repeat it
  made. Android phones give a tiny tap on each tick.
- A sample house line that named a real person is gone.

## v0.21.0, Dec 4, 2026 (hosted, and live artifact)

- **Tomo's lantern intro.** A new person's house starts dark; a warm glow grows around Tomo; he floats to each part of the
  foyer (today's note, the doors, the basket, Add, the Office, himself), lighting only that part with one short line about
  what it is and where to tap. Tap anywhere or Next to go on, Skip to stop. "Show me around" in Tomo's bubble replays it.
- **Snappier, no more dark flashes.** Updates inside a screen now patch only what changed (morphdom), so pictures are never
  recreated and do not flash dark, scrolling stays put, and typed text survives. Moving between rooms is quicker. Phones no
  longer redraw a live blur behind the foyer's panels while scrolling, and the blurred painting behind the foyer is clipped
  to the screen (it was making the page wiggle sideways on phones).
- **While you were out.** Open HomeHub after three hours away and a short card says who did what, new finds, what was added
  to the list, agents' suggestions and thanks for you, since you last looked.
- **We need, on the fridge.** The house's shopping list, as a pinned note on Today: add in one line, see who added it, tap
  to take it off. The same list Tell the house already fills.
- **Gemini paintings go live by themselves.** Each spot in `docs/art-briefs.md` now shows its painting as soon as the file
  is in `app/kit`, and the drawn version until then.
- **The home connector on the Forge is walled off from Robin's files.** `setup/forge_connector.ps1` (run as administrator)
  runs it as its own standard Windows account, from `C:\HomeHub`, with only the program and its guide files and the house key
  locked to that account.

## v0.20.0, Dec 3, 2026 (hosted, and live artifact)

- **Privacy fix for private houses:** what you type into Tell the house is no longer sent to the cloud helper without asking.
  Private houses now ask first for typed notes too, the same as for pictures.
- **The year at home.** On Today, every kept day of the last 26 weeks as a square, greener on busier days, with today's
  streak and the best one. Built only from the house's records.
- **Speak to the house.** A microphone next to Tell the house fills it in by voice where the browser supports it (the
  phone's own speech service hears it, as with any dictation).
- The sample house now shows streaks and the year at home from its example chores.

## v0.19.0, Dec 3, 2026 (hosted, and live artifact)

- **Add to my calendar.** On Today and Chores, one tap saves a calendar file of the next 60 days: chores, house care, plant
  care and the CFO's bills, each with a 9 AM reminder. Open it and the phone adds them to its own calendar. Made on the
  device; nothing is sent anywhere.
- **Seasons in the foyer.** December strings warm lights along the top of the scene; January and February frost the corners;
  spring petals drift; summer evenings bring fireflies; autumn drops leaves. Real weather wins when the house chose its town.
- **Tomo reads the room.** When nothing needs you, Tomo's line follows the weather and the hour: "Rain on the windows. A good
  night to stay in."
- **The home connector runs in the background.** `setup/forge_connector.ps1` (the Forge) and `setup/mac_connector.sh` (a
  Mac) make it start at sign in with no window, and keep Tailscale Funnel on. New `status` and `unpair` commands.
- **Fix: Save a copy of this house works on the hosted app** (it needed a way to save files, which the calendar uses too).
  On phones it opens the share sheet.

## v0.18.0, Dec 3, 2026 (hosted, and live artifact)

- **The home connector: agents for a private house.** `connector/homehub-home.mjs` runs on a computer you own (the Forge or
  a MacBook), holds the private house's key there, and gives agents like Muse the same four tools and rules as HomeHub's
  hosted connector. Reach it with Tailscale Funnel (free); the agent's person types a six digit pairing code to connect.
  Supabase still only sees sealed data. Steps in `docs/home-connector.md`, and in the Office under Agents in a private house.
- **Weather in the foyer.** Choose your town (the Office, The guide) and the foyer shows the real weather outside: rain
  streaks when it rains, falling snow, mist in fog, a storm's flash, and a small "Rain · 41°F" note under the greeting. Free
  from Open Meteo; only the town's rough location is sent. Off until you choose a town.
- **Curtains as real cloth.** Doors without a room painting now look like hanging linen: woven texture, soft folds, a
  stitched hem, a dyed medallion behind the icon, and a turned wooden rod with end caps.

## v0.17.0, Dec 3, 2026 (hosted, and live artifact)

- **Open a private house with Face ID** (a fingerprint on Android). In the Office under The vault, turn it on once; on a new
  device, Face ID opens the house instead of typing the passphrase. It uses a passkey's built in secret (the WebAuthn PRF
  extension, on iOS 18 and later and current Chrome) that never leaves the phone's secure chip; the server keeps only a
  locked copy of the house key and the passkey's id. Phones without it keep using the passphrase.
- **HomeHub knows who you are in each house.** Under Houses and people, pick which member is you (or add yourself), once.
  Chores you tick and thanks you send then carry your name on every device you sign in to. Tomo asks once if you have not
  chosen.

## v0.16.0, Dec 3, 2026 (hosted, and live artifact)

- **Private houses (household vault, phase 3).** Start one in the Office under Houses and people. Every record and picture
  is encrypted on your device before it is sent, with a key only your household holds; the server stores only sealed data
  and refuses anything readable for a private house. You open it with a passphrase that never leaves your device (600,000
  rounds of PBKDF2), and you get a recovery code once. A device stays unlocked after the first time. Invites to a private
  house carry the key after the # in the link, which no server ever sees. Notifications from a private house say only how
  many things are due. Agents cannot connect to a private house until a connector that runs on your own computer exists.
- **Read receipts on this device (phase 5, first part).** A free, private reader that runs in the browser: the picture never
  leaves the device. Choose it for any house in the Office under The vault; private houses use it by default and ask before
  sending a picture to the cloud reader.
- **The privacy policy** now describes private houses and the on device reader.

## v0.15.0, Dec 3, 2026 (hosted, and live artifact)

- **Nothing floats in the foyer anymore.** Tomo stands on the floor with his own shadow and breathes instead of bobbing; the
  Drop it in basket hangs on the wall from a nail, like a sign; Lived in hangs as a small framed plaque; the calendar note was
  already pinned.
- **Closing the house.** In the evening Tomo asks "Ready to close the house?" One page shows what got done today and by whom,
  what is still open (Done, or move it to Tomorrow in one tap), and what tomorrow holds. Close the house, and Tomo sleeps
  until morning. Phones with the bell on get one ring at 9 PM on nights before something is due.
- **The household together.** Ticking a chore, doing house care or watering a plant records who did it (the person under
  Using this tab). Anyone else can say thanks, and Tomo tells the person who did it. The weekly letter says who did what.
- **Tomo points an empty hosted house to its Claude copy** ("Your house lives in Claude? Bring it here").
- **Art briefs for Gemini** (`docs/art-briefs.md`): nine paintings to replace what the app draws in code.
- **Store images use the real typefaces** on any machine (`tools/fonts/`).

## v0.14.0, Dec 3, 2026 (hosted, and live artifact)

- **The foyer is the whole screen on a computer.** The painting runs edge to edge under a see through top bar, the calendar
  note, basket and lantern sit in a centred stage over the art, the room doors run across the bottom, and everything below
  floats on a blurred copy of the same painting. On a phone the scene runs edge to edge.
- **Tomo's notices are short and quiet.** One line and one action each ("2 chores due. See"), a small cross to put one
  away, and the badge counts only what is still out. A notice about a fact comes back only when the fact changes; a gentle
  suggestion comes back after two weeks at most.
- **A full copy of the house on every device (household vault, phase 2).** The hosted app keeps the house in the browser's
  own storage: it opens at once, works with no connection, and sends offline changes, in order, when the connection is back.
  The app can start offline from the last house it had. Signing out, leaving or deleting a house clears the copy.

## v0.13.0, Dec 3, 2026 (hosted, and live artifact)

- **The Office is an archaeologist's study.** A drawn scene with bookshelves, an old map, a leather chair, a banker's lamp, a
  brass globe and a desk; on the desk, the master book. Its chapters hold every master setting: Waiting for you, Houses and
  people, Agents, Bells and keys, The vault, The guide, and The workshop. Ribbons are the tabs (a scrolling row on phones),
  the pages are parchment, and links can open a chapter directly (for example `#office-vault`).
- **Tomo's weekly letter.** Every week Tomo writes the household a short letter from the house's own records: kept days and
  the streak, what got done, plants watered, new finds, what came home, and the week ahead. It waits in the Office, Tomo
  mentions it on Sundays and Mondays, and phones with notifications on get a ring on Sunday at 6 PM.
- **The vault, plainly.** A chapter that says where the house lives today, and the direction: a household vault on your own
  devices with a key only your household holds. The plan is in `docs/local-vault-plan.md`.
- **Store assets** for the Amazon Appstore, made from the sample house: six 1080 by 1920 screenshots, 512 and 114 icons, a
  1024 by 500 promotional image, and a draft listing (`builds/store/`, `tools/store_assets.py`).

## v0.12.0, Dec 3, 2026 (hosted, and live artifact)

- **Privacy policy and terms of use** at `/privacy.html` and `/terms.html`, written for what HomeHub really does: what it
  keeps, who handles it (Supabase, Cloudflare and its AI reader, the fonts and sign in library), what agents can reach,
  and what it never does (no selling, no ads, no tracking). Linked from the sign in screen, account creation and the Office.
- **Your data** in the Office: save a copy of the house, leave a house, delete a house you started (type its name), or
  delete your account (type DELETE). Deleting removes the pictures, then the records, then the sign in, and clears the
  phone's notification list. The database functions check who is asking and are tested for every case, including refusing
  to delete an account that owns a house other people live in.
- **Release safety:** `tools/release.py --public` refuses to ship until `docs/legal-contact.txt` holds the contact email.

## v0.11.0, Dec 3, 2026 (hosted, and live artifact)

- **A first run that hooks: your first three wins.** On the foyer, a card with three small things to do in the first two
  minutes: add a find, keep the house (tick a chore or water a plant), and let Tomo reach you. It works for someone
  starting a house and for someone joining one, counts progress from where this device started, shows a progress bar,
  and ends with Tomo celebrating. It hides itself after 14 days or when you tap Hide.
- **The house kept, and a streak.** A day counts as kept when someone ticks a chore, does house care or waters a plant.
  Tomo says so on the day ("The house is kept today. 3 days in a row") and nudges before a streak breaks. Worked out from
  the house's own records, so it matches on every device.
- **One morning ring, not many.** At 9 AM on a day something is due, the phone gets a single line holding the whole day:
  chores, plants, and a bill two days before the CFO says it lands. Built only from due dates already in the house.
- **The home screen icon shows how many things are due**, on phones that allow it.

## v0.10.2, Dec 3, 2026 (hosted, and live artifact)

- **One version everywhere.** The Office has a Which version is this? card showing the version and where you are running
  it: the claude.ai copy, the Android app, the iPhone home screen app, or the web page.
- **Updates reach the phones by themselves.** The Android app and the iPhone home screen app load the hosted site, so
  shipping the site updates both. They check when opened, when brought back to the front, and every 10 minutes, and show
  "A new HomeHub is ready" with one Update button. Nothing reloads on its own, so no edit is lost.
- **One command ships the site:** `python3 tools/release.py` checks the version, builds, tests and pushes.
- **Android:** the first APK (0.9.0, signed on the Forge) is built; the site now vouches for it so the app opens without a
  browser bar.

## v0.10.1, Dec 3, 2026 (hosted)

- **A guided setup page for a new person** at `/start.html`: five big steps (get the app, join the house, turn on
  fingerprint or Face ID, connect Muse, say "Start with my house"), tick boxes that remember where they are, Copy buttons
  for the connector address and the first thing to say, and it knows Android from iPhone. Sharing an invite from the Office
  now sends this page, with the invite inside it.
- **The Allow screen is one sentence and one button.** Job and ask first choices sit behind Change.
- **Android build script:** stops the stuck Gradle process, clears the old build folder and retries, which fixes the
  "resource busy or locked" error on the Forge.

## v0.10.0, Dec 3, 2026 (hosted, and live artifact version 1796331949-af01)

- **HomeHub's connector: one address, plug and play.** Agent apps that take a custom connector, such as Meta's Muse
  (Settings, then Connectors, then Add custom connector), paste `https://homehub-app-ddm.pages.dev/mcp`. HomeHub opens
  to sign in, pick the house, the agent's job and whether it asks first; one tap on Allow and the agent is in.
- **Jobs for agents:** Household keeper (chores, wants, receipts, what you own) and Money keeper (the house's CFO:
  balances, budgets and bills from figures you give it, each dated, feeding the Piggy Bank and bill reminders). Each job
  comes with a playbook the agent gets every time it starts: how to set up the house in its first session, what to file
  and how, its rhythm after that. Only a house's owner can name a money keeper.
- **Sign in without leaving the app:** Face ID (fingerprint on Android) through a passkey, or a password your phone fills
  in. New people make an account right in the app; nothing is emailed. The Office has a Signing in card to save a
  password, turn on Face ID and sign out.
- **Tomo is Tomo again** in Robin's house.
- **The installed app looks the part:** an Android icon that keeps Tomo whole inside the round crop, with the lantern
  glow; shortcuts to Today, Add a find and the Piggy Bank; the Android build job on the Forge fixed for Windows.
- The Piggy Bank names whichever agent wrote the money picture, instead of always "Grokbot CFO".

## v0.9.0, Dec 3, 2026 (hosted, and live artifact version 1796329247-07f3)

- **Connect an agent (hosted):** the Office makes a key for any agent a household uses, such as Gio's Muse. A Suggest
  key's changes wait for a person; a Write directly key (owner only) applies them, stamped with the agent's name. The key
  is shown once, with a message ready to paste to the agent; keys can be turned off at any time.
- **Suggestions from agents (hosted):** each waiting change shows what it would do, with Accept and Decline. A reason
  goes back to the agent on its next hello, and "Teach every agent" saves it as a house lesson every agent receives.
  The guide in the foyer mentions waiting suggestions; connected agents appear on the Agents page with what they did.
- **Agents learn the house:** every session starts with a hello that hands the agent the HomeHub guide (also at
  agents.md on the hosted site), the house's lessons and feedback on its own past suggestions.
- **The server holds the line:** deletes always wait for a person; a money figure needs a source and a date or it is
  refused; health records are out of reach; the CFO's figures only for a Write directly key; every change needs a note.
- **Fixed on the hosted app:** most edits (moving an item between stages, deletes, the guide's name) failed with
  "Could not save", because the hosted adapter lacked writes by path. They work now.
- Behind the scenes: `tools/hosted_sync.py` carries the claude.ai house into the hosted house through a Write directly
  key, one way, never deleting and never overwriting a change made on the hosted side; `setup/forge_apk.ps1` builds
  the Android app on the Forge.

## v0.8.0, Dec 3, 2026 (hosted; live artifact version 1796326252-d10d)

- **Several houses:** on the hosted app anyone can start a house, be invited into others, switch between them from the
  Office (or the house chip on the foyer) and choose which one opens first. Invites are for the house that is open.
- **Free receipt reading on the hosted app:** pictures are read by Cloudflare Workers AI (Llama 4 Scout, with Llama 3.2
  Vision as a fallback) on the free plan, which cannot be charged; signed in people only. The free allowance is
  10,000 neurons a day, roughly a few dozen pictures. The claude.ai version still reads with the person's own Claude.
- **Phone notifications:** on the installed hosted app the guide rings the phone at 9 AM when a chore or plant is due
  and two days before a bill the CFO reported. The phone works out the alerts from the house's records; the site's
  sender delivers them every 15 minutes. The signing keys are made and kept by the site itself.

## v0.7.3, Dec 3, 2026 (published, artifact version 1796324611-aea1, and hosted)

- **Invite someone in (hosted):** the Office makes a one time link, good for 7 days; whoever signs in through it joins
  your house instead of starting an empty one.
- **Name your guide:** the lantern's name is a field in the Office. Robin's is Gio; a new house starts with Tomo.

## v0.7.2, Dec 3, 2026 (hosted and live artifact)

- The hosted app sizes itself to the phone (it was missing its viewport setting) and a brand new household opens on
  the painted foyer with Tomo and the five setup steps, saved to that household as you go, instead of an empty message.
- On phones the foyer now comes before the setup steps.

## v0.7.1, Dec 3, 2026 (published, artifact version 1796321766-03b7)

- **The hosted HomeHub is live** at https://homehub-app-ddm.pages.dev on free Supabase and Cloudflare Pages plans:
  sign in by emailed link, installable to the home screen, private photo storage, updates on every push to the
  `hosted` branch of the product repo.
- **Move this house:** the Office in the claude.ai version saves the whole house (paintings and photos included) into
  one file on your own device; the Office in the hosted version brings that file in.
- Not in the hosted version yet: reading receipts, which needs a paid AI service there.

## v0.7.0, Dec 3, 2026 (published, artifact version 1796320186-73a2)

- **Tomo, the house guide:** one HomeHub agent replaces the four plush pets in the foyer. Tomo is a small paper lantern
  painted by Gemini from text. Tap it for what is new (chores due, receipts to check, bills from the CFO with their
  date, orders on the way, studio paintings, other agents' updates), a five step tour, and requests for missing photos.
  Its pose follows the house: a bell when something is due, a letter for news, a brush while the studio paints, asleep
  late at night. Alerts are in the app for now; phone notifications come with the hosted app.
- **Doors show your own rooms:** each curtain shows its room's painting (or photo until it is painted), and tapping
  zooms that picture into the room's own view.
- **Asking for room photos:** Tomo asks for rooms it has never seen; one button opens the phone camera. The photo is
  shrunk on the phone, becomes the room's door and cover at once, and goes on the studio desk to be painted.
- **Receipts match wants more carefully:** a suggested match is kept only when the names share real words (or some
  words and a close price); a checked off want now wins over a learned shelf; pictures holding more than one order
  keep each line's own store and date. Matches show as "Checked off your want" under To review.
- **Agents page:** each helper shows what it does (piggy bank, studio brush, basket) instead of a plush pet.

## v0.6.1, Dec 3, 2026 (published, artifact version 1796314559-fa0f)

- **Your accounts are in the Piggy Bank:** the CFO's Dec 3 snapshot (19 accounts, each with its own date) was
  imported after the ledger check passed. Accounts are grouped into cash, investing, and cards and bills, two to a
  row on a phone, and each opens its own institution's site (Fidelity and Discover added).
- Growth lines start from these dated balances; each account draws its line once a second snapshot arrives.

## v0.6.0, Dec 3, 2026 (published, artifact version 1796314268-d77f)

- **A calm, painted look everywhere:** one warm palette taken from the foyer painting, hairline borders and soft
  lamp light in place of ink outlines and printed shadows. Price tags on the Rooms page and the Piggy Bank cards
  now use the same dark lacquered panels as the rest of the house.
- **Painted UI kit:** Gemini painted the room medallions on the doors, the navigation icons, the four pets, the drop
  basket and the piggy bank in the foyer's style, from text only. They live in `app/kit` and ship with the product.
- **Slow motion:** the foyer's lamp light breathes, dust drifts, the curtains stir; all of it stops for reduced motion.
- **Rooms without a painting** show a lamp lit plate with their medallion instead of the older drawn door.
- **The Home Lab** has a new scene painting in the foyer style, painted from a description of the room.

## v0.5.2, Dec 3, 2026 (published, artifact version 1796311117-b813)

- The demo's foyer now shows its painted art (sample mode was swapping it for a drawn placeholder).
- The greeting leaves out the placeholder "You" in a new house.
- The product repo gained a portfolio README with screenshots and a roadmap toward a phone app.

## v0.5.1, Dec 3, 2026 (published, artifact version 1796310440-4625)

- **A first visit starts at zero:** the demo opens as a new household, empty and 0 percent lived in, with a button
  to see the example house and one to come back. "People in the house" now counts only once someone is named.
- **Growth lines:** each imported CFO snapshot leaves a dated copy of its balances, and every account with two or
  more draws a small line. Nothing is filled in between snapshots.
- **Demo art:** the demo's foyer is an invented home painted by Gemini from text alone.

## v0.5.0, Dec 3, 2026 (published, artifact version 1796309318-f9b7)

- **Piggy Bank as the house ledger:** spending over the last 30 days from receipts and drop ins, split
  into groceries, care, home and finds bought; this month's budget from the CFO with its date; every
  account in one row of cards, each opening its own bank or broker's site; the biggest lines.
- **CFO contract:** an optional `accounts` list (label, institution, kind, balance, date) so a CFO can
  send every account; the app checks each one and shows Unknown when it fails.
- **Studio:** the Living Room was painted as an evening scene by Gemini on the Forge and is now the foyer.
- **Public demo:** a household free copy is published on its own as "HomeHub demo", opening in the
  example household.

## v0.4.2, Dec 3, 2026 (published, artifact version 1796306555-944f)

- **First real receipt:** an 8 screenshot BJ's Wholesale order history was read on an iPhone into 33
  lines and filed, which proved the phone path works end to end.
- **Shelves:** the reader now puts each grocery on the right shelf (Fridge, Freezer or Pantry);
  before, every line landed in the Fridge.
- **Scene art pipeline:** a new studio job type paints each room as a calm, game like evening scene
  from its photo. The first two are queued for the image studio.
- **Product pack:** `tools/make_pack.py` builds a copy with no household data that opens in the example
  household, for the product and portfolio repo.

## v0.4.1, Dec 3, 2026 (published, artifact version 1796304708-052e)

- **Filling the house:** sending pictures opens a full screen card that shows each step (reading
  pictures 1 to 3 of 9, lines so far, putting things away), then what went where (Kitchen +12, What
  we own +4) and how much more lived in the house is. Typed notes stay quiet.
- **Lived in:** a measure on the foyer scene of how many things that make it home are on record, with
  a page listing each one. It counts records only.
- **Nothing fails silently:** every failure says what happened and offers Try again. The last attempt
  is kept (counts, step and error only, never the pictures) so a failure can be traced.
- Pictures are read three at a time, and files from a phone with no type label are accepted.

## v0.4.0, Dec 3, 2026 (published, artifact version 1796302800-bd6d)

The first step toward a house you walk through.

- **Cozy dark by default:** a dark wood and warm lamp palette with a faint floorboard texture.
- **The foyer is a scene:** the house painting fills the screen, tinted by the time of day. The day's
  calendar hangs by the door (tap it for Today), a basket by the wall opens Drop it in, the agents sit
  on the floor, and every room is a noren curtain to walk through.
- **Walking:** each page fades in like stepping through a doorway, and every room ends with Walk to,
  curtains to the other rooms.

## v0.3.1, Dec 3, 2026 (published, artifact version 1796302401-e025)

- **Several screenshots, one order:** the drop in box takes up to 24 screenshots of one long receipt or order
  history. They are read in groups of five, in order, and overlapping lines are counted once.
- A past order or order history files as a receipt; only an order not yet arrived starts the arriving tracker.

## v0.3.0, Dec 3, 2026 (published, artifact version 1796293169-4bf7)

The house fills itself, and it works with whatever agents you use.

- **Drop it in:** one box on the foyer takes a receipt photo, an order page, a product screenshot or a
  typed line. Claude reads it in the page and files each line where it most likely goes.
- **To review:** every filed line lands in a daily list, the way a finance app shows transactions. Tap
  one to move it; the first placement is undone exactly.
- **Learns from corrections:** a moved line teaches the reader where that thing goes in this house.
  Learned places are listed with Forget.
- **Who does what:** a household picks an agent for each job (money, reading, shopping, chores, art).
  One agent can do it all, or each job can go to a different company's agent.
- **Agents in the house:** each agent is a small original pet on the foyer; tap it for what it is doing.
  An Agents page holds the roster, the feed and a note to teach any agent the update format.
- **Kitchen:** receipt photos stock the fridge with grocery lines only; restock suggestions; meals
  that check stock; a next run list.
- **Medicine cabinet:** medicines and care products on hand, filled by hand, from receipts and notes.
- **After you buy:** what we own per room, return and warranty dates on the board, an arriving tracker
  with dated, sourced steps, and Remove from everything.
- **Getting around:** search from the top bar or the slash key, and a way back to the foyer everywhere.
- **Two people:** a mine view per person, notes between members on any find, and who is using this tab.
- **Foyer board:** a fridge door calendar, Sunday first, with pinned notes; tap a day to see it.
- **Household tasks and maintenance**, both repeatable; a weekly review; a care view; gym progress.
- **New household first run:** an empty house, a five step setup and a short tour; a labeled sample
  household for demos.
- **Publish preflight** on the Parity page lists every collection the live store must allow.

## v0.2.0, Dec 3, 2026 (milestone, not published)

Batches b002 to b008: sample household mode, household tasks, the Today board, the new household
tour, the medicine cabinet, maintenance, care and weekly review, price freshness, the publish
preflight, the totals formula recorded as the working rule, and a UTF 8 fix that cleared false hits in
the dash scan.

## v0.1.0, Dec 2, 2026 (published, artifact version 1796256083-bad0)

Batch b001: parity with the earlier prototype (rooms, finds, verdicts, prices, gift card pools,
mockups), money read only through one CFO adapter with dated figures or Unknown, screenshot intake
for finds, and the Forge price check queue.
