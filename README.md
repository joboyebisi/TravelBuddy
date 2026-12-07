<div align="center">

# Travel Buddy

**Find your train. Then discover what’s around you.**

A destination-first London Underground guide and audio storyteller for Snap SPECS.

[Watch the demo](devpost/media/travel-buddy-demo.mp4) · [Try the Lens](#try-it-in-lens-studio) · [Design brief](devpost/design-brief.md) · [Demo narration](devpost/demo-script.md)

<img src="devpost/media/03-platform.png" alt="Travel Buddy shows Platform 2, the Piccadilly westbound sign to follow, and Holborn as the stop." width="400">

</div>

## From station signs to city stories

You’re at Russell Square and want to see the British Museum. Say where you’re going or choose it by hand. Travel Buddy shows which platform to head for, which destination to look for on the train display, and where to get off. Once you arrive, the Great Court opens as a narrated time window.

| From Russell Square to | Piccadilly direction | Platform | Story |
| --- | --- | --- | --- |
| Holborn / British Museum | Westbound | **2** | British Museum Great Court |
| King’s Cross St Pancras | Eastbound | **1** | King’s Cross mainline station |

Rayners Lane and Cockfosters can appear as train destinations. The Lens displays them as **Train towards…** and shows your stop separately. If a live prediction is stale, missing, or disagrees with the platform, the Lens directs you to a station display or staff.

## Try it in Lens Studio

1. Open [`travel-buddy.esproj`](travel-buddy.esproj) in Lens Studio 5.25.1 or a compatible newer version. Run the SPECS 27 Interactive Preview.
2. Choose **Try voice · Preview**, then **Go via Holborn**. The first control supplies a labelled sample transcript. You can also select a destination directly.
3. Pinch **Following the signs**, **At the platform**, and **I’m on board** as you rehearse the steps. Try **Station story** while waiting or **Get help** and **Resume** to verify that the Lens remembers your place.
4. Confirm Holborn and the museum entrance to open the narrated story. **Look closer** plays the second chapter.

## How it works

```mermaid
flowchart LR
  input["Voice or hand selection"] --> route["Confirm destination"]
  tfl["TfL arrival predictions"] --> board["Line, direction and platform"]
  route --> board --> signs["Station sign cues"] --> arrive["Confirm arrival"] --> story["Narrated time window"]
```

- **InteractionKit and UIKit** provide the pinch controls. **Navigation Kit** drives spatial waypoint guidance in the landmark tour. The platform pilot rehearses sign-following with two labelled Preview arrows.
- **Snap ASR** handles explicit speech input on SPECS. A local resolver chooses from supported destinations and asks for confirmation. TfL requests use the public station identifier.
- **Stories** use bundled audio, sourced captions, and original 3D exhibits. An optional Gemini follow-up requires an authorized local setup and has an offline fallback.

## Verification

```sh
node --test Assets/TravelBuddy/Tests/*.test.mjs
```

The build passed Lens Studio compilation, 21 Node tests, and four LEAF Preview scenarios covering travel, the landmark tour, safety, and narration. Run the LEAF scenarios from the Lens Studio LEAF panel. On physical SPECS, live speech needs testing in station noise, and location-locked platform directions need a surveyed route and validated on-site tracking.

**Project notes** · [Implementation and device checks](Assets/TravelBuddy/IMPLEMENTATION.md) · [Product requirements](Assets/TravelBuddy/PRODUCT_REQUIREMENTS.md)

**Sources** · [TfL Russell Square](https://tfl.gov.uk/tube/stop/940GZZLURSQ/) · [Historic England](https://historicengland.org.uk/listing/the-list/list-entry/1401730/) · [British Museum](https://www.britishmuseum.org/visit) · [Network Rail](https://www.networkrail.co.uk/who-we-are/our-history/iconic-infrastructure/the-history-of-london-kings-cross-station/)
