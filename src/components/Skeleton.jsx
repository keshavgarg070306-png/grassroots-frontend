import React from 'react';

export default function Skeleton({
  type = 'card', // card, text, avatar, hero, chart
  className = '',
  count = 1
}) {
  const base = 'animate-pulse bg-white/[0.04] rounded-xl border border-white/[0.05]';

  const types = {
    text: 'h-4 w-full rounded-md',
    avatar: 'w-12 h-12 rounded-2xl',
    card: 'h-40 w-full rounded-2xl',
    hero: 'h-52 w-full rounded-2xl',
    chart: 'h-72 w-full rounded-2xl'
  };

  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`${base} ${types[type]} ${className}`} />
      ))}
    </>
  );
}
