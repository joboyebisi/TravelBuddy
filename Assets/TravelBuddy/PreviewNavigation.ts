import {EditableUserPosition} from "NavigationKit.lspkg/NavigationDataComponent/EditableUserPosition";
import {SceneObjectPlace} from "NavigationKit.lspkg/NavigationDataComponent/SceneObjectPlace";

export class PreviewNavigation {
  private readonly user: EditableUserPosition;
  private readonly places: SceneObjectPlace[];

  constructor(script: ScriptComponent, camera: Transform, origin: SceneObject, stops: ReadonlyArray<{title: string; description: string}>) {
    this.user = new EditableUserPosition(script, camera);
    this.places = stops.map((stop, index) => {
      const target = global.scene.createSceneObject("Preview destination " + stop.title);
      target.setParent(origin);
      target.getTransform().setLocalPosition(new vec3(-6 + index * 6, -1, -18 - index * 8));
      return new SceneObjectPlace(target, 10, stop.title, null, stop.description, this.user);
    });
  }

  position(index: number): vec3 {
    return this.places[index].getRelativePosition();
  }

  instruction(index: number): string {
    const place = this.places[index];
    const distance = this.user.getDistanceTo(place);
    const angle = this.user.getBearingTo(place);
    const direction = distance < 0.1 ? "At marker" :
      Math.abs(angle) < 0.12 ? "Ahead" : angle > 0 ? "Look right" : "Look left";
    return direction + "  |  " + distance.toFixed(1) + " m simulated";
  }
}
