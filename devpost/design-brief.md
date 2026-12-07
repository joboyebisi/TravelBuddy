---
status: draft
---

# Design brief: Travel Buddy

## How the design evolved

The shipped pilot starts by asking for a destination at Russell Square. The traveller confirms a destination, checks a relevant live arrival, follows the platform sign cues, then unlocks the history at the end. The earlier landmark-first design below captures the starting brief. Its spatial waypoint and narrated time window are still available under **Explore places**.

## The one spatial moment

An urban explorer keeps their eyes up while following a waypoint, then looks toward a landmark and pinches to reveal one short historical story. They mark the stop visited and continue their walk.

## Why it belongs on glasses

- Uses: draws in the world and leaves your body free.
- The waypoint and landmark marker stay where the traveler looks for them. Large pinch targets let them act without holding a phone.

## Product or overlay

- Type: overlay for a walking itinerary and point-to-learn history.
- Real-world inputs: pedestrian route, device position and heading, and a landmark the traveler explicitly selects.
- Preview stand-ins: a fictional three-stop route. Pinch **Waypoint: simulate arrival**, then **Select demo landmark** for a short prewritten story credited to Network Rail. These controls represent location and recognition.

## Where things live

- Look forward at the next stop. The waypoint sits to the left and the landmark to the right.
- Spatial markers: fixed at the starting pose, 60 cm ahead, slightly below the panel center, 13–14 cm wide and 4 cm high (defaults inherited from the existing Preview).
- Journey panel: 60 cm in front of the camera (default), with brief story or route instructions above itinerary progress. **Get help** stays in the lower right, with a 12 × 4 cm target (default).

## Hands and input

- Pinch the waypoint, then the demo landmark, then **Mark visited**. **Back** returns to the preceding stop and **Restart** resets the completed route.
- Targets are big and highlight when aimed at.
- Pinch **Get help** to pause the route and choose **Immediate danger** or **Non-emergency**. **Help options** returns to the choices, and **Resume** returns to the journey.
- Preview input is standard pinch, including the mouse equivalent.

## When things show

- The waypoint is visible while approaching a stop. Arrival replaces it with the landmark. Selecting the landmark reveals the sourced story and visit action.
- Help hides the journey markers and itinerary. Resume restores the same step.
- Text directs the user's gaze left or right while the corresponding marker is active.

## Done criteria

1. Pinch the waypoint and see the demo landmark become available. The visit count stays the same.
2. Pinch the landmark and see the short story with its source. Mark the stop visited and see the count increase by one.
3. Finish all three stops, then restart and see the initial waypoint and progress.
4. Open help from the route or landmark stage. The marker hides, emergency guidance and non-emergency contacts are available, and Resume returns to the paused stage.
5. Switch urgency from help details without resuming the route.

## Out of scope

- Live pedestrian routing, GPS, camera recognition, voice, native phone handoff and persistent route state.

## Risks and open questions

- Physical Specs testing is needed for visibility outdoors, hand targeting, reading comfort, waypoint stability while walking and tracking recovery.
- This brief draws on the product requirements and the existing Preview build, with the additional help navigation included for review.

## London Preview update

Follow the real Piccadilly line order through King's Cross St Pancras, Russell Square and Holborn. Open the landmark's time window for an illustrated, sourced story, choose Look closer for a second chapter, and use Simulate Tube ride between stations. Tube movement, device location and landmark recognition remain explicit Preview stand-ins.

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.

## After the build: judge it
This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at?
   - Does it put something in my space, where it belongs?
   - Does it free my hands or let me keep my eyes up?
   - Would it be just as good on a phone? If so, what would make it need the glasses?
4. **Check comfort.**
   - Everything I need is in view while I do the task. Nothing sits at the edges, behind me, or stuck to my face.
   - Every control is within reach of someone standing there.
   - Text reads easily from where I stand. No dark UI disappearing.
   - Things show when needed and get out of the way.
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 3 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details are on the hackathon site: https://learn-specs.devpost.com/resources


