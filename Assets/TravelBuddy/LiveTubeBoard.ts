import {arrivalCountdown, arrivalLines, Arrival, FeedReading, isFresh, museumBoardingCue, nextMuseumTrain, parseArrivals, parseLineStatus, piccadillyStations, StationId, VisitorDestination} from "./TfLFeed";

const baseUrl = "https://api.tfl.gov.uk";
const lineLifetime = 120000;
const arrivalLifetime = 45000;

/** Independent from the itinerary. Only public TfL station identifiers are sent. */
export class LiveTubeBoard {
  private internet: InternetModule | undefined;
  private line?: FeedReading<string>;
  private readonly arrivals = new Map<StationId, FeedReading<Arrival[]>>();
  private readonly pending = new Map<string, number>();
  private readonly lastRequest = new Map<string, number>();
  private readonly failed = new Set<string>();

  tick(station?: StationId): void {
    const now = Date.now();
    this.refresh("line", "/Line/piccadilly/Status", now, 45000, (payload, fetchedAt) => {
      this.line = {value: parseLineStatus(payload), fetchedAt};
    });
    if (!station) return;
    this.refresh(station, "/StopPoint/" + station + "/Arrivals", now, 30000, (payload, fetchedAt) => {
      this.arrivals.set(station, {value: parseArrivals(payload, station, fetchedAt), fetchedAt});
    });
  }

  status(): string {
    const now = Date.now();
    if (isFresh(this.line, now, lineLifetime)) {
      return "TfL · " + this.line.value + " · " + this.age(this.line.fetchedAt, now);
    }
    return this.pending.has("line") ? "TfL · checking service…" :
      this.line ? "TfL · service data stale" : "TfL · live service unavailable";
  }

  predictions(station: StationId): string {
    const now = Date.now();
    const reading = this.arrivals.get(station);
    if (isFresh(reading, now, arrivalLifetime)) {
      const lines = arrivalLines(reading.value, now);
      return [...(lines.length ? lines : ["No current Piccadilly predictions"]), "TfL · " + this.age(reading.fetchedAt, now)].join("\n");
    }
    if (this.pending.has(station)) return "Checking TfL predictions…";
    return reading ? "TfL predictions are stale." : "TfL predictions unavailable.";
  }

  museumTrain(destination: VisitorDestination): string {
    return museumBoardingCue(this.arrivals.get(piccadillyStations[1]), Date.now(), destination);
  }

  museumWait(): string {
    const now = Date.now();
    const reading = this.arrivals.get(piccadillyStations[1]);
    const train = isFresh(reading, now, arrivalLifetime) ? nextMuseumTrain(reading.value, now) : undefined;
    if (!train) return "Walk estimate · British Museum";
    const wait = arrivalCountdown(train, now);
    return "TfL predicts: " + (wait === "Due" ? "train due" : wait + " wait") + " + ride + walk";
  }

  private refresh(key: string, path: string, now: number, interval: number,
    accept: (payload: unknown, fetchedAt: number) => void): void {
    const startedAt = this.pending.get(key);
    if (startedAt !== undefined) {
      if (now - startedAt < 15000) return;
      this.pending.delete(key);
      this.failed.add(key);
    }
    if (now - (this.lastRequest.get(key) ?? 0) < (this.failed.has(key) ? 60000 : interval)) return;
    if (!global.deviceInfoSystem.isInternetAvailable()) return;
    this.lastRequest.set(key, now);
    this.pending.set(key, now);
    void this.fetch(path).then((payload) => {
      if (this.pending.get(key) !== now) return;
      accept(payload, Date.now());
      this.failed.delete(key);
    }).catch(() => {
      if (this.pending.get(key) === now) this.failed.add(key);
    }).finally(() => {
      if (this.pending.get(key) === now) this.pending.delete(key);
    });
  }

  private async fetch(path: string): Promise<unknown> {
    this.internet ??= require("LensStudio:InternetModule") as InternetModule;
    const response = await this.internet.fetch(baseUrl + path, {method: "GET", headers: {Accept: "application/json"}});
    if (response.status !== 200) throw new Error("TfL request failed");
    return response.json();
  }

  private age(fetchedAt: number, now: number): string {
    return Math.max(0, Math.floor((now - fetchedAt) / 1000)) + "s ago";
  }
}
