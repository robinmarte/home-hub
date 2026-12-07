# New user audit

December 7, 2026, on v0.47.0. Walked as a brand new person: the live sign in page and sample house in a cloud browser
(desktop and phone widths, no account made on the live site), then every page of a fresh, empty hosted house in a test
browser with pretend data. Each finding says what a new person sees and what fixes it. Releases named on the right are
the ones that fix it.

## Broken

| # | What a new person hits | Fix |
|---|---|---|
| B1 | **The house never asks your name.** A new hosted house is created as "Our home", and the setup path counts "Give the house a name" as done because the house has a name. So the owner stays "You" for good: "Good morning" with no name, "Verdicts for You's products", a member card that says "Placeholder for a new household's first member." | v0.48 |
| B2 | **No way back in after forgetting a password.** The sign in screen has no "Forgot your password?". The only emailed option is labelled for people who signed up before passwords, and it only proves who you are; it never lets you choose a new password. | v0.48 |
| B3 | **Every emailed step fails for real people.** Supabase's built in mailer only sends to the project's own team. Anyone else asking for a sign in link (or a reset) gets "Email address not authorized", shown raw. | v0.48 says it plainly; the real fix is Robin's (custom email sender, below) |
| B4 | **The sample house banner sits under the menu on a computer.** At desktop width the "Sample household" note is drawn behind the see through top bar, so its text and its "Make my own house" button collide with Home, Rooms and Search. The sample house is the first thing most new people open. | v0.48 |
| B5 | **"The house is not answering" is a dead end.** If the first load fails, the screen shows the raw error and no way to try again except closing the app. | v0.48 |

## Confusing

| # | What a new person sees | Fix |
|---|---|---|
| C1 | The sign in screen says only "Welcome home. Sign in to your house." Nothing says what HomeHub is. | v0.48: one line under the title |
| C2 | No way to see the password you typed on the phone. | v0.48: Show button |
| C3 | Back room pages are open to everyone: "Actions, for the operating agent" (collection names, `hub/meta`, studio repo tools) and "Parity check, Atlas reviews this page". | v0.49: hidden in hosted houses |
| C4 | Studio and team words a household has never heard: "send it to Atlas", "No CFO snapshot has been imported yet", "the studio · Gemini desk", "HomeHub Studio Gem". | v0.49: plain words |
| C5 | Desktop browsers offer "Sign in with Face ID" on computers that have no Face ID. | v0.49: "a passkey" on computers |
| C6 | Signed out, the footer reads "HomeHub · the Example household". | v0.49 |

## Missing for a real product

| # | What is missing | Fix |
|---|---|---|
| M1 | **Help and a way to reach you.** No help page, no questions answered, no way to tell the team something is wrong except the opt in tester log. Privacy and terms both say "Contact details are added before public launch." | v0.50: Help page with common questions and a "Tell us" form saved to the house's own feedback table. The contact address itself is Robin's to choose. |
| M2 | **Email confirmation is off.** Anyone can make an account with someone else's email address. | Robin: turn on Confirm email once a custom sender is set up |
| M3 | **Changing your email.** There is no way to change the sign in email. | v0.51 |
| M4 | **One tap install on Android.** Chrome on Android can offer "Install app", but HomeHub never asks it to, so people are told to find the three dots menu. | v0.51: an Install button where Chrome allows it |
| M5 | **Age.** The terms say 18 or with a parent, but nothing in sign up mentions it. | Robin's call (legal wording) |

Already in place and working: sign out, delete my account, leave a house, delete a house, save a copy of the house and
bring one back in, privacy, terms and "What the house never does" pages, invite links, private houses, push reminders,
offline copy, a guided setup path, the Tomo tour, a skip link, reduced motion support.

## Nice to have, later

- Sound starts on. It plays nothing until the first tap, but quiet by default would suit the calm look.
- A short "what's new" note after an update, beyond the version number.
- A preview card (picture and line) when an invite link is pasted into Messages or WhatsApp is set, but it still says
  "HomeHub" only; a line about the house being shared would help the invited person.
- Error and sign in messages from Supabase still pass through in English, raw, in a few rare cases (rate limits).

## Only Robin can do

1. **Custom email sender** in Supabase (Authentication, Emails, SMTP). Resend, Postmark or similar; the free tiers cover
   a small launch. Without it, password resets and sign in links only reach his own team addresses.
2. **Turn on Confirm email** in Supabase after the sender works.
3. **A contact address** for privacy, terms and the Help page (for example a support@ address on a domain he owns).
4. **Legal wording** he approves: the contact line, and whether sign up should mention the age rule.
5. **Run setup/feedback.sql** in the SQL editor once v0.50 is merged, so the "Tell us" form has somewhere to land.
