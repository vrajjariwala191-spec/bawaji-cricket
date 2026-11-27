import { LiveDot } from "@/components/ui/live-dot";
import { LiveOutputValue } from "@/components/ui/live-output-value";
import { st } from "@/lib/breakpoints";

export interface LiveOutputTileProps {
  label: string;
}

/** "Tile · live output" (7860:5355): counts up on load. */
export const LiveOutputTile = ({ label }: LiveOutputTileProps) => {
  return (
    // Insets inside the 1 px edge, per frame (7860:5355 · 8005:5547 · 8010:5557 · 8014:5613).
    <div
      className="flex h-full flex-col justify-between"
      style={{ paddingTop: st(15, 14, 14, 14), paddingLeft: st(15, 14, 18, 18), paddingBottom: st(15, 16, 16, 16) }}
    >
      <span className="flex items-center text-body-s text-on-dark" style={{ gap: st(8, 8, 12, 12) }}>
        <LiveDot />
        {label}
      </span>
      <LiveOutputValue start="load" className="text-h3 font-medium text-on-dark" />
    </div>
  );
};
