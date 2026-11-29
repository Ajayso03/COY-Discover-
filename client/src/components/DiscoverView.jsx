import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Flame,
  Heart,
  RefreshCw,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { fetchFeed, fetchMatches, submitSwipe } from '../api/client';
import MatchModal from './MatchModal';
import MatchesView from './MatchesView';
import SwipeCard from './SwipeCard';

export default function DiscoverView() {
  const [subView, setSubView] = useState('swipe'); // 'swipe' | 'matches'
  const [profiles, setProfiles] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loadingFeed, setLoadingFeed] = useState(true);
  const [loadingMatches, setLoadingMatches] = useState(true);
  const [feedError, setFeedError] = useState(null);
  const [matchesError, setMatchesError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [isSwiping, setIsSwiping] = useState(false);
  const [exitDirection, setExitDirection] = useState(null);
  const [pendingFeedback, setPendingFeedback] = useState(null);
  const [activeMatch, setActiveMatch] = useState(null);

  const loadFeed = useCallback(async () => {
    setLoadingFeed(true);
    setFeedError(null);
    try {
      const data = await fetchFeed();
      setProfiles(data.profiles || []);
    } catch (err) {
      setFeedError(
        err.response?.data?.error || 'Could not load discovery feed. Please check the server.'
      );
    } finally {
      setLoadingFeed(false);
    }
  }, []);

  const loadMatches = useCallback(async () => {
    setLoadingMatches(true);
    setMatchesError(null);
    try {
      const data = await fetchMatches();
      setMatches(data.matches || []);
    } catch (err) {
      setMatchesError(
        err.response?.data?.error || 'Could not load your matches right now.'
      );
    } finally {
      setLoadingMatches(false);
    }
  }, []);

  useEffect(() => {
    loadFeed();
    loadMatches();
  }, [loadFeed, loadMatches]);

  const currentProfile = profiles[0] ?? null;

  const handleSwipe = useCallback(
    async (action) => {
      if (!currentProfile || isSwiping || activeMatch) return;

      setActionError(null);
      setIsSwiping(true);
      setExitDirection(action);
      setPendingFeedback(action);

      const targetId = currentProfile.id;

      try {
        const result = await submitSwipe(targetId, action);

        // Remove swiped profile from local deck immediately so it never reappears
        setProfiles((prev) => prev.filter((p) => p.id !== targetId));

        if (result.matched && result.match) {
          setActiveMatch(result.match);
          setMatches((prev) => {
            const exists = prev.some((m) => m.profile.id === result.match.profile.id);
            if (exists) return prev;
            return [
              {
                matchId: result.match.matchId,
                matchedAt: result.match.matchedAt,
                profile: result.match.profile,
              },
              ...prev,
            ];
          });
        }
      } catch (err) {
        const status = err.response?.status;
        if (status === 409) {
          // Already swiped (e.g. stale tab); drop from deck and sync
          setProfiles((prev) => prev.filter((p) => p.id !== targetId));
        } else {
          setActionError(
            err.response?.data?.error || 'Failed to record your swipe. Please try again.'
          );
        }
      } finally {
        setIsSwiping(false);
        setPendingFeedback(null);
      }
    },
    [currentProfile, isSwiping, activeMatch]
  );

  // Desktop keyboard shortcuts (Left = pass, Right = like)
  useEffect(() => {
    function onKeyDown(e) {
      if (subView !== 'swipe' || activeMatch || !currentProfile || isSwiping) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleSwipe('pass');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleSwipe('like');
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [subView, activeMatch, currentProfile, isSwiping, handleSwipe]);

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pt-4 pb-28 sm:pt-6 sm:pb-12">
      {/* Sub-navigation bar inside Discover */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-2xl bg-stone-200/70 p-1">
          <button
            type="button"
            onClick={() => setSubView('swipe')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              subView === 'swipe'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Flame className="h-4 w-4 text-rose-500" />
            <span>Discover</span>
            {!loadingFeed && (
              <span className="ml-0.5 rounded-full bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-600">
                {profiles.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSubView('matches')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              subView === 'matches'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Users className="h-4 w-4 text-rose-500" />
            <span>Matches</span>
            <span
              className={`ml-0.5 rounded-full px-2 py-0.5 text-xs font-semibold ${
                matches.length > 0
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-stone-100 text-stone-600'
              }`}
            >
              {matches.length}
            </span>
          </button>
        </div>

        <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-stone-500 ring-1 ring-stone-200/80">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
          <span>Mutual likes only</span>
        </div>
      </div>

      {/* Action error banner */}
      <AnimatePresence>
        {actionError && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{actionError}</span>
            </div>
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="cursor-pointer text-xs font-semibold underline"
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {subView === 'matches' ? (
        <MatchesView
          matches={matches}
          loading={loadingMatches}
          error={matchesError}
          onRetry={loadMatches}
          onGoToSwipe={() => setSubView('swipe')}
        />
      ) : (
        <div className="mx-auto max-w-[390px]">
          {loadingFeed ? (
            <div className="space-y-5">
              <div className="h-[510px] sm:h-[545px] w-full animate-pulse rounded-[28px] bg-stone-200/75" />
              <div className="flex justify-center gap-6">
                <div className="h-16 w-16 animate-pulse rounded-full bg-stone-200/75" />
                <div className="h-16 w-16 animate-pulse rounded-full bg-stone-200/75" />
              </div>
            </div>
          ) : feedError ? (
            <div className="rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-xs">
              <AlertCircle className="mx-auto mb-3 h-10 w-10 text-rose-500" />
              <h3 className="font-display text-lg font-bold text-stone-900">
                Unable to load profiles
              </h3>
              <p className="mt-1.5 text-sm text-stone-500">{feedError}</p>
              <button
                type="button"
                onClick={loadFeed}
                className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-800"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Retry</span>
              </button>
            </div>
          ) : !currentProfile ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex h-[510px] sm:h-[545px] flex-col items-center justify-center rounded-[28px] border border-stone-200/80 bg-white px-7 text-center shadow-sm"
            >
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-rose-50 text-rose-500">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="font-display text-2xl font-bold text-stone-900">
                You&apos;re all caught up
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-stone-500">
                There are no more profiles to discover right now. Check out your mutual matches or check back later.
              </p>

              <div className="mt-6 flex flex-col gap-2.5 w-full max-w-[220px]">
                <button
                  type="button"
                  onClick={() => setSubView('matches')}
                  className="cursor-pointer rounded-2xl bg-gradient-to-r from-rose-500 to-pink-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:brightness-105"
                >
                  View Matches ({matches.length})
                </button>
                <button
                  type="button"
                  onClick={loadFeed}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-stone-100 px-5 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-200/80"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>Refresh feed</span>
                </button>
              </div>
            </motion.div>
          ) : (
            <>
              {/* One profile card displayed at a time */}
              <div className="relative">
                <AnimatePresence mode="wait" custom={exitDirection}>
                  <SwipeCard
                    key={currentProfile.id}
                    profile={currentProfile}
                    onSwipe={handleSwipe}
                    disabled={isSwiping}
                    pendingFeedback={pendingFeedback}
                  />
                </AnimatePresence>
              </div>

              {/* Desktop & accessible Pass / Like controls */}
              <div className="mt-6 flex items-center justify-center gap-6">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.92 }}
                  disabled={isSwiping}
                  onClick={() => handleSwipe('pass')}
                  aria-label={`Pass on ${currentProfile.name}`}
                  className="flex h-16 w-16 cursor-pointer items-center justify-center rounded-full bg-white text-stone-500 shadow-lg shadow-stone-900/5 ring-1 ring-stone-200 transition hover:bg-rose-50 hover:text-rose-500 hover:ring-rose-200 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <X className="h-7 w-7 stroke-[2.5]" />
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.92 }}
                  disabled={isSwiping}
                  onClick={() => handleSwipe('like')}
                  aria-label={`Like ${currentProfile.name}`}
                  className="flex h-16 w-16 cursor-pointer items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-lg shadow-rose-500/30 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Heart className="h-7 w-7 fill-current" />
                </motion.button>
              </div>

              <p className="mt-3 text-center text-xs text-stone-400">
                Swipe right to like, left to pass · or use ← / → keys
              </p>
            </>
          )}
        </div>
      )}

      <MatchModal
        match={activeMatch}
        onContinue={() => setActiveMatch(null)}
        onViewMatches={() => {
          setActiveMatch(null);
          setSubView('matches');
        }}
      />
    </div>
  );
}
