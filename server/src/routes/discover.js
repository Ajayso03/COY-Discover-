import express from 'express';
import { runInTransaction } from '../db/database.js';
import { CURRENT_USER } from '../db/seedData.js';

function formatPublicProfile(row) {
  let interests = [];
  try {
    interests = JSON.parse(row.interests);
  } catch {
    interests = [];
  }

  // Explicitly whitelist public fields only.
  // Never include incoming like status or internal flags.
  return {
    id: row.id,
    name: row.name,
    age: row.age,
    photo: row.photo,
    bio: row.bio,
    location: row.location,
    interests,
  };
}

function canonicalPair(idA, idB) {
  return idA < idB ? [idA, idB] : [idB, idA];
}

export function createDiscoverRouter(db, currentUserId = CURRENT_USER.id) {
  const router = express.Router();

  const getCurrentUserStmt = db.prepare(`
    SELECT id, name, age, photo, bio, location, interests
    FROM profiles
    WHERE id = ? AND is_current_user = 1
  `);

  const getFeedStmt = db.prepare(`
    SELECT p.id, p.name, p.age, p.photo, p.bio, p.location, p.interests
    FROM profiles p
    WHERE p.is_current_user = 0
      AND NOT EXISTS (
        SELECT 1
        FROM swipes s
        WHERE s.swiper_id = ? AND s.target_id = p.id
      )
    ORDER BY p.sort_order ASC, p.id ASC
  `);

  const getTargetProfileStmt = db.prepare(`
    SELECT id, name, age, photo, bio, location, interests
    FROM profiles
    WHERE id = ? AND is_current_user = 0
  `);

  const getExistingSwipeStmt = db.prepare(`
    SELECT id, action
    FROM swipes
    WHERE swiper_id = ? AND target_id = ?
  `);

  const insertSwipeStmt = db.prepare(`
    INSERT INTO swipes (swiper_id, target_id, action)
    VALUES (?, ?, ?)
  `);

  const checkIncomingLikeStmt = db.prepare(`
    SELECT 1 AS liked
    FROM swipes
    WHERE swiper_id = ? AND target_id = ? AND action = 'like'
  `);

  const insertMatchStmt = db.prepare(`
    INSERT INTO matches (user_a_id, user_b_id)
    VALUES (?, ?)
    ON CONFLICT (user_a_id, user_b_id) DO NOTHING
  `);

  const getMatchRecordStmt = db.prepare(`
    SELECT id, created_at
    FROM matches
    WHERE user_a_id = ? AND user_b_id = ?
  `);

  // Privacy invariant: only return matches where a mutual match row exists
  // AND both users have actively liked each other.
  const getMatchesStmt = db.prepare(`
    SELECT
      m.id AS match_id,
      m.created_at AS matched_at,
      p.id,
      p.name,
      p.age,
      p.photo,
      p.bio,
      p.location,
      p.interests
    FROM matches m
    JOIN profiles p
      ON p.id = CASE
        WHEN m.user_a_id = ? THEN m.user_b_id
        ELSE m.user_a_id
      END
    WHERE (m.user_a_id = ? OR m.user_b_id = ?)
      AND EXISTS (
        SELECT 1 FROM swipes s1
        WHERE s1.swiper_id = ? AND s1.target_id = p.id AND s1.action = 'like'
      )
      AND EXISTS (
        SELECT 1 FROM swipes s2
        WHERE s2.swiper_id = p.id AND s2.target_id = ? AND s2.action = 'like'
      )
    ORDER BY m.created_at DESC, m.id DESC
  `);

  router.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  router.get('/me', (_req, res) => {
    const user = getCurrentUserStmt.get(currentUserId);
    if (!user) {
      return res.status(404).json({ error: 'Logged-in user profile not found' });
    }
    return res.json({ user: formatPublicProfile(user) });
  });

  router.get('/feed', (_req, res) => {
    const rows = getFeedStmt.all(currentUserId);
    const profiles = rows.map(formatPublicProfile);
    res.json({
      profiles,
      remainingCount: profiles.length,
    });
  });

  function recordSwipe(profileId, action) {
    return runInTransaction(db, () => {
      const targetRow = getTargetProfileStmt.get(profileId);
      if (!targetRow) {
        return {
          status: 404,
          body: { error: 'Profile not found', code: 'PROFILE_NOT_FOUND' },
        };
      }

      const existingSwipe = getExistingSwipeStmt.get(currentUserId, profileId);
      if (existingSwipe) {
        return {
          status: 409,
          body: {
            error: 'You have already swiped on this profile',
            code: 'DUPLICATE_SWIPE',
            profileId,
          },
        };
      }

      insertSwipeStmt.run(currentUserId, profileId, action);

      // Privacy check: if the user passes, NEVER query or reveal whether
      // the target profile had previously liked the current user.
      if (action === 'pass') {
        return {
          status: 200,
          body: {
            success: true,
            profileId,
            action: 'pass',
            matched: false,
            match: null,
          },
        };
      }

      // Only on a 'like' do we check for mutual interest.
      const incomingLike = checkIncomingLikeStmt.get(profileId, currentUserId);
      if (!incomingLike) {
        return {
          status: 200,
          body: {
            success: true,
            profileId,
            action: 'like',
            matched: false,
            match: null,
          },
        };
      }

      const [userA, userB] = canonicalPair(currentUserId, profileId);
      insertMatchStmt.run(userA, userB);
      const matchRow = getMatchRecordStmt.get(userA, userB);
      const currentUserRow = getCurrentUserStmt.get(currentUserId);

      return {
        status: 200,
        body: {
          success: true,
          profileId,
          action: 'like',
          matched: true,
          match: {
            matchId: matchRow.id,
            matchedAt: matchRow.created_at,
            profile: formatPublicProfile(targetRow),
            currentUser: currentUserRow ? formatPublicProfile(currentUserRow) : null,
          },
        },
      };
    });
  }

  router.post('/swipe', (req, res) => {
    const { profileId, action } = req.body ?? {};

    if (typeof profileId !== 'string' || !profileId.trim()) {
      return res.status(400).json({
        error: 'profileId must be a non-empty string',
        code: 'INVALID_PROFILE_ID',
      });
    }

    const cleanProfileId = profileId.trim();

    if (cleanProfileId === currentUserId) {
      return res.status(400).json({
        error: 'Cannot swipe on your own profile',
        code: 'SELF_SWIPE_NOT_ALLOWED',
      });
    }

    if (action !== 'like' && action !== 'pass') {
      return res.status(400).json({
        error: 'action must be either "like" or "pass"',
        code: 'INVALID_ACTION',
      });
    }

    const result = recordSwipe(cleanProfileId, action);
    return res.status(result.status).json(result.body);
  });

  router.get('/matches', (_req, res) => {
    const rows = getMatchesStmt.all(
      currentUserId,
      currentUserId,
      currentUserId,
      currentUserId,
      currentUserId
    );
    const matches = rows.map((row) => ({
      matchId: row.match_id,
      matchedAt: row.matched_at,
      profile: formatPublicProfile(row),
    }));

    res.json({
      matches,
      count: matches.length,
    });
  });

  return router;
}
