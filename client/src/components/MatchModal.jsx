import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import ProfileAvatar from './ProfileAvatar';

export default function MatchModal({ match, onContinue, onViewMatches }) {
  return (
    <AnimatePresence>
      {match && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/70 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="match-modal-title"
        >
          <motion.div
            initial={{ scale: 0.88, opacity: 0, y: 24 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 16 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            className="relative w-full max-w-sm overflow-hidden rounded-[32px] bg-gradient-to-b from-rose-50 via-white to-white p-7 text-center shadow-2xl ring-1 ring-rose-100"
          >
            {/* Decorative soft glow */}
            <div className="pointer-events-none absolute -top-20 left-1/2 h-44 w-44 -translate-x-1/2 rounded-full bg-rose-300/30 blur-3xl" />

            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.12, type: 'spring', stiffness: 400, damping: 18 }}
              className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3.5 py-1 text-xs font-semibold text-rose-700"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Mutual Interest</span>
            </motion.div>

            <h2
              id="match-modal-title"
              className="font-display text-3xl font-extrabold tracking-tight text-stone-900"
            >
              It&apos;s a match!
            </h2>

            <p className="mt-2 text-sm text-stone-600">
              You and <span className="font-semibold text-stone-900">{match.profile.name}</span>{' '}
              liked each other.
            </p>

            {/* Overlapping avatars */}
            <div className="relative my-7 flex items-center justify-center">
              <motion.div
                initial={{ x: -24, opacity: 0, rotate: -8 }}
                animate={{ x: 0, opacity: 1, rotate: -6 }}
                transition={{ delay: 0.14, type: 'spring', stiffness: 260, damping: 20 }}
                className="relative z-10 h-28 w-28 overflow-hidden rounded-3xl border-4 border-white shadow-xl"
              >
                <ProfileAvatar
                  src={match.currentUser?.photo}
                  name={match.currentUser?.name || 'You'}
                  className="h-full w-full"
                />
              </motion.div>

              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.24, type: 'spring', stiffness: 420, damping: 16 }}
                className="relative z-20 -mx-3 flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-lg ring-4 ring-white"
              >
                <Heart className="h-5 w-5 fill-current" />
              </motion.div>

              <motion.div
                initial={{ x: 24, opacity: 0, rotate: 8 }}
                animate={{ x: 0, opacity: 1, rotate: 6 }}
                transition={{ delay: 0.14, type: 'spring', stiffness: 260, damping: 20 }}
                className="relative z-10 h-28 w-28 overflow-hidden rounded-3xl border-4 border-white shadow-xl"
              >
                <ProfileAvatar
                  src={match.profile.photo}
                  name={match.profile.name}
                  className="h-full w-full"
                />
              </motion.div>
            </div>

            <div className="mb-6 flex items-center justify-center gap-6 text-sm font-semibold text-stone-800">
              <span>{match.currentUser?.name || 'You'}</span>
              <span className="text-rose-400">&amp;</span>
              <span>
                {match.profile.name}, {match.profile.age}
              </span>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={onContinue}
                className="w-full cursor-pointer rounded-2xl bg-gradient-to-r from-rose-500 to-pink-600 px-5 py-3.5 text-sm font-semibold text-white shadow-md shadow-rose-500/25 transition hover:brightness-105 active:scale-[0.99]"
              >
                Continue
              </button>

              {onViewMatches && (
                <button
                  type="button"
                  onClick={onViewMatches}
                  className="w-full cursor-pointer rounded-2xl bg-stone-100 px-5 py-3 text-sm font-semibold text-stone-700 transition hover:bg-stone-200/80"
                >
                  View Matches
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
