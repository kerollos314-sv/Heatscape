import React from "react";
import dynamic from "next/dynamic";
import { District, HeatGridPoint, SmartTreeCandidate } from "@/types";

// Dynamic import with SSR disabled for Leaflet compatibility
const GoogleMapLeafletInner = dynamic(
  () => import("./GoogleMapLeafletInner").then((mod) => mod.GoogleMapLeafletInner),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full min-h-[500px] bg-canvas flex flex-col items-center justify-center border border-border-subtle rounded-[14px] text-fg-muted font-mono text-xs gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-teal-accent border-t-transparent animate-spin" />
        <span>Loading Satellite & GIS Map Tiles...</span>
      </div>
    ),
  }
);

interface HeatMapCanvasProps {
  district: District;
  onDistrictChange?: (newDistrict: District) => void;
  modifiedGrid?: HeatGridPoint[];
  showBeforeAfterSplit?: boolean;
  activeLayer?: "thermal" | "vegetation" | "impervious" | "vulnerability";
  showTreeCandidates?: boolean;
  showCorridors?: boolean;
  selectedCandidateId?: string | null;
  onSelectCandidate?: (candidate: SmartTreeCandidate) => void;
  className?: string;
}

export const HeatMapCanvas: React.FC<HeatMapCanvasProps> = (props) => {
  return <GoogleMapLeafletInner {...props} />;
};
