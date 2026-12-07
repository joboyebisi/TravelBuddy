/** Offline itinerary state. Independent of Lens components and device services. */
export interface Stop {
  readonly id: string;
  readonly title: string;
  readonly description: string;
}

export interface TripSnapshot {
  readonly stops: ReadonlyArray<Stop>;
  readonly currentIndex: number;
  readonly totalStops: number;
  readonly remainingStops: number;
  readonly completed: boolean;
}

export class Trip {
  private readonly stops: Stop[];
  private index = 0;

  constructor(stops: ReadonlyArray<Stop>) {
    if (!Array.isArray(stops)) throw new Error("Stops must be provided as an array.");
    if (stops.length === 0) throw new Error("A trip needs at least one stop.");
    const ids = new Set<string>();
    this.stops = stops.map(stop => {
      if (!stop || typeof stop.id !== "string" || typeof stop.title !== "string" ||
          typeof stop.description !== "string") {
        throw new Error("Every stop needs string id, title and description values.");
      }
      if (!stop.id.trim() || !stop.title.trim()) {
        throw new Error("Every stop needs an id and title.");
      }
      if (ids.has(stop.id)) throw new Error("Stop ids must be unique.");
      ids.add(stop.id);
      return {id: stop.id, title: stop.title, description: stop.description};
    });
  }

  get current(): Stop | undefined {
    const stop = this.stops[this.index];
    return stop ? {...stop} : undefined;
  }

  /** Explicit user action only: reaching a real location is not inferred. */
  advance(): TripSnapshot {
    if (this.index < this.stops.length) this.index++;
    return this.snapshot();
  }

  previous(): TripSnapshot {
    this.index = Math.max(0, this.index - 1);
    return this.snapshot();
  }

  restart(): TripSnapshot {
    this.index = 0;
    return this.snapshot();
  }

  snapshot(): TripSnapshot {
    return {
      stops: this.stops.map(stop => ({...stop})),
      currentIndex: this.index,
      totalStops: this.stops.length,
      remainingStops: Math.max(0, this.stops.length - this.index),
      completed: this.index === this.stops.length,
    };
  }
}

/** A place card shared by the guide and its route itinerary. */
export interface Place extends Stop {
  readonly category: string;
  readonly guideText: string;
  readonly lookFor: string;
}

export type ItineraryStatus = "visited" | "current" | "planned";

export interface ItineraryPlace {
  readonly place: Place;
  readonly status: ItineraryStatus;
}

export interface PlaceGuideSnapshot {
  readonly currentPlace: Place | undefined;
  readonly itinerary: ReadonlyArray<ItineraryPlace>;
  readonly currentIndex: number;
  readonly totalPlaces: number;
  readonly visitedPlaces: number;
  readonly remainingPlaces: number;
  readonly completed: boolean;
}

/**
 * Offline-first place guide and itinerary. The visitor confirms each place
 * manually; no location, landmark recognition or route tracking is inferred.
 */
export class PlaceGuide {
  private readonly places: Place[];
  private readonly trip: Trip;

  constructor(places: ReadonlyArray<Place>) {
    if (!Array.isArray(places)) throw new Error("Places must be provided as an array.");
    if (places.length === 0) throw new Error("A place guide needs at least one place.");

    this.places = places.map(place => {
      if (!place || typeof place.category !== "string" ||
          typeof place.guideText !== "string" || typeof place.lookFor !== "string") {
        throw new Error("Every place needs string category, guideText and lookFor values.");
      }
      if (!place.category.trim() || !place.guideText.trim() || !place.lookFor.trim()) {
        throw new Error("Every place needs a category, guide text and feature to look for.");
      }
      return {
        id: place.id,
        title: place.title,
        description: place.description,
        category: place.category,
        guideText: place.guideText,
        lookFor: place.lookFor,
      };
    });

    this.trip = new Trip(this.places.map(({id, title, description}) => ({id, title, description})));
  }

  /** Mark the current place as found and move to the next route stop. */
  markFound(): PlaceGuideSnapshot {
    this.trip.advance();
    return this.snapshot();
  }

  previous(): PlaceGuideSnapshot {
    this.trip.previous();
    return this.snapshot();
  }

  restart(): PlaceGuideSnapshot {
    this.trip.restart();
    return this.snapshot();
  }

  snapshot(): PlaceGuideSnapshot {
    const route = this.trip.snapshot();
    const currentPlace = this.places[route.currentIndex];
    return {
      currentPlace: currentPlace ? {...currentPlace} : undefined,
      itinerary: this.places.map((place, index) => ({
        place: {...place},
        status: index < route.currentIndex
          ? "visited"
          : index === route.currentIndex && !route.completed
            ? "current"
            : "planned",
      })),
      currentIndex: route.currentIndex,
      totalPlaces: route.totalStops,
      visitedPlaces: route.currentIndex,
      remainingPlaces: route.remainingStops,
      completed: route.completed,
    };
  }
}
