import {
  AmbientLight,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import { Mannequin, type Landmarks } from './mannequin';
import type { Camera, Guide, Motion, View } from './motion';

const BACKGROUND = new Color('#f2f1ef');

function createBarbell(): Group {
  const barbell = new Group();
  const steel = new MeshStandardMaterial({ color: '#8d9399', metalness: 0.7, roughness: 0.35 });
  const rubber = new MeshStandardMaterial({ color: '#33383d', roughness: 0.7 });
  const add = (radius: number, length: number, x: number, material: MeshStandardMaterial) => {
    const mesh = new Mesh(new CylinderGeometry(radius, radius, length, 48), material);
    mesh.rotation.z = Math.PI / 2;
    mesh.position.x = x;
    mesh.castShadow = true;
    barbell.add(mesh);
  };
  add(0.014, 1.8, 0, steel);
  for (const side of [1, -1]) {
    add(0.15, 0.045, side * 0.72, rubber);
    add(0.11, 0.035, side * 0.765, rubber);
    add(0.026, 0.03, side * 0.8, steel);
  }
  return barbell;
}

/** A thin green line between two points. */
class GuideLine {
  readonly mesh = new Mesh(
    new CylinderGeometry(0.009, 0.009, 1, 12),
    new MeshBasicMaterial({ color: '#0d9488', depthTest: false, transparent: true, opacity: 0.9 }),
  );

  connect(from: Vector3, to: Vector3): void {
    const line = to.clone().sub(from);
    this.mesh.visible = true;
    this.mesh.renderOrder = 1;
    this.mesh.scale.y = line.length();
    this.mesh.position.copy(from).addScaledVector(line, 0.5);
    this.mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), line.normalize());
  }
}

/** The 3D scene: mannequin, barbell, floor, light and camera. */
export class Stage {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(30, 1, 0.1, 20);
  private readonly barbell = createBarbell();
  private readonly guides = [new GuideLine(), new GuideLine()];
  private readonly motion: Motion;
  private readonly mannequin: Mannequin;
  /** Where the camera is now, on its way to the chosen view. */
  private current: Camera | undefined;

  constructor(canvas: HTMLCanvasElement, motion: Motion) {
    this.motion = motion;
    this.mannequin = new Mannequin(motion.muscles);
    this.renderer = new WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.scene.background = BACKGROUND;

    const sun = new DirectionalLight('#fff6ea', 2.3);
    sun.position.set(1.8, 3.2, 2.4);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -1.5, right: 1.5, top: 2, bottom: -1 });
    sun.shadow.normalBias = 0.02;
    const back = new DirectionalLight('#e4efff', 1.1);
    back.position.set(-2, 2, -2.5);
    const sky = new HemisphereLight('#ffffff', '#cfc8bf', 1.3);

    const floor = new Mesh(
      new CircleGeometry(1.15, 64),
      new MeshStandardMaterial({ color: '#e3e1dd', roughness: 1 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;

    this.scene.add(sun, back, sky, new AmbientLight('#ffffff', 0.3), floor);
    this.scene.add(this.mannequin.object, this.barbell, ...this.guides.map(({ mesh }) => mesh));
  }

  resize(width: number, height: number): void {
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  /**
   * Draws one moment. `turned` is how far the viewer turned the figure, in
   * degrees, and `glide` how much of the way to a new view the camera moves
   * (1 = jump there).
   */
  render(seconds: number, view: View, { turned = 0, glide = 1 } = {}): void {
    const pose = this.motion.poseAt(seconds);
    this.drawGuide(view.guide, this.mannequin.setPose(pose));
    this.barbell.position.copy(pose.bar);

    const wanted = view.camera(pose);
    wanted.around += turned;
    const from = this.current ?? wanted;
    this.current = {
      around: MathUtils.lerp(from.around, wanted.around, glide),
      above: MathUtils.lerp(from.above, wanted.above, glide),
      distance: MathUtils.lerp(from.distance, wanted.distance, glide),
      target: from.target.clone().lerp(wanted.target, glide),
    };
    const { around, above, distance, target } = this.current;
    // On a narrow canvas, step back so that the sides still fit.
    const fit = Math.max(1, 1 / this.camera.aspect);
    this.camera.position
      .setFromSphericalCoords(
        distance * fit,
        MathUtils.degToRad(90 - above),
        MathUtils.degToRad(around),
      )
      .add(target);
    this.camera.lookAt(target);
    this.renderer.render(this.scene, this.camera);
  }

  private drawGuide(guide: Guide | undefined, { knees, toes, back }: Landmarks): void {
    this.guides.forEach((line, i) => {
      line.mesh.visible = false;
      if (guide === 'kneesOverToes') line.connect(knees[i]!, toes[i]!);
      if (guide === 'straightBack' && i === 0) line.connect(...back);
    });
  }

  dispose(): void {
    this.mannequin.dispose();
    this.scene.traverse((child) => {
      if (!(child instanceof Mesh)) return;
      (child.geometry as CylinderGeometry).dispose();
      (child.material as MeshStandardMaterial).dispose();
    });
    this.renderer.dispose();
  }
}
