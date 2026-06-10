interface WaveDividerProps {
  /** Color the wave should be (the section ABOVE provides background). */
  fill?: string;
  /** Flip wave vertically (for bottom-to-top transitions). */
  flip?: boolean;
  className?: string;
}

export default function WaveDivider({ fill = "hsl(var(--background))", flip = false, className = "" }: WaveDividerProps) {
  return (
    <div className={`leading-[0] ${className}`} aria-hidden="true">
      <svg
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
        className={`block w-full h-12 md:h-16 ${flip ? "rotate-180" : ""}`}
      >
        <path
          d="M0,32 C240,80 480,0 720,32 C960,64 1200,16 1440,48 L1440,80 L0,80 Z"
          fill={fill}
        />
      </svg>
    </div>
  );
}
