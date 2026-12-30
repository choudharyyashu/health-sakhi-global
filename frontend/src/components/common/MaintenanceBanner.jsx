import React from 'react';
import { Wrench } from 'lucide-react';
import { useSiteConfig } from '../../config/siteConfig';
import { useLanguage } from '../../context/LanguageContext';

export default function MaintenanceBanner() {
  const { maintenanceMode } = useSiteConfig();
  const { tx } = useLanguage();
  if (!maintenanceMode) return null;
  return (
    <div role="status" className="flex items-center justify-center gap-2 bg-amber-100 px-3 py-2 text-center text-[11px] font-semibold text-amber-950 sm:text-xs">
      <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{tx('Maintenance is going on. You can read everything, but chat and sign-up are paused. In an emergency call 108 or 112.')}</span>
    </div>
  );
}
