import {Button} from "UIKit.lspkg/Scripts/Components/Button/Button";
import {DynamicAudioOutput} from "RemoteServiceGateway.lspkg/Helpers/DynamicAudioOutput";
import {demoRoute} from "./DemoRoute";
import {GeminiStationVoice} from "./GeminiStationVoice";
import {LiveTubeBoard} from "./LiveTubeBoard";
import {directionArrow, landmarkDiagram, routeDiagram, trainMarker} from "./LondonDiagrams";
import {PreviewNavigation} from "./PreviewNavigation";
import {StationEnvironments} from "./StationEnvironments";
import {destinationFromSpeech, piccadillyStations, visitorRoutes, VisitorDestination} from "./TfLFeed";
import {createRailReportDraft, getSafetyPlan, RailReportDetails} from "./SafetySupport";
import {PlaceGuide} from "./Trip";

type Stage = "waypoint" | "landmark" | "story" | "transit";
type TourPosition = {stage: Stage; chapter: 0 | 1; transitTime: number};
type MuseumStep = "destination" | "options" | "walk" | "find" | "signs" | "board" | "ride" | "exit";
type SafetyView = "choices" | "immediate" | "context" | "rail" | "other" | "report" | "review";
const reportFields = [
  {key: "incident", label: "What happened?"},
  {key: "location", label: "Where did it happen?"},
  {key: "time", label: "When did it happen?"},
  {key: "journey", label: "Train or service (optional)"},
] as const;

@component
export class GuidePanel extends BaseScriptComponent {
  @input private diagramMaterial!: Material;
  @input @allowUndefined private liveOutput: DynamicAudioOutput;
  @input @allowUndefined private kingsCrossAnchor: LocatedAtComponent;
  @input @allowUndefined private facadeAlignment: SceneObject;
  private readonly guide = new PlaceGuide(demoRoute);
  private stage: Stage = "waypoint";
  private safetyView: SafetyView | null = null;
  private heading!: Text;
  private narration!: AudioComponent;
  private narrationTracks!: ReadonlyArray<readonly [AudioTrackAsset, AudioTrackAsset]>;
  private narrationControl!: SceneObject;
  private narrationLabel!: Text;
  private chapter: 0 | 1 = 0;
  private exhibitCaption!: Text;
  private exhibitQuestion!: Text;
  private exhibit!: RenderMeshVisual;
  private exhibitMeshes!: ReadonlyArray<readonly [RenderMesh, RenderMesh]>;
  private routeLine!: SceneObject;
  private train!: SceneObject;
  private followup!: SceneObject;
  private followupLabel!: Text;
  private ride!: SceneObject;
  private mapButton!: SceneObject;
  private mapLabel!: Text;
  private stationButtons!: SceneObject[];
  private returnButton!: SceneObject;
  private advanceLabel!: Text;
  private liveVoice!: GeminiStationVoice;
  private liveButton!: SceneObject;
  private liveLabel!: Text;
  private mapOpen = true;
  private arrivalsOpen = false;
  private museumStep: MuseumStep | null = "destination";
  private destination: VisitorDestination = "holborn";
  private proposedDestination?: VisitorDestination;
  private destinationReviewTime = 0;
  private destinationMessage = "Say British Museum or choose a destination.";
  private voiceModule?: AsrModule;
  private voiceRequest = 0;
  private voiceDeadline = 0;
  private voiceButton!: SceneObject;
  private voiceLabel!: Text;
  private destinationButtons!: SceneObject[];
  private confirmDestination!: SceneObject;
  private confirmDestinationLabel!: Text;
  private destinationLabel!: Text;
  private platformArrow!: SceneObject;
  private stepFreeInfo = false;
  private museumButton!: SceneObject;
  private museumChoices!: SceneObject[];
  private museumNext!: SceneObject;
  private museumNextLabel!: Text;
  private museumBack!: SceneObject;
  private museumBackLabel!: Text;
  private accessButton!: SceneObject;
  private museumProgress!: Text;
  private platformEntry!: SceneObject;
  private platformStory!: SceneObject;
  private platformStoryLabel!: Text;
  private platformRoute!: SceneObject;
  private platformReveal = 0;
  private waitingStory = false;
  private boardIndex = 0;
  private readonly tube = new LiveTubeBoard();
  private serviceStatus!: Text;
  private arrivalsButton!: SceneObject;
  private arrivalsLabel!: Text;
  private visitHereButton!: SceneObject;
  private physicalOutline?: RenderMeshVisual;
  private anchorRequested = false;
  private facadeTracked = false;
  private gpsRequest = 0;
  private gpsDeadline = 0;
  private questionKeyboard = false;
  private nearbyStatus = "";
  private virtualVisit: {from: number; to: number; returnTo: TourPosition} | null = null;
  private transitTime = 0;
  private revealTime = 0;
  private readonly transitDuration = 1.6;
  private demoTitle!: Text;
  private details!: Text;
  private itinerary!: Text;
  private waypoint!: SceneObject;
  private landmark!: SceneObject;
  private advance!: SceneObject;
  private back!: SceneObject;
  private restart!: SceneObject;
  private help!: SceneObject;
  private resume!: SceneObject;
  private helpOptions!: SceneObject;
  private urgent!: SceneObject;
  private nonUrgent!: SceneObject;
  private rail!: SceneObject;
  private other!: SceneObject;
  private report!: SceneObject;
  private edit!: SceneObject;
  private nextField!: SceneObject;
  private previousField!: SceneObject;
  private navigation!: PreviewNavigation;
  private stationEnvironments?: StationEnvironments;
  private navigationStatus!: Text;
  private navigationIndex = 0;
  private reportInput: Required<RailReportDetails> = this.emptyReport();
  private fieldIndex = 0;
  private draft = "";
  private reportError = "";
  private keyboardRequest = 0;
  private keyboardActive = false;

  onAwake(): void {
    this.createEvent("OnStartEvent").bind(() => this.build());
  }

  private build(): void {
    const panel = this.sceneObject;
    this.demoTitle = this.makeText(panel, "", "Demo title", 0, 12, 0, 35);
    this.demoTitle.textFill.color = new vec4(0.52, 0.85, 1, 1);
    this.narration = panel.getComponent("Component.AudioComponent");
    if (!global.deviceInfoSystem.isEditor()) this.narration.playbackMode = Audio.PlaybackMode.LowLatency;
    this.narrationTracks = [
      [requireAsset("./Audio/station.wav") as AudioTrackAsset, requireAsset("./Audio/station-followup.wav") as AudioTrackAsset],
      [requireAsset("./Audio/brunswick.wav") as AudioTrackAsset, requireAsset("./Audio/brunswick-followup.wav") as AudioTrackAsset],
      [requireAsset("./Audio/museum.wav") as AudioTrackAsset, requireAsset("./Audio/museum-followup.wav") as AudioTrackAsset],
    ];
    this.narration.setOnFinish(() => this.updateNarrationLabel());
    this.liveVoice = new GeminiStationVoice(this.liveOutput, (message) => {
      this.liveLabel.text = this.liveVoice.active ? "Stop Gemini" : "Ask Gemini";
      const stop = demoRoute[this.activeIndex()];
      this.exhibitQuestion.text = message || (this.chapter === 0 ? stop.question : "Chapter 2 of 2");
    });
    this.createEvent("OnDestroyEvent").bind(() => {
      this.stopDestinationVoice();
      this.liveVoice.destroy();
    });
    this.heading = this.makeText(panel, "", "Journey heading", 0, 8, 0, 56);
    this.details = this.makeText(panel, "", "Journey details", 0, 3.8, 0, 36);
    this.navigationStatus = this.makeText(panel, "", "Preview navigation status", 0, 1.4, 0, 36);
    this.itinerary = this.makeText(panel, "", "Itinerary progress", 0, -6.8, 0, 38);
    this.serviceStatus = this.makeText(panel, "", "TfL live status", 0, -6.5, 0, 34);
    this.museumProgress = this.makeText(panel, "", "Museum journey step", 0, -5.9, 0, 35);
    this.museumProgress.textFill.color = new vec4(1, 0.85, 0.58, 1);
    this.exhibitCaption = this.makeText(panel, "", "Exhibit caption", 0, -3, 0, 35);
    this.exhibitQuestion = this.makeText(panel, "", "Exhibit question", 0, -5.7, 0, 32);
    this.exhibitQuestion.textFill.color = new vec4(1, 0.79, 0.47, 1);
    this.exhibit = this.makeDiagram(panel, "Landmark time window", 0, 1, -9);
    this.exhibitMeshes = demoRoute.map((_, index) => [landmarkDiagram(index, 0), landmarkDiagram(index, 1)] as const);
    this.prepareKingsCrossAnchor();
    const route = this.makeDiagram(panel, "Piccadilly route line", 0, -0.2, -1);
    route.mesh = routeDiagram();
    this.routeLine = route.sceneObject;
    const train = this.makeDiagram(this.routeLine, "Simulated train", 0, 0, 0.2);
    train.mesh = trainMarker();
    this.train = train.sceneObject;
    const platformRoute = this.makeDiagram(panel, "Platform route", 0, -8.8, 0.4);
    platformRoute.mesh = routeDiagram([-8, 8]);
    this.platformRoute = platformRoute.sceneObject;
    this.makeText(this.platformRoute, "Russell Square", "Origin label", -8, -1, 0.7, 29);
    this.destinationLabel = this.makeText(this.platformRoute, "Holborn", "Destination label", 8, -1, 0.7, 29);
    const platformArrow = this.makeDiagram(panel, "Preview sign arrow", 0, -9, 0.7);
    platformArrow.mesh = directionArrow();
    this.platformArrow = platformArrow.sceneObject;

    // Anchor the markers at the starting pose. Moving the Preview camera leaves them in place.
    const markers = global.scene.createSceneObject("Preview spatial markers");
    markers.layer = panel.layer;
    markers.getTransform().setWorldPosition(panel.getTransform().getWorldPosition());
    markers.getTransform().setWorldRotation(panel.getTransform().getWorldRotation());
    this.createEvent("OnDestroyEvent").bind(() => markers.destroy());
    if (global.deviceInfoSystem.isEditor()) {
      this.stationEnvironments = new StationEnvironments(markers, this.diagramMaterial);
    }
    this.navigation = new PreviewNavigation(this, panel.getParent().getTransform(), markers, demoRoute);
    this.createEvent("UpdateEvent").bind(() => {
      if (this.voiceDeadline && getTime() >= this.voiceDeadline) this.finishDestinationVoice();
      if (this.liveVoice.active) this.liveVoice.tick();
      if (this.mapOpen && this.safetyView === null) this.updateTubeBoard();
      if (this.gpsDeadline && getTime() >= this.gpsDeadline) {
        this.gpsDeadline = 0;
        this.gpsRequest++;
        this.nearbyStatus = "Location unavailable. You can use the virtual tour.";
        this.render();
      }
      if (this.navigationStatus.enabled) this.updateNavigationStatus();
      if (this.platformRoute.enabled && this.platformReveal < 1) {
        this.platformReveal = Math.min(1, this.platformReveal + getDeltaTime() * 2.5);
        this.platformRoute.getTransform().setLocalScale(new vec3(
          1 - 0.8 * Math.pow(1 - this.platformReveal, 3), 1, 1));
      }
      if (this.exhibit.enabled && this.revealTime < 0.4) {
        this.revealTime = Math.min(0.4, this.revealTime + getDeltaTime());
        const scale = 1 - 0.18 * Math.pow(1 - this.revealTime / 0.4, 3);
        this.exhibit.sceneObject.getTransform().setLocalScale(new vec3(scale, scale, 1));
      }
      if (this.safetyView === null && !this.mapOpen && this.stage === "transit" && this.transitTime > 0) {
        this.transitTime = Math.max(0, this.transitTime - getDeltaTime());
        this.updateTrain();
        if (!this.transitTime) {
          if (this.virtualVisit) {
            this.stage = "landmark";
            this.render();
          } else this.resetStage();
        }
      }
    });
    this.waypoint = this.makeButton(markers, "Preview waypoint", "Waypoint: simulate arrival", -5, -0.8, 0, 13, () => {
      this.stage = "landmark";
      this.render();
    });
    this.landmark = this.makeButton(markers, "Demo landmark", "Open time window", 5, -0.8, 0, 14, () => {
      this.openStory();
    });
    this.advance = this.makeButton(panel, "Mark visited", "Mark visited", 11, -8.3, 0, 10, () => {
      if (this.virtualVisit) {
        this.returnToTour();
        return;
      }
      this.stopNarration();
      const next = this.guide.markFound();
      this.stage = next.completed ? "waypoint" : "transit";
      this.render();
    }, (label) => { this.advanceLabel = label; });
    this.narrationControl = this.makeButton(panel, "Story audio", "Play story", -11, -8.3, 0, 9.5, () => {
      if (this.narration.isPlaying()) this.stopNarration();
      else this.playNarration();
    }, (label) => { this.narrationLabel = label; });
    this.followup = this.makeButton(panel, "Story follow-up", "Look closer", 0, -8.3, 0, 11, () => {
      this.stopNarration();
      this.chapter = this.chapter === 0 ? 1 : 0;
      this.revealTime = 0;
      this.render();
      this.playNarration();
    }, (label) => { this.followupLabel = label; });
    this.liveButton = this.makeButton(panel, "Ask Gemini", "Ask Gemini", 10.7, 12.5, 0, 11, () => {
      if (this.liveVoice.active) {
        this.stopNarration();
        this.render();
        return;
      }
      this.askLandmarkQuestion();
    }, (label) => { this.liveLabel = label; });
    this.ride = this.makeButton(panel, "Ride next stop", "Simulate Tube ride", 0, -3.5, 0, 15, () => {
      this.transitTime = this.transitDuration;
      this.render();
    });

    this.restart = this.makeButton(panel, "Restart", "Restart", 6, -2.7, 0, 11, () => {
      this.guide.restart();
      this.resetStage();
    });
    this.back = this.makeButton(panel, "Back", "Back", -11, -13, 0, 9, () => {
      this.guide.previous();
      this.resetStage();
    });
    this.help = this.makeButton(panel, "Get help", "Get help", 11, -13, 0, 10, () => {
      this.showSafety("choices");
    });
    this.mapButton = this.makeButton(panel, "London map", "Tube map", 0, -13, 0, 10, () => {
      this.stopDestinationVoice();
      this.proposedDestination = undefined;
      this.stopNarration();
      this.cancelQuestionKeyboard();
      this.mapOpen = !this.mapOpen;
      this.museumStep = null;
      if (this.mapOpen) {
        this.arrivalsOpen = false;
        this.boardIndex = Math.min(this.activeIndex(), demoRoute.length - 1);
      }
      this.render();
    }, (label) => { this.mapLabel = label; });
    this.returnButton = this.makeButton(panel, "Return to tour", "Return to tour", -11, -13, 0, 10,
      () => this.returnToTour());
    this.stationButtons = ["King's Cross", "Russell Square", "Holborn"].map((label, index) =>
      this.makeButton(panel, "Explore " + label, label, -11 + 11 * index, -3.6, 0, 10.5,
        () => {
          if (this.arrivalsOpen) {
            this.boardIndex = index;
            this.render();
          } else this.startVirtualVisit(index);
        }));
    this.arrivalsButton = this.makeButton(panel, "Live arrivals", "Live arrivals", 7, -9, 0, 12, () => {
      this.arrivalsOpen = !this.arrivalsOpen;
      this.render();
    }, (label) => { this.arrivalsLabel = label; });
    this.museumButton = this.makeButton(panel, "Plan museum visit", "Plan museum visit", -7, -9, 0, 13, () => {
      this.destination = "holborn";
      this.stepFreeInfo = false;
      this.setMuseumStep("options");
    });
    this.museumChoices = [
      this.makeButton(panel, "Walk to museum", "Walk · ~7 min", -11, -2, 0, 10.5,
        () => this.setMuseumStep("walk")),
      this.makeButton(panel, "Tube to museum", "Tube · 1 stop", 0, -2, 0, 10.5,
        () => this.setMuseumStep("find")),
      this.makeButton(panel, "Explore museum virtually", "Visit virtually", 11, -2, 0, 10.5,
        () => {
          this.museumStep = null;
          this.startVirtualVisit(2);
        }),
    ];
    this.platformEntry = this.makeButton(panel, "Find my platform", "Find platform", 8, -0.8, 0, 12.5, () => {
      this.mapOpen = true;
      this.arrivalsOpen = false;
      this.stepFreeInfo = false;
      this.setMuseumStep("destination");
    });
    this.voiceButton = this.makeButton(panel, "Speak destination", "Say destination", 0, -2.2, 0, 19,
      () => this.startDestinationVoice(), (label) => { this.voiceLabel = label; });
    this.destinationButtons = [
      this.makeButton(panel, "Choose British Museum", "British Museum", -8, -7.4, 0, 15, () => this.chooseDestination("holborn")),
      this.makeButton(panel, "Choose Kings Cross", "King’s Cross", 8, -7.4, 0, 15, () => this.chooseDestination("kingsCross")),
    ];
    this.confirmDestination = this.makeButton(panel, "Confirm destination", "Use destination", 0, -7.4, 0, 20,
      () => {
        if (this.proposedDestination && getTime() >= this.destinationReviewTime) {
          this.chooseDestination(this.proposedDestination);
        }
      },
      (label) => { this.confirmDestinationLabel = label; });
    this.platformStory = this.makeButton(panel, "Station story", "Station story", 12, -3.2, 0, 9, () => {
      this.waitingStory = !this.waitingStory;
      this.render();
    }, (label) => { this.platformStoryLabel = label; });
    this.accessButton = this.makeButton(panel, "Step-free information", "Step-free info", 0, -8.5, 0, 12, () => {
      this.stepFreeInfo = !this.stepFreeInfo;
      this.render();
    });
    this.museumNext = this.makeButton(panel, "Advance museum journey", "I’m on board", 0, -3.2, 0, 13.5,
      () => this.advanceMuseumStep(), (label) => { this.museumNextLabel = label; });
    this.museumBack = this.makeButton(panel, "Museum options", "Options", -11, -13, 0, 9, () => {
      this.stopDestinationVoice();
      this.proposedDestination = undefined;
      if (this.museumStep === "destination") {
        this.destination = "holborn";
        this.setMuseumStep("options");
      } else if (this.museumStep === "options") this.setMuseumStep(null);
      else this.setMuseumStep("destination");
    }, (label) => { this.museumBackLabel = label; });
    this.visitHereButton = this.makeButton(panel, "Visit here", "Visit here", -11, -13, 0, 10,
      () => this.visitKingsCross());
    this.resume = this.makeButton(panel, "Resume", "Resume", 7, -13, 0, 12, () => {
      this.showSafety(null);
    });
    this.helpOptions = this.makeButton(panel, "Help options", "Help options", -7, -13, 0, 12, () => {
      this.showSafety("choices");
    });
    this.urgent = this.makeButton(panel, "Immediate danger", "Immediate danger", -8, -6.5, 0, 15, () => {
      this.showSafety("immediate");
    });
    this.nonUrgent = this.makeButton(panel, "Non-emergency", "Non-emergency", 8, -6.5, 0, 15,
      () => this.showSafety("context"));
    this.rail = this.makeButton(panel, "On rail", "Train or station", -8, -6.5, 0, 15,
      () => this.showSafety("rail"));
    this.other = this.makeButton(panel, "Outside rail", "Outside rail", 8, -6.5, 0, 15,
      () => this.showSafety("other"));
    this.report = this.makeButton(panel, "Start report", "Draft rail report", 7, -6.5, 0, 14,
      () => this.showSafety("report"));
    this.edit = this.makeButton(panel, "Edit report field", "Edit text", 0, -2.2, 0, 11,
      () => this.editField());
    this.previousField = this.makeButton(panel, "Previous report field", "Previous field", -8, -6.5, 0, 14, () => {
      this.fieldIndex = this.safetyView === "review" ? 0 : this.fieldIndex - 1;
      this.reportError = "";
      this.showSafety("report");
    });
    this.nextField = this.makeButton(panel, "Next report field", "Continue", 8, -6.5, 0, 14,
      () => this.continueReport());
    this.render();
  }

  private playNarration(): void {
    if (this.safetyView !== null || this.mapOpen || this.stage !== "story") return;
    this.cancelQuestionKeyboard();
    this.liveVoice.stop();
    this.liveLabel.text = "Ask Gemini";
    const track = this.narrationTracks[this.activeIndex()][this.chapter];
    if (!this.narration.audioTrack?.isSame(track)) this.narration.audioTrack = track;
    this.narrationLabel.text = "Stop audio";
    this.narration.play(1);
  }

  private stopNarration(): void {
    this.cancelQuestionKeyboard();
    this.liveVoice.stop();
    this.liveLabel.text = "Ask Gemini";
    if (this.narration.isPlaying()) this.narration.stop(false);
    this.narrationLabel.text = "Play story";
  }

  private updateNarrationLabel(): void {
    if (!this.narration.isPlaying()) this.narrationLabel.text = "Play story";
  }

  private updateNavigationStatus(): void {
    const index = this.navigationIndex;
    const line = this.navigation.instruction(index);
    if (this.navigationStatus.text !== line) this.navigationStatus.text = line;
  }

  private updateTubeBoard(): void {
    if (this.museumStep) {
      const finding = this.museumStep === "find";
      const useArrivals = this.museumStep === "options" || finding || this.museumStep === "signs" || this.museumStep === "board";
      if (useArrivals) this.tube.tick(piccadillyStations[1]);
      if (finding || this.museumStep === "signs" || this.museumStep === "board") {
        const line = this.tube.museumTrain(this.destination);
        if (this.museumProgress.text !== line) this.museumProgress.text = line;
      } else if (this.museumStep === "options" && !this.stepFreeInfo) {
        const wait = this.tube.museumWait();
        if (this.museumProgress.text !== wait) this.museumProgress.text = wait;
      }
      return;
    }
    const station = piccadillyStations[this.boardIndex];
    this.tube.tick(this.arrivalsOpen ? station : undefined);
    const status = this.tube.status();
    if (this.serviceStatus.text !== status) this.serviceStatus.text = status;
    if (this.arrivalsOpen) {
      const predictions = this.tube.predictions(station);
      if (this.details.text !== predictions) this.details.text = predictions;
    }
  }

  private chooseDestination(destination: VisitorDestination): void {
    this.stopDestinationVoice();
    this.destination = destination;
    this.proposedDestination = undefined;
    this.destinationMessage = "Say British Museum or choose a destination.";
    this.setMuseumStep("find");
  }

  private startDestinationVoice(): void {
    if (this.proposedDestination) {
      if (getTime() < this.destinationReviewTime) return;
      this.proposedDestination = undefined;
      this.destinationMessage = "Say British Museum or choose a destination.";
      this.render();
      return;
    }
    if (this.voiceDeadline) {
      this.finishDestinationVoice();
      return;
    }
    if (global.deviceInfoSystem.isEditor()) {
      this.finishDestinationVoice("Take me to the British Museum");
      return;
    }
    const request = ++this.voiceRequest;
    try {
      this.voiceModule ??= require("LensStudio:AsrModule") as AsrModule;
      const options = AsrModule.AsrTranscriptionOptions.create();
      options.language = "en";
      options.silenceUntilTerminationMs = 1100;
      options.mode = AsrModule.AsrMode.HighAccuracy;
      options.onTranscriptionUpdateEvent.add(event => {
        if (request === this.voiceRequest && event.isFinal && event.text.trim()) this.finishDestinationVoice(event.text);
      });
      options.onTranscriptionErrorEvent.add(() => {
        if (request === this.voiceRequest) this.finishDestinationVoice();
      });
      this.voiceDeadline = getTime() + 10;
      this.voiceModule.startTranscribing(options);
      this.destinationMessage = "Listening… Say where you want to go.";
      this.render();
    } catch {
      this.finishDestinationVoice();
    }
  }

  private stopDestinationVoice(): void {
    this.voiceRequest++;
    if (!this.voiceDeadline) return;
    this.voiceDeadline = 0;
    void this.voiceModule?.stopTranscribing().catch(() => {});
    this.destinationMessage = "Say British Museum or choose a destination.";
  }

  private finishDestinationVoice(transcript?: string): void {
    this.stopDestinationVoice();
    this.proposedDestination = transcript ? destinationFromSpeech(transcript) : undefined;
    // A release that ends speech must never also commit the route it just revealed.
    this.destinationReviewTime = getTime() + 0.8;
    this.destinationMessage = this.proposedDestination
      ? (global.deviceInfoSystem.isEditor() ? "Preview heard: " : "Destination heard: ") +
        (this.proposedDestination === "holborn" ? "Holborn / British Museum" : "King’s Cross")
      : "No supported destination heard. Choose below or try again.";
    this.render();
  }

  private setMuseumStep(step: MuseumStep | null): void {
    if (step === "find") this.platformReveal = 0;
    this.waitingStory = false;
    this.museumStep = step;
    this.render();
  }

  private advanceMuseumStep(): void {
    if (this.safetyView !== null) return;
    if (this.museumStep === "find") this.setMuseumStep("signs");
    else if (this.museumStep === "signs") this.setMuseumStep("board");
    else if (this.museumStep === "board") this.setMuseumStep("ride");
    else if (this.museumStep === "ride") this.setMuseumStep("exit");
    else if (this.museumStep === "walk" || this.museumStep === "exit") {
      this.museumStep = null;
      this.startVirtualVisit(visitorRoutes[this.destination].story, true);
      this.openStory();
    }
  }

  private renderMuseumStep(step: MuseumStep): void {
    const route = visitorRoutes[this.destination];
    this.demoTitle.text = "FROM RUSSELL SQUARE";
    if ((step === "find" || step === "signs") && global.deviceInfoSystem.isEditor()) {
      this.demoTitle.text = "RUSSELL SQUARE · PREVIEW ARROW " + (step === "find" ? "1/2" : "2/2");
    }
    this.heading.text = "British Museum";
    switch (step) {
      case "destination":
        this.heading.text = "Where are you going?";
        this.details.text = this.destinationMessage;
        this.voiceLabel.text = this.voiceDeadline ? "Stop listening" : this.proposedDestination ? "Choose another" :
          global.deviceInfoSystem.isEditor() ? "Try voice · Preview" : "Say destination";
        this.confirmDestinationLabel.text = this.proposedDestination === "kingsCross" ? "Go to King’s Cross" : "Go via Holborn";
        break;
      case "options":
        this.details.text = this.stepFreeInfo
          ? "Step-free access is unverified for this route.\nCheck TfL Go for lifts and alternative routes."
          : "Walk directly, or take the Piccadilly line\nand walk from Holborn.";
        this.museumProgress.text = this.stepFreeInfo
          ? "Choose a route that meets your access needs."
          : this.tube.museumWait();
        break;
      case "walk":
        this.heading.text = "Walk to the museum";
        this.details.text = "From Russell Square station, head to the\nmain entrance on Great Russell Street.";
        this.museumProgress.text = "WALK · about 7 min";
        this.museumNextLabel.text = "At the museum";
        break;
      case "find":
        this.heading.text = "Platform " + route.platform;
        this.details.text = "Follow Piccadilly " + route.direction + " signs.\nGet off at " + route.stop + ".";
        this.museumNextLabel.text = "Following the signs";
        this.updateTubeBoard();
        break;
      case "signs":
        this.heading.text = "Find Platform " + route.platform;
        this.details.text = "Check the platform number on station signs.\nIf unsure, ask a member of staff.";
        this.museumNextLabel.text = "At the platform";
        this.updateTubeBoard();
        break;
      case "board":
        this.heading.text = this.waitingStory ? "The red-tiled station" : "Board for " + route.stop;
        this.details.text = this.waitingStory
          ? "Look for Leslie Green’s deep-red tiles outside.\nThey gave the 1906 Tube a recognisable face.\nSource: Historic England"
          : "Piccadilly " + route.direction + " · Platform " + route.platform + "\nCheck the platform display before boarding.";
        this.museumNextLabel.text = "I’m on board";
        this.updateTubeBoard();
        break;
      case "ride":
        this.heading.text = "Get off at " + route.stop;
        this.details.text = "One stop from Russell Square.\nConfirm the name on the station signs.";
        this.museumProgress.text = "PICCADILLY LINE · ONE STOP";
        this.museumNextLabel.text = "I’m there";
        break;
      case "exit":
        if (this.destination === "kingsCross") {
          this.heading.text = "King’s Cross station";
          this.details.text = "Follow signs for the mainline station.\nStop somewhere clear to open the story.";
          this.museumProgress.text = "KING’S CROSS · STATION STORY";
          this.museumNextLabel.text = "Open story";
          break;
        }
        this.heading.text = "Walk from Holborn";
        this.details.text = "Leave the station and head to the museum’s\nmain entrance on Great Russell Street.";
        this.museumProgress.text = "BRITISH MUSEUM · MAIN ENTRANCE";
        this.museumNextLabel.text = "At the museum";
        break;
    }
  }

  private askLandmarkQuestion(): void {
    this.stopNarration();
    const unavailable = this.liveVoice.unavailableReason;
    if (unavailable) {
      this.exhibitQuestion.text = unavailable;
      return;
    }
    const stop = demoRoute[this.activeIndex()];
    const request = ++this.keyboardRequest;
    let value = stop.question;
    this.questionKeyboard = true;
    this.exhibitQuestion.text = "Edit the question, then choose Send to ask Gemini.";
    require("LensStudio:TextInputModule");
    const options = new TextInputSystem.KeyboardOptions();
    options.enablePreview = true;
    options.initialText = value;
    options.returnKeyType = TextInputSystem.ReturnKeyType.Send;
    options.onTextChanged = (text) => { value = text; };
    options.onReturnKeyPressed = () => {
      if (this.keyboardRequest !== request || !this.questionKeyboard) return;
      this.cancelQuestionKeyboard();
      const question = value.replace(/\s+/g, " ").trim().slice(0, 240);
      if (!question) {
        this.exhibitQuestion.text = "Enter a question to ask Gemini.";
        return;
      }
      this.liveVoice.ask({
        title: stop.title,
        question,
        source: stop.source + " — " + stop.sourceUrl,
        facts: stop.chapters.map((chapter) => chapter.narration),
      });
      this.liveLabel.text = this.liveVoice.active ? "Stop Gemini" : "Ask Gemini";
    };
    options.onKeyboardStateChanged = (open) => {
      if (!open && this.keyboardRequest === request && this.questionKeyboard) {
        this.questionKeyboard = false;
        this.render();
      }
    };
    options.onError = () => {
      if (this.keyboardRequest !== request) return;
      this.questionKeyboard = false;
      this.exhibitQuestion.text = "Keyboard unavailable. Play story works offline.";
    };
    global.textInputSystem.requestKeyboard(options);
  }

  private cancelQuestionKeyboard(): void {
    if (!this.questionKeyboard) return;
    this.keyboardRequest++;
    this.questionKeyboard = false;
    global.textInputSystem.dismissKeyboard();
  }

  private openStory(): void {
    this.chapter = 0;
    this.revealTime = 0;
    this.stage = "story";
    this.render();
    this.playNarration();
  }

  private prepareKingsCrossAnchor(): void {
    const anchor = this.kingsCrossAnchor;
    if (!anchor || !this.facadeAlignment || global.deviceInfoSystem.isEditor()) return;
    anchor.enabled = false;
    this.physicalOutline = this.makeDiagram(this.facadeAlignment, "Localized King’s Cross outline", 0, 0, 0);
    this.physicalOutline.enabled = false;
    anchor.onFound.add(() => {
      if (!this.anchorRequested) return;
      this.facadeTracked = true;
      this.gpsDeadline = 0;
      this.gpsRequest++;
      this.nearbyStatus = "Façade located";
      if (this.canVisitHere() && this.stage !== "story") this.openStory();
      else this.render();
    });
    const lose = () => {
      this.facadeTracked = false;
      this.nearbyStatus = "Look toward the station to align the outline.";
      this.render();
    };
    anchor.onLost.add(lose);
    anchor.onCannotTrack.add(lose);
    anchor.onError.add(lose);
  }

  private canVisitHere(): boolean {
    return !global.deviceInfoSystem.isEditor() && !this.virtualVisit &&
      this.activeIndex() === 0 && this.safetyView === null && !this.mapOpen;
  }

  private visitKingsCross(): void {
    if (!this.canVisitHere() || this.gpsDeadline) return;
    this.anchorRequested = true;
    const anchor = this.kingsCrossAnchor;
    if (this.physicalOutline && anchor?.location) anchor.enabled = true;
    this.nearbyStatus = "Checking whether you are near King’s Cross…";
    this.render();
    const request = ++this.gpsRequest;
    this.gpsDeadline = getTime() + 9;
    const finish = (message: string) => {
      if (request !== this.gpsRequest) return;
      this.gpsDeadline = 0;
      this.nearbyStatus = message;
      this.render();
    };
    try {
      const service = GeoLocation.createLocationService();
      service.accuracy = GeoLocationAccuracy.High;
      service.getCurrentPosition((position) => {
        if (request !== this.gpsRequest || !this.canVisitHere()) return;
        const north = (position.latitude - 51.5317) * 111320;
        const east = (position.longitude + 0.1237) * 69180;
        if (!Number.isFinite(position.horizontalAccuracy) || position.horizontalAccuracy <= 0 ||
            position.horizontalAccuracy > 70 || !Number.isFinite(north) || !Number.isFinite(east)) {
          finish("Location accuracy is too low. Use the virtual tour.");
        } else if (Math.sqrt(north * north + east * east) > 250) {
          finish("King’s Cross is outside the nearby area.");
        } else {
          this.gpsDeadline = 0;
          this.openStory();
        }
      }, () => finish("Location unavailable. Use the virtual tour."));
    } catch {
      finish("Location unavailable. Use the virtual tour.");
    }
  }

  private showSafety(view: SafetyView | null): void {
    this.keyboardRequest++;
    if (view !== null) {
      this.stopDestinationVoice();
      this.stopNarration();
    }
    if (this.keyboardActive) global.textInputSystem.dismissKeyboard();
    this.keyboardActive = false;
    if (view === null || view === "choices" || view === "immediate") {
      this.reportInput = this.emptyReport();
      this.fieldIndex = 0;
      this.draft = "";
      this.reportError = "";
    }
    this.safetyView = view;
    this.render();
  }

  private emptyReport(): Required<RailReportDetails> {
    return {incident: "", location: "", time: "", journey: ""};
  }

  private editField(): void {
    require("LensStudio:TextInputModule");
    const field = reportFields[this.fieldIndex];
    const request = ++this.keyboardRequest;
    let value = this.reportInput[field.key];
    const options = new TextInputSystem.KeyboardOptions();
    options.enablePreview = true;
    options.initialText = value;
    options.returnKeyType = TextInputSystem.ReturnKeyType.Done;
    options.onTextChanged = (text) => { value = text; };
    options.onReturnKeyPressed = () => {
      if (request !== this.keyboardRequest) return;
      this.reportInput = {...this.reportInput, [field.key]: value.replace(/\s+/g, " ").trim().slice(0, 32)};
      this.reportError = "";
      this.keyboardActive = false;
      global.textInputSystem.dismissKeyboard();
      this.render();
    };
    options.onKeyboardStateChanged = (open) => {
      if (request === this.keyboardRequest) this.keyboardActive = open;
    };
    options.onError = () => {
      if (request !== this.keyboardRequest) return;
      this.keyboardActive = false;
      this.reportError = "Keyboard unavailable. Use your phone.";
      this.render();
    };
    this.keyboardActive = true;
    global.textInputSystem.requestKeyboard(options);
  }

  private continueReport(): void {
    const field = reportFields[this.fieldIndex];
    if (field.key !== "journey" && !this.reportInput[field.key]) {
      this.reportError = "Enter this detail to continue.";
      this.render();
      return;
    }
    if (field.key === "journey") {
      this.draft = createRailReportDraft(this.reportInput);
      this.showSafety("review");
      return;
    }
    this.fieldIndex++;
    this.reportError = "";
    this.showSafety("report");
  }

  private resetStage(): void {
    this.stopNarration();
    this.transitTime = 0;
    this.chapter = 0;
    this.stage = "waypoint";
    this.render();
  }

  private render(): void {
    const state = this.guide.snapshot();
    const index = this.activeIndex();
    const environmentIndex = this.mapOpen && this.museumStep
      ? this.museumStep === "exit" ? visitorRoutes[this.destination].story : 1
      : this.stage === "transit"
        ? this.virtualVisit?.from ?? index - 1
        : Math.min(index, demoRoute.length - 1);
    this.stationEnvironments?.show(environmentIndex);
    const place = demoRoute[index];
    const safe = this.safetyView === null;
    const showMap = safe && this.mapOpen;
    const showMuseum = showMap && this.museumStep !== null;
    const showOptions = showMuseum && this.museumStep === "options";
    const chooseTrip = showMuseum && this.museumStep === "destination";
    const showSignCue = showMuseum && (this.museumStep === "find" || this.museumStep === "signs");
    const showStationMap = showMap && !showMuseum;
    const inJourney = safe && !this.mapOpen;
    this.waypoint.enabled = inJourney && !!place && this.stage === "waypoint";
    this.landmark.enabled = inJourney && !!place && this.stage === "landmark";
    this.advance.enabled = inJourney && !!place && this.stage === "story";
    this.advanceLabel.text = this.virtualVisit ? "Return to tour" : "Mark visited";
    const showStory = this.advance.enabled;
    const showPhysicalOutline = showStory && this.canVisitHere() && this.facadeTracked && !!this.physicalOutline;
    this.liveButton.enabled = showStory;
    const showTransit = inJourney && this.stage === "transit";
    this.narrationControl.enabled = showStory;
    this.followup.enabled = showStory;
    this.exhibit.enabled = showStory && !showPhysicalOutline;
    if (this.physicalOutline) this.physicalOutline.enabled = showPhysicalOutline;
    this.exhibitCaption.enabled = showStory;
    this.exhibitQuestion.enabled = showStory;
    this.ride.enabled = showTransit && this.transitTime === 0 && !this.virtualVisit;
    const showRideLine = showMuseum && this.museumStep === "ride";
    this.routeLine.enabled = showTransit || showStationMap;
    if (showTransit) this.updateTrain();
    if (showStationMap) {
      const selected = this.arrivalsOpen ? this.boardIndex : Math.min(index, demoRoute.length - 1);
      this.train.getTransform().setLocalPosition(new vec3(-10 + selected * 10, 0, 0.2));
    }
    this.restart.enabled = inJourney && state.completed && !this.virtualVisit;
    this.back.enabled = inJourney && state.currentIndex > 0 && !this.virtualVisit;
    this.help.enabled = safe;
    const opening = inJourney && !this.virtualVisit && index === 0 && this.stage === "waypoint";
    this.platformEntry.enabled = opening;
    this.platformStory.enabled = showMuseum && this.museumStep === "board";
    this.platformStoryLabel.text = this.waitingStory ? "Close story" : "Station story";
    this.platformRoute.enabled = showRideLine || (showMuseum && this.museumStep === "find");
    this.destinationLabel.text = visitorRoutes[this.destination].stop;
    this.platformArrow.enabled = showSignCue && global.deviceInfoSystem.isEditor();
    this.platformArrow.getTransform().setLocalPosition(new vec3(0, this.museumStep === "find" ? -8 : -9.4, 0.7));
    this.voiceButton.enabled = chooseTrip;
    this.confirmDestination.enabled = chooseTrip && !!this.proposedDestination;
    this.destinationButtons.forEach(button => { button.enabled = chooseTrip && !this.proposedDestination; });
    this.mapButton.enabled = safe;
    this.mapLabel.text = showMuseum ? "Explore places" : showMap ? "Close map" : "Tube map";
    this.serviceStatus.enabled = showStationMap;
    this.arrivalsButton.enabled = showStationMap;
    this.museumButton.enabled = showStationMap;
    this.museumBack.enabled = showMuseum;
    this.museumBackLabel.text = showOptions ? "Back to map" : chooseTrip ? "Trip options" : "Change trip";
    this.museumChoices.forEach(choice => { choice.enabled = showOptions; });
    this.accessButton.enabled = showOptions;
    this.museumNext.enabled = showMuseum && !showOptions && !chooseTrip;
    this.museumProgress.enabled = showMuseum && !chooseTrip;
    this.arrivalsLabel.text = this.arrivalsOpen ? "Virtual visits" : "Live arrivals";
    this.visitHereButton.enabled = this.canVisitHere() && (this.stage === "waypoint" || this.stage === "landmark");
    this.returnButton.enabled = safe && !showMuseum && !!this.virtualVisit;
    this.stationButtons.forEach((button) => { button.enabled = showStationMap; });
    this.resume.enabled = !safe;
    this.helpOptions.enabled = !safe && this.safetyView !== "choices";
    this.urgent.enabled = this.safetyView !== null && this.safetyView !== "immediate";
    this.urgent.getTransform().setLocalPosition(new vec3(-8, this.safetyView === "choices" ? -6.5 : 12, 0));
    this.rail.enabled = this.safetyView === "context";
    this.other.enabled = this.safetyView === "context";
    this.report.enabled = this.safetyView === "rail";
    this.edit.enabled = this.safetyView === "report";
    this.previousField.enabled = (this.safetyView === "report" && this.fieldIndex > 0) || this.safetyView === "review";
    this.nextField.enabled = this.safetyView === "report";
    this.navigationStatus.enabled = this.waypoint.enabled;
    if (this.waypoint.enabled) {
      this.navigationIndex = index;
      this.waypoint.getTransform().setWorldPosition(this.navigation.position(index));
      this.updateNavigationStatus();
    }
    this.nonUrgent.enabled = this.safetyView === "choices";
    this.itinerary.enabled = inJourney && !showStory && !showTransit;
    this.details.enabled = !showStory;
    this.demoTitle.text = "PICCADILLY LINE  /  PREVIEW";
    this.demoTitle.enabled = safe;
    this.demoTitle.getTransform().setLocalPosition(new vec3(showStory ? -5.5 : 0, 12, 0));

    if (!safe) {
      this.renderSafety();
      return;
    }

    if (showMap) {
      if (this.museumStep) {
        this.renderMuseumStep(this.museumStep);
        return;
      }
      this.heading.text = this.arrivalsOpen ? demoRoute[this.boardIndex].station : "Explore London";
      this.details.text = this.arrivalsOpen ? "" : "Choose a station for a virtual visit.\nYour guided tour stays where you left it.";
      this.updateTubeBoard();
      return;
    }

    this.heading.text = place?.title ?? "Route complete";
    this.itinerary.text = [
      state.visitedPlaces + " of " + state.totalPlaces + " visited",
      ...state.itinerary.map(({place, status}) =>
        place.title + "  |  " + (status === "current" ? "Up now" : status === "visited" ? "Visited" : "Planned"),
      ),
    ].join("\n");
    if (!place) {
      this.details.text = "You visited all Preview stops.";
    } else if (showTransit) {
      this.heading.text = place.station;
      const from = this.virtualVisit?.from ?? index - 1;
      this.details.text = "From " + demoRoute[from].station + "\n" +
        (this.virtualVisit ? "Virtual station visit" : "Simulated London Underground ride");
    } else if (this.stage === "waypoint") {
      this.details.text = this.canVisitHere() && this.nearbyStatus ? this.nearbyStatus : opening
        ? "Russell Square → Holborn\nFind your train or explore King’s Cross."
        : "Follow the waypoint";
    } else if (this.stage === "landmark") {
      this.details.text = place.lookFor + "\nPinch the time window on the right.";
    } else {
      const stop = place;
      const chapter = stop.chapters[this.chapter];
      this.demoTitle.text = this.chapter === 0 ? stop.edition : stop.title;
      this.heading.text = chapter.title;
      this.details.text = chapter.caption + "\nSource: " + stop.source;
      this.exhibit.mesh = this.exhibitMeshes[index][this.chapter];
      if (showPhysicalOutline && this.physicalOutline) this.physicalOutline.mesh = this.exhibitMeshes[index][this.chapter];
      this.exhibitCaption.text = this.details.text;
      this.exhibitQuestion.text = this.chapter === 0 ? stop.question : "Chapter 2 of 2";
      this.followupLabel.text = this.chapter === 0 ? "Look closer" : "First chapter";
    }
  }

  private updateTrain(): void {
    const to = this.activeIndex();
    const from = this.virtualVisit?.from ?? to - 1;
    const progress = this.transitTime > 0 ? 1 - this.transitTime / this.transitDuration : 0;
    this.train.getTransform().setLocalPosition(new vec3(-10 + (from + (to - from) * progress) * 10, 0, 0.2));
  }

  private activeIndex(): number {
    return this.virtualVisit?.to ?? this.guide.snapshot().currentIndex;
  }

  private startVirtualVisit(to: number, arrived = false): void {
    const from = Math.min(this.activeIndex(), demoRoute.length - 1);
    const returnTo = this.virtualVisit?.returnTo ?? {
      stage: this.stage, chapter: this.chapter, transitTime: this.transitTime,
    };
    this.virtualVisit = {from, to, returnTo};
    this.mapOpen = false;
    this.chapter = 0;
    this.stage = arrived || from === to ? "landmark" : "transit";
    this.transitTime = this.stage === "transit" ? this.transitDuration : 0;
    this.render();
  }

  private returnToTour(): void {
    if (!this.virtualVisit) return;
    this.stopNarration();
    const returnTo = this.virtualVisit.returnTo;
    this.virtualVisit = null;
    this.mapOpen = false;
    this.stage = returnTo.stage;
    this.chapter = returnTo.chapter;
    this.transitTime = returnTo.transitTime;
    this.render();
  }

  private makeDiagram(parent: SceneObject, name: string, x: number, y: number, z: number): RenderMeshVisual {
    const object = this.child(parent, name, x, y, z);
    const visual = object.createComponent("Component.RenderMeshVisual");
    visual.mainMaterial = this.diagramMaterial;
    return visual;
  }

  private renderSafety(): void {
    const emergency = getSafetyPlan("rail", "immediate");
    const rail = getSafetyPlan("rail", "non-emergency");
    const other = getSafetyPlan("other-public-place", "non-emergency");
    this.heading.text = "UK safety help";
    if (this.safetyView === "immediate") {
      this.heading.text = emergency.title;
      this.details.text = "Use your phone now.\nOn rail, use a help point or emergency\nhandle if you cannot call. Tell staff.";
    } else if (this.safetyView === "rail") {
      this.details.text = "Rail: text " + rail.actions[0].number + " or call " + rail.actions[1].number +
        ".\nText charges may apply. No photos or video.\nNo signal? Wait before texting or speak to staff.";
    } else if (this.safetyView === "other") {
      this.details.text = "Outside rail: call " + other.actions[0].number +
        " from your phone.\nIf you cannot connect, ask nearby staff.";
    } else if (this.safetyView === "context") {
      this.details.text = "Where did it happen?";
    } else if (this.safetyView === "report") {
      const field = reportFields[this.fieldIndex];
      this.heading.text = "Rail report draft";
      this.details.text = field.label + "\n" + (this.reportInput[field.key] || "Select Edit text.") +
        "\n" + (this.reportError || "Draft stays in this session.");
    } else if (this.safetyView === "review") {
      this.heading.text = "Draft for your phone";
      this.details.text = this.draft + "\nReview and enter it on your phone.";
    } else {
      this.details.text = "Route paused.\nIn immediate danger, call 999.";
    }
  }

  private makeButton(parent: SceneObject, name: string, label: string, x: number, y: number, z: number, width: number, activate: () => void, captureLabel?: (text: Text) => void): SceneObject {
    const object = this.child(parent, name, x, y, z);
    const button = object.createComponent(Button.getTypeName()) as Button;
    const primary = name === "Preview waypoint" || name === "Demo landmark" ||
      name === "Mark visited" || name === "Plan museum visit" ||
      name === "Walk to museum" || name === "Advance museum journey" || name === "Find my platform";
    if (primary) button.setVariant({shape: "Capsule", style: "Primary"});
    button.size = new vec3(width, 4, 1);
    button.onTriggerUp.add(activate);
    const text = this.makeText(object, label, name + " label", 0, 0, 0.8, 37);
    captureLabel?.(text);
    return object;
  }

  private makeText(parent: SceneObject, value: string, name: string, x: number, y: number, z: number, size: number): Text {
    const object = this.child(parent, name, x, y, z);
    const text = object.createComponent("Component.Text");
    text.size = size;
    text.outlineSettings.enabled = true;
    text.outlineSettings.size = 0.18;
    text.outlineSettings.fill.color = new vec4(0.07, 0.1, 0.16, 0.85);
    text.text = value;
    return text;
  }

  private child(parent: SceneObject, name: string, x: number, y: number, z: number): SceneObject {
    const object = global.scene.createSceneObject(name);
    object.setParent(parent);
    object.layer = parent.layer;
    object.getTransform().setLocalPosition(new vec3(x, y, z));
    return object;
  }
}












