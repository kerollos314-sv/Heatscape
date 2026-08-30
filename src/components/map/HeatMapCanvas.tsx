import React, { useState, useRef, useEffect, useCallback } from "react";
import { District, HeatGridPoint, SmartTreeCandidate, CoolingCorridor } from "@/types";
import {
  Layers,
  Sparkles,
  TreePine,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Shield,
  Activity,
  Sliders,
  Move,
  Eye,
  CheckCircle2,
} from "lucide-react";
import { SMART_TREE_CANDIDATES, COOLING_CORRIDORS } from "@/lib/data/districts";
import { FortyGuardModal } from "../modals/FortyGuardModal";

interface HeatMapCanvasProps {
  district: District;
  modifiedGrid?: HeatGridPoint[];
  showBeforeAfterSplit?: boolean;
  activeLayer?: "thermal" | "vegetation" | "impervious" | "vulnerability";
  showTreeCandidates?: boolean;
  showCorridors?: boolean;
  selectedCandidateId?: string | null;
  onSelectCandidate?: (candidate: SmartTreeCandidate) => void;
  className?: string;
}

export type HeatDisplayMode = "smooth" | "grid30m" | "contours";

export const HeatMapCanvas: React.FC<HeatMapCanvasProps> = ({
  district,
  modifiedGrid,
  showBeforeAfterSplit = false,
  activeLayer = "thermal",
  showTreeCandidates = true,
  showCorridors = true,
  selectedCandidateId,
  onSelectCandidate,
  className = "",
}) => {
  // Navigation & Transformation State
  const [zoomLevel, setZoomLevel] = useState<number>(1.1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Split-screen state
  const [splitPosition, setSplitPosition] = useState<number>(50); // % position
  const [isDraggingSplit, setIsDraggingSplit] = useState<boolean>(false);

  // Inspector & Probe State
  const [hoveredPoint, setHoveredPoint] = useState<HeatGridPoint | null>(null);
  const [hoverPos, setHoverPos] = useState<{ x: number; y: number } | null>(null);

  // Layer & Visual Controls
  const [selectedLayer, setSelectedLayer] = useState<"thermal" | "vegetation" | "impervious" | "vulnerability">(activeLayer);
  const [displayMode, setDisplayMode] = useState<HeatDisplayMode>("smooth");
  const [thermalOpacity, setThermalOpacity] = useState<number>(0.85);
  const [showTempLabels, setShowTempLabels] = useState<boolean>(true);
  const [isFortyGuardModalOpen, setIsFortyGuardModalOpen] = useState<boolean>(false);

  // Container dimensions
  const [canvasDimensions, setCanvasDimensions] = useState<{ width: number; height: number }>({ width: 900, height: 550 });

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const candidates: SmartTreeCandidate[] = SMART_TREE_CANDIDATES[district.id] || [];
  const corridors: CoolingCorridor[] = COOLING_CORRIDORS[district.id] || [];

  // Reset pan/zoom when district changes
  useEffect(() => {
    setPanOffset({ x: 0, y: 0 });
    setZoomLevel(1.1);
  }, [district.id]);

  // Keep activeLayer in sync if prop changes
  useEffect(() => {
    setSelectedLayer(activeLayer);
  }, [activeLayer]);

  // Track container dimensions with ResizeObserver for crisp rendering
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setCanvasDimensions({
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        });
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // 7-Stop Scientific Sequential Heat Scale (FortyGuard Standard)
  const getThermalRGBA = useCallback((temp: number, alpha = 0.85) => {
    const minT = 30.0;
    const maxT = 45.0;
    const norm = Math.max(0, Math.min(1, (temp - minT) / (maxT - minT)));

    if (norm < 0.16) return `rgba(40, 76, 99, ${alpha})`; // Cool #284C63
    if (norm < 0.32) return `rgba(52, 123, 130, ${alpha})`; // #347B82
    if (norm < 0.48) return `rgba(70, 183, 164, ${alpha})`; // #46B7A4
    if (norm < 0.64) return `rgba(224, 195, 92, ${alpha})`; // #E0C35C (Warm Amber)
    if (norm < 0.78) return `rgba(243, 154, 75, ${alpha})`; // #F39A4B (Heat Orange)
    if (norm < 0.90) return `rgba(235, 92, 69, ${alpha})`;  // #EB5C45 (High Risk)
    return `rgba(201, 47, 75, ${alpha})`;                   // #C92F4B (Extreme Heat)
  }, []);

  const getLayerFill = useCallback((point: HeatGridPoint, alpha: number) => {
    if (selectedLayer === "vegetation") {
      const v = point.vegetationCoverage;
      return `rgba(49, 215, 196, ${Math.min(0.95, 0.25 + v * 1.6 * alpha)})`;
    }
    if (selectedLayer === "impervious") {
      const imp = point.imperviousSurface;
      return `rgba(243, 183, 79, ${Math.min(0.95, 0.25 + imp * 0.75 * alpha)})`;
    }
    if (selectedLayer === "vulnerability") {
      const vuln = point.vulnerabilityIndex / 100;
      return `rgba(255, 61, 79, ${Math.min(0.95, 0.3 + vuln * 0.7 * alpha)})`;
    }
    return getThermalRGBA(point.temperature, alpha);
  }, [selectedLayer, getThermalRGBA]);

  // Coordinate Conversion: Lat/Lng -> Canvas Pixel
  const latLngToPixel = useCallback((lat: number, lng: number) => {
    const width = canvasDimensions.width;
    const height = canvasDimensions.height;
    const centerLat = district.center.lat;
    const centerLng = district.center.lng;
    const scale = 48000 * zoomLevel;

    const x = width / 2 + (lng - centerLng) * scale + panOffset.x;
    const y = height / 2 - (lat - centerLat) * scale + panOffset.y;
    return { x, y };
  }, [canvasDimensions, district.center, zoomLevel, panOffset]);

  // High-Performance Canvas Rendering Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvasDimensions.width;
    const height = canvasDimensions.height;
    const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, width, height);

    // 1. Dark Cartographic Basemap Canvas
    ctx.fillStyle = "#081018";
    ctx.fillRect(0, 0, width, height);

    // 1a. Urban Building Parcels & City Grid
    const blockSize = 48 * zoomLevel;
    const startX = (panOffset.x % blockSize);
    const startY = (panOffset.y % blockSize);

    ctx.strokeStyle = "#12212D";
    ctx.lineWidth = 1;
    for (let x = startX - blockSize; x < width + blockSize; x += blockSize) {
      for (let y = startY - blockSize; y < height + blockSize; y += blockSize) {
        ctx.fillStyle = "#0C1620";
        ctx.fillRect(x + 3, y + 3, blockSize - 6, blockSize - 6);
        ctx.strokeRect(x + 3, y + 3, blockSize - 6, blockSize - 6);
      }
    }

    // 1b. Main Arterial Avenue Vectors (Street Canyons)
    ctx.strokeStyle = "#1B2E3D";
    ctx.lineWidth = 3.5 * zoomLevel;
    ctx.beginPath();
    ctx.moveTo(width / 2 + panOffset.x, 0);
    ctx.lineTo(width / 2 + panOffset.x, height);
    ctx.moveTo(0, height / 2 + panOffset.y);
    ctx.lineTo(width, height / 2 + panOffset.y);
    ctx.stroke();

    // 2. High-Density Thermal Layer Rendering
    const baseGrid = district.gridPoints;
    const afterGrid = modifiedGrid || district.gridPoints;
    const splitPx = (width * splitPosition) / 100;
    const cellSize = 36 * zoomLevel;

    // Mode A: Smooth Gaussian Thermal Surface
    if (displayMode === "smooth") {
      baseGrid.forEach((p, idx) => {
        const pos = latLngToPixel(p.lat, p.lng);
        // Frustum culling
        if (pos.x < -60 || pos.x > width + 60 || pos.y < -60 || pos.y > height + 60) return;

        const afterPoint = afterGrid[idx] || p;
        const isLeft = pos.x < splitPx;
        const pt = (!showBeforeAfterSplit || isLeft) ? p : afterPoint;

        const color = getLayerFill(pt, thermalOpacity);
        const radius = cellSize * 1.35;

        const grad = ctx.createRadialGradient(pos.x, pos.y, radius * 0.12, pos.x, pos.y, radius);
        grad.addColorStop(0, color);
        grad.addColorStop(0.55, color);
        grad.addColorStop(1, "rgba(8, 16, 24, 0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Mode B: 30m Micro-Zones (Discrete FortyGuard Raster Pixels)
    if (displayMode === "grid30m") {
      baseGrid.forEach((p, idx) => {
        const pos = latLngToPixel(p.lat, p.lng);
        if (pos.x < -60 || pos.x > width + 60 || pos.y < -60 || pos.y > height + 60) return;

        const afterPoint = afterGrid[idx] || p;
        const isLeft = pos.x < splitPx;
        const pt = (!showBeforeAfterSplit || isLeft) ? p : afterPoint;

        const color = getLayerFill(pt, thermalOpacity);
        ctx.fillStyle = color;
        ctx.fillRect(pos.x - cellSize / 2, pos.y - cellSize / 2, cellSize, cellSize);

        ctx.strokeStyle = "rgba(18, 33, 45, 0.45)";
        ctx.lineWidth = 1;
        ctx.strokeRect(pos.x - cellSize / 2, pos.y - cellSize / 2, cellSize, cellSize);
      });
    }

    // Mode C: Thermal Isoline Contours
    if (displayMode === "contours") {
      baseGrid.forEach((p, idx) => {
        const pos = latLngToPixel(p.lat, p.lng);
        if (pos.x < -60 || pos.x > width + 60 || pos.y < -60 || pos.y > height + 60) return;

        const afterPoint = afterGrid[idx] || p;
        const isLeft = pos.x < splitPx;
        const pt = (!showBeforeAfterSplit || isLeft) ? p : afterPoint;

        const color = getLayerFill(pt, thermalOpacity * 0.6);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, cellSize * 0.9, 0, Math.PI * 2);
        ctx.fill();

        if (pt.temperature >= 42.0) {
          ctx.strokeStyle = "rgba(255, 61, 79, 0.85)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, cellSize * 0.75, 0, Math.PI * 2);
          ctx.stroke();
        } else if (pt.temperature >= 39.0) {
          ctx.strokeStyle = "rgba(243, 154, 75, 0.65)";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, cellSize * 0.75, 0, Math.PI * 2);
          ctx.stroke();
        }
      });
    }

    // 3. Draw Temperature Labels inside Hotspots (if enabled)
    if (showTempLabels && zoomLevel >= 0.85) {
      ctx.font = "bold 9px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      baseGrid.forEach((p, idx) => {
        if (idx % 2 !== 0 && zoomLevel < 1.35) return;
        const pos = latLngToPixel(p.lat, p.lng);
        if (pos.x < 10 || pos.x > width - 10 || pos.y < 10 || pos.y > height - 10) return;

        const afterPoint = afterGrid[idx] || p;
        const isLeft = pos.x < splitPx;
        const pt = (!showBeforeAfterSplit || isLeft) ? p : afterPoint;

        ctx.fillStyle = "rgba(8, 16, 24, 0.75)";
        ctx.fillRect(pos.x - 16, pos.y - 6, 32, 12);

        ctx.fillStyle = pt.temperature >= 42 ? "#FF8A45" : pt.temperature >= 39 ? "#E0C35C" : "#46B7A4";
        ctx.fillText(`${pt.temperature.toFixed(1)}°`, pos.x, pos.y);
      });
    }

    // 4. Draw Shaded Cooling Corridors
    if (showCorridors && corridors.length > 0) {
      corridors.forEach((corr) => {
        if (corr.pathCoordinates.length < 2) return;
        ctx.beginPath();
        const start = latLngToPixel(corr.pathCoordinates[0][0], corr.pathCoordinates[0][1]);
        ctx.moveTo(start.x, start.y);

        for (let i = 1; i < corr.pathCoordinates.length; i++) {
          const pt = latLngToPixel(corr.pathCoordinates[i][0], corr.pathCoordinates[i][1]);
          ctx.lineTo(pt.x, pt.y);
        }

        ctx.strokeStyle = "#31D7C4";
        ctx.lineWidth = 4 * zoomLevel;
        ctx.setLineDash([8, 6]);
        ctx.stroke();
        ctx.setLineDash([]);

        corr.pathCoordinates.forEach((coord) => {
          const pt = latLngToPixel(coord[0], coord[1]);
          ctx.fillStyle = "#31D7C4";
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 4 * zoomLevel, 0, Math.PI * 2);
          ctx.fill();
        });
      });
    }

    // 5. Draw Before/After Split Line & Labels
    if (showBeforeAfterSplit) {
      ctx.strokeStyle = "#31D7C4";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(splitPx, 0);
      ctx.lineTo(splitPx, height);
      ctx.stroke();

      // Split Labels
      ctx.fillStyle = "rgba(13, 23, 33, 0.92)";
      ctx.fillRect(splitPx - 115, 14, 105, 24);
      ctx.fillRect(splitPx + 10, 14, 115, 24);

      ctx.font = "bold 10px 'JetBrains Mono', monospace";
      ctx.textAlign = "left";
      ctx.fillStyle = "#FF6B5B";
      ctx.fillText("CURRENT CITY", splitPx - 105, 30);

      ctx.fillStyle = "#31D7C4";
      ctx.fillText("OPTIMIZED CITY", splitPx + 20, 30);
    }
  }, [
    canvasDimensions,
    district,
    modifiedGrid,
    showBeforeAfterSplit,
    splitPosition,
    selectedLayer,
    displayMode,
    thermalOpacity,
    showTempLabels,
    zoomLevel,
    panOffset,
    showCorridors,
    latLngToPixel,
    getLayerFill,
  ]);

  // Pointer & Drag Handlers for Seamless Panning
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // If clicking on a button or split slider, skip panning
    const target = e.target as HTMLElement;
    if (target.closest("button") || target.closest("input")) return;

    if (e.button === 0) { // Left click
      setIsPanning(true);
      setDragStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Handle Split Slider Dragging
    if (isDraggingSplit) {
      const pct = Math.max(5, Math.min(95, (x / rect.width) * 100));
      setSplitPosition(pct);
      return;
    }

    // Handle Map Panning
    if (isPanning) {
      setPanOffset({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
      return;
    }

    // Handle Hover Probe Hit-testing
    let closest: HeatGridPoint | null = null;
    let minDist = 24 * zoomLevel;

    district.gridPoints.forEach((p) => {
      const pos = latLngToPixel(p.lat, p.lng);
      const d = Math.hypot(pos.x - x, pos.y - y);
      if (d < minDist) {
        minDist = d;
        closest = p;
      }
    });

    if (closest) {
      setHoveredPoint(closest);
      setHoverPos({ x, y });
    } else {
      setHoveredPoint(null);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsPanning(false);
    setIsDraggingSplit(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
  };

  // Mouse Wheel Smooth Zoom Handler
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.15 : 0.88;
    setZoomLevel((prev) => Math.max(0.6, Math.min(3.5, Number((prev * zoomFactor).toFixed(2)))));
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onWheel={handleWheel}
      onDoubleClick={() => setZoomLevel((z) => Math.min(3.0, z + 0.3))}
      className={`relative w-full h-full min-h-[460px] bg-canvas overflow-hidden select-none border border-border-subtle rounded-[12px] ${
        isPanning ? "cursor-grabbing" : "cursor-grab"
      } ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
      />

      {/* Top-Left: Layer & Mode Controls */}
      <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 z-20 pointer-events-auto">
        {/* Layer Selector */}
        <div className="flex items-center gap-1 bg-surface-1/95 backdrop-blur-md p-1 rounded-[8px] border border-border-subtle shadow-level2">
          <button
            onClick={() => setSelectedLayer("thermal")}
            className={`px-2.5 py-1 text-xs font-medium rounded-[6px] transition-all flex items-center gap-1.5 ${
              selectedLayer === "thermal"
                ? "bg-teal-accent text-canvas font-semibold shadow-tealGlow"
                : "text-fg-secondary hover:text-fg-primary"
            }`}
          >
            <Sparkles className="w-3 h-3" />
            <span>Thermal</span>
          </button>
          <button
            onClick={() => setSelectedLayer("vegetation")}
            className={`px-2.5 py-1 text-xs font-medium rounded-[6px] transition-all flex items-center gap-1.5 ${
              selectedLayer === "vegetation"
                ? "bg-teal-accent text-canvas font-semibold shadow-tealGlow"
                : "text-fg-secondary hover:text-fg-primary"
            }`}
          >
            <TreePine className="w-3 h-3" />
            <span>Canopy</span>
          </button>
          <button
            onClick={() => setSelectedLayer("vulnerability")}
            className={`px-2.5 py-1 text-xs font-medium rounded-[6px] transition-all flex items-center gap-1.5 ${
              selectedLayer === "vulnerability"
                ? "bg-risk-extreme text-white font-semibold"
                : "text-fg-secondary hover:text-fg-primary"
            }`}
          >
            <Shield className="w-3 h-3" />
            <span>Vulnerability</span>
          </button>
        </div>

        {/* Display Mode Switcher */}
        <div className="flex items-center gap-1 bg-surface-1/95 backdrop-blur-md p-1 rounded-[8px] border border-border-subtle shadow-level2">
          <button
            onClick={() => setDisplayMode("smooth")}
            className={`px-2 py-1 text-[11px] font-mono rounded-[6px] transition-all ${
              displayMode === "smooth"
                ? "bg-surface-3 text-teal-accent font-bold"
                : "text-fg-muted hover:text-fg-primary"
            }`}
            title="Continuous Gaussian Thermal Field"
          >
            Smooth
          </button>
          <button
            onClick={() => setDisplayMode("grid30m")}
            className={`px-2 py-1 text-[11px] font-mono rounded-[6px] transition-all ${
              displayMode === "grid30m"
                ? "bg-surface-3 text-teal-accent font-bold"
                : "text-fg-muted hover:text-fg-primary"
            }`}
            title="FortyGuard 30m Micro-Zones"
          >
            30m Grid
          </button>
          <button
            onClick={() => setDisplayMode("contours")}
            className={`px-2 py-1 text-[11px] font-mono rounded-[6px] transition-all ${
              displayMode === "contours"
                ? "bg-surface-3 text-teal-accent font-bold"
                : "text-fg-muted hover:text-fg-primary"
            }`}
            title="Thermal Isoline Elevation Contours"
          >
            Contours
          </button>
        </div>
      </div>

      {/* Top-Right: Zoom & FortyGuard Live Telemetry Modal */}
      <div className="absolute top-3 right-3 flex items-center gap-2 z-20 pointer-events-auto">
        {/* FortyGuard Live API Button */}
        <button
          onClick={() => setIsFortyGuardModalOpen(true)}
          className="bg-surface-1/95 hover:bg-surface-2 backdrop-blur-md px-3 py-1.5 rounded-[8px] border border-border-subtle hover:border-teal-accent/50 text-[11px] font-mono text-fg-secondary hover:text-teal-accent flex items-center gap-1.5 shadow-level2 transition-all"
        >
          <Activity className="w-3.5 h-3.5 text-teal-accent animate-pulse" />
          <span>FortyGuard API (21bca30c)</span>
        </button>

        {/* Zoom & Pan Controls */}
        <div className="flex flex-col gap-1 bg-surface-1/95 backdrop-blur-md p-1 rounded-[8px] border border-border-subtle shadow-level2">
          <button
            onClick={() => setZoomLevel((z) => Math.min(3.5, z + 0.25))}
            className="w-7 h-7 flex items-center justify-center rounded-[6px] hover:bg-surface-3 text-fg-secondary hover:text-fg-primary transition-colors"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoomLevel((z) => Math.max(0.6, z - 0.25))}
            className="w-7 h-7 flex items-center justify-center rounded-[6px] hover:bg-surface-3 text-fg-secondary hover:text-fg-primary transition-colors"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              setZoomLevel(1.1);
              setPanOffset({ x: 0, y: 0 });
            }}
            className="w-7 h-7 flex items-center justify-center rounded-[6px] hover:bg-surface-3 text-fg-secondary hover:text-fg-primary transition-colors"
            title="Reset Pan & Zoom"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Candidate Tree Markers Overlay */}
      {showTreeCandidates && candidates.map((cand) => {
        const pos = latLngToPixel(cand.lat, cand.lng);
        const isSelected = selectedCandidateId === cand.id;

        // Skip if outside viewport
        if (pos.x < -20 || pos.x > canvasDimensions.width + 20 || pos.y < -20 || pos.y > canvasDimensions.height + 20) {
          return null;
        }

        return (
          <button
            key={cand.id}
            onClick={(e) => {
              e.stopPropagation();
              if (onSelectCandidate) onSelectCandidate(cand);
            }}
            style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 group z-20 transition-transform pointer-events-auto ${
              isSelected ? "scale-125 z-30" : "hover:scale-115"
            }`}
            title={`Candidate: ${cand.recommendedSpecies}`}
          >
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center border transition-all ${
                isSelected
                  ? "bg-teal-accent text-canvas border-white shadow-tealGlow"
                  : "bg-surface-1/95 text-teal-accent border-teal-accent/60 hover:bg-teal-accent/20"
              }`}
            >
              <TreePine className="w-3.5 h-3.5" />
            </div>
            <span className="absolute -top-5 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-surface-1 border border-border-subtle text-[10px] font-mono px-1.5 py-0.5 rounded text-fg-primary whitespace-nowrap pointer-events-none shadow-level2">
              Score: {cand.priorityScore}
            </span>
          </button>
        );
      })}

      {/* Interactive Hover Probe Tooltip */}
      {hoveredPoint && hoverPos && (
        <div
          style={{
            left: `${Math.min(hoverPos.x + 15, canvasDimensions.width - 260)}px`,
            top: `${Math.min(hoverPos.y + 15, canvasDimensions.height - 210)}px`,
          }}
          className="absolute z-30 pointer-events-none bg-surface-1/95 backdrop-blur-md border border-border-subtle rounded-[8px] p-3 shadow-level3 w-60 text-xs transition-opacity duration-75"
        >
          <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-border-subtle">
            <span className="font-semibold text-fg-primary">{hoveredPoint.priorityZone} Hotspot</span>
            <span
              className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold ${
                hoveredPoint.heatRiskScore >= 80
                  ? "bg-risk-extreme/20 text-risk-extreme border border-risk-extreme/40"
                  : hoveredPoint.heatRiskScore >= 65
                  ? "bg-risk-high/20 text-risk-high border border-risk-high/40"
                  : "bg-risk-medium/20 text-risk-medium border border-risk-medium/40"
              }`}
            >
              RISK {hoveredPoint.heatRiskScore}/100
            </span>
          </div>

          <div className="space-y-1 font-mono text-[11px]">
            <div className="flex justify-between">
              <span className="text-fg-muted">Surface Temp:</span>
              <span className="text-risk-heat font-bold">{hoveredPoint.temperature}°C ({(hoveredPoint.temperature * 1.8 + 32).toFixed(1)}°F)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-fg-muted">Canopy Cover:</span>
              <span className="text-fg-primary">{Math.round(hoveredPoint.vegetationCoverage * 100)}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-fg-muted">Impervious:</span>
              <span className="text-fg-primary">{Math.round(hoveredPoint.imperviousSurface * 100)}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-fg-muted">Canyon H/W:</span>
              <span className="text-fg-primary">{hoveredPoint.canyonRatioHW} : 1</span>
            </div>
            <div className="flex justify-between">
              <span className="text-fg-muted">Sky View (SVF):</span>
              <span className="text-fg-primary">{hoveredPoint.skyViewFactor}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-fg-muted">Pop. Density:</span>
              <span className="text-fg-primary">{hoveredPoint.population} / block</span>
            </div>
          </div>
        </div>
      )}

      {/* Draggable Split Handle Overlay */}
      {showBeforeAfterSplit && (
        <div
          style={{ left: `${splitPosition}%` }}
          onPointerDown={(e) => {
            e.stopPropagation();
            setIsDraggingSplit(true);
          }}
          className="absolute top-0 bottom-0 -translate-x-1/2 w-8 flex items-center justify-center cursor-ew-resize z-25 group pointer-events-auto"
        >
          <div className="w-7 h-7 rounded-full bg-teal-accent text-canvas flex items-center justify-center shadow-tealGlow border-2 border-canvas group-hover:scale-110 transition-transform">
            <Sliders className="w-3.5 h-3.5 rotate-90" />
          </div>
        </div>
      )}

      {/* Bottom-Left Scientific Thermal Legend & Controls */}
      <div className="absolute bottom-3 left-3 bg-surface-1/95 backdrop-blur-md p-2.5 rounded-[8px] border border-border-subtle shadow-level2 z-20 flex flex-col gap-1.5 text-[10px] font-mono pointer-events-auto">
        <div className="flex items-center justify-between text-fg-muted">
          <span>COOL 30°C</span>
          <span className="text-fg-secondary font-bold">FORTYGUARD THERMAL SCALE</span>
          <span>HOT 45°C</span>
        </div>
        <div className="w-52 h-2.5 rounded-sm bg-gradient-to-r from-[#284C63] via-[#46B7A4] via-[#E0C35C] via-[#F39A4B] to-[#C92F4B] border border-border-subtle" />
        
        {/* Opacity Control & Label Toggle */}
        <div className="flex items-center justify-between pt-1 border-t border-border-subtle/60 text-fg-muted">
          <div className="flex items-center gap-1.5">
            <span>Opacity:</span>
            <input
              type="range"
              min={30}
              max={100}
              value={thermalOpacity * 100}
              onChange={(e) => setThermalOpacity(parseInt(e.target.value) / 100)}
              className="w-16 h-1 accent-teal-accent cursor-pointer"
            />
          </div>
          <button
            onClick={() => setShowTempLabels(!showTempLabels)}
            className={`px-1.5 py-0.5 rounded border transition-colors ${
              showTempLabels ? "bg-teal-accent/20 border-teal-accent text-teal-accent font-semibold" : "border-border-subtle text-fg-muted hover:text-fg-primary"
            }`}
          >
            Labels
          </button>
        </div>
      </div>

      {/* Bottom-Right Navigation Hint */}
      <div className="absolute bottom-3 right-3 bg-surface-1/95 backdrop-blur-md px-2.5 py-1 rounded-[6px] border border-border-subtle text-[10px] font-mono text-fg-muted flex items-center gap-1.5 shadow-level2 z-20 pointer-events-none">
        <Move className="w-3 h-3 text-teal-accent" />
        <span>Drag to Pan • Wheel to Zoom • Double Click</span>
      </div>

      {/* FortyGuard Live Telemetry Modal */}
      <FortyGuardModal
        isOpen={isFortyGuardModalOpen}
        onClose={() => setIsFortyGuardModalOpen(false)}
        district={district}
      />
    </div>
  );
};
