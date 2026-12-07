# Wayfinder AR — product requirements

**Status:** Draft for implementation  
**Product direction confirmed:** AR guide for places, followed by an integrated itinerary companion  
**Safety scope:** UK-first, with British Transport Police support for rail incidents

## Product summary

Wayfinder AR is a walking companion that helps a visitor choose places, learn about a landmark, and keep moving through an itinerary. On a supported phone, the native app owns route calculation, device permissions, voice input/output, safety contact actions and data persistence. Snap Camera Kit renders compatible Lens experiences. On Spectacles, a separate Lens uses Spectacles navigation capabilities and can coordinate with a paired phone app when a call or text action is needed.

The first release must remain useful when AI, location, the network or AR tracking is unavailable. AR directions are supplementary; the user must be able to continue with a normal map or written direction view.

## Architecture

```mermaid
flowchart TD
    Phone["iOS / Android app"] --> Host["Route, safety, AI and privacy services"]
    Phone --> CK["Camera Kit Lens renderer"]
    Specs["Spectacles Lens"] --> NK["Navigation Kit and World Query"]
    Specs --> Bridge["Spectacles Mobile Kit"]
    Bridge --> Phone
    Host --> Data["Routes, verified place facts and report drafts"]
```

The mobile and Spectacles experiences share product concepts and a backend contract, not an assumption that every Lens API is available on every runtime.

### Mobile app with Camera Kit

- The native iOS/Android app owns pedestrian routes, location and heading permissions, speech input/output, model/API calls, safety actions and persistence.
- Camera Kit is the Lens rendering layer. Pass route-step and place data using Lens launch data or the Camera Kit app/Lens communication APIs.
- Camera Kit's current compatibility table lists Location AR as supported on mobile, but lists Remote Service Module Lenses and Lens Studio speech recognition/VoiceML/text-to-speech as unsupported. Use native app services for conversational AI and speech on mobile; do not make mobile safety depend on a Spectacles Remote Service Gateway Lens.
- For street arrows, first prove that route bearings, device pose and Camera Kit's supported tracking can remain aligned on the target iOS and Android devices. Do not assume an external ARCore/ARKit geospatial anchor shares its coordinate frame with a Camera Kit Lens. If alignment quality drops, hide the world-locked arrows and keep the map/turn list available.

### Spectacles

- Use Spectacles Navigation Kit and its Outdoor Navigation Template for place-to-place navigation; the kit provides place selection, direction/distance and AR arrow patterns. It requires Lens Studio 5.10+ and Spectacles OS 5.62+ according to current Snap documentation. The project is Lens Studio 5.25.1; the Navigation Kit package and compatible device runtime still need to be checked in Lens Studio.
- Snap's current Navigation Kit guidance says indoor/outdoor transitions are not currently supported. A route that crosses between them must pause AR guidance and relocalize, or fall back to the map/list view.
- Use the World Query Module for Spectacles raycasts where possible. A raycast can identify a surface and position to anchor a card; it does not identify the building or prove a historical fact.
- Use a user-triggered still image plus optional location/bearing for point-to-learn. On Spectacles, Remote Service Gateway supports Gemini/OpenAI services, but requests that combine camera, microphone or precise location with network access need the applicable permission disclosure. Show the device's permission and capture indicators; avoid continuous vision for this feature.
- Spectacles Mobile Kit provides a bonded, authenticated, encrypted phone/Lens session. The Lens can request a safety action from its paired app; the phone app must validate the request and show the normal OS dialer or message composer. If the bridge is disconnected, show the number and non-digital fallback guidance in the Lens.

## Core product requirements

### P0 — place guide and itinerary

1. A visitor can browse a place, read a concise guide, and see one thing to look for.
2. The visitor can manually mark a place as found. The same route state updates the guide and itinerary, with clear visited/current/planned status.
3. Location-based arrival is opt-in and only used when the selected platform reports adequate location confidence. A manual confirmation is always available.
4. A route remains usable in a standard map/list mode if AR alignment, GPS or network quality is inadequate.

### P0 — safety companion

1. A persistent, large **Get help** entry point is available from the guide, itinerary and navigation views. It pauses AR arrows and reduces visual clutter when opened.
2. The first safety choice is deterministic: **Immediate danger** or **Non-emergency**. The AI does not classify urgency, delay escalation, or decide whether the user is safe.
3. Immediate danger presents **Call 999 now** as the primary action. On phone this opens the system dialer; the user initiates the call. On Spectacles the Lens asks the paired app to open the phone dialer, with a visible fallback to use the phone or a nearby help point. No automatic call is placed.
4. For a non-emergency rail or station issue, present British Transport Police text **61016** and call **0800 40 50 40**. Explain that 61016 is non-emergency, text charges may apply, and BTP cannot receive images/video through this service. Never present it as an emergency channel.
5. For a non-emergency issue outside the rail network in the UK, present local police **101**.
6. A report helper can collect what happened, where, when, and an optional train/service/direction. It creates an editable draft only. The app does not send a report, attach media, or claim it was received. The user reviews and sends it in their SMS app.
7. Do not attach a camera frame, transcript, precise location or identity to a safety report by default. Ask before collecting or sharing any of these; allow the user to omit fields.
8. If there is no signal on rail, tell the user to use the train emergency handle or platform help point for emergencies, or speak to staff/police. For non-emergencies, tell them to wait for signal before texting. Never show a false delivery state.
9. Keep a concise static emergency fallback available if the AI or network is unavailable. For speech/hearing accessibility, include links to current official options such as 999 BSL, textphone 18000 or the preregistered EmergencySMS service; do not imply that ordinary SMS to 999 will work without registration.

### P1 — conversational and point-to-learn AI

1. Push-to-talk is the first interaction; wake-word listening is not required for the MVP.
2. A user explicitly points/taps and requests identification before a still image is sent for recognition. Explain what data will be sent and to whom.
3. The recognition service combines the user's question and image with location context only when the user permits it. It returns candidate identity and confidence, not a definitive claim when evidence is ambiguous.
4. Historical stories are grounded in retrieved, attributable sources. Show the place/source and offer a short spoken summary. If the identity is uncertain, say so and ask the user to choose or retry.
5. Safety help takes priority over tourism AI. The safety path uses fixed, reviewed contacts and guidance; a model cannot invent phone numbers, send a report, place a call or overrule the emergency button.

### P1 — route resilience and walking safety

1. The native app requests only foreground location while navigation is active; do not request continuous background location for Camera Kit.
2. Recalculate after a confirmed off-route condition, but offer pause/cancel controls and do not obscure nearby hazards.
3. When crossing streets or the user is moving quickly, reduce or suppress overlays and voice prompts, and show a short "look up / watch traffic" reminder. This is a design safeguard, not a claim that the app detects every crossing.
4. If heading/location confidence is poor, stop placing arrows in the world and fall back to map/list guidance.

## Non-functional targets and validation

- Voice-to-voice response under 1.8 seconds, 60 FPS AR updates, 45+ minutes of continuous AR, and 1.5–3 metre route alignment are product targets from the proposal, not verified Snap or device guarantees. Measure them on target phones and Spectacles; never let these targets delay the safety contact flow.
- P2: cache route geometry and source-reviewed place summaries for low-signal use; always retain the normal map/list and emergency contact view.
- Ask for foreground camera, microphone and location permissions only when their feature needs them. Explain when a captured image or location leaves the device.
- Route accuracy, battery/thermal behaviour, voice latency and 60 FPS require physical-device profiling. Preview tests cannot establish these requirements.

## Safety interaction and responsibility

### Suggested flow

1. User taps **Get help** or says the supported explicit command.
2. Navigation visuals pause. A large screen offers **Immediate danger** and **Non-emergency**, plus a persistent emergency-call option.
3. If immediate danger is selected, show the 999 instruction and open the phone dialer only after the user taps **Call 999**. On Spectacles, send an allow-listed request to the paired app; the app presents the OS dialer. If the bridge fails, show **Use your phone now** and railway help-point guidance where relevant.
4. For non-emergency, ask whether the issue is on a train/station or elsewhere. Offer the reviewed official contact and a short structured draft. The user can edit, discard or continue to the OS message/call screen.
5. Return to the route only when the user explicitly chooses **Resume**.

### AI boundaries

- The assistant may help the user organize their own account into a report draft or provide a short, source-linked safety explanation.
- It must not act as an emergency operator, promise dispatch, promise confidentiality/anonymity, assess danger on the user's behalf, discourage calling 999, or recommend 61016 for an emergency.
- No AI response, login, camera recognition, location fix or network request may stand between the user and the 999 call action.
- Retain no safety audio, camera frames or report draft by default. Provide clear deletion and consent controls if later features introduce storage.

## Acceptance checks

- Immediate-danger selection shows 999 first and no AI/text-report action; one explicit tap opens the system dialer with 999.
- No app code uses a direct-call permission or sends SMS automatically.
- A rail report draft includes incident, location and time only after user entry/review; the user can edit before the system composer opens.
- BTP and local-police options are distinct; 61016 is labelled non-emergency and its signal, charge and no-media caveats are visible.
- A disconnected Spectacles-to-phone bridge, unavailable AI, denied location permission and no network each leave a usable manual safety action.
- Opening safety pauses or hides directional overlays; resuming navigation requires a deliberate user action.
- Verify on an iPhone, Android phone, Lens Studio Preview and Spectacles device. Preview proves only UI/state logic; actual call, SMS, GPS accuracy, camera alignment, thermal performance and hand comfort require device testing.

## Implementation status

- Implemented offline: place guide/itinerary shared progression and the UK contact-selection/report-draft model in `Trip.ts` and `SafetySupport.ts`.
- Not yet implemented: Lens/UI components, Camera Kit mobile wrapper, Spectacles Navigation Kit package integration, paired-phone action bridge, route services, AI service, verified destination content or native system intents.
- Current automated checks cover only TypeScript state modules under Node. They do not verify external calls/messages, police response, AR alignment, or live devices.

## Research sources

- [British Transport Police: 61016 text service](https://www.btp.police.uk/police-forces/british-transport-police/areas/campaigns/61016-text-service/)
- [British Transport Police: how to use 61016](https://www.btp.police.uk/police-forces/british-transport-police/areas/campaigns/How-to-use-our-text-number/)
- [Police.uk: how to report](https://www.police.uk/pu/contact-us/what-and-how-to-report/how-to-report/)
- [Snap: Camera Kit Lens Studio compatibility](https://developers.snap.com/camera-kit/ar-content/lens-studio-compatibility)
- [Snap: communicating between apps and Lenses](https://developers.snap.com/camera-kit/ar-content/guides/communicating-between-lenses-and-app)
- [Snap: Spectacles Navigation Kit](https://developers.snap.com/spectacles/spectacles-frameworks/spectacles-navigation-kit/getting-started)
- [Snap: Spectacles World Query Module](https://developers.snap.com/spectacles/about-spectacles-features/apis/world-query)
- [Snap: Remote Service Gateway](https://developers.snap.com/spectacles/about-spectacles-features/apis/remoteservice-gateway)
- [Snap: Transparent Permission](https://developers.snap.com/spectacles/permission-privacy/transparent-permission)
- [Snap: Spectacles Mobile Kit](https://developers.snap.com/spectacles/spectacles-frameworks/spectacles-mobile-kit/getting-started)
- [Apple: telephone links](https://developer.apple.com/library/archive/featuredarticles/iPhoneURLScheme_Reference/PhoneLinks/PhoneLinks.html)
- [Android: common intents](https://developer.android.com/guide/components/intents-common)
