import {scenariosIndex} from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator";
import {ScenarioMetadata} from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata";
import {JourneyScenario} from "./TravelBuddyScenarios";
import {SafetyScenario} from "./SafetyScenario";

import {NarrationScenario} from "./NarrationScenario";
import {MuseumJourneyScenario} from "./MuseumJourneyScenario";

@component
export class LeafIndex extends BaseScriptComponent {
  @scenariosIndex
  static scenariosIndex: ScenarioMetadata[] = [
    {id: "travel-buddy-journey", typename: JourneyScenario.getTypeName()},
    {id: "travel-buddy-safety", typename: SafetyScenario.getTypeName()},
    {id: "travel-buddy-narration", typename: NarrationScenario.getTypeName()},
    {id: "travel-buddy-museum-journey", typename: MuseumJourneyScenario.getTypeName()},
  ];
}


