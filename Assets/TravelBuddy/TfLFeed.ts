export const piccadillyStations = ["940GZZLUKSX", "940GZZLURSQ", "940GZZLUHBN"] as const;
export type StationId = typeof piccadillyStations[number];

export interface Arrival {
  readonly destination: string;
  readonly platform: string;
  readonly expectedAt: number;
}

export const russellSquareWestboundPlatform = "2";
export const visitorRoutes = {
  holborn: {stop: "Holborn", platform: russellSquareWestboundPlatform, direction: "westbound", story: 2},
  kingsCross: {stop: "King’s Cross St Pancras", platform: "1", direction: "eastbound", story: 0},
} as const;
export type VisitorDestination = keyof typeof visitorRoutes;

export function destinationFromSpeech(text: string): VisitorDestination | undefined {
  const words = text.toLowerCase().replace(/[’']/g, "").replace(/[^a-z]+/g, " ");
  const west = /\b(holborn|british museum)\b/.test(words);
  const east = /\b(kings cross|king cross|st pancras|saint pancras)\b/.test(words);
  return west === east ? undefined : west ? "holborn" : "kingsCross";
}

// Recognized westbound destinations at or beyond Holborn on the Piccadilly line.
const museumTrainDestinations = [
  "holborn", "covent garden", "leicester square", "piccadilly circus", "green park",
  "hyde park corner", "knightsbridge", "south kensington", "gloucester road", "earl's court",
  "barons court", "hammersmith", "turnham green", "acton town", "south ealing", "northfields",
  "boston manor", "hounslow", "hatton cross", "heathrow", "rayners lane", "uxbridge",
];

/** Russell Square to Holborn is one westbound stop on the pilot route. */
export function nextMuseumTrain(arrivals: readonly Arrival[], now: number): Arrival | undefined {
  return arrivals.find(arrival => {
    if (arrival.expectedAt < now || !/\bwestbound\b/i.test(arrival.platform)) return false;
    const destination = arrival.destination.toLowerCase().replace(/’/g, "'");
    return museumTrainDestinations.some(name => destination === name || destination.startsWith(name + " "));
  });
}

export function museumBoardingCue(reading: FeedReading<Arrival[]> | undefined, now: number,
  destination: VisitorDestination = "holborn"): string {
  const route = visitorRoutes[destination];
  const rows = isFresh(reading, now, 45000) ? reading.value : [];
  const train = destination === "holborn" ? nextMuseumTrain(rows, now) : rows.find(row =>
    row.expectedAt >= now && /\beastbound\b/i.test(row.platform) &&
    /^(king.?s cross|caledonian road|holloway road|arsenal|finsbury park|manor house|turnpike lane|wood green|bounds green|arnos grove|southgate|oakwood|cockfosters)\b/i.test(row.destination));
  if (!train) return "No live match · Check the platform display";
  const platform = train.platform.match(/\bplatform\s+(\w+)$/i)?.[1];
  if (platform !== route.platform) return "Check platform and train with station staff";
  return "Train towards " + train.destination + "\n" + arrivalCountdown(train, now) + " · TfL live";
}

export function arrivalCountdown(arrival: Arrival, now: number): string {
  const minutes = Math.ceil((arrival.expectedAt - now) / 60000);
  return minutes <= 0 ? "Due" : minutes + " min";
}

function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" ? value as Record<string, unknown> : null;
}

function label(value: unknown, limit: number): string {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, limit) : "";
}

export function parseLineStatus(payload: unknown): string {
  if (!Array.isArray(payload)) throw new Error("Invalid TfL line response");
  const line = payload.map(record).find(item => item?.id === "piccadilly");
  if (!Array.isArray(line?.lineStatuses)) throw new Error("Missing TfL line status");
  const statuses = line.lineStatuses.map(record)
    .map(item => label(item?.statusSeverityDescription, 42)).filter(Boolean);
  if (!statuses.length) throw new Error("Empty TfL line status");
  const unique = Array.from(new Set(statuses));
  return (unique.find(status => status.toLowerCase() !== "good service") ?? unique[0]) +
    (unique.length > 1 ? " +" : "");
}

export function parseArrivals(payload: unknown, station: StationId, now: number): Arrival[] {
  if (!Array.isArray(payload)) throw new Error("Invalid TfL arrival response");
  return payload.flatMap((value) => {
    const item = record(value);
    if (item?.lineId !== "piccadilly" || item.naptanId !== station) return [];
    const expectedAt = typeof item.expectedArrival === "string" ? Date.parse(item.expectedArrival) : NaN;
    const destination = label(item.destinationName || item.towards, 100)
      .replace(/\s+Underground Station$/i, "").slice(0, 32);
    if (!destination || !Number.isFinite(expectedAt) || expectedAt < now - 15000) return [];
    return [{destination, platform: label(item.platformName, 24), expectedAt}];
  }).sort((a, b) => a.expectedAt - b.expectedAt);
}

export function arrivalLines(arrivals: readonly Arrival[], now: number): string[] {
  const byPlatform = new Map<string, Arrival>();
  for (const arrival of arrivals) {
    if (arrival.expectedAt < now - 15000) continue;
    const key = arrival.platform || arrival.destination;
    if (!byPlatform.has(key)) byPlatform.set(key, arrival);
  }
  return Array.from(byPlatform.values()).slice(0, 2).map((arrival) => {
    const platform = arrival.platform.match(/platform\s+\w+$/i)?.[0];
    return arrival.destination + " · " + arrivalCountdown(arrival, now) +
      (platform ? " · " + platform : "");
  });
}

export interface FeedReading<T> {
  readonly value: T;
  readonly fetchedAt: number;
}

export function isFresh<T>(reading: FeedReading<T> | undefined, now: number, limitMs: number): reading is FeedReading<T> {
  return !!reading && now >= reading.fetchedAt && now - reading.fetchedAt < limitMs;
}
