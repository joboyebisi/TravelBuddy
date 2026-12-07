import {DefaultLeafInteractor} from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor";
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario";
import {expect} from "Leaf.lspkg/Utils/common/Expect";
import {sleep} from "Leaf.lspkg/Utils/common/Utils";
import {press, text} from "./TravelBuddyScenarios";

@component
export class MuseumJourneyScenario extends Scenario {
  async run(): Promise<void> {
    const interactor = new DefaultLeafInteractor();
    await sleep(1000);
    expect(text("Journey heading")).toBe("Where are you going?");
    await press(interactor, "Choose Kings Cross");
    expect(text("Journey heading")).toBe("Platform 1");
    expect(text("Journey details").includes("eastbound")).toBe(true);
    await press(interactor, "Museum options");
    await press(interactor, "Speak destination");
    expect(text("Journey details").includes("Preview heard:")).toBe(true);
    await sleep(900);
    await press(interactor, "Confirm destination");
    expect(text("Journey heading")).toBe("Platform 2");
    expect(text("Journey details").includes("Piccadilly westbound")).toBe(true);
    await press(interactor, "Get help");
    await press(interactor, "Resume");
    expect(text("Journey heading")).toBe("Platform 2");
    await press(interactor, "London map");
    const progress = text("Itinerary progress");
    await press(interactor, "London map");
    await press(interactor, "Plan museum visit");
    expect(text("Journey heading")).toBe("British Museum");
    await press(interactor, "Step-free information");
    expect(text("Journey details").includes("unverified")).toBe(true);
    await press(interactor, "Walk to museum");
    expect(text("Journey heading")).toBe("Walk to the museum");
    expect(text("Journey details").includes("Great Russell Street")).toBe(true);
    await press(interactor, "Museum options");
    await press(interactor, "Museum options");
    await press(interactor, "Tube to museum");
    expect(text("Journey heading")).toBe("Platform 2");
    await press(interactor, "Advance museum journey");
    expect(text("Journey heading")).toBe("Find Platform 2");
    await press(interactor, "Advance museum journey");
    expect(text("Journey heading")).toBe("Board for Holborn");
    await press(interactor, "Station story");
    expect(text("Journey details").includes("Historic England")).toBe(true);
    await press(interactor, "Get help");
    await press(interactor, "Resume");
    expect(text("Journey heading")).toBe("The red-tiled station");
    await press(interactor, "Station story");
    expect(text("Journey heading")).toBe("Board for Holborn");
    await press(interactor, "Advance museum journey");
    expect(text("Journey heading")).toBe("Get off at Holborn");
    await press(interactor, "Get help");
    await press(interactor, "Resume");
    expect(text("Journey heading")).toBe("Get off at Holborn");
    await press(interactor, "Advance museum journey");
    expect(text("Journey heading")).toBe("Walk from Holborn");
    await press(interactor, "Advance museum journey");
    expect(text("Journey details").includes("Source: British Museum")).toBe(true);
    expect(text("Itinerary progress")).toBe(progress);
    await press(interactor, "Return to tour");
    await press(interactor, "London map");
    await press(interactor, "Plan museum visit");
    await press(interactor, "Explore museum virtually");
    await sleep(1900);
    expect(text("Journey heading")).toBe("British Museum");
    expect(text("Itinerary progress")).toBe(progress);
  }
}
