import {DefaultLeafInteractor} from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor";
import {findInteractablesByName} from "Leaf.lspkg/Interactors/InteractableUtils";
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario";
import {expect} from "Leaf.lspkg/Utils/common/Expect";
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils";

import {press, text} from "./TravelBuddyScenarios";

@component
export class NarrationScenario extends Scenario {
  async run(): Promise<void> {
    const interactor = new DefaultLeafInteractor();
    await sleep(1000);
    await press(interactor, "London map");
    await press(interactor, "Preview waypoint");
    await press(interactor, "Demo landmark");
    const narration = findSceneObjectByName("Travel Buddy Guide")?.getComponent("Component.AudioComponent");
    if (!narration) throw new Error("Missing storytelling audio component");
    if (!narration.isPlaying()) throw new Error("Story audio did not start. Track duration " + narration.duration + ", control " + text("Story audio label"));
    expect(narration.duration).toBeGreaterThan(1);
    await press(interactor, "Story audio");
    expect(narration.isPlaying()).toBe(false);
    await press(interactor, "Story audio");
    if (!narration.isPlaying()) throw new Error("Story audio did not start. Track duration " + narration.duration + ", control " + text("Story audio label"));
    await press(interactor, "Get help");
    expect(narration.isPlaying()).toBe(false);
    await press(interactor, "Resume");
    expect(text("Story audio label")).toBe("Play story");
    await press(interactor, "Ask Gemini");
    expect(text("Exhibit question").includes("Play story works offline")).toBe(true);
    await press(interactor, "Story audio");
    expect(narration.isPlaying()).toBe(true);
  }
}
