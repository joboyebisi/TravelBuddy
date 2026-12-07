import {DefaultLeafInteractor} from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor";
import {findInteractablesByName} from "Leaf.lspkg/Interactors/InteractableUtils";
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario";
import {expect} from "Leaf.lspkg/Utils/common/Expect";
import {sleep} from "Leaf.lspkg/Utils/common/Utils";
import {press, text} from "./TravelBuddyScenarios";

@component
export class SafetyScenario extends Scenario {
  async run(): Promise<void> {
    const interactor = new DefaultLeafInteractor();
    await sleep(1000);
    await press(interactor, "London map");
    const progress = text("Itinerary progress");
    await press(interactor, "Get help");
    expect(findInteractablesByName("Preview waypoint", undefined, true).length).toBe(0);
    await press(interactor, "Immediate danger");
    expect(text("Journey heading")).toBe("Call 999 now");
    expect(findInteractablesByName("Start report", undefined, true).length).toBe(0);
    await press(interactor, "Help options");
    await press(interactor, "Non-emergency");
    await press(interactor, "Outside rail");
    expect(text("Journey details").includes("101")).toBe(true);
    expect(findInteractablesByName("Start report", undefined, true).length).toBe(0);
    await press(interactor, "Resume");

    await press(interactor, "Preview waypoint");
    await press(interactor, "Get help");
    expect(findInteractablesByName("Demo landmark", undefined, true).length).toBe(0);
    await press(interactor, "Non-emergency");
    await press(interactor, "On rail");
    expect(text("Journey details").includes("61016")).toBe(true);
    await press(interactor, "Start report");
    await press(interactor, "Next report field");
    expect(text("Journey details").includes("Enter this detail")).toBe(true);
    await press(interactor, "Immediate danger");
    expect(text("Journey heading")).toBe("Call 999 now");
    await press(interactor, "Resume");
    await press(interactor, "Demo landmark");
    const story = text("Journey details");
    await press(interactor, "Get help");
    expect(findInteractablesByName("Mark visited", undefined, true).length).toBe(0);
    await press(interactor, "Resume");
    expect(text("Journey details")).toBe(story);
    expect(text("Itinerary progress")).toBe(progress);
    await press(interactor, "Mark visited");
  }
}
