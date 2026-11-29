import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Heart, MapPin, Sparkles, X } from 'lucide-react';
import ProfileAvatar from './ProfileAvatar';

function formatMatchDate(isoString) {
  if (!isoString) return 'Matched recently';
  const normalized = isoString.includes('T') ? isoString : `${isoString.replace(' ', 'T')}Z`;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return 'Matched recently';
  return `Matched ${date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`;
}

export default function MatchesView({
  matches,
  loading,
  error,
  onRetry,
  onGoToSwipe,
}) {
  const [selectedMatch, setSelectedMatch] = useState(null);

  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-56 animate-pulse rounded-2xl bg-stone-200/70"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
        <p className="text-sm font-medium text-rose-800">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 cursor-pointer rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!matches.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-stone-200/80 bg-white px-6 py-14 text-center shadow-xs">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
          <Heart className="h-7 w-7" />
        </div>
        <h3 className="font-display text-lg font-bold text-stone-900">
          No mutual matches yet
        </h3>
        <p className="mt-1.5 max-w-xs text-sm text-stone-500">
          Matches only appear here when both of you like each other. Start swiping to discover your matches.
        </p>
        <button
          type="button"
          onClick={onGoToSwipe}
          className="mt-5 cursor-pointer rounded-2xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800"
        >
          Start discovering
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
        {matches.map((item, idx) => (
          <motion.button
            key={item.matchId ?? item.profile.id}
            type="button"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.04 }}
            onClick={() => setSelectedMatch(item)}
            className="group relative flex flex-col overflow-hidden rounded-2xl bg-white text-left shadow-sm ring-1 ring-stone-200/80 transition hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-stone-100">
              <ProfileAvatar
                src={item.profile.photo}
                name={item.profile.name}
                className="h-full w-full transition duration-300 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3 text-white">
                <p className="font-display text-base font-bold leading-tight">
                  {item.profile.name}, {item.profile.age}
                </p>
                <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-white/85">
                  <MapPin className="h-3 w-3 shrink-0 text-rose-300" />
                  <span className="truncate">{item.profile.location}</span>
                </p>
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Match detail modal */}
      <AnimatePresence>
        {selectedMatch && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedMatch(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedMatch(null)}
                aria-label="Close profile"
                className="absolute top-3.5 right-3.5 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-xs transition hover:bg-black/65"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="relative h-72 w-full bg-stone-100">
                <ProfileAvatar
                  src={selectedMatch.profile.photo}
                  name={selectedMatch.profile.name}
                  className="h-full w-full"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <h3 className="font-display text-2xl font-bold">
                    {selectedMatch.profile.name}, {selectedMatch.profile.age}
                  </h3>
                  <p className="mt-0.5 flex items-center gap-1.5 text-sm text-white/90">
                    <MapPin className="h-3.5 w-3.5 text-rose-300" />
                    <span>{selectedMatch.profile.location}</span>
                  </p>
                </div>
              </div>

              <div className="space-y-4 p-5">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{formatMatchDate(selectedMatch.matchedAt)}</span>
                </div>

                <p className="text-sm leading-relaxed text-stone-600">
                  {selectedMatch.profile.bio}
                </p>

                <div>
                  <div className="mb-2 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                    <Sparkles className="h-3 w-3 text-rose-400" />
                    <span>Interests</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(selectedMatch.profile.interests || []).map((interest) => (
                      <span
                        key={interest}
                        className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-700"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
