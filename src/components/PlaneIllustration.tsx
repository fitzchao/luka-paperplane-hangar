import React, { useMemo } from 'react';
import type { PlaneArchetype } from '../types/plane';
import { renderPlaneThumbnail } from '../lib/plane3d';

interface PlaneIllustrationProps {
  archetype: PlaneArchetype;
  colorId: string;
  className?: string;
}

// Renders the EXACT 3D Three.js model as a crisp cached snapshot so thumbnails match 3D 100%!
export const PlaneIllustration: React.FC<PlaneIllustrationProps> = ({
  archetype,
  colorId,
  className = 'w-full h-36',
}) => {
  const thumbUrl = useMemo(() => renderPlaneThumbnail(archetype, colorId), [archetype, colorId]);

  if (thumbUrl) {
    return (
      <img
        src={thumbUrl}
        alt=""
        draggable={false}
        className={`object-contain select-none animate-float-plane ${className}`}
      />
    );
  }

  // Fallback only when WebGL is unavailable
  return (
    <div className={`flex items-center justify-center text-4xl ${className}`}>
      ✈️
    </div>
  );
};
