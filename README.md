# 🐺 WolfTalk

A browser-based Werewolf (Mafia) game for English Clubs. Players sit
face-to-face in the same room and talk out loud — the app only handles room
setup, roles, day/night phases, voting, and win conditions. No chat, no
voice, no login.

- **Host** creates a room and shows it on a TV / laptop screen ("Big Screen").
  The Host does not play.
- **Players** join from their own phone using a nickname + room code.

---

## 1. Tech stack

| Layer       | Choice                                  |
|-------------|------------------------------------------|
| Frontend    | Next.js 15 (App Router) + TypeScript     |
| Styling     | Tailwind CSS v4                          |
| Animation   | Framer Motion                            |
| Realtime DB | Firebase Firestore                       |
| Hosting     | Vercel (recommended) or Firebase Hosting |

No authentication system — players are identified by a random ID stored in
`localStorage` on their own device, paired with a 5-character room code.

---

## 2. Project structure

```
src/
  app/
    page.tsx                  Home screen
    create/page.tsx           Host creates a room
    join/page.tsx             Player joins with nickname + room code
    room/[code]/host/page.tsx Host "Big Screen" — controls the whole game
    room/[code]/play/page.tsx Player's phone screen
  components/
    ui/                       Button, Card, MoonPhase, Timer, etc.
    host/                     Big-screen views per phase
    player/                   Phone views per phase/role
  lib/
    firebase.ts                Firebase app init
    firestore/                 rooms.ts / players.ts / actions.ts (DB layer)
    roles.ts                   Role text content (A2 English)
    roleBalancing.ts           Player-count → role composition table
    nightResolution.ts         Wolf/Doctor/Bodyguard/Witch resolution engine
    winCondition.ts            Win checker
    identity.ts                Room code + local player ID helpers
  hooks/
    useRoomData.ts              Realtime subscriptions (room/players/actions/votes)
    useLocalIdentity.ts         Local player session
    useGameMaster.ts             Host-side phase orchestration
  types/game.ts                 All shared TypeScript types
firestore.rules                 Firestore security rules
```

---

## 3. Firestore data model

```
rooms/{roomCode}
  code, hostId, phase, round, settings, winningTeam,
  roleCounts, latestResult, pendingHunterRevenge, createdAt, updatedAt

rooms/{roomCode}/players/{playerId}
  id, nickname, isHost, roleId, status (ALIVE|DEAD),
  witchHealUsed, witchPoisonUsed, deathCause, connected, joinedAt

rooms/{roomCode}/nightActions/{round_role_actorId}
  round, roleId, actorPlayerId, targetPlayerId, createdAt

rooms/{roomCode}/votes/{round_voterId}
  round, voterPlayerId, targetPlayerId, createdAt
```

`nightActions` and `votes` are cleared each time the host advances past a
result screen, keeping the collections small.

---

## 4. Set up Firebase (one-time)

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
   and click **Add project**. Name it `wolftalk` (or anything you like).
   You can disable Google Analytics — it isn't needed.
2. Once the project is created, click the **Web** icon (`</>`) to register a
   new web app. Name it `wolftalk-web`. You do **not** need Firebase Hosting
   at this step.
3. Firebase will show you a `firebaseConfig` object. Copy the values into
   `.env.local` (see step 5 below).
4. In the left sidebar, go to **Build → Firestore Database → Create
   database**. Choose **Start in production mode**, pick a region close to
   you (e.g. `asia-southeast1`), and click **Enable**.
5. Go to the **Rules** tab of Firestore and paste the contents of
   [`firestore.rules`](./firestore.rules) from this repo, then click
   **Publish**. (This project has no login system, so rules are kept
   permissive but scoped to room subcollections — good enough for an
   in-person party game, not a banking app.)

---

## 5. Run locally

```bash
npm install
cp .env.local.example .env.local
# paste your Firebase config values into .env.local
npm run dev
```

Open `http://localhost:3000`. To test with multiple "players", open the
join link in several browser tabs or on your phone (use your computer's
local network IP, e.g. `http://192.168.1.5:3000`, so phones on the same
Wi-Fi can reach it).

---

## 6. Deploy to Vercel (recommended)

1. Push this project to a GitHub repository.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo.
3. In **Environment Variables**, add the same 6 keys from your
   `.env.local` (`NEXT_PUBLIC_FIREBASE_*`).
4. Click **Deploy**. Vercel will give you a public URL — that's the link
   your English Club uses to create and join rooms.

No further Firebase Hosting setup is needed; Vercel serves the Next.js app
and it talks directly to Firestore over the internet.

---

## 7. How a session works

1. **Host**: open the site on a laptop/TV → **Create Room** → the Big
   Screen shows a 5-character room code.
2. **Players**: open the site on their own phone → **Join Room** → enter
   nickname + the code shown on the Big Screen.
3. Once 5–15 players have joined, the Host taps **Start Game**. Roles are
   assigned automatically (see table below) and each player sees a
   full-screen role card on their own phone.
4. The Host taps **Begin Night 1**. Players with a night action (Werewolf,
   Seer, Doctor, Bodyguard, Witch) act on their phones; the Big Screen shows
   which roles are still deciding.
5. The Host reveals what happened, then opens **Day** discussion (timer
   shown on the Big Screen — everyone talks out loud in the room).
6. The Host opens **Voting**; everyone votes on their phone; the Host
   reveals the result.
7. Repeat Night → Day → Vote until the Village or the Werewolves win.

### Role balancing

| Players | Composition                                                        |
|---------|---------------------------------------------------------------------|
| 5       | 1 Werewolf, 1 Seer, 1 Doctor, 2 Villagers                            |
| 6       | 1 Werewolf, 1 Seer, 1 Doctor, 3 Villagers                            |
| 7–8     | 2 Werewolves, 1 Seer, 1 Doctor, 1 Hunter, rest Villagers             |
| 9–11    | 2 Werewolves, 1 Seer, 1 Doctor, 1 Hunter, 1 Bodyguard, rest Villagers|
| 12–15   | 3 Werewolves, 1 Seer, 1 Doctor, 1 Hunter, 1 Bodyguard, 1 Witch, rest Villagers |

### Win conditions

- **Village wins** when all Werewolves are eliminated.
- **Werewolves win** when the number of alive Werewolves is greater than or
  equal to the number of other alive players.

---

## 8. Notes & known limitations

- Tie votes result in no elimination (classic Werewolf rule) — kept simple
  and fair rather than introducing a tiebreaker round.
- If a player closes their browser tab, their state persists in Firestore
  and `localStorage`; reopening the same join link on the same device
  reconnects them to their existing role/status automatically.
- The Host's role assignment button is disabled outside the 5–15 player
  range, matching the spec's supported group size.
