import React from 'react';

/**
 * HealthOrbitLogo - HealthSakhi lotus emblem.
 * Component name kept so existing imports keep working; idPrefix is accepted but unused.
 */
// eslint-disable-next-line no-unused-vars
export default function HealthOrbitLogo({
  className = "w-9 h-9 sm:w-10 sm:h-10",
  idPrefix = "hop-logo"
}) {
  return (
    <div className={`relative flex items-center justify-center shrink-0 ${className}`}>
      <img
        src="/assets/healthsakhi/lotus.png"
        alt=""
        aria-hidden="true"
        className="w-full h-full object-contain select-none"
        draggable="false"
      />
    </div>
  );
}
