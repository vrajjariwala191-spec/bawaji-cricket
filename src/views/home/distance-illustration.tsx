// 📖 Docs: obsidian/frontend/components/leeward-ui.md

import { fl } from "@/lib/breakpoints";

/**
 * "Illustration · I1 layered (vector)" (Figma 7860:5507), exported from Figma.
 * Rotors are grouped (`data-rotor`) and turn round the hub circle after each group; the
 * distance rule (`data-distance`) draws in when the card appears.
 *
 * The picture scales with the card's width (440 at 1440, 315 at 1024, 300 at
 * 768 / 390, anchored to the card's foot); the "650 m" label is Body S at every
 * frame, so it is text, placed where each frame has it (8005:5744, 8010:5754, 8014:5810).
 */
const LABEL_LEFT = fl(160, 115, 109, 109);
const LABEL_TOP = fl(543, 381, 362, 362);

export const DistanceIllustration = ({ className = "", label }: { className?: string; label: string }) => (
  <div aria-hidden="true" className={`aspect-[440/690] ${className}`}>
  <svg viewBox="0 0 440 690" fill="none" className="absolute inset-0 size-full">

<path opacity="0.12" d="M0 690.001V479.301L20 480.301L40 477.701L60 475.101L80 473.301L100 472.501L120 472.201L140 471.801L160 470.501L180 467.901L200 464.201L220 460.401L240 457.401L260 456.301L280 457.501L300 461.001L320 465.701L340 470.601L360 474.601L380 476.901L400 477.501L420 477.001L440 476.201V690.001H0Z" fill="var(--on-dark)"/>
<g opacity="0.75">
<path d="M247.199 478L248.599 368H251.399L252.799 478H247.199Z" fill="var(--on-dark)"/>
<path d="M246.801 363.199H262.801V369.599H246.801V363.199Z" fill="var(--on-dark)"/>
<g data-rotor>
<path d="M251.598 366.798C256.932 356.598 260.965 339.465 263.698 315.398C256.832 338.332 251.732 355.198 248.398 365.998L251.598 366.798Z" fill="var(--on-dark)"/>
<path d="M248.801 367.599C255.001 377.266 267.834 389.299 287.301 403.699C270.901 386.299 258.867 373.466 251.201 365.199L248.801 367.599Z" fill="var(--on-dark)"/>
<path d="M249.6 364.801C238.067 365.334 221.2 370.434 199 380.101C222.267 374.501 239.4 370.467 250.4 368.001L249.6 364.801Z" fill="var(--on-dark)"/>
</g>
<circle cx="249.8" cy="366.8" r="2.8" fill="var(--on-dark)"/>
</g>
<g opacity="0.75">
<path d="M315.602 474L316.802 378H319.202L320.502 474H315.602Z" fill="var(--on-dark)"/>
<path d="M315.199 373.801H329.199V379.401H315.199V373.801Z" fill="var(--on-dark)"/>
<g data-rotor>
<path d="M318.902 377.7C327.835 373.033 339.302 362.8 353.302 347C336.902 359.933 324.835 369.433 317.102 375.5L318.902 377.7Z" fill="var(--on-dark)"/>
<path d="M316.6 376.901C316.133 386.901 319.267 401.934 326 422.001C322.933 401.334 320.733 386.101 319.4 376.301L316.6 376.901Z" fill="var(--on-dark)"/>
<path d="M318.499 375.201C310.033 369.801 295.433 365.001 274.699 360.801C294.099 368.534 308.366 374.267 317.499 378.001L318.499 375.201Z" fill="var(--on-dark)"/>
</g>
<circle cx="318.45" cy="376.45" r="2.45" fill="var(--on-dark)"/>
</g>
<g opacity="0.75">
<path d="M381.398 480L382.698 376H385.298L386.598 480H381.398Z" fill="var(--on-dark)"/>
<path d="M381 371.5H396V377.5H381V371.5Z" fill="var(--on-dark)"/>
<g data-rotor>
<path d="M385.601 374.201C386.001 363.334 382.567 347.034 375.301 325.301C378.634 347.701 381.001 364.201 382.401 374.801L385.601 374.201Z" fill="var(--on-dark)"/>
<path d="M383.5 376C392.7 381.8 408.5 387 430.9 391.6C409.833 383.267 394.367 377.067 384.5 373L383.5 376Z" fill="var(--on-dark)"/>
<path d="M383.001 373.301C373.334 378.367 360.934 389.467 345.801 406.601C363.534 392.534 376.601 382.234 385.001 375.701L383.001 373.301Z" fill="var(--on-dark)"/>
</g>
<circle cx="383.625" cy="374.625" r="2.625" fill="var(--on-dark)"/>
</g>
<path opacity="0.35" d="M0 689.999V537.199L20 531.199L40 530.699L60 529.899L80 527.699L100 523.899L120 518.999L140 514.499L160 511.699L180 511.799L200 515.299L220 521.299L240 528.499L260 535.199L280 539.899L300 542.099L320 541.899L340 540.399L360 538.899L380 538.299L400 538.699L420 539.699L440 540.099V689.999H0Z" fill="var(--deep)"/>
<path opacity="0.6" d="M0 690.002V593.102L20 598.202L40 599.402L60 598.902L80 597.202L100 595.302L120 593.702L140 592.802L160 592.502L180 592.402L200 591.702L220 590.102L240 587.402L260 584.102L280 581.102L300 579.202L320 579.102L340 580.902L360 584.102L380 588.002L400 591.602L420 594.102L440 595.202V690.002H0Z" fill="var(--deep)"/>
<path opacity="0.12" d="M0 619.999C146.667 614.666 293.333 616.666 440 625.999" stroke="var(--on-dark)" strokeLinecap="round" strokeLinejoin="round"/>
<path opacity="0.12" d="M0 633.999C146.667 628.665 293.333 631.332 440 641.999" stroke="var(--on-dark)" strokeLinecap="round" strokeLinejoin="round"/>
<path opacity="0.12" d="M0 648.001C146.667 642.667 293.333 646.001 440 658.001" stroke="var(--on-dark)" strokeLinecap="round" strokeLinejoin="round"/>
<path opacity="0.12" d="M0 662.001C146.667 656.667 293.333 660.667 440 674.001" stroke="var(--on-dark)" strokeLinecap="round" strokeLinejoin="round"/>
<path opacity="0.12" d="M0 676.001C146.667 670.667 293.333 675.334 440 690.001" stroke="var(--on-dark)" strokeLinecap="round" strokeLinejoin="round"/>
<g>
<path opacity="0.95" d="M80 532H88V546L80 553V532Z" fill="var(--deep)"/>
<path opacity="0.95" d="M44 594V558H100V594H44Z" fill="var(--deep)"/>
<path d="M36 560L72 528L108 560H102L72 534L42 560H36Z" fill="var(--deep)"/>
<path opacity="0.95" d="M42 560L72 534L102 560H42Z" fill="var(--deep)"/>
<path opacity="0.95" d="M52 566H66V578H52V566Z" fill="var(--on-dark)"/>
<path d="M58.5 566H59.5V578H58.5V566Z" fill="var(--deep)"/>
<path opacity="0.25" d="M78 594V574H90V594H78Z" fill="var(--on-dark)"/>
</g>
<path data-distance opacity="0.9" d="M110 576H250" stroke="var(--on-dark)" strokeLinecap="round" strokeDasharray="4 4"/>
<path opacity="0.9" d="M110 570V582M250 570V582" stroke="var(--on-dark)" strokeWidth="1.2" strokeLinecap="round"/>
<path data-projection opacity="0.45" d="M250 482V568" stroke="var(--on-dark)" strokeLinecap="round" strokeDasharray="2 4"/>
  </svg>
  <span className="absolute text-body-s text-on-dark whitespace-nowrap" style={{ left: LABEL_LEFT, top: LABEL_TOP }}>
    {label}
  </span>
  </div>
);
