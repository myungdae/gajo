import axios from "axios";
import { currentVisitorLocale } from '../visitorRouting';
import { visitorLocaleRequest } from './visitorLocaleRequest';

// In dev, Vite proxies /api -> http://localhost:3000 (see vite.config.ts).
// In production (Docker/nginx), nginx proxies /api/ -> the api container.
export const api = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
});
api.interceptors.request.use((config) => {
  const sessionToken =
    typeof sessionStorage === 'undefined'
      ? ''
      : sessionStorage.getItem('copilot-access-token') || '';
  const suppliedAdminToken = String(config.headers?.['x-admin-token'] || '');
  if (sessionToken && suppliedAdminToken === sessionToken) {
    delete config.headers['x-admin-token'];
    config.headers.Authorization = `Bearer ${sessionToken}`;
  }
  return visitorLocaleRequest(config, currentVisitorLocale());
});

export interface CompanionInput {
  age?: number;
  relationship?: string;
  healthConditions?: string[];
}

export interface CreateContextInput {
  duration?: string;
  locale?: "ko" | "en";
  turnId?: string;
  conversationalAnchor?: {
    entityId: string;
    regionId: string;
    label?: string;
    entityType?: string;
    category?: string;
    latitude?: number;
    longitude?: number;
    source?: "RDM" | "SEARCH";
    sourceTurnId: string;
    role: "RESULT" | "SUBJECT" | "SELECTED";
  };
  discoveryContext?: {
    regionId: string;
    anchor: {
      entityId: string;
      label?: string;
      latitude?: number;
      longitude?: number;
      source?: "RDM" | "SEARCH";
    };
    targetCategory:
      | "FOOD"
      | "CAFE"
      | "LODGING"
      | "HOT_SPRING_WELLNESS"
      | "ACTIVITY"
      | "TOURISM_NATURE"
      | "CONVENIENCE"
      | "ESSENTIAL_SHOPPING"
      | "CONVENIENCE_STORE"
      | "MART_SUPERMARKET"
      | "PARKING"
      | "PUBLIC_TOILET"
      | "HEAT_SHELTER"
      | "GAS_STATION"
      | "EV_CHARGER"
      | "TOURIST_INFORMATION"
      | "PHARMACY"
      | "HOSPITAL"
      | "ATM";
    relation: "NEARBY" | "REGIONAL";
    currentResult?: {
      entityId: string;
      label?: string;
      latitude?: number;
      longitude?: number;
      source?: "RDM" | "SEARCH";
    };
    shownEntityIds: string[];
    sourceTurnId: string;
  };
  regionId?: string;
  experienceRegionId?: string;
  searchRegionId?: string | null;
  explicitJourney?: {
    requestedDestinations: NonNullable<
      ConciergeChatResponse["requestedDestinations"]
    >;
    multiDestination: true;
    sourceTurnId: string;
  };
  mustVisitPlaces?: Array<{
    entityId?: string;
    label: string;
    requestedLabel?: string;
    resolved: boolean;
    requested?: boolean;
    source?: "RDM" | "SEARCH" | "SEMANTIC";
    category?: string;
    entityType?: string;
    latitude?: number;
    longitude?: number;
    verificationStatus?: string;
  }>;
  accommodationIntents?: Array<{
    entityId?: string;
    label: string;
    resolved: boolean;
  }>;
  rawMessage?: string;
  visitorNo?: string;
  visitorAge?: number;
  healthConditions?: string[];
  wellnessGoals?: string[];
  companions?: CompanionInput[];
  weather?: string;
  congestion?: string;
  currentTime?: string;
  currentDate?: string;
  dayOfWeek?: string;
  temperature?: number;
  precipitation?: number;
  latitude?: number;
  longitude?: number;
  transportMode?:
    | "WALK"
    | "CAR"
    | "PUBLIC_TRANSPORT"
    | "PUBLIC_TRANSIT"
    | "UNKNOWN"
    | "OTHER";
  locationAccuracy?: number;
  locationObservedAt?: string;
  locationStatus?:
    "AVAILABLE" | "DENIED" | "UNAVAILABLE" | "TIMEOUT" | "UNKNOWN";
  stayUntil?: string;
  walkingLevel?: "LOW" | "MODERATE" | "HIGH";
  companionConstraints?: string[];
  congestionState?: "LOW" | "MODERATE" | "HIGH" | "UNKNOWN";
  runtimeStates?: EntityRuntimeState[];
  activityPreferences?: string[];
  contextSessionId?: string;
  inputMode?: "STRUCTURED" | "FREE_TEXT";
  isFollowup?: boolean;
  discoveryCategoryHint?:
    | "FOOD"
    | "CAFE"
    | "LODGING"
    | "HOT_SPRING_WELLNESS"
    | "ACTIVITY"
    | "TOURISM_NATURE"
    | "CONVENIENCE"
    | "ESSENTIAL_SHOPPING"
    | "CONVENIENCE_STORE"
    | "MART_SUPERMARKET"
    | "PARKING"
    | "PUBLIC_TOILET"
    | "HEAT_SHELTER"
    | "GAS_STATION"
    | "EV_CHARGER"
    | "TOURIST_INFORMATION";
  tripContext?: {
    anonymousTripId: string;
    currentEntityId?: string;
    nextEntityId?: string;
    completedEntityIds: string[];
    skippedEntityIds: string[];
    savedEntityIds: string[];
    itineraryEntityIds: string[];
    excludedEntityIds: string[];
  };
}

export interface EntityRuntimeState {
  entityUri: string;
  availability?: "AVAILABLE" | "UNAVAILABLE" | "UNKNOWN";
  operatingState?: "OPEN" | "CLOSING_SOON" | "CLOSED" | "UNKNOWN";
  congestion?: "LOW" | "MODERATE" | "HIGH" | "UNKNOWN";
  reservationState?: "AVAILABLE" | "REQUIRED" | "FULL" | "UNKNOWN";
  closingTime?: string;
  estimatedTravelMinutes?: number;
  observedAt?: string;
}

export interface EvidenceStep {
  subject: string;
  subjectLabel: string;
  predicate: string;
  predicateLabel: string;
  object: string;
  objectLabel: string;
}

export interface FiredRule {
  ruleUri: string;
  ruleLabel: string;
  ifCondition: string;
  thenRecommendation?: string;
  thenAction?: string;
  policyUri?: string;
  policyLabel?: string;
}

export interface UriLabel {
  uri: string;
  label: string;
}

export interface ConciergeChatResponse {
  context: any;
  evidence: EvidenceStep[];
  firedRules: FiredRule[];
  operation?: any;
  tasks?: any[];
  executionLog?: any[];
  recommendation?: any;
  reservationCheck?: any[];
  usedAgents?: string[];
  usedAgentLabels?: UriLabel[];
  risks?: string[];
  riskLabels?: UriLabel[];
  confidenceScore?: number;
  nextAction?: string;
  error?: string;
  nearbyRestaurantIntent?: boolean;
  nearbyDiscoveryIntent?: boolean;
  nearbyCategory?: NearbyCategory;
  visitorMessage?: string;
  requestedDestinations?: Array<{
    entityId?: string;
    label: string;
    requestedLabel?: string;
    resolved: boolean;
    requested?: boolean;
    source?: "RDM" | "SEARCH" | "SEMANTIC";
    verificationStatus?: string;
  }>;
  intentRoute?:
    | "JOURNEY_PLAN"
    | "PLACE_DISCOVERY"
    | "DISTANCE_INFO"
    | "IMMEDIATE_NOW"
    | "FIRST_TIME_VISITOR"
    | "GUIDE_EXPLANATION"
    | "REPLAN";
  guideExplanation?: {
    status: "ANSWERED";
    intent: string;
    audience: string;
    answer: string;
    relatedQuestions?: string[];
  };
  journeyContinuation?: { prompt: string; preserveJourney: true };
  firstTimeVisitor?: {
    regionId: string;
    status: "READY" | "CORE_DATA_INSUFFICIENT";
    candidates: Array<{
      entityId?: string;
      label: string;
      category: string;
      reason: string;
    }>;
  };
  discovery?: {
    regionId: string;
    category: string;
    anchorEntityId?: string;
    anchorLabel?: string;
    anchorLatitude?: number;
    anchorLongitude?: number;
    relation?: "NEARBY" | "REGIONAL";
    targetCategory?: string;
    categoryFallbackNotice?: string;
    safetyDataStatus?: "DATA_INSUFFICIENT";
    visitorMessage?: string;
    searchFallback?: {
      used: boolean;
      source: string;
      evidenceRetention: string;
    };
    entities: any[];
  };
  distanceInfo?: {
    status: "RESOLVED" | "NEEDS_CLARIFICATION";
    message?: string;
    regionId?: string;
    fromEntityId?: string;
    fromLabel?: string;
    toEntityId?: string;
    toLabel?: string;
    distanceMeters?: number;
    calculation?: string;
  };
  conversationalReference?: CreateContextInput["conversationalAnchor"];
  domainResult?: {
    status: "OUT_OF_SERVICE_AREA";
    destination: string;
    region: string;
  };
}

export async function postConciergeChat(input: CreateContextInput) {
  const { data } = await api.post<ConciergeChatResponse>(
    "/concierge/chat",
    input,
  );
  return data;
}

export async function runDemoScenario() {
  const { data } = await api.post<ConciergeChatResponse>("/demo/scenario");
  return data;
}

export async function fetchFacilities(regionId: string) {
  const { data } = await api.get("/facilities", { params: { regionId } });
  return data;
}

export interface OperationalPlace {
  uri: string;
  label: string;
  description?: string;
  latitude: number;
  longitude: number;
  category?: string;
  operatingHours?: any[];
  walkingBurden?: string;
  coordinateVerification: "VERIFIED";
}

export async function fetchOperationalPlaces(regionId: string) {
  const { data } = await api.get<OperationalPlace[]>("/operational-places", {
    params: { regionId },
  });
  return data;
}

export async function fetchPrograms() {
  const { data } = await api.get("/programs");
  return data;
}

export async function fetchAdminDashboard() {
  const { data } = await api.get("/admin/dashboard");
  return data;
}
export async function fetchContextExtractionMetrics() {
  const { data } = await api.get("/admin/context-extraction-metrics");
  return data;
}
export async function fetchAiUsageSummary() {
  const { data } = await api.get("/admin/ai-usage");
  return data;
}

export async function fetchOntologyStats() {
  const { data } = await api.get("/ontology/stats");
  return data;
}

export async function fetchOntologyClasses() {
  const { data } = await api.get("/ontology/classes");
  return data;
}

export async function fetchOntologyProperties() {
  const { data } = await api.get("/ontology/properties");
  return data;
}

export async function fetchOntologyIndividuals() {
  const { data } = await api.get("/ontology/individuals");
  return data;
}

export async function traverseOntology(
  start: string,
  predicate: string,
  depth?: number,
) {
  const { data } = await api.get("/ontology/traverse", {
    params: { start, predicate, depth },
  });
  return data;
}

export async function expandOntology(uris: string[]) {
  const { data } = await api.get("/ontology/expand", {
    params: { uris: uris.join(",") },
  });
  return data;
}

export async function queryOntology(
  subject?: string,
  predicate?: string,
  object?: string,
) {
  const { data } = await api.get("/ontology/query", {
    params: { subject, predicate, object },
  });
  return data;
}

export async function checkReservation(facilityUri: string, date?: string) {
  const { data } = await api.post("/reservations/check", { facilityUri, date });
  return data;
}

// ---- Nearby (real-world, GPS-anchored) restaurant finder ----
// Separate from the ontology-driven recommendation flow: this hits
// /api/nearby/* which proxies the Kakao Local API using the visitor's
// live location, rather than traversing the Gajo domain ontology.

export interface NearbyRestaurant {
  id: string;
  name: string;
  categoryName: string;
  categoryGroup: string;
  address: string;
  roadAddress?: string;
  phone?: string;
  lat: number;
  lng: number;
  distanceMeters?: number;
  placeUrl: string;
  matchedKeyword?: string;
}

export interface NearbyRestaurantsResponse {
  radius: number;
  total: number;
  groups: Record<string, NearbyRestaurant[]>;
  results: NearbyRestaurant[];
  resultStatus: "AVAILABLE" | "EMPTY";
}
export async function fetchRegionalData(filters: Record<string, string> = {}, token: string = '') {
  const { data } = await api.get("/admin/regional-data", { params: filters, headers: { "x-admin-token": token } });
  return data;
}
export async function regionalDataAction(
  id: string,
  action: string,
  editedFacts: Record<string, unknown> | undefined,
  token: string,
  precondition?: { requestId: string; expectedVersion: number; expectedHash: string },
) {
  if (action === 'IGNORE_CHANGE' && !precondition) {
    const prepared = await api.get(`/admin/regional-data/${id}/ignore-change-preflight`, {
      headers: { "x-admin-token": token },
    });
    precondition = prepared.data;
  }
  const { data } = await api.post(
    `/admin/regional-data/${id}/actions/${action}`,
    { editedFacts, ...(action === 'IGNORE_CHANGE' ? { precondition } : {}) },
    { headers: { "x-admin-token": token } },
  );
  return data;
}
export async function createRegionalCandidate(payload: any, token: string) {
  const { data } = await api.post("/admin/regional-data/candidates", payload, {
    headers: { "x-admin-token": token },
  });
  return data;
}
export async function exportRegionalData(
  regionId: string,
  token: string,
  options: { includeChanges?: boolean; backup?: boolean } = {},
) {
  const { data } = await api.get("/admin/regional-data/export", {
    params: { regionId, ...options },
    headers: { "x-admin-token": token },
  });
  return data;
}
export async function previewRegionalDataImport(
  packageValue: any,
  token: string,
  trustedVerified = false,
) {
  const { data } = await api.post(
    "/admin/regional-data/import/preview",
    { package: packageValue, trustedVerified },
    { headers: { "x-admin-token": token } },
  );
  return data;
}
export async function importRegionalData(
  packageValue: any,
  token: string,
  trustedVerified = false,
) {
  const { data } = await api.post(
    "/admin/regional-data/import",
    { package: packageValue, trustedVerified },
    { headers: { "x-admin-token": token } },
  );
  return data;
}
export async function fetchPilotAnalytics(token: string) {
  const { data } = await api.get("/analytics/summary", { headers: { "x-admin-token": token } });
  return data;
}

export type NearbyCategory =
  | "TOURIST_ATTRACTION"
  | "NATURE"
  | "CULTURE_ART"
  | "EXPERIENCE"
  | "FESTIVAL_EXHIBITION"
  | "FOOD"
  | "FOOD_KOREAN"
  | "FOOD_WESTERN"
  | "FOOD_CHINESE"
  | "FOOD_JAPANESE"
  | "CAFE"
  | "CAFE_BAKERY"
  | "LODGING"
  | "LODGING_HOTEL_RESORT"
  | "LODGING_PENSION_MINBAK"
  | "LODGING_CAMPING_GLAMPING"
  | "LODGING_MOTEL"
  | "LODGING_GUESTHOUSE"
  | "HOT_SPRING_WELLNESS"
  | "GOLF_SCREEN_GOLF"
  | "ACTIVITY"
  | "TOURISM_NATURE"
  | "CONVENIENCE"
  | "ESSENTIAL_SHOPPING"
  | "CONVENIENCE_STORE"
  | "MART_SUPERMARKET"
  | "PARKING"
  | "PUBLIC_TOILET"
  | "HEAT_SHELTER"
  | "GAS_STATION"
  | "EV_CHARGER"
  | "TOURIST_INFORMATION"
  | "PHARMACY"
  | "HOSPITAL"
  | "MEDICAL"
  | "ATM"
  | "OTHER";
export interface NearbyPlace {
  analyticsProof?: string;
  visitorContent?: {
    officialEnglishName?: string;
    reviewedEnglishName?: string;
    en?: Partial<Record<'category' | 'description' | 'signatureMenu' | 'priceRange' | 'hours' | 'payment' | 'parking' | 'reservation', string>>;
    ko?: Partial<Record<'category' | 'description' | 'signatureMenu' | 'priceRange' | 'hours' | 'payment' | 'parking' | 'reservation', string>>;
  };
  id: string;
  provider: "KAKAO" | "REGIONAL_DATA";
  providerPlaceId: string;
  name: string;
  category: NearbyCategory;
  categoryLabel: string;
  providerCategoryName: string;
  address: string;
  roadAddress?: string;
  phone?: string;
  lat: number;
  lng: number;
  distanceMeters?: number;
  estimatedTravelMinutes?: number;
  placeUrl: string;
  matchedKeyword?: string;
  indoorRelevance: "INDOOR" | "OUTDOOR" | "UNKNOWN";
  operatingState: "UNKNOWN";
  operatingMessage: string;
  availabilityMessage?: string;
  contextualReasons: string[];
  canonicalEntityUri?: string;
  canonicalLabel?: string;
  masterVerificationStatus?: string;
  transient: boolean;
  relevanceScore: number;
  tourismTrustLevel?: "REGIONAL_VERIFIED" | "PROVIDER_CATEGORY";
  administrativeRegion?:string;
  distanceBandId?:string;
}
export interface NearbyDiscoveryResponse {
  searchedAt: string;
  distanceTrusted: boolean;
  category: NearbyCategory;
  radius: number;
  initialRadius: number;
  nextRadius?: number;
  minimumCandidates: number;
  expanded: boolean;
  coverageStatus: "COMPLETE" | "PARTIAL";
  providerCalls: number;
  experienceRegionId?:string;
  searchRegionId?:string|null;
  regionMembership?:"INSIDE"|"OUTSIDE"|"UNCERTAIN";
  diagnostics?:{providerCandidates:number;regionCandidates:number;finalCandidates:number};
  distanceBands?:Array<{id:string;label:string;minExclusive:number;maxInclusive:number;resultCount:number}>;
  total: number;
  resultStatus: "AVAILABLE" | "EMPTY";
  results: NearbyPlace[];
}

export async function fetchNearbyStatus(regionId?: string) {
  const { data } = await api.get<{
    configured: boolean;
    state: "READY" | "NOT_CONFIGURED";
    provider: "KAKAO_LOCAL" | "REGIONAL_OPERATIONAL_DATA";
    timeoutMs: number;
  }>("/nearby/status", { params: { regionId } });
  return data;
}

export async function fetchNearbyAnchors(regionId: string) {
  const { data } = await api.get<{ results: NearbyPlace[] }>("/nearby/anchors", { params: { regionId } });
  return data.results;
}

export async function fetchNearbyRestaurants(
  lat: number,
  lng: number,
  regionId: string,
  radius = 1000,
) {
  const { data } = await api.post<NearbyRestaurantsResponse>("/nearby/restaurants", { latitude:lat, longitude:lng, radius, regionId });
  return data;
}

export interface RoutePreview {
  available: boolean;
  coordinates?: [number, number][];
  distanceMeters?: number;
  durationSeconds?: number;
}

export async function fetchRoutePreview(
  startLat: number,
  startLng: number,
  endLat: number,
  endLng: number,
  mode: "foot" | "car" = "foot",
) {
  const { data } = await api.post<RoutePreview>("/nearby/route", { startLatitude:startLat, startLongitude:startLng, endLatitude:endLat, endLongitude:endLng, mode });
  return data;
}

export interface NavigationLinks {
  kakaoMapApp: string;
  kakaoMapWeb: string;
  naverMapApp: string;
  googleMaps: string;
}

export async function fetchNavigationLinks(
  lat: number,
  lng: number,
  name: string,
) {
  const { data } = await api.post<NavigationLinks>("/nearby/navigation-links", { latitude:lat, longitude:lng, name });
  return data;
}

export async function createReservation(payload: {
  visitorNo: string;
  facilityUri: string;
  programUri?: string;
  date: string;
  timeSlot?: string;
  partySize?: number;
  note?: string;
}) {
  const { data } = await api.post("/reservations/create", payload);
  return data;
}

export async function fetchNearbyDiscovery(
  category: NearbyCategory,
  lat: number,
  lng: number,
  options: {
    radius?: number;
    weather?: string;
    useDistance?: boolean;
    transportMode?: "car" | "foot";
    regionId?: string;
    experienceRegionId?:string;
    searchRegionId?:string|null;
    coordinateSearch?:boolean;
    regionMembership?:"INSIDE"|"OUTSIDE"|"UNCERTAIN";
    signal?: AbortSignal;
  } = {},
) {
  const { data } = await api.post<NearbyDiscoveryResponse>("/nearby/discovery", {
      category,
      latitude:lat,
      longitude:lng,
      radius: options.radius,
      weather: options.weather,
      useDistance: options.useDistance !== false,
      transportMode: options.transportMode || "foot",
      regionId: options.regionId,
      experienceRegionId:options.experienceRegionId||options.regionId,
      searchRegionId:options.searchRegionId,
      coordinateSearch:options.coordinateSearch,
      regionMembership:options.regionMembership,
  },{signal:options.signal});
  return data;
}

export interface ReverseGeocodeResult { status:"RESOLVED"|"EMPTY";label:string;address?:string;region1?:string;region2?:string;region3?:string;regionMembership?:"INSIDE"|"OUTSIDE"|"UNCERTAIN";detectedRegionId?:string;searchRegionId?:string }
export async function reverseGeocodeLocation(latitude:number,longitude:number,regionId:string,accuracy?:number){const{data}=await api.post<ReverseGeocodeResult>("/nearby/reverse-geocode",{latitude,longitude,regionId,accuracy});return data}
export async function searchLocation(query:string,experienceRegionId:string,origin?:{latitude:number;longitude:number},searchRegionId?:string|null){const{data}=await api.post<{results:NearbyPlace[]}>("/nearby/location-search",{query,regionId:experienceRegionId,experienceRegionId,searchRegionId,coordinateSearch:Boolean(origin),origin});return data.results}

export interface OntologyEntityDetail {
  uri: string;
  label: string;
  comment?: string;
  literalProps?: Record<string, any>;
  objectProps?: Record<string, string[]>;
  programNature?: "OFFICIAL" | "AI_COMPOSED";
  masterData?: any;
}

export async function fetchProgram(uri: string) {
  const { data } = await api.get<OntologyEntityDetail>(
    `/programs/${encodeURIComponent(uri)}`,
  );
  return data;
}

export async function fetchFacility(uri: string) {
  const { data } = await api.get<OntologyEntityDetail>(
    `/facilities/${encodeURIComponent(uri)}`,
  );
  return data;
}

export interface ReplanningProposal {
  proposalNo: string;
  status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXPIRED";
  triggerEvent: { eventType: string; currentValue?: unknown };
  impacts: Array<{ level: string; affectedItems: any[]; reasons: string[] }>;
  preservedHistory: any[];
  removedItems: any[];
  proposedNewItems: any[];
  proposedFutureSteps: any[];
  explanation: string;
}

export async function observeRuntime(payload: {
  regionId?: string;
  previousContext?: any;
  currentContext?: any;
  itinerary?: any;
  events?: any[];
  previousContextNo?: string;
  currentContextNo?: string;
  itineraryNo?: string;
}) {
  const { data } = await api.post("/runtime-replanning/observe", payload);
  return data as {
    events: any[];
    impacts: any[];
    replanningRecommended: boolean;
    proposedRevision: ReplanningProposal | null;
    suppressed?: boolean;
  };
}

export async function approveReplanning(proposalNo: string) {
  const { data } = await api.post(`/runtime-replanning/${proposalNo}/approve`);
  return data;
}

export async function rejectReplanning(proposalNo: string) {
  const { data } = await api.post(`/runtime-replanning/${proposalNo}/reject`);
  return data;
}

export interface LiveRuntimeResponse {
  context: any;
  metadata: {
    regionId?: string;
    observedAt: string;
    source: "OPEN_METEO" | "UNAVAILABLE";
    status: "LIVE" | "STALE" | "UNAVAILABLE";
    stale: boolean;
    location: {
      latitude: number;
      longitude: number;
      timezone: string;
      sourceId?: string;
    } | null;
  };
}

export async function fetchLiveRuntimeContext(
  regionId: string,
  contextNo?: string,
) {
  const { data } = await api.get<LiveRuntimeResponse>("/runtime-context/live", {
    params: { regionId, ...(contextNo ? { contextNo } : {}) },
  });
  return data;
}

export type SafetyAlertProviderStatus =
  | "READY"
  | "NOT_CONFIGURED"
  | "UNAVAILABLE";

export interface SafetyAlert {
  id: string;
  regionId: string;
  alertType: string;
  title: string;
  severity: "INFO" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  issuedAt: string;
  effectiveFrom?: string;
  effectiveUntil?: string;
  source: "KMA" | "MOIS" | "OTHER_OFFICIAL";
  sourceName: string;
  sourceUrl?: string;
  rawRegionName?: string;
}

export interface SafetyAlertResponse {
  status: SafetyAlertProviderStatus;
  source: "KMA";
  checkedAt: string;
  alerts: SafetyAlert[];
}

export async function fetchSafetyAlerts(regionId: string) {
  const { data } = await api.get<SafetyAlertResponse>(
    "/runtime-context/safety",
    { params: { regionId } },
  );
  return data;
}
export async function hydrateRuntimeLocation(
  context: any,
  location: any,
  regionId: string,
) {
  const { data } = await api.post<LiveRuntimeResponse>(
    "/runtime-context/hydrate",
    { regionId, context: { ...context, regionId }, location },
  );
  return data;
}
export async function fetchAnonymousTrip(
  anonymousTripId: string,
  regionId: string,
  deletionToken?: string,
) {
  const { data } = await api.get(
    `/trips/anonymous/${encodeURIComponent(anonymousTripId)}`,
    { params: { regionId }, headers: deletionToken ? { "x-trip-owner-token": deletionToken } : undefined },
  );
  return data;
}
export async function syncAnonymousTrip(payload: any) {
  const { data } = await api.post("/trips/anonymous/sync", payload, { headers: payload.deletionToken ? { "x-trip-owner-token": payload.deletionToken } : undefined });
  return data;
}
export async function deleteAnonymousTrip(anonymousTripId:string,regionId:string,deletionToken:string){
  const {data}=await api.delete(`/trips/anonymous/${encodeURIComponent(anonymousTripId)}`,{params:{regionId},headers:{"x-trip-owner-token":deletionToken}});return data;
}

export interface PublicPartner {
  partnerId: string;
  canonicalEntityId: string;
  regionId: string;
  partnerSlug: string;
  displayName: string;
  category?: string;
  address?: string;
  phone?: string;
  description?: string;
  representativeImageUrl?: string;
  status: string;
  qrStatus: string;
  verificationStatus: string;
}
export interface TourismResidentCardBridge {
  regionId: string;
  regionName: string;
  providerName: string;
  officialUrl: string;
  officialBenefitLabel: string;
  localBenefitLabel: string;
  privacyNotice: string;
  quizzes: Array<{
    quizId: string;
    question: string;
    choices: string[];
    correctChoice: string;
    successMessage: string;
    sourceLabel: string;
  }>;
}
export async function fetchTourismResidentCard(regionId: string) {
  const { data } = await api.get<TourismResidentCardBridge>(
    `/regions/${encodeURIComponent(regionId)}/tourism-resident-card`,
  );
  return data;
}
export interface TourismQuizCoupon {
  couponCode: string;
  regionId: string;
  status: 'ISSUED' | 'REDEEMED' | 'EXPIRED';
  issuedAt: string;
  expiresAt: string;
  redeemedAt?: string;
  qrUrl: string;
}
export async function issueTourismQuizCoupon(payload: {
  regionId: string;
  anonymousTripId: string;
  answers: Array<{ quizId: string; choice: string }>;
}) {
  const { data } = await api.post<TourismQuizCoupon>('/partners/quiz-coupons', payload);
  return data;
}
export async function fetchTourismQuizCoupon(code: string) {
  const { data } = await api.get<TourismQuizCoupon>(
    `/partners/quiz-coupons/${encodeURIComponent(code)}`,
  );
  return data;
}
export async function redeemTourismQuizCoupon(slug: string, code: string, key: string) {
  const { data } = await api.patch<TourismQuizCoupon>(
    `/partners/${encodeURIComponent(slug)}/quiz-coupons/${encodeURIComponent(code)}`,
    {},
    { headers: { 'x-partner-key': key } },
  );
  return data;
}
export async function fetchPublicPartner(slug: string) {
  const { data } = await api.get<PublicPartner>(
    `/partners/public/${encodeURIComponent(slug)}`,
  );
  return data;
}
export async function recordPartnerEntry(
  slug: string,
  payload: { anonymousTripId: string; regionId: string },
) {
  const { data } = await api.post(
    `/partners/public/${encodeURIComponent(slug)}/entries`,
    payload,
  );
  return data;
}
export async function confirmQrVisit(
  slug: string,
  payload: { anonymousTripId: string; regionId: string },
) {
  const { data } = await api.post(
    `/partners/public/${encodeURIComponent(slug)}/visits`,
    payload,
  );
  return data;
}
export async function selectPartnerConnection(
  sourceSlug: string,
  targetSlug: string,
  payload: { anonymousTripId: string; regionId: string },
) {
  const { data } = await api.post(
    `/partners/public/${encodeURIComponent(sourceSlug)}/connections/${encodeURIComponent(targetSlug)}`,
    payload,
  );
  return data;
}
export async function requestBenefitUse(
  benefitId: string,
  payload: {
    anonymousTripId: string;
    regionId: string;
    idempotencyKey: string;
  },
) {
  const { data } = await api.post(
    `/partners/benefits/${encodeURIComponent(benefitId)}/redemptions`,
    payload,
  );
  return data;
}
export async function applyForPartnership(payload: any) {
  const { data } = await api.post("/partners/applications", payload);
  return data;
}
export async function fetchPartnerMetrics(slug: string, key: string) {
  const { data } = await api.get(
    `/partners/${encodeURIComponent(slug)}/metrics`,
    { headers: { "x-partner-key": key } },
  );
  return data;
}
export async function confirmBenefitUse(
  slug: string,
  redemptionId: string,
  key: string,
  decision: "CONFIRM" | "DECLINE",
) {
  const { data } = await api.patch(
    `/partners/${encodeURIComponent(slug)}/redemptions/${encodeURIComponent(redemptionId)}`,
    { decision },
    { headers: { "x-partner-key": key } },
  );
  return data;
}
export async function createPartnerBenefit(
  slug: string,
  key: string,
  payload: any,
) {
  const { data } = await api.post(
    `/partners/${encodeURIComponent(slug)}/benefits`,
    payload,
    { headers: { "x-partner-key": key } },
  );
  return data;
}
export async function recordPartnerRecommendations(payload: {
  regionId: string;
  anonymousTripId: string;
  entityIds: string[];
}) {
  const { data } = await api.post("/partners/recommendations", payload);
  return data;
}
export async function downloadPartnerTestQr(
  slug: string,
  key: string,
  kind: "go" | "visit",
  format: "svg" | "png",
) {
  const response = await api.get(`/partners/${encodeURIComponent(slug)}/qr`, {
    params: { kind, format, test: true },
    headers: { "x-partner-key": key },
    responseType: "blob",
  });
  return {
    blob: response.data as Blob,
    filename: `${slug}-${kind}-test.${format}`,
  };
}

export async function downloadPartnerPrintQr(
  slug: string,
  key: string,
  kind: "go" | "visit",
  format: "svg" | "png",
) {
  const response = await api.get(`/partners/${encodeURIComponent(slug)}/qr`, {
    params: { kind, format, test: false },
    headers: { "x-partner-key": key },
    responseType: "blob",
  });
  return {
    blob: response.data as Blob,
    filename: `${slug}-${kind}-print.${format}`,
  };
}
export async function fetchRegionalHome(regionId:string){const{data}=await api.get(`/regional-home/${encodeURIComponent(regionId)}`);return data}
export async function fetchRegionalSpotlights(regionId:string,token:string){const{data}=await api.get('/admin/regional-spotlights',{params:{regionId},headers:{'x-admin-token':token}});return data}
export async function createRegionalSpotlight(payload:any,token:string){const{data}=await api.post('/admin/regional-spotlights',payload,{headers:{'x-admin-token':token}});return data}
export async function updateRegionalSpotlight(id:string,payload:any,token:string){const{data}=await api.patch(`/admin/regional-spotlights/${encodeURIComponent(id)}`,payload,{headers:{'x-admin-token':token}});return data}
export async function transitionRegionalSpotlight(id:string,action:'publish'|'end',token:string){const{data}=await api.post(`/admin/regional-spotlights/${encodeURIComponent(id)}/${action}`,{},{headers:{'x-admin-token':token}});return data}
