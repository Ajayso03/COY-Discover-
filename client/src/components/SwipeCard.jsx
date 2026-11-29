import { motion, useMotionValue, useTransform } from 'framer-motion';
import { MapPin, Sparkles } from 'lucide-react';
import ProfileAvatar from './ProfileAvatar';

const SWIPE_DISTANCE_THRESHOLD = 105;
const SWIPE_VELOCITY_THRESHOLD = 480;

const cardVariants = {
  initial: {
    scale: 0.96,
    opacity: 0,
    y: 16,
  },
  animate: {
    scale: 1,
    opacity: 1,
    y: 0,
    x: 0,
    rotate: 0,
    transition: {
      type: 'spring',
      stiffness: 320,
      damping: 28,
    },
  },
  exit: (direction) => ({
    x: direction === 'like' ? 460 : direction === 'pass' ? -460 : 0,
    rotate: direction === 'like' ? 18 : direction === 'pass' ? -18 : 0,
    opacity: 0,
    transition: {
      duration: 0.28,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

export default function SwipeCard({
  profile,
  onSwipe,
  disabled = false,
  pendingFeedback = null,
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 0, 220], [-14, 0, 14]);
  const likeOpacity = useTransform(x, [25, 115], [0, 1]);
  const passOpacity = useTransform(x, [-115, -25], [1, 0]);
  const likeRingOpacity = useTransform(x, [0, 140], [0, 0.35]);
  const passRingOpacity = useTransform(x, [-140, 0], [0.35, 0]);

  function handleDragEnd(_event, info) {
    if (disabled) return;

    const { offset, velocity } = info;
    if (
      offset.x > SWIPE_DISTANCE_THRESHOLD ||
      velocity.x > SWIPE_VELOCITY_THRESHOLD
    ) {
      onSwipe('like');
    } else if (
      offset.x < -SWIPE_DISTANCE_THRESHOLD ||
      velocity.x < -SWIPE_VELOCITY_THRESHOLD
    ) {
      onSwipe('pass');
    }
  }

  return (
    <motion.article
      variants={cardVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{ x, rotate, touchAction: 'pan-y' }}
      drag={disabled ? false : 'x'}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.85}
      onDragEnd={handleDragEnd}
      whileDrag={{ scale: 1.02, cursor: 'grabbing' }}
      className="relative w-full h-[510px] sm:h-[545px] rounded-[28px] bg-white shadow-[0_18px_45px_-15px_rgba(24,24,27,0.18)] ring-1 ring-stone-200/80 overflow-hidden select-none cursor-grab"
      aria-label={`${profile.name}, ${profile.age}`}
    >
      {/* Photo background */}
      <div className="relative h-[62%] w-full overflow-hidden bg-stone-100">
        <ProfileAvatar
          src={profile.photo}
          name={profile.name}
          className="h-full w-full"
          imgClassName="object-cover object-center transition-transform duration-500"
        />

        {/* Bottom gradient for readability */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />

        {/* Dynamic drag directional tint */}
        <motion.div
          style={{ opacity: likeRingOpacity }}
          className="pointer-events-none absolute inset-0 bg-emerald-500/30"
        />
        <motion.div
          style={{ opacity: passRingOpacity }}
          className="pointer-events-none absolute inset-0 bg-rose-600/30"
        />

        {/* Drag LIKE stamp */}
        <motion.div
          style={{ opacity: likeOpacity }}
          className="pointer-events-none absolute top-6 left-5 -rotate-12 rounded-xl border-[3px] border-emerald-400 bg-emerald-500/20 px-4 py-1.5 backdrop-blur-xs shadow-lg"
        >
          <span className="font-display text-2xl font-extrabold tracking-widest text-emerald-300 drop-shadow">
            LIKE
          </span>
        </motion.div>

        {/* Button/keyboard pending LIKE stamp */}
        {pendingFeedback === 'like' && (
          <div className="pointer-events-none absolute top-6 left-5 -rotate-12 rounded-xl border-[3px] border-emerald-400 bg-emerald-500/25 px-4 py-1.5 backdrop-blur-xs shadow-lg">
            <span className="font-display text-2xl font-extrabold tracking-widest text-emerald-200 drop-shadow">
              LIKE
            </span>
          </div>
        )}

        {/* Drag PASS stamp */}
        <motion.div
          style={{ opacity: passOpacity }}
          className="pointer-events-none absolute top-6 right-5 rotate-12 rounded-xl border-[3px] border-rose-400 bg-rose-500/20 px-4 py-1.5 backdrop-blur-xs shadow-lg"
        >
          <span className="font-display text-2xl font-extrabold tracking-widest text-rose-200 drop-shadow">
            PASS
          </span>
        </motion.div>

        {/* Button/keyboard pending PASS stamp */}
        {pendingFeedback === 'pass' && (
          <div className="pointer-events-none absolute top-6 right-5 rotate-12 rounded-xl border-[3px] border-rose-400 bg-rose-500/25 px-4 py-1.5 backdrop-blur-xs shadow-lg">
            <span className="font-display text-2xl font-extrabold tracking-widest text-rose-100 drop-shadow">
              PASS
            </span>
          </div>
        )}

        {/* Name, age & location overlaid cleanly at bottom of photo */}
        <div className="absolute inset-x-0 bottom-0 px-5 pb-4 text-white">
          <div className="flex items-baseline gap-2.5">
            <h2 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight drop-shadow-sm">
              {profile.name}
            </h2>
            <span className="text-xl sm:text-2xl font-medium text-white/90">
              {profile.age}
            </span>
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-sm text-white/90">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-rose-300" />
            <span className="truncate font-medium">{profile.location}</span>
          </div>
        </div>
      </div>

      {/* Bio and Interests */}
      <div className="flex h-[38%] flex-col justify-between bg-white px-5 py-4">
        <div>
          <p className="line-clamp-3 text-[14px] leading-relaxed text-stone-600">
            {profile.bio}
          </p>
        </div>

        <div className="pt-2">
          <div className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
            <Sparkles className="h-3 w-3 text-rose-400" />
            <span>Interests</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(profile.interests || []).slice(0, 4).map((interest) => (
              <span
                key={interest}
                className="inline-flex items-center rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-700 ring-1 ring-stone-200/70"
              >
                {interest}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
