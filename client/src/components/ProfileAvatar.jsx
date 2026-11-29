import { useState } from 'react';

const GRADIENTS = [
  'from-rose-400 to-orange-300',
  'from-fuchsia-500 to-rose-400',
  'from-amber-400 to-rose-400',
  'from-violet-500 to-pink-400',
  'from-teal-400 to-emerald-500',
];

function pickGradient(name = '') {
  let sum = 0;
  for (let i = 0; i < name.length; i += 1) {
    sum += name.charCodeAt(i);
  }
  return GRADIENTS[sum % GRADIENTS.length];
}

export default function ProfileAvatar({ src, name = '?', className = '', imgClassName = '' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    const initials = name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br ${pickGradient(
          name
        )} text-white font-display font-bold select-none ${className}`}
        aria-label={name}
      >
        <span className="text-3xl tracking-tight drop-shadow-sm">{initials}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      loading="eager"
      draggable={false}
      onError={() => setFailed(true)}
      className={`object-cover select-none ${className} ${imgClassName}`}
    />
  );
}
