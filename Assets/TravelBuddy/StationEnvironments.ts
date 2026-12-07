type Point = readonly [number, number, number];
type Color = readonly [number, number, number];

class SetGeometry {
  depthOffset = 0;
  private readonly vertices: number[] = [];
  private readonly indices: number[] = [];

  private face(a: Point, b: Point, c: Point, d: Point, color: Color, light = 1): void {
    const i = this.vertices.length / 7;
    for (const p of [a, b, c, d]) {
      this.vertices.push(p[0], p[1], p[2] + this.depthOffset, color[0] * light, color[1] * light, color[2] * light, 1);
    }
    this.indices.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }

  box(x: number, y: number, z: number, width: number, height: number, depth: number, color: Color): void {
    const l = x - width / 2, r = x + width / 2;
    const b = y, t = y + height;
    const f = z + depth / 2, k = z - depth / 2;
    this.face([r,b,k], [r,t,k], [r,t,f], [r,b,f], color, 0.73);
    this.face([l,b,f], [l,t,f], [l,t,k], [l,b,k], color, 0.83);
    this.face([l,t,k], [l,t,f], [r,t,f], [r,t,k], color, 1.12);
    this.face([l,b,f], [l,b,k], [r,b,k], [r,b,f], color, 0.66);
    this.face([l,b,f], [r,b,f], [r,t,f], [l,t,f], color);
    this.face([r,b,k], [l,b,k], [l,t,k], [r,t,k], color, 0.78);
  }

  arch(x: number, y: number, z: number, radius: number, thickness: number, color: Color): void {
    for (let i = 0; i < 24; i++) {
      const a = Math.PI * i / 24, b = Math.PI * (i + 1) / 24;
      const p = (r: number, angle: number): Point => [x + r * Math.cos(angle), y + r * Math.sin(angle), z];
      this.face(p(radius, a), p(radius + thickness, a), p(radius + thickness, b), p(radius, b), color);
    }
  }

  disk(x: number, y: number, z: number, radius: number, color: Color): void {
    this.arch(x, y, z, 0, radius, color);
    this.arch(x, y, z, 0, -radius, color);
  }

  pediment(x: number, y: number, z: number, width: number, height: number, color: Color): void {
    const left: Point = [x - width / 2, y, z];
    const right: Point = [x + width / 2, y, z];
    const peak: Point = [x, y + height, z];
    this.face(left, right, peak, peak, color);
  }

  mesh(): RenderMesh {
    const builder = new MeshBuilder([{name: "position", components: 3}, {name: "color", components: 4}]);
    builder.topology = MeshTopology.Triangles;
    builder.indexType = MeshIndexType.UInt16;
    builder.appendVerticesInterleaved(this.vertices);
    builder.appendIndices(this.indices);
    const mesh = builder.getMesh();
    builder.updateMesh();
    return mesh;
  }
}

const paving: Color = [0.16, 0.19, 0.22];
const seams: Color = [0.11, 0.14, 0.18];
const sky: Color = [0.07, 0.13, 0.23];
const glass: Color = [0.07, 0.19, 0.26];
const brick: Color = [0.49, 0.23, 0.15];
const brickTrim: Color = [0.68, 0.36, 0.22];
const concrete: Color = [0.42, 0.5, 0.53];
const stone: Color = [0.67, 0.6, 0.46];
const green: Color = [0.16, 0.33, 0.22];
const light: Color = [0.91, 0.67, 0.32];

function square(set: SetGeometry, floor: Color): void {
  set.box(0, -167, -440, 2500, 7, 2400, floor);
  set.box(0, -170, -1550, 2500, 1050, 12, sky);
  set.box(-1240, -170, -440, 12, 1050, 2230, sky);
  set.box(1240, -170, -440, 12, 1050, 2230, sky);
  set.box(0, -170, 670, 2500, 1050, 12, sky);
  set.box(0, 865, -440, 2500, 12, 2230, sky);
  for (let x = -1000; x <= 1000; x += 100) set.box(x, -159.9, -520, 1.5, 0.2, 2120, seams);
  for (let z = -1480; z <= 650; z += 95) set.box(0, -159.8, z, 2200, 0.2, 1.6, seams);
}

function kingsCross(set: SetGeometry): void {
  square(set, paving);
  // The brick clock tower and twin arches are a stylized station facade.
  set.depthOffset = -545;
  set.box(0, -160, -735, 860, 390, 85, brick);
  set.box(0, 215, -710, 96, 151, 120, brickTrim);
  set.box(0, 348, -705, 122, 24, 141, brick);
  set.disk(0, 300, -643, 28, light);
  set.box(0, 299, -641, 3.5, 17, 2, glass);
  set.box(7, 298, -641, 16, 3.5, 2, glass);
  for (const x of [-210, 210]) {
    set.box(x, -160, -690, 260, 185, 6, glass);
    set.arch(x, 25, -686, 130, 14, brickTrim);
    set.arch(x, 25, -687, 0, 130, glass);
    set.box(x - 137, -160, -688, 14, 185, 9, brickTrim);
    set.box(x + 137, -160, -688, 14, 185, 9, brickTrim);
    for (const offset of [-74, -24, 24, 74]) set.box(x + offset, -160, -682, 4, 212, 4, brickTrim);
  }
  set.box(0, 192, -683, 856, 12, 12, brickTrim);
  set.depthOffset = 0;
  for (const x of [-280, 280]) {
    set.box(x, -161, -300, 135, 35, 43, brick);
    set.box(x, -126, -300, 145, 9, 51, stone);
    set.box(x * 1.2, -160, -455, 9, 204, 9, seams);
    set.box(x * 1.2, 41, -455, 28, 19, 25, light);
  }
}

function russellSquare(set: SetGeometry): void {
  square(set, [0.23, 0.27, 0.27]);
  // The Brunswick Centre's outdoor precinct and stepped housing terraces.
  for (const side of [-1, 1]) {
    for (let tier = 0; tier < 5; tier++) {
      const x = side * (290 + tier * 36);
      const y = -160 + tier * 68;
      set.box(x, y, -635, 255 - tier * 10, 62, 820, concrete);
      const inward = x - side * (121 - tier * 5);
      for (let z = -990; z <= -230; z += 88) {
        set.box(inward, y + 16, z, 10, 31, 54, tier === 0 ? glass : [0.14, 0.27, 0.29]);
        if (tier === 0) set.box(inward - side * 5, y + 47, z, 22, 5, 65, light);
      }
    }
    for (const z of [-340, -620, -870]) {
      set.box(side * 133, -160, z, 100, 29, 86, concrete);
      set.box(side * 133, -130, z, 86, 19, 72, green);
      set.box(side * 133, -118, z, 11, 105, 11, brick);
      set.box(side * 133, -36, z, 61, 51, 53, green);
    }
  }
  set.box(0, -162, -1090, 236, 103, 24, concrete);
}

function holborn(set: SetGeometry): void {
  square(set, [0.21, 0.21, 0.25]);
  // Holborn's landmark stop is the British Museum, shown as a columned forecourt.
  set.depthOffset = -535;
  set.box(0, -160, -725, 970, 328, 142, stone);
  set.box(0, -160, -641, 560, 280, 6, [0.37, 0.34, 0.29]);
  set.box(0, -160, -535, 620, 17, 191, stone);
  set.box(0, -143, -555, 620, 18, 164, stone);
  set.box(0, -125, -577, 620, 17, 139, stone);
  for (let x = -259; x <= 259; x += 74) {
    set.box(x, -108, -596, 41, 21, 42, stone);
    set.box(x, -87, -596, 23, 254, 26, stone);
    set.box(x, 167, -596, 36, 15, 40, light);
    for (const rib of [-7, 0, 7]) set.box(x + rib, -83, -580, 2, 245, 4, concrete);
  }
  set.box(0, 182, -602, 592, 31, 54, stone);
  set.pediment(0, 213, -571, 590, 111, light);
  set.pediment(0, 224, -569, 492, 78, stone);
  set.depthOffset = 0;
  for (const x of [-385, 385]) {
    set.box(x, -118, -330, 48, 94, 51, green);
    set.box(x, -160, -330, 64, 42, 62, stone);
  }
}

/** Local 3D illustrations for Lens Studio. Physical Specs retain the real view. */
export class StationEnvironments {
  private readonly stations: SceneObject[];
  private active = -1;

  constructor(parent: SceneObject, material: Material) {
    const names = ["King's Cross station set", "Russell Square station set", "Holborn station set"];
    this.stations = [kingsCross, russellSquare, holborn].map((build, index) => {
      const object = global.scene.createSceneObject(names[index]);
      object.setParent(parent);
      object.layer = parent.layer;
      const geometry = new SetGeometry();
      build(geometry);
      const visual = object.createComponent("Component.RenderMeshVisual");
      visual.mainMaterial = material;
      visual.mesh = geometry.mesh();
      object.enabled = false;
      return object;
    });
  }

  show(index: number): void {
    if (index === this.active) return;
    if (this.active >= 0) this.stations[this.active].enabled = false;
    this.stations[index].enabled = true;
    this.active = index;
  }
}
