type Point = readonly [number, number];
type Color = readonly [number, number, number, number];

const gold: Color = [1, 0.73, 0.31, 1];
const ice: Color = [0.39, 0.85, 1, 1];
const blue: Color = [0.3, 0.52, 1, 1];

class Drawing {
  private readonly vertices: number[] = [];
  private readonly indices: number[] = [];

  line(a: Point, b: Point, color: Color, width = 0.18): void {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const length = Math.sqrt(dx * dx + dy * dy);
    const x = -dy * width / (2 * length);
    const y = dx * width / (2 * length);
    const i = this.vertices.length / 7;
    this.vertices.push(
      a[0] - x, a[1] - y, 0, ...color,
      b[0] - x, b[1] - y, 0, ...color,
      b[0] + x, b[1] + y, 0, ...color,
      a[0] + x, a[1] + y, 0, ...color,
    );
    this.indices.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }

  path(points: readonly Point[], color: Color): void {
    for (let i = 1; i < points.length; i++) this.line(points[i - 1], points[i], color);
  }

  arc(x: number, y: number, rx: number, ry: number, radians: number, color: Color): void {
    const points: Point[] = [];
    for (let i = 0; i <= 24; i++) {
      const angle = radians * i / 24;
      points.push([x + Math.cos(angle) * rx, y + Math.sin(angle) * ry]);
    }
    this.path(points, color);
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

/** Original architectural diagrams at schematic scale. */
export function landmarkDiagram(stop: number, chapter: number): RenderMesh {
  const pen = new Drawing();
  if (stop === 0 && chapter === 0) {
    pen.path([[-9,-2],[-9,2],[-2,2],[-2,3.8],[2,3.8],[2,2],[9,2],[9,-2],[-9,-2]], gold);
    pen.arc(-5, -1.8, 3, 2.8, Math.PI, ice);
    pen.arc(5, -1.8, 3, 2.8, Math.PI, ice);
    pen.arc(0, 2.3, 0.85, 0.85, 2 * Math.PI, ice);
    pen.path([[0.5,2.1],[0,2.3],[0,2.9]], gold);
  } else if (stop === 0) {
    for (let x = -8; x <= 8; x += 2) {
      pen.line([x,-2], [x * 0.55,2.4], ice);
      pen.line([x,-2], [(x + 1) * 0.55,2.4], blue);
    }
    pen.arc(0, -2, 8.6, 4.8, Math.PI, gold);
    pen.line([-9,-2], [9,-2], gold);
  } else if (stop === 1) {
    pen.path([[-9,2.8],[-7,2.8],[-7,1.7],[-5,1.7],[-5,0.6],[-3,0.6],[-3,-0.5],[-1.5,-0.5],[-1.5,-2],[-9,-2],[-9,2.8]], gold);
    pen.path([[9,2.8],[7,2.8],[7,1.7],[5,1.7],[5,0.6],[3,0.6],[3,-0.5],[1.5,-0.5],[1.5,-2],[9,-2],[9,2.8]], gold);
    pen.line([-9,-2], [9,-2], ice);
    if (chapter === 1) {
      pen.path([[-8,1.6],[-6,1.6],[-6,0.5],[-4,0.5],[-4,-0.6],[-2.4,-0.6]], ice);
      pen.path([[8,1.6],[6,1.6],[6,0.5],[4,0.5],[4,-0.6],[2.4,-0.6]], ice);
    }
  } else {
    pen.path([[-9,-2.6],[9,-2.6],[9,2.6],[-9,2.6],[-9,-2.6]], gold);
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      const x = Math.cos(a);
      const y = Math.sin(a);
      const span = Math.min(9 / Math.abs(x), 2.6 / Math.abs(y));
      pen.line([x * 2.1,y * 1.12], [x * span,y * span], chapter === 1 && i % 3 === 0 ? gold : ice);
    }
    pen.arc(0,0,2.1,1.12,2 * Math.PI, gold);
  }
  return pen.mesh();
}

export function routeDiagram(stops: readonly number[] = [-10, 0, 10]): RenderMesh {
  const pen = new Drawing();
  pen.line([stops[0],0], [stops[stops.length - 1],0], blue, 0.32);
  for (const x of stops) pen.arc(x,0,0.56,0.56,2 * Math.PI, ice);
  return pen.mesh();
}

export function trainMarker(): RenderMesh {
  const pen = new Drawing();
  pen.path([[-0.8,-0.36],[0.8,-0.36],[0.8,0.36],[-0.8,0.36],[-0.8,-0.36]], gold);
  pen.line([0,-0.36], [0,0.36], gold);
  return pen.mesh();
}

export function directionArrow(): RenderMesh {
  const pen = new Drawing();
  pen.line([-2.4,-0.85], [0,0.85], ice, 0.4);
  pen.line([0,0.85], [2.4,-0.85], ice, 0.4);
  return pen.mesh();
}
