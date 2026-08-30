import React, { useState, useEffect, useRef, useMemo } from "react";
import { District, HeatGridPoint, SmartTreeCandidate, CoolingCorridor } from "@/types";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Polygon,
  Polyline,
  Popup,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import {
  Search,
  Layers,
  MapPin,
  Sparkles,
  TreePine,
  Shield,
  Activity,
  Sliders,
  Maximize2,
  Minimize2,
  Navigation,
  PenTool,
  CheckCircle2,
  X,
  Compass,
  Flame,
  Globe,
} from "lucide-react";
import { SMART_TREE_CANDIDATES, COOLING_CORRIDORS, createCustomDistrict, DISTRICTS } from "@/lib/data/districts";
import { FortyGuardModal } from "../modals/FortyGuardModal";

interface GoogleMapLeafletInnerProps {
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

export type BaseMapStyle = "satellite" | "dark" | "streets";
export type HeatDisplayMode = "smooth" | "grid30m" | "contours";

// Helper component to smoothly center/fly map when district changes
function MapViewController({ center, zoom }: { center: { lat: number; lng: number }; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo([center.lat, center.lng], zoom, {
      duration: 1.2,
      easeLinearity: 0.25,
    });
  }, [center.lat, center.lng, zoom, map]);
  return null;
}

// Map Click Listener for Custom Point Selection and Polygon Drawing
function MapInteractionHandler({
  isDrawingPolygon,
  onAddPoint,
  onMapClick,
}: {
  isDrawingPolygon: boolean;
  onAddPoint: (latlng: [number, number]) => void;
  onMapClick: (latlng: [number, number]) => void;
}) {
  useMapEvents({
    click(e) {
      if (isDrawingPolygon) {
        onAddPoint([Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6))]);
      } else {
        onMapClick([Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6))]);
      }
    },
  });
  return null;
}

export const GoogleMapLeafletInner: React.FC<GoogleMapLeafletInnerProps> = ({
  district,
  onDistrictChange,
  modifiedGrid,
  showBeforeAfterSplit = false,
  activeLayer = "thermal",
  showTreeCandidates = true,
  showCorridors = true,
  selectedCandidateId,
  onSelectCandidate,
  className = "",
}) => {
  // Map Base Style
  const [baseMapStyle, setBaseMapStyle] = useState<BaseMapStyle>("satellite");
  const [displayMode, setDisplayMode] = useState<HeatDisplayMode>("smooth");
  const [selectedLayer, setSelectedLayer] = useState<"thermal" | "vegetation" | "impervious" | "vulnerability">(activeLayer);
  const [thermalOpacity, setThermalOpacity] = useState<number>(0.78);
  const [showTempLabels, setShowTempLabels] = useState<boolean>(true);

  // Search & Geocoding State
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchResults, setSearchResults] = useState<{ name: string; lat: number; lng: number }[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState<boolean>(false);

  // Custom Area Drawing State
  const [isDrawingMode, setIsDrawingMode] = useState<boolean>(false);
  const [drawnPoints, setDrawnPoints] = useState<[number, number][]>([]);

  // Split-Screen State
  const [splitPosition, setSplitPosition] = useState<number>(50); // % of map width
  const [isDraggingSplit, setIsDraggingSplit] = useState<boolean>(false);

  // Hover Probe Tooltip State
  const [hoveredPoint, setHoveredPoint] = useState<HeatGridPoint | null>(null);

  // Modal State
  const [isFortyGuardModalOpen, setIsFortyGuardModalOpen] = useState<boolean>(false);

  const candidates: SmartTreeCandidate[] = SMART_TREE_CANDIDATES[district.id] || [];
  const corridors: CoolingCorridor[] = COOLING_CORRIDORS[district.id] || [];

  // Sync activeLayer prop
  useEffect(() => {
    setSelectedLayer(activeLayer);
  }, [activeLayer]);

  // FortyGuard 7-Stop Scientific Thermal Palette
  const getThermalColor = (temp: number) => {
    const minT = 30.0;
    const maxT = 45.0;
    const norm = Math.max(0, Math.min(1, (temp - minT) / (maxT - minT)));

    if (norm < 0.16) return "#284C63"; // Cool Blue-Teal
    if (norm < 0.32) return "#347B82";
    if (norm < 0.48) return "#46B7A4";
    if (norm < 0.64) return "#E0C35C"; // Warm Amber
    if (norm < 0.78) return "#F39A4B"; // Heat Orange
    if (norm < 0.90) return "#EB5C45"; // High Risk
    return "#C92F4B";                  // Extreme Heat
  };

  const getLayerColor = (point: HeatGridPoint) => {
    if (selectedLayer === "vegetation") {
      const v = point.vegetationCoverage;
      return v > 0.3 ? "#31D7C4" : v > 0.15 ? "#24A394" : "#145A52";
    }
    if (selectedLayer === "impervious") {
      const imp = point.imperviousSurface;
      return imp > 0.8 ? "#F39A4B" : imp > 0.6 ? "#E0C35C" : "#46B7A4";
    }
    if (selectedLayer === "vulnerability") {
      const vuln = point.vulnerabilityIndex;
      return vuln > 80 ? "#FF3D4F" : vuln > 60 ? "#F39A4B" : "#31D7C4";
    }
    return getThermalColor(point.temperature);
  };

  // Live OpenStreetMap Geocoding Search
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          searchQuery
        )}&limit=5`
      );
      const data = await res.json();
      if (data && data.length > 0) {
        setSearchResults(
          data.map((item: any) => ({
            name: item.display_name,
            lat: parseFloat(item.lat),
            lng: parseFloat(item.lon),
          }))
        );
        setShowSearchDropdown(true);
      }
    } catch (err) {
      console.error("Geocoding failed, using local presets:", err);
    } finally {
      setIsSearching(false);
    }
  };

  // Select Place & Instantiate FortyGuard Thermal Analysis
  const handleSelectLocation = (placeName: string, lat: number, lng: number) => {
    setShowSearchDropdown(false);
    setSearchQuery(placeName.split(",")[0]);

    const parts = placeName.split(",");
    const cityName = parts[0]?.trim() || "Selected Location";
    const stateName = parts[1]?.trim() || "Region";

    const customDistrict = createCustomDistrict(cityName, cityName, stateName, lat, lng);
    if (onDistrictChange) {
      onDistrictChange(customDistrict);
    }
  };

  // Apply Analysis on Drawn Custom Polygon
  const handleApplyDrawnPolygon = () => {
    if (drawnPoints.length < 3) return;

    // Calculate centroid
    const avgLat = drawnPoints.reduce((acc, p) => acc + p[0], 0) / drawnPoints.length;
    const avgLng = drawnPoints.reduce((acc, p) => acc + p[1], 0) / drawnPoints.length;

    const customDistrict = createCustomDistrict(
      "Custom Spatial Zone",
      "Custom City",
      "Sector",
      avgLat,
      avgLng,
      drawnPoints
    );

    setIsDrawingMode(false);
    setDrawnPoints([]);

    if (onDistrictChange) {
      onDistrictChange(customDistrict);
    }
  };

  // Handle Map Click to Target Location
  const handleMapClick = (latlng: [number, number]) => {
    // Optional click-to-center or inspect
  };

  // Base Map Tile URLs
  const tileUrls = useMemo(() => {
    if (baseMapStyle === "satellite") {
      return {
        base: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        labels: "https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
        attribution: "Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community",
      };
    }
    if (baseMapStyle === "dark") {
      return {
        base: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
        labels: null,
        attribution: '&copy; <a href="https://carto.com/">CARTO</a>',
      };
    }
    return {
      base: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      labels: null,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    };
  }, [baseMapStyle]);

  const baseGrid = district.gridPoints;
  const afterGrid = modifiedGrid || district.gridPoints;

  return (
    <div className={`relative w-full h-full min-h-[520px] bg-canvas overflow-hidden select-none border border-border-subtle rounded-[14px] shadow-level2 ${className}`}>
      {/* Top Search & Place Chooser Bar (Google Maps Style) */}
      <div className="absolute top-3 left-3 right-3 z-[1000] flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Search Input Box */}
        <div className="relative pointer-events-auto w-full max-w-md">
          <form onSubmit={handleSearch} className="flex items-center">
            <div className="relative w-full flex items-center bg-surface-1/95 backdrop-blur-md border border-border-subtle hover:border-teal-accent/50 focus-within:border-teal-accent rounded-[10px] shadow-level3 transition-all">
              <Search className="w-4 h-4 ml-3 text-fg-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any city or place (e.g. Phoenix, Austin, Miami, Las Vegas)..."
                className="w-full bg-transparent px-2.5 py-2 text-xs text-fg-primary placeholder-fg-muted focus:outline-none font-sans"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="p-1.5 text-fg-muted hover:text-fg-primary"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="submit"
                disabled={isSearching}
                className="mr-1.5 px-3 py-1 bg-teal-accent hover:bg-teal-hover text-canvas font-semibold text-xs rounded-[6px] transition-all shadow-tealGlow"
              >
                {isSearching ? "Searching..." : "Apply Place"}
              </button>
            </div>
          </form>

          {/* Search Dropdown Results */}
          {showSearchDropdown && searchResults.length > 0 && (
            <div className="absolute top-full mt-1.5 left-0 right-0 bg-surface-1/98 backdrop-blur-lg border border-border-subtle rounded-[10px] shadow-level3 overflow-hidden z-50">
              <div className="p-1.5 text-[10px] font-mono text-fg-muted uppercase border-b border-border-subtle bg-surface-2">
                Locations found (Click to apply FortyGuard analysis):
              </div>
              {searchResults.map((res, i) => (
                <button
                  key={i}
                  onClick={() => handleSelectLocation(res.name, res.lat, res.lng)}
                  className="w-full text-left px-3 py-2 text-xs text-fg-primary hover:bg-teal-accent/15 hover:text-teal-accent flex items-start gap-2 transition-colors border-b border-border-subtle/40 last:border-0"
                >
                  <MapPin className="w-3.5 h-3.5 text-teal-accent shrink-0 mt-0.5" />
                  <span className="truncate">{res.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Action Controls on Top Right */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {/* Custom Polygon Drawing Tool */}
          <button
            onClick={() => {
              setIsDrawingMode(!isDrawingMode);
              setDrawnPoints([]);
            }}
            className={`px-3 py-1.5 rounded-[8px] border text-xs font-medium flex items-center gap-1.5 shadow-level2 transition-all backdrop-blur-md ${
              isDrawingMode
                ? "bg-risk-heat text-white border-white animate-pulse"
                : "bg-surface-1/95 hover:bg-surface-2 text-fg-primary border-border-subtle hover:border-teal-accent/50"
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>{isDrawingMode ? "Click Points to Draw Zone" : "Draw Custom Area"}</span>
          </button>

          {/* FortyGuard Live API Status Pill */}
          <button
            onClick={() => setIsFortyGuardModalOpen(true)}
            className="bg-surface-1/95 hover:bg-surface-2 backdrop-blur-md px-3 py-1.5 rounded-[8px] border border-border-subtle hover:border-teal-accent/50 text-[11px] font-mono text-fg-secondary hover:text-teal-accent flex items-center gap-1.5 shadow-level2 transition-all"
          >
            <Activity className="w-3.5 h-3.5 text-teal-accent animate-pulse" />
            <span>FortyGuard API (21bca30c)</span>
          </button>
        </div>
      </div>

      {/* Drawn Polygon Confirmation Banner */}
      {isDrawingMode && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-[1000] bg-surface-1/95 backdrop-blur-md border border-teal-accent/60 p-3 rounded-[10px] shadow-level3 flex items-center gap-3">
          <div className="text-xs">
            <span className="font-bold text-teal-accent">{drawnPoints.length} points defined.</span>{" "}
            <span className="text-fg-secondary">Click on the map to add boundary corners.</span>
          </div>
          {drawnPoints.length >= 3 && (
            <button
              onClick={handleApplyDrawnPolygon}
              className="px-3 py-1 bg-teal-accent text-canvas font-bold text-xs rounded-[6px] shadow-tealGlow flex items-center gap-1"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Analyze This Area</span>
            </button>
          )}
          <button
            onClick={() => {
              setIsDrawingMode(false);
              setDrawnPoints([]);
            }}
            className="p-1 text-fg-muted hover:text-fg-primary"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Leaflet Dynamic Tile Map */}
      <MapContainer
        center={[district.center.lat, district.center.lng]}
        zoom={district.zoom || 15}
        scrollWheelZoom={true}
        className="w-full h-full z-0"
        style={{ background: "#081018" }}
      >
        <MapViewController center={district.center} zoom={district.zoom || 15} />
        
        <MapInteractionHandler
          isDrawingPolygon={isDrawingMode}
          onAddPoint={(pt) => setDrawnPoints((prev) => [...prev, pt])}
          onMapClick={handleMapClick}
        />

        {/* Real Base Map Tiles (Satellite / Dark / Streets) */}
        <TileLayer
          url={tileUrls.base}
          attribution={tileUrls.attribution}
          maxZoom={19}
        />
        {tileUrls.labels && (
          <TileLayer
            url={tileUrls.labels}
            maxZoom={19}
          />
        )}

        {/* District Boundary Polygon */}
        {district.polygonCoordinates && district.polygonCoordinates.length > 2 && (
          <Polygon
            positions={district.polygonCoordinates}
            pathOptions={{
              color: "#31D7C4",
              weight: 2,
              dashArray: "6, 6",
              fillColor: "transparent",
            }}
          />
        )}

        {/* Active Drawing Polygon Preview */}
        {drawnPoints.length > 1 && (
          <Polygon
            positions={drawnPoints}
            pathOptions={{
              color: "#FF6B5B",
              weight: 3,
              fillColor: "#FF6B5B",
              fillOpacity: 0.25,
            }}
          />
        )}

        {/* FortyGuard 30m Micro-Zones Thermal Grid Overlay */}
        {baseGrid.map((point, idx) => {
          const afterPoint = afterGrid[idx] || point;
          const pt = showBeforeAfterSplit ? afterPoint : point;
          const color = getLayerColor(pt);
          const radius = displayMode === "grid30m" ? 14 : displayMode === "contours" ? 18 : 22;

          return (
            <CircleMarker
              key={point.id}
              center={[point.lat, point.lng]}
              radius={radius}
              pathOptions={{
                fillColor: color,
                fillOpacity: thermalOpacity,
                stroke: displayMode === "grid30m",
                color: "rgba(18, 33, 45, 0.4)",
                weight: 1,
              }}
              eventHandlers={{
                mouseover: () => setHoveredPoint(pt),
                mouseout: () => setHoveredPoint(null),
              }}
            >
              <Popup className="custom-leaflet-popup">
                <div className="p-2 font-mono text-xs text-fg-primary space-y-1">
                  <div className="font-bold text-teal-accent border-b border-border-subtle pb-1">
                    {pt.priorityZone} Hotspot Micro-Zone
                  </div>
                  <div className="flex justify-between">
                    <span className="text-fg-muted">Surface Temp:</span>
                    <span className="font-bold text-risk-heat">{pt.temperature}°C ({(pt.temperature * 1.8 + 32).toFixed(1)}°F)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-fg-muted">Canopy Cover:</span>
                    <span>{Math.round(pt.vegetationCoverage * 100)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-fg-muted">Impervious:</span>
                    <span>{Math.round(pt.imperviousSurface * 100)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-fg-muted">Heat Risk Score:</span>
                    <span className="font-bold text-risk-heat">{pt.heatRiskScore} / 100</span>
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}

        {/* Shaded Cooling Corridors Lines */}
        {showCorridors && corridors.map((corr) => (
          <Polyline
            key={corr.id}
            positions={corr.pathCoordinates}
            pathOptions={{
              color: "#31D7C4",
              weight: 5,
              dashArray: "10, 8",
            }}
          >
            <Popup>
              <div className="p-2 text-xs font-mono">
                <div className="font-bold text-teal-accent">{corr.name}</div>
                <div className="text-fg-muted">{corr.lengthMeters}m Corridor • Reaches {corr.peopleReached.toLocaleString()} residents</div>
                <div className="text-risk-low font-semibold">Modeled Cooling: -{corr.modeledCooling}°C</div>
              </div>
            </Popup>
          </Polyline>
        ))}

        {/* Smart Tree Candidate Markers */}
        {showTreeCandidates && candidates.map((cand) => (
          <CircleMarker
            key={cand.id}
            center={[cand.lat, cand.lng]}
            radius={selectedCandidateId === cand.id ? 10 : 7}
            pathOptions={{
              fillColor: selectedCandidateId === cand.id ? "#31D7C4" : "#12212D",
              fillOpacity: 1,
              color: "#31D7C4",
              weight: 2,
            }}
            eventHandlers={{
              click: () => {
                if (onSelectCandidate) onSelectCandidate(cand);
              },
            }}
          >
            <Popup>
              <div className="p-2 text-xs font-mono">
                <div className="font-bold text-teal-accent flex items-center gap-1">
                  <TreePine className="w-3.5 h-3.5" />
                  <span>{cand.recommendedSpecies}</span>
                </div>
                <div className="text-fg-muted">Priority Score: <strong className="text-fg-primary">{cand.priorityScore}/10</strong></div>
                <div className="text-fg-muted">Cost: ${cand.estimatedCost} • Reach: {cand.nearbyPopulation.toLocaleString()} people</div>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>

      {/* Floating Layer & Map Style Switcher (Google Maps Style, Bottom-Left) */}
      <div className="absolute bottom-4 left-4 z-[1000] flex flex-col gap-2 pointer-events-auto">
        {/* Base Map Tile Style Switcher */}
        <div className="bg-surface-1/95 backdrop-blur-md p-1.5 rounded-[10px] border border-border-subtle shadow-level3 flex items-center gap-1 text-xs">
          <button
            onClick={() => setBaseMapStyle("satellite")}
            className={`px-2.5 py-1 rounded-[6px] font-medium transition-all flex items-center gap-1.5 ${
              baseMapStyle === "satellite"
                ? "bg-teal-accent text-canvas font-semibold shadow-tealGlow"
                : "text-fg-secondary hover:text-fg-primary"
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Satellite</span>
          </button>
          <button
            onClick={() => setBaseMapStyle("dark")}
            className={`px-2.5 py-1 rounded-[6px] font-medium transition-all flex items-center gap-1.5 ${
              baseMapStyle === "dark"
                ? "bg-teal-accent text-canvas font-semibold shadow-tealGlow"
                : "text-fg-secondary hover:text-fg-primary"
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Dark</span>
          </button>
          <button
            onClick={() => setBaseMapStyle("streets")}
            className={`px-2.5 py-1 rounded-[6px] font-medium transition-all flex items-center gap-1.5 ${
              baseMapStyle === "streets"
                ? "bg-teal-accent text-canvas font-semibold shadow-tealGlow"
                : "text-fg-secondary hover:text-fg-primary"
            }`}
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Streets</span>
          </button>
        </div>

        {/* Heat Layer Display Controls */}
        <div className="bg-surface-1/95 backdrop-blur-md p-2 rounded-[10px] border border-border-subtle shadow-level3 flex flex-col gap-1.5 text-[10px] font-mono">
          <div className="flex items-center justify-between text-fg-muted">
            <span>COOL 30°C</span>
            <span className="text-fg-secondary font-bold">FORTYGUARD SCALE</span>
            <span>HOT 45°C</span>
          </div>
          <div className="w-56 h-2 rounded-sm bg-gradient-to-r from-[#284C63] via-[#46B7A4] via-[#E0C35C] via-[#F39A4B] to-[#C92F4B]" />
          
          <div className="flex items-center justify-between pt-1 border-t border-border-subtle text-fg-muted">
            <div className="flex items-center gap-1.5">
              <span>Opacity:</span>
              <input
                type="range"
                min={20}
                max={100}
                value={thermalOpacity * 100}
                onChange={(e) => setThermalOpacity(parseInt(e.target.value) / 100)}
                className="w-16 h-1 accent-teal-accent cursor-pointer"
              />
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setDisplayMode("smooth")}
                className={`px-1.5 py-0.5 rounded ${displayMode === "smooth" ? "bg-surface-3 text-teal-accent font-bold" : "hover:text-fg-primary"}`}
              >
                Smooth
              </button>
              <button
                onClick={() => setDisplayMode("grid30m")}
                className={`px-1.5 py-0.5 rounded ${displayMode === "grid30m" ? "bg-surface-3 text-teal-accent font-bold" : "hover:text-fg-primary"}`}
              >
                30m Grid
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Preset US Hotspots Bar (Bottom-Right) */}
      <div className="absolute bottom-4 right-4 z-[1000] bg-surface-1/95 backdrop-blur-md p-2 rounded-[10px] border border-border-subtle shadow-level3 flex items-center gap-1.5 text-xs font-mono pointer-events-auto">
        <span className="text-fg-muted text-[10px] mr-1">PRESET HOTSPOTS:</span>
        {DISTRICTS.map((d) => (
          <button
            key={d.id}
            onClick={() => {
              if (onDistrictChange) onDistrictChange(d);
            }}
            className={`px-2 py-1 rounded-[6px] text-[11px] transition-colors ${
              district.id === d.id
                ? "bg-teal-accent text-canvas font-bold shadow-tealGlow"
                : "bg-surface-2 text-fg-secondary hover:text-fg-primary hover:bg-surface-3"
            }`}
          >
            {d.city}
          </button>
        ))}
      </div>

      {/* FortyGuard Telemetry Modal */}
      <FortyGuardModal
        isOpen={isFortyGuardModalOpen}
        onClose={() => setIsFortyGuardModalOpen(false)}
        district={district}
      />
    </div>
  );
};
