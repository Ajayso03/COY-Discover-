import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { createDatabase } from '../src/db/database.js';
import { seedDatabase } from '../src/db/seed.js';
import { CURRENT_USER, SEED_PROFILES } from '../src/db/seedData.js';

function setupTestServer(dbPath = ':memory:') {
  const db = createDatabase(dbPath);
  seedDatabase(db);
  const app = createApp(db);
  return { db, app };
}

describe('Coy Discover API & Matching Privacy', () => {
  const openDbs = [];
  const tempDirs = [];

  afterEach(() => {
    while (openDbs.length) {
      openDbs.pop().close();
    }
    while (tempDirs.length) {
      fs.rmSync(tempDirs.pop(), { recursive: true, force: true });
    }
  });

  it('GET /feed returns all 32 seeded profiles without exposing incoming likes', async () => {
    const { db, app } = setupTestServer();
    openDbs.push(db);

    const res = await request(app).get('/feed').expect(200);
    assert.equal(res.body.remainingCount, SEED_PROFILES.length);
    assert.equal(res.body.profiles.length, SEED_PROFILES.length);

    for (const profile of res.body.profiles) {
      assert.equal(typeof profile.id, 'string');
      assert.equal(typeof profile.name, 'string');
      assert.equal(typeof profile.age, 'number');
      assert.equal(typeof profile.photo, 'string');
      assert.equal(typeof profile.bio, 'string');
      assert.equal(typeof profile.location, 'string');
      assert.ok(Array.isArray(profile.interests));

      // Critical privacy invariant: incoming like status must NEVER be leaked
      assert.equal('hasLikedCurrentUser' in profile, false);
      assert.equal('likedMe' in profile, false);
      assert.equal('is_current_user' in profile, false);
    }
  });

  it('Like a profile that already liked the user -> creates a mutual match', async () => {
    const { db, app } = setupTestServer();
    openDbs.push(db);

    const liker = SEED_PROFILES.find((p) => p.hasLikedCurrentUser);
    assert.ok(liker);

    const swipeRes = await request(app)
      .post('/swipe')
      .send({ profileId: liker.id, action: 'like' })
      .expect(200);

    assert.equal(swipeRes.body.success, true);
    assert.equal(swipeRes.body.matched, true);
    assert.equal(swipeRes.body.action, 'like');
    assert.equal(swipeRes.body.match.profile.id, liker.id);
    assert.equal(swipeRes.body.match.profile.name, liker.name);
    assert.equal(swipeRes.body.match.currentUser.id, CURRENT_USER.id);
    assert.equal(swipeRes.body.match.currentUser.name, CURRENT_USER.name);

    const matchesRes = await request(app).get('/matches').expect(200);
    assert.equal(matchesRes.body.count, 1);
    assert.equal(matchesRes.body.matches[0].profile.id, liker.id);
  });

  it('Like a profile that has NOT liked the user -> no match and remains private', async () => {
    const { db, app } = setupTestServer();
    openDbs.push(db);

    const nonLiker = SEED_PROFILES.find((p) => !p.hasLikedCurrentUser);
    assert.ok(nonLiker);

    const swipeRes = await request(app)
      .post('/swipe')
      .send({ profileId: nonLiker.id, action: 'like' })
      .expect(200);

    assert.equal(swipeRes.body.success, true);
    assert.equal(swipeRes.body.matched, false);
    assert.equal(swipeRes.body.match, null);

    const matchesRes = await request(app).get('/matches').expect(200);
    assert.equal(matchesRes.body.count, 0);
  });

  it('Pass a profile (even one who liked the user) -> no match and never reveals incoming like', async () => {
    const { db, app } = setupTestServer();
    openDbs.push(db);

    const liker = SEED_PROFILES.find((p) => p.hasLikedCurrentUser);
    assert.ok(liker);

    const swipeRes = await request(app)
      .post('/swipe')
      .send({ profileId: liker.id, action: 'pass' })
      .expect(200);

    assert.equal(swipeRes.body.success, true);
    assert.equal(swipeRes.body.action, 'pass');
    assert.equal(swipeRes.body.matched, false);
    assert.equal(swipeRes.body.match, null);
    assert.equal('missedMatch' in swipeRes.body, false);
    assert.equal('hadLiked' in swipeRes.body, false);

    const matchesRes = await request(app).get('/matches').expect(200);
    assert.equal(matchesRes.body.count, 0);
  });

  it('GET /matches never reveals incoming one-sided likes before mutual action', async () => {
    const { db, app } = setupTestServer();
    openDbs.push(db);

    const initialMatches = await request(app).get('/matches').expect(200);
    assert.equal(initialMatches.body.count, 0);
    assert.deepEqual(initialMatches.body.matches, []);
  });

  it('Previously swiped profiles never return in GET /feed', async () => {
    const { db, app } = setupTestServer();
    openDbs.push(db);

    const first = SEED_PROFILES[0];
    const second = SEED_PROFILES[1];

    await request(app)
      .post('/swipe')
      .send({ profileId: first.id, action: 'pass' })
      .expect(200);
    await request(app)
      .post('/swipe')
      .send({ profileId: second.id, action: 'like' })
      .expect(200);

    const feedRes = await request(app).get('/feed').expect(200);
    const returnedIds = new Set(feedRes.body.profiles.map((p) => p.id));

    assert.equal(returnedIds.has(first.id), false);
    assert.equal(returnedIds.has(second.id), false);
    assert.equal(feedRes.body.remainingCount, SEED_PROFILES.length - 2);
  });

  it('Duplicate swipes are handled safely with 409 Conflict without corrupting state', async () => {
    const { db, app } = setupTestServer();
    openDbs.push(db);

    const liker = SEED_PROFILES.find((p) => p.hasLikedCurrentUser);
    await request(app)
      .post('/swipe')
      .send({ profileId: liker.id, action: 'like' })
      .expect(200);

    const dupRes = await request(app)
      .post('/swipe')
      .send({ profileId: liker.id, action: 'pass' })
      .expect(409);

    assert.equal(dupRes.body.code, 'DUPLICATE_SWIPE');

    const matchesRes = await request(app).get('/matches').expect(200);
    assert.equal(matchesRes.body.count, 1);
  });

  it('Invalid profile IDs, self-swipes, and invalid actions are rejected', async () => {
    const { db, app } = setupTestServer();
    openDbs.push(db);

    const invalidAction = await request(app)
      .post('/swipe')
      .send({ profileId: SEED_PROFILES[0].id, action: 'superlike' })
      .expect(400);
    assert.equal(invalidAction.body.code, 'INVALID_ACTION');

    const missingProfileId = await request(app)
      .post('/swipe')
      .send({ profileId: '', action: 'like' })
      .expect(400);
    assert.equal(missingProfileId.body.code, 'INVALID_PROFILE_ID');

    const selfSwipe = await request(app)
      .post('/swipe')
      .send({ profileId: CURRENT_USER.id, action: 'like' })
      .expect(400);
    assert.equal(selfSwipe.body.code, 'SELF_SWIPE_NOT_ALLOWED');

    const unknownProfile = await request(app)
      .post('/swipe')
      .send({ profileId: 'does-not-exist', action: 'like' })
      .expect(404);
    assert.equal(unknownProfile.body.code, 'PROFILE_NOT_FOUND');
  });

  it('Swipes and matches survive database/server restarts', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'coy-test-'));
    tempDirs.push(tmpDir);
    const dbPath = path.join(tmpDir, 'coy-persist.db');

    const liker = SEED_PROFILES.find((p) => p.hasLikedCurrentUser);
    const nonLiker = SEED_PROFILES.find((p) => !p.hasLikedCurrentUser);

    // Instance 1: perform swipes and close DB
    const instance1 = setupTestServer(dbPath);
    await request(instance1.app)
      .post('/swipe')
      .send({ profileId: liker.id, action: 'like' })
      .expect(200);
    await request(instance1.app)
      .post('/swipe')
      .send({ profileId: nonLiker.id, action: 'pass' })
      .expect(200);
    instance1.db.close();

    // Instance 2: reopen same SQLite file and re-run idempotent seedDatabase
    const instance2 = setupTestServer(dbPath);
    openDbs.push(instance2.db);

    const feedRes = await request(instance2.app).get('/feed').expect(200);
    const feedIds = new Set(feedRes.body.profiles.map((p) => p.id));
    assert.equal(feedIds.has(liker.id), false);
    assert.equal(feedIds.has(nonLiker.id), false);
    assert.equal(feedRes.body.remainingCount, SEED_PROFILES.length - 2);

    const matchesRes = await request(instance2.app).get('/matches').expect(200);
    assert.equal(matchesRes.body.count, 1);
    assert.equal(matchesRes.body.matches[0].profile.id, liker.id);
  });
});
