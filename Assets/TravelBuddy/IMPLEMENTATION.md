# Travel Buddy implementation

## London Preview

Travel Buddy uses three real Piccadilly line stations in order. King’s Cross St Pancras opens the King’s Cross mainline station exhibit, Russell Square opens the Brunswick Centre, and Holborn opens the British Museum’s Great Court. Tube rides, local waypoint distances and landmark selection are explicitly simulated. Use WASD and right-drag to move around the interactive station sets in Preview.

- NavigationKit 4 computes direction and distance from the tracked camera to the active scene marker. Mark visited advances the itinerary. Simulate Tube ride animates the transfer between station nodes.
- Each time window opens an original architectural diagram, sourced captions and spoken story. Look closer changes the diagram and plays a second chapter. Play story replays the current chapter. Get help stops audio and preserves the chapter or the transfer in progress.
- Safety guidance includes 999, rail and non-rail contacts and an editable draft for manual phone entry. The report and phone handoff have the same physical-device checks listed below.

## Verification

Lens Studio TypeScript compilation and SPECS 27 Preview startup passed. All 21 Node tests passed, including destination ambiguity, direction-specific predictions, and stale, expired and conflicting platform predictions. The platform and museum LEAF scenario covers destination selection, the speech stand-in and confirmation, sequential sign cues, exact-step safety resume with the station story open, virtual arrival and return to the saved tour. The regression scenarios cover the guided tour, safety and narration.

The opening stories are roughly 30–34 seconds and the follow-ups 19–20 seconds. The audio uses a synthesized voice with timed pauses. The audio component reported active playback in Preview. Listening quality and volume still need a physical Specs check.

## Live integrations and device testing

- **Specs** — test pinch reach, walking stability, field of view, daylight legibility, narration volume, and full report keyboard entry and review.
- **Live location** — add reviewed entrances and coordinates, foreground location and heading with accuracy gates, optional outdoor location anchors, and a map or list fallback. Use station-based guidance underground and verify outdoor-to-indoor handoffs separately.
- **Gemini** — an optional follow-up can use Snap Remote Service Gateway with a user-triggered question grounded in the selected landmark’s sources. Test with locally configured authorized credentials and keep the current offline story available.
- **Phone** — integrate and verify the native dialer and composer handoff, cancellation, and disconnected or low-signal fallback.

Sources: [Transport for London](https://tfl.gov.uk/tube/timetable/piccadilly?FromId=940GZZLUKSX&ToId=940GZZLUCGN), [Network Rail](https://www.networkrail.co.uk/who-we-are/our-history/iconic-infrastructure/the-history-of-london-kings-cross-station/), [Historic England](https://historicengland.org.uk/listing/the-list/list-entry/1246230), and the [British Museum](https://www.britishmuseum.org/sites/default/files/2020-07/18%20gallery%20activity%20GC%20%28east%29%20shapes.pdf).
## Station explorer and live voice

**Tube map** opens an original three-stop schematic. Choosing a station animates a virtual transfer and opens its time window. The detour holds a separate station and remembers the guided tour stage, chapter and transfer time. **Return to tour** restores those values. Virtual visits leave guided visit counts alone. Help is available in both modes.

**Ask Gemini** opens a single audio-response turn through Remote Service Gateway 4.0.0. It sends the selected landmark's notes, source attribution and suggested question. The request contains no microphone, camera or location data. The app closes the session on completion, cancel, map, chapter change, or Help, and falls back to the bundled story on setup or connection failure. The configured Live voice is Aoede. Lens Studio was signed out, so gateway setup, compilation and the credential-free fallback are verified. A live response still needs an authorized local token and an on-device listening check. Keep credentials outside the shared scene and repository.

The offline clips are Windows Hazel voice WAV files. The higher-quality fixed-story path is a recorded human narrator or reviewed, expressively synthesized WAV files generated before bundling. Live audio serves follow-ups, while fixed stories remain available underground.

For city-scale coverage, use TfL StopPoint IDs and source dates for the station catalogue, separate editorial station histories and exit-linked landmarks, and load current Journey and Line data from TfL only in live travel mode. Keep an original schematic and a station-list equivalent. Show service freshness and accessibility details with their sources. Outdoors use device location only after permission and when accuracy is adequate. Underground fall back to station names, line direction and exit instructions. Validate itinerary accessibility and station exits against official TfL information.


## Station environments

Lens Studio Preview uses the interactive Plane as a neutral base. StationEnvironments draws three original landmark sets inside the Lens. King's Cross has a brick clock tower and twin arches. Russell Square opens a Brunswick Centre-inspired precinct with stepped terraces and planted walkways. Holborn opens a columned British Museum forecourt. These are stylized 3D sets. WASD and right-drag change the viewpoint.

The source set remains visible during a virtual transfer. Arrival switches to the destination set, and Return to tour restores the original set. The environments run in Lens Studio Preview so physical Specs retain the wearer's surroundings. Visible Preview inspection verified all three sets and parallax when moving sideways. The journey LEAF scenario verified activation of the correct set, transfer and restoration.

## Voice-led Piccadilly pilot

The Lens opens with **Where are you going?** from the fixed origin of Russell Square. On Specs, **Say destination** starts a short, user-initiated Snap ASR session. A supported final result requires confirmation. An ambiguous or unsupported result leaves both destination buttons available. Preview uses **Try voice · Preview** to inject the example “Take me to the British Museum” without opening the microphone. TfL receives the public station ID. The Lens does not forward the transcript to TfL or Gemini.

| Visitor destination | Service | Platform | Story at arrival |
| --- | --- | --- | --- |
| British Museum or Holborn | Piccadilly westbound | 2 | British Museum’s Great Court |
| King’s Cross or St Pancras | Piccadilly eastbound | 1 | King’s Cross mainline station |

The boarding cue separates the line, the visitor’s stop, and the train’s displayed terminus. “Train towards Rayners Lane” can serve Holborn. Two manually confirmed sign cues rehearse platform finding, then boarding and getting off are confirmed separately. Preview arrows are panel cues. On hardware the Lens gives sign-based directions. Station story remains optional while waiting and Help preserves the step. [TfL Russell Square station](https://tfl.gov.uk/tube/stop/940GZZLURSQ/?firstNextDay=False) · [Snap ASR](https://www.developers.snap.com/spectacles/about-spectacles-features/apis/asr-module)

AreWeThereYet pairs decision-point waypoints with optional stories. Travel Buddy uses one instruction at a time and offers the history once navigation pauses or finishes. Snap’s Path Pioneer and Navigation Kit illustrate route playback and location-backed guidance. The ARCore sample illustrates the value of tracking against surveyed anchors. A physical station deployment would require a reviewed station-specific route, Custom Location Group tracking, and validated exit or entrance transitions. [AreWeThereYet](https://github.com/jayasrisng/arewethereyet) · [Snap samples](https://github.com/Snapchat/Spectacles-Sample) · [ARCore navigation example](https://github.com/morhenny/ar-navigation) · [Snap Navigation Kit](https://developers.snap.com/spectacles/spectacles-frameworks/spectacles-navigation-kit/getting-started) · [Snap design guidance](https://developers.snap.com/spectacles/best-practices/design-for-spectacles/design-best-practices)

## Live Piccadilly pilot

After choosing Holborn or the British Museum, the Lens shows **Platform 2**, with a two-stop schematic that draws in over the Preview station set. **Explore places** opens the King’s Cross landmark tour, and **Find platform** returns to destination selection. Follow the westbound signs and confirm the platform locally. **At the platform** opens the boarding view. The next stop is Holborn, followed by the museum entrance and its narrated time window.

Only a fresh, matching westbound prediction with Platform 2 displays a countdown. On a missing or stale prediction, check the platform display. A conflicting or missing platform in a matching prediction directs the visitor to staff. The static station platform is labelled guidance and the station display takes precedence. **Station story** opens a short Historic England story about Russell Square’s red tiles during the wait, with the boarding control and prediction still available. Help preserves the current step and the open story. Walking, accessibility guidance and the virtual journey remain under **Options**. [TfL station and platform information](https://tfl.gov.uk/tube/stop/940GZZLURSQ/?firstNextDay=False) · [Historic England listing](https://historicengland.org.uk/listing/the-list/list-entry/1401730/)

An indoor AR pilot requires a surveyed station route and validated localization at decision points. Check signage from the ticket hall and platform, offline behaviour, hand interaction in crowds and display readability on physical Specs. Verify step-free alternatives through TfL’s live guidance or station staff.

Open **Tube map → Plan museum visit** to start the Russell Square to British Museum pilot. The first screen offers a roughly seven-minute walk, a one-stop Tube trip via Holborn, or a virtual visit. The Tube option shows a fresh westbound prediction when available, then gives one instruction per screen. Confirm boarding and getting off yourself. The walking cue names the Great Russell Street entrance. On arrival, the museum time window opens. Help preserves the current step, and returning to the guided tour restores its progress.

Preview shows Russell Square while choosing, boarding and riding, then switches to Holborn when you confirm arrival there. The route starts at a fixed station. Step-free information links the visitor to TfL Go for a current route check. On Specs, verify legibility, pinch reach, network interruptions, platform and exit cues, and the outdoor approach during an actual trip. [British Museum visitor information](https://www.britishmuseum.org/visit) · [TfL Russell Square station](https://tfl.gov.uk/tube/stop/940GZZLURSQ/)

- Open Tube map to see TfL service status. Live arrivals opens a read-only board for the three stops. Selecting a station on the board does not take a virtual ride or change the saved tour step. The Lens sends public station identifiers to the TfL Unified API. It refreshes only while the map is visible, labels the retrieval age, expires old predictions, and keeps the virtual map available without a feed.
- On Specs, Visit here makes one location request for the King’s Cross area. The nearby check uses a 250 m radius and requires horizontal accuracy of 70 m or better. Position is used locally. A nearby result opens the story. With a calibrated Custom Location, a found tracking state puts the outline at the façade. Lost tracking returns it to the story panel. Help and the Tube map hide the overlay.
- The saved scene includes King’s Cross Custom Location with a disabled Located At component and an Align outline to façade after scan child. Import a King’s Cross scan from the Custom Locations Scanner and assign it to Located At. Set the child’s translation, rotation, and scale against the scan so the illustration fits the façade. Verify it from at least two positions, then force tracking loss and relocalization. Confirm device permissions for combined localization and Internet access. No scan asset or physical-device verification was available during implementation.
- Ask Gemini prefills a suggested question in the keyboard. The visitor can edit it and choose Send. Only this question and the selected landmark’s source notes go to Gemini. The Lens retains its offline story when signed out or disconnected. The editable request and authorized voice response still need local, signed-in testing.
- Live TfL line status and predictions appeared for King’s Cross and Russell Square. The Node suite covers rejection of expired predictions and trains whose direction or destination does not establish that they serve Holborn.

