# Priority People: design

A Valenced plugin for Android that lets DMs and calls from chosen people through the phone's Do Not Disturb.

**Why:** starred contacts can already get through for phone calls and texts. Discord has nothing like it, so the choice is every DM or none.

## What it does

- Settings page: search for a person and add them. Each person has a **DMs** switch and a **Calls** switch, both on when added, and a remove button.
- Two new Android notification categories: **Priority DMs** and **Priority calls**.
- One-time setup: turn on "Override Do Not Disturb" for each category. The settings page shows whether each one is on, with a button that opens the right Android screen.
- Alerts from listed people go to the new categories. All other alerts are untouched.

## What it doesn't do

- Group chats, group calls, and server messages. They stay silent even when a listed person is involved.
- Get past Android's "Total silence" mode.
- Show alerts Discord doesn't send, such as from a muted DM.
- iPhone.

## Approaches

| Approach | Trade-off |
|---|---|
| **A. Own categories (chosen)** | Little setup and works for people who are only on Discord, but it's a separate list from phone contacts. |
| B. Link people to starred contacts | Follows the phone's existing rules, but each person needs a starred contact and Discord needs contacts access. Their texts and calls get through too. |

## How it works

1. The settings page (TypeScript) saves the list to the plugin's `storage.json`.
2. The native part (Kotlin) reads that file directly, so it doesn't need Discord's interface to be running.
3. It hooks Android's own `NotificationManager.notify`, which keeps its name between Discord versions, and looks only at alerts in Discord's `directMessages` and `calls` categories.
4. It gets the sender's Discord ID from the push. If that person is listed for that kind of alert, it posts the alert in the matching new category with the same tag and ID, so opening, replying, answering and dismissing still work.
5. If the ID is missing, or anything fails, the original alert is posted unchanged. The plugin must never cause a lost alert.

The new categories start with the same sound, vibration and importance as Discord's own. After that, Android lets only the user change them.

## Check first

These decide whether the design holds, so a throwaway build answers them before the real one. It logs which fields an alert has, never message text or names.

1. Is the sender's ID available for a DM and for a call?
2. Can a one-to-one call be told apart from a group call?
3. Do the hooks run when a push arrives with Discord fully closed?
4. When several DMs are grouped, does the group's summary alert stay in the old category and silence them?

## Done when

With Do Not Disturb on, and Discord open in the background and fully closed:

- a listed person's DM makes a sound and their call rings
- an unlisted person's DM and call stay silent
- turning off one of a person's switches silences only that kind
- replying, answering, declining and dismissing work from the alert
- turning the plugin off returns everything to normal
