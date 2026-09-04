import React from 'react';

/**
 * Charcoal Skeleton Loader
 * Subtle operations-grade skeleton with smooth left-to-right gradient shimmer.
 */
export default function SkeletonLoader({
  height = "h-5",
  width = "w-full",
  className = ""
}) {
  return (
    <div
      className={`skeleton-shimmer border border-border-hairline/60 rounded-[1px] ${height} ${width} ${className}`}
    />
  );
}

export function MetricCardSkeleton() {
  return (
    <div className="bg-surface border border-border-hairline p-5 flex flex-col gap-3">
      <SkeletonLoader height="h-3" width="w-1/2" />
      <div className="flex justify-between items-baseline mt-1">
        <SkeletonLoader height="h-8" width="w-2/3" />
        <SkeletonLoader height="h-5" width="w-5" />
      </div>
      <SkeletonLoader height="h-6" width="w-full" className="mt-1" />
      <SkeletonLoader height="h-2.5" width="w-1/3" />
    </div>
  );
}
