# Travel Buddy — Find Your Train, Then Find the Story

**Tagline** · A voice-led London Underground guide for SPECS, with live platform cues and a narrated story when you arrive.

## Project description

When you’re visiting London, you may know where you want to go but have no idea which name to look for on the train display. Travel Buddy turns a destination like “the British Museum” into a sequence you can follow at a glance. It confirms where you want to go, shows the Piccadilly line direction and platform, and checks live TfL predictions for a train that serves your stop. Then it guides you through boarding and getting off. When you reach your destination, a narrated time window reveals the history of what’s in front of you.

The pilot starts at Russell Square. It supports Holborn for the British Museum and King’s Cross St Pancras for the mainline station. You can open a short story about Russell Square’s red tiles while waiting. An accessible Help control pauses the trip and restores the same step when you’re ready to resume.

The biggest design lesson was how much ambiguity fits into a single sign. “Rayners Lane” may be what you see on the train, while Holborn is your stop and Piccadilly is the line. Separating those three pieces of information made the experience clearer. We also learned to ask for confirmation after speech and keep history optional until the traveller has time to look around.

## Main technology requirement

The Devpost Learn planning workflow produced [`design-brief.md`](design-brief.md). Codex used CLAD and the Lens Studio MCP to iterate on the saved Lens, drive Preview interactions, inspect the result, and run LEAF scenarios. Lens Studio, InteractionKit and UIKit drive spatial controls and story surfaces. Navigation Kit supports the landmark tour’s waypoints. The Lens uses Snap ASR for destination speech on SPECS and filters the TfL feed using the confirmed destination. Preview rehearses speech and the platform cues with labelled stand-ins.

**Built with** · Lens Studio, CLAD, SPECS, TypeScript, InteractionKit, UIKit, Navigation Kit, Snap ASR, TfL Unified API, LEAF, Codex.

**Repository** · https://github.com/joboyebisi/TravelBuddy

**Demo video** · [Narrated demo MP4](media/travel-buddy-demo.mp4), 2 minutes 51 seconds. It includes a sampled capture of the live Lens Studio Preview interaction, close-up Preview shots, and paced synthetic British narration. Public YouTube URL pending.

## Evidence and checks

The Lens compiled and ran in SPECS Preview. The checks include 21 Node tests and four LEAF scenarios. The demo shows the destination confirmation, platform, predicted train, sign cues, station story, ride, and destination story. Physical SPECS speech in station noise and surveyed indoor arrows are future verification work.

## Entrant responses required

The entrant must confirm eligibility, submitter type, country of residence, and the personal learning and feedback answers in the form. For the build-feedback fields, one concrete example is that a Preview pinch initially reached two consecutive controls. Separating the speech and confirmation targets and adding a short review interval fixed the behaviour. The official event requires a public YouTube video under three minutes featuring a screen recording of Lens Studio Preview.

[Official event and rules](https://learn-specs.devpost.com/rules)
