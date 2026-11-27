export const Watermark = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none fixed inset-0 z-50 select-none overflow-hidden"
  >
    <svg
      className="size-full opacity-[0.11]"
      xmlns="http://www.w3.org/2000/svg"
      width="100%"
      height="100%"
    >
      <defs>
        <pattern
          id="yojnakar-watermark"
          width="500"
          height="280"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-26)"
        >
          <text
            x="20"
            y="60"
            fill="currentColor"
            className="text-ink font-mono text-[13px] font-extrabold uppercase tracking-[0.22em]"
          >
            DESIGN &amp; DEVELOPED BY YOJNAKAR INNOVATION
          </text>
          <text
            x="270"
            y="200"
            fill="currentColor"
            className="text-ink font-mono text-[13px] font-extrabold uppercase tracking-[0.22em]"
          >
            DESIGN &amp; DEVELOPED BY YOJNAKAR INNOVATION
          </text>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#yojnakar-watermark)" />
    </svg>
  </div>
);
