# Coy Discover

A full-stack, mobile-first **Discover** experience built for the **Coy SDE Intern Assignment**. Coy Discover provides a swipe-based discovery deck with strict mutual matching and privacy-by-design backend enforcement: one-sided incoming likes are never exposed unless both users like each other.

---

## Overview

Coy is a privacy-focused social and dating product where mutual interest is only revealed when both people express interest. This standalone application implements:

- A **Home** tab (intentionally kept as a blank placeholder per assignment specification).
- A **Discover** tab featuring a smooth, gesture-driven swipe deck and a **Matches** view.
- Persistent **SQLite** storage using Node.js's built-in `node:sqlite` (`DatabaseSync`) module with foreign keys, uniqueness constraints, and transactional matching.

---

## Features

- **Two-Tab Navigation**: Primary `Home` (blank placeholder) and `Discover` navigation tabs with responsive desktop header and mobile bottom tab bar.
- **32 Seeded Realistic Profiles**: Each profile includes a unique ID, name, age, photo (with initials/gradient fallback), bio, city or college, and interests. Several profiles have pre-seeded incoming likes to demonstrate mutual matching.
- **Tactile Swipe Experience**:
  - One profile card displayed at a time.
  - Drag right to **Like** or left to **Pass** on touch/pointer devices with live rotation and `LIKE` / `PASS` visual stamps.
  - Desktop **Pass** (`X`) and **Like** (`Heart`) buttons plus `←` / `→` keyboard shortcuts.
  - Previously swiped profiles never reappear in `/feed`.
  - Clear empty state when no profiles remain.
- **Strict Mutual Matching & Privacy Protection**:
  - A match is created **only** when the logged-in user likes a profile that has already liked them.
  - Passing on a profile that liked the user never leaks that an incoming like existed.
  - `GET /feed` and `GET /matches` never expose one-sided incoming likes.
  - Displays an **"It's a match!"** modal showing both profile pictures and names with a **Continue** button and automatic addition to **Matches**.
- **Persistence Across Restarts & Refreshes**: All profiles, swipes, and mutual matches are persisted in SQLite (`server/data/coy.db`).

---

## Technology Stack

- **Frontend**: React 19, Vite 6, Tailwind CSS v4, Framer Motion, Lucide React, Axios
- **Backend**: Node.js (`>=22.13.0`), Express 4
- **Database**: SQLite via built-in `node:sqlite` (`DatabaseSync`)
- **Testing**: Node.js built-in test runner (`node --test`) + Supertest

---

## Folder Structure

```text
coy/
├── .gitignore
├── README.md
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── main.jsx
│       ├── api/
│       │   └── client.js
│       └── components/
│           ├── DiscoverView.jsx
│           ├── MatchModal.jsx
│           ├── MatchesView.jsx
│           ├── ProfileAvatar.jsx
│           └── SwipeCard.jsx
└── server/
    ├── package.json
    ├── data/                  # Created automatically when DB initializes (gitignored)
    │   └── coy.db
    ├── src/
    │   ├── app.js
    │   ├── index.js
    │   ├── db/
    │   │   ├── database.js
    │   │   ├── seed.js
    │   │   └── seedData.js
    │   └── routes/
    │       └── discover.js
    └── tests/
        └── api.test.js
```

---

## Installation Instructions

### Prerequisites

- **Node.js v22.13.0+** (tested on **Node.js v24.19.0**, which includes built-in `node:sqlite` with no native C++ compilation required)
- **npm v10+**

### 1. Install Backend Dependencies

```bash
cd server
npm install
```

### 2. Initialize & Seed the Database

The server automatically initializes and seeds `server/data/coy.db` on startup if empty. You can also run the seed script manually:

```bash
cd server
npm run seed
```

To reset all swipes/matches back to the initial 32-profile seed state:

```bash
cd server
node src/db/seed.js --reset
```

### 3. Install Frontend Dependencies

```bash
cd client
npm install
```

---

## Running the Application

Open two terminal windows from the project root:

**Terminal 1 — Start the Backend API (`http://localhost:5000`):**

```bash
cd server
npm run dev
```

*(Or `npm start` for production mode.)*

**Terminal 2 — Start the Frontend App (`http://localhost:5173`):**

```bash
cd client
npm run dev
```

Then open **http://localhost:5173** in your browser. Vite proxies `/feed`, `/swipe`, `/matches`, `/me`, and `/health` to `http://localhost:5000`.

---

## API Documentation

Base URL: `http://localhost:5000` (also mounted under `/api/*`).

### `GET /feed`

Returns all profiles that the logged-in user has **not yet swiped on** (`like` or `pass`), strictly excluding any incoming-like metadata.

**Response (`200 OK`):**

```json
{
  "profiles": [
    {
      "id": "prof-01",
      "name": "Maya",
      "age": 21,
      "photo": "https://randomuser.me/api/portraits/women/44.jpg",
      "bio": "Design major who rates cafes by their matcha oat lattes...",
      "location": "UC Berkeley",
      "interests": ["Matcha", "Thrifting", "Film Photography", "Ceramics"]
    }
  ],
  "remainingCount": 32
}
```

### `POST /swipe`

Records a `like` or `pass` for a target profile inside an atomic SQLite transaction, checks for a mutual like **only** when `action === "like"`, and returns whether a mutual match was created.

**Request Body:**

```json
{
  "profileId": "prof-02",
  "action": "like"
}
```

**Response (`200 OK` — Mutual Match):**

```json
{
  "success": true,
  "profileId": "prof-02",
  "action": "like",
  "matched": true,
  "match": {
    "matchId": 1,
    "matchedAt": "2026-11-29 12:15:00",
    "profile": {
      "id": "prof-02",
      "name": "Ananya",
      "age": 22,
      "photo": "https://randomuser.me/api/portraits/women/68.jpg",
      "bio": "...",
      "location": "San Francisco, CA",
      "interests": ["Hiking", "Sourdough", "Biotech", "Acoustic Guitar"]
    },
    "currentUser": {
      "id": "user-me",
      "name": "Aarav",
      "age": 22,
      "photo": "https://randomuser.me/api/portraits/men/32.jpg",
      "bio": "...",
      "location": "Stanford University",
      "interests": ["Coffee", "Product Design", "Indie Rock", "Running", "Photography"]
    }
  }
}
```

**Response (`200 OK` — Non-mutual Like or Pass):**

```json
{
  "success": true,
  "profileId": "prof-01",
  "action": "like",
  "matched": false,
  "match": null
}
```

**Error Responses:**
- `400 Bad Request`: Invalid/missing `profileId`, invalid `action` (not `"like"`/`"pass"`), or self-swipe attempt.
- `404 Not Found`: Target `profileId` does not exist.
- `409 Conflict`: Duplicate swipe on a profile already swiped by the logged-in user.

### `GET /matches`

Returns **only** verified mutual matches for the logged-in user. One-sided incoming likes are never returned.

**Response (`200 OK`):**

```json
{
  "matches": [
    {
      "matchId": 1,
      "matchedAt": "2026-11-29 12:15:00",
      "profile": {
        "id": "prof-02",
        "name": "Ananya",
        "age": 22,
        "photo": "https://randomuser.me/api/portraits/women/68.jpg",
        "bio": "...",
        "location": "San Francisco, CA",
        "interests": ["Hiking", "Sourdough", "Biotech", "Acoustic Guitar"]
      }
    }
  ],
  "count": 1
}
```

### Additional Utility Endpoints

- `GET /me`: Returns the public profile of the logged-in user (`Aarav`).
- `GET /health`: Returns `{ "status": "ok" }`.

---

## Database Design

SQLite schema defined in `server/src/db/database.js` with `PRAGMA foreign_keys = ON` and WAL journaling:

1. **`profiles`**
   - `id TEXT PRIMARY KEY`
   - `name TEXT NOT NULL`, `age INTEGER NOT NULL CHECK (age >= 18 AND age <= 100)`
   - `photo TEXT NOT NULL`, `bio TEXT NOT NULL`, `location TEXT NOT NULL`, `interests TEXT NOT NULL` (JSON array)
   - `is_current_user INTEGER NOT NULL DEFAULT 0 CHECK (is_current_user IN (0, 1))`
   - `sort_order INTEGER NOT NULL DEFAULT 0`, `created_at TEXT NOT NULL`
2. **`swipes`**
   - `id INTEGER PRIMARY KEY AUTOINCREMENT`
   - `swiper_id TEXT NOT NULL`, `target_id TEXT NOT NULL`
   - `action TEXT NOT NULL CHECK (action IN ('like', 'pass'))`
   - `FOREIGN KEY (swiper_id) REFERENCES profiles(id) ON DELETE CASCADE`
   - `FOREIGN KEY (target_id) REFERENCES profiles(id) ON DELETE CASCADE`
   - `CHECK (swiper_id != target_id)`, `UNIQUE (swiper_id, target_id)`
   - Indexed on `(swiper_id, target_id)` and `(target_id, action)`.
3. **`matches`**
   - `id INTEGER PRIMARY KEY AUTOINCREMENT`
   - `user_a_id TEXT NOT NULL`, `user_b_id TEXT NOT NULL`
   - `FOREIGN KEY (user_a_id) REFERENCES profiles(id) ON DELETE CASCADE`
   - `FOREIGN KEY (user_b_id) REFERENCES profiles(id) ON DELETE CASCADE`
   - `CHECK (user_a_id < user_b_id)`, `UNIQUE (user_a_id, user_b_id)` (canonical pair ordering prevents reverse duplicates)
   - Indexed on `(user_a_id)` and `(user_b_id)`.

---

## Testing Instructions

Run the automated backend API and privacy test suite:

```bash
cd server
npm test
```

The test suite (`server/tests/api.test.js`) verifies:
1. `GET /feed` returns all 32 seeded profiles without exposing incoming like flags.
2. Liking a profile that already liked the user creates a mutual match.
3. Liking a profile that has not liked the user returns `matched: false`.
4. Passing on a profile (even one that liked the user) returns `matched: false` without leaking incoming interest.
5. `GET /matches` never reveals one-sided incoming likes.
6. Previously swiped profiles never reappear in `GET /feed`.
7. Duplicate swipes are safely rejected with `409 Conflict` without corrupting matches.
8. Invalid profile IDs, self-swipes, and invalid actions are rejected with `400` / `404`.
9. Swipes and matches persist across database/server restarts.

To verify the frontend production bundle:

```bash
cd client
npm run build
```

---

## Screenshots

![Discovery Preface](https://github.com/Ajayso03/COY-Discover-/blob/0e4f6c362c48b43a1510c8e6ecb420e68c555df0/Screenshot%20(2430).png)
![Match preface](https://github.com/Ajayso03/COY-Discover-/blob/a6cf8110810341b38ba870e91b2f738dbbb26e19/Screenshot%20(2402).png)
![List of Matches](https://github.com/Ajayso03/COY-Discover-/blob/b625ad85cd806ada61cbef37753b55314a87a952/Screenshot%20(2403).png)
![Home tab](https://github.com/Ajayso03/COY-Discover-/blob/9d3cffdbae2ad53e18a7ea1bea96eeaf1dc3e625/Screenshot%20(2410).png)
| View | Description |
| :--- | :--- |
| **Discover Deck** | Single profile card with photo, name, age, location, bio, interest pills, drag-to-swipe stamps (`LIKE` / `PASS`), and desktop Pass/Like buttons. |
| **It's a Match! Modal** | Celebratory mutual match modal displaying both users' photos and names with a **Continue** and **View Matches** button. |
| **Matches View** | Responsive grid of mutual matches with clickable profile detail modal. |
| **Home Tab** | Intentionally blank placeholder tab alongside the **Discover** tab. |
