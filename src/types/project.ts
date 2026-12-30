export type PresentationStage = 'overview' | 'transition' | 'cutaway' | 'tour';

export interface Coordinates {
  x: number;
  y: number;
}

export interface ProjectTheme {
  background: string;
  panel: string;
  panelStrong: string;
  accent: string;
  accentBright: string;
  secondarySurface: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
}

export interface UiLabels {
  stepOverview: string;
  stepOverviewShort: string;
  stepCutaway: string;
  stepCutawayShort: string;
  stepTour: string;
  stepTourShort: string;
  enterBuilding: string;
  startTour: string;
  materials: string;
  about: string;
  share: string;
  backToCutaway: string;
  backShort: string;
  skip: string;
  approaching: string;
  swipeHintOverview: string;
  swipeHintCutaway: string;
  dragHint360: string;
  zoomHint: string;
  previewBadge: string;
  planTitle: string;
  planHint: string;
  nodesToggle: string;
  qrTitle: string;
  qrSubtitle: string;
  copy: string;
  copied: string;
}

export interface SiteBuilding {
  id: string;
  name: string;
  subtitle: string;
  coordinates: Coordinates;
  portraitCoordinates?: Coordinates;
  isTarget: boolean;
  zoomVideo?: string;
  category?: string;
  functionDesc?: string;
  materiality?: string;
  relationToTarget?: string;
  elevationNote?: string;
}

export interface CutawayPin {
  id: string;
  number: string;
  title: string;
  shortLabel: string;
  coordinates: Coordinates;
  portraitCoordinates?: Coordinates;
  summary: string;
  lightingNote: string;
  panoImage: string;
  initialYawDeg?: number;
  materialIds: string[];
}

export interface MacroMaterialDetail {
  id: string;
  name: string;
  zone: string;
  image: string;
  originNote: string;
  finishSpec: string;
  lightingInteraction: string;
  architecturalRole: string;
}

export interface TourCategoryDef {
  id: string;
  label: string;
}

export interface TourNodeLinkObject {
  nodeId: string;
  /** Optional explicit override; when omitted, angle is auto-computed from planPos! */
  yawDeg?: number;
  /** Optional vertical tilt in degrees (default: -8) */
  pitchDeg?: number;
}

export type TourNodeLinkInput = string | TourNodeLinkObject;

export interface TourNode {
  id: string;
  number: string;
  expectedFile?: string;
  name: string;
  shortName: string;
  category: string;
  summary: string;
  panoImage: string;
  isReady: boolean;
  defaultYawDeg?: number;
  /** Rotation offset (degrees) aligning panorama 0° yaw with floorplan North (-Y) */
  northOffsetDeg?: number;
  /** Percentage position (0..100) on the user's floorplan image */
  planPos: Coordinates;
  links: TourNodeLinkInput[];
}

export interface ProjectData {
  project: {
    name: string;
    subtitle: string;
    location: string;
    siteTitle: string;
    siteDescription: string;
    manifestoTitle: string;
    manifestoLead: string;
    manifestoPillars: Array<{
      label: string;
      text: string;
    }>;
    theme: ProjectTheme;
  };
  ui: UiLabels;
  media: {
    overviewImage: string;
    overviewPortraitImage?: string;
    hasPortraitOverview?: boolean;
    cutawayImage: string;
    cutawayPortraitImage?: string;
    hasPortraitCutaway?: boolean;
    floorplanImage: string;
    mediaVersion?: string;
  };
  buildings: SiteBuilding[];
  pins: CutawayPin[];
  macroDetails: MacroMaterialDetail[];
  tourCategories: TourCategoryDef[];
  tourNodes: TourNode[];
}
