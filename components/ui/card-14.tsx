"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface PerspectiveFlipCardProps
  extends React.HTMLAttributes<HTMLDivElement> {
  front: React.ReactNode;
  back: React.ReactNode;
}

/**
 * PerspectiveFlipCard
 *
 * A 3D card that flips in place to reveal a second face. The card flips on
 * hover for fine pointers and on keyboard focus for accessible navigation.
 * For touch devices, toggle the `is-flipped` class on the root element.
 *
 * Both faces are always mounted so links on the back remain reachable by
 * keyboard and screen readers.
 */
export function PerspectiveFlipCard({
  front,
  back,
  className,
  tabIndex = 0,
  ...props
}: PerspectiveFlipCardProps) {
  return (
    <div
      tabIndex={tabIndex}
      className={cn(
        "group relative h-[640px] rounded-[18px] outline-none [perspective:2000px]",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]",
        className
      )}
      {...props}
    >
      <div
        className={cn(
          "relative h-full w-full rounded-[18px] [transform-style:preserve-3d]",
          "transition-transform duration-700 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)]",
          "group-hover:[transform:rotateY(180deg)]",
          "group-focus-within:[transform:rotateY(180deg)]",
          "group-[.is-flipped]:[transform:rotateY(180deg)]"
        )}
      >
        <div className="absolute inset-0 overflow-hidden rounded-[18px] [backface-visibility:hidden]">
          {front}
        </div>
        <div className="absolute inset-0 overflow-hidden rounded-[18px] [backface-visibility:hidden] [transform:rotateY(180deg)]">
          {back}
        </div>
      </div>
    </div>
  );
}

export default PerspectiveFlipCard;
