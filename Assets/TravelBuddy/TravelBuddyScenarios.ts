import {DefaultLeafInteractor} from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor";
import {findInteractablesByName} from "Leaf.lspkg/Interactors/InteractableUtils";
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario";
import {expect} from "Leaf.lspkg/Utils/common/Expect";
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils";

export function text(name: string): string {
  const component = findSceneObjectByName(name)?.getComponent("Component.Text");
  if (!component) throw new Error("Missing text: " + name);
  return component.text;
}

export async function press(interactor: DefaultLeafInteractor, name: string): Promise<void> {
  const target = findInteractablesByName(name, undefined, true)[0];
  if (!target) throw new Error("Missing enabled button: " + name);
  await interactor.trigger(target);
  await sleep(200);
}

@component
export class JourneyScenario extends Scenario {
  async run(): Promise<void> {
    const interactor = new DefaultLeafInteractor();
    const progress = "Itinerary progress";
    await sleep(1000);
    await press(interactor, "London map");
    const initial = text(progress);
    const initialCount = parseInt(initial, 10);
    const firstStop = text("Journey heading");
    const kingsCrossSet = findSceneObjectByName("King's Cross station set");
    const russellSquareSet = findSceneObjectByName("Russell Square station set");
    const holbornSet = findSceneObjectByName("Holborn station set");
    if (!kingsCrossSet || !russellSquareSet || !holbornSet) throw new Error("Missing Preview station sets");
    expect(kingsCrossSet.enabled).toBe(true);
    expect(russellSquareSet.enabled).toBe(false);
    expect(holbornSet.enabled).toBe(false);
    const firstGuidance = text("Preview navigation status");
    expect(firstGuidance.includes("m simulated")).toBe(true);
    expect(findInteractablesByName("Demo landmark", undefined, true).length).toBe(0);
    await press(interactor, "Preview waypoint");
    expect(text(progress)).toBe(initial);
    await press(interactor, "Demo landmark");
    expect(text("Journey details").includes("Source: Network Rail")).toBe(true);
    const firstChapter = text("Journey heading");
    await press(interactor, "Story follow-up");
    expect(text("Journey heading")).toBe("From brick to glass");
    await press(interactor, "London map");
    expect(text("Journey heading")).toBe("Explore London");
    expect(text("TfL live status").includes("TfL")).toBe(true);
    await press(interactor, "Live arrivals");
    await press(interactor, "Explore Russell Square");
    expect(text("Journey heading")).toBe("Russell Square");
    expect(text("Journey details").length).toBeGreaterThan(0);
    expect(text(progress)).toBe(initial);
    await press(interactor, "Live arrivals");
    await press(interactor, "Explore Holborn");
    expect(text("Journey heading")).toBe("Holborn");
    await sleep(1900);
    expect(kingsCrossSet.enabled).toBe(false);
    expect(holbornSet.enabled).toBe(true);
    await press(interactor, "Demo landmark");
    expect(text("Journey details").includes("Source: British Museum")).toBe(true);
    expect(text(progress)).toBe(initial);
    await press(interactor, "Return to tour");
    expect(holbornSet.enabled).toBe(false);
    expect(kingsCrossSet.enabled).toBe(true);
    expect(text("Journey heading")).toBe("From brick to glass");
    await press(interactor, "Story follow-up");
    expect(text("Journey heading")).toBe(firstChapter);
    expect(text(progress)).toBe(initial);
    await press(interactor, "Mark visited");
    expect(parseInt(text(progress), 10)).toBe(initialCount + 1);
    expect(text(progress).includes(firstStop + "  |  Visited")).toBe(true);
    expect(text("Journey heading")).toBe("Russell Square");
    expect(findInteractablesByName("Preview waypoint", undefined, true).length).toBe(0);
    await press(interactor, "Ride next stop");
    await sleep(1800);
    expect(kingsCrossSet.enabled).toBe(false);
    expect(russellSquareSet.enabled).toBe(true);
    expect(text("Preview navigation status") === firstGuidance).toBe(false);
    await press(interactor, "Back");
    expect(text("Preview navigation status")).toBe(firstGuidance);
    expect(text(progress)).toBe(initial);
    for (let index = 0; index < 3; index++) {
      await press(interactor, "Preview waypoint");
      await press(interactor, "Demo landmark");
      expect(text("Journey details").includes(["Network Rail", "Historic England", "British Museum"][index])).toBe(true);
      await press(interactor, "Mark visited");
      if (index < 2) {
        await press(interactor, "Ride next stop");
        await sleep(1800);
      }
    }
    expect(text("Journey heading")).toBe("Route complete");
    await press(interactor, "Restart");
    expect(text(progress)).toBe(initial);
  }
}







