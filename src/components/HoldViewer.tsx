import { useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { CollapseIcon, ExpandIcon, Rotate3DIcon, SwatchIcon } from "./icons";

const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);

const modelCache = new Map<string, Promise<GLTF>>();

// Start looking down at the model's top face; this is also the reset pose.
const START_ROTATION_X = Math.PI / 2;

function loadModel(url: string) {
  let request = modelCache.get(url);
  if (!request) {
    request = loader.loadAsync(url).catch((error) => {
      modelCache.delete(url);
      throw error;
    });
    modelCache.set(url, request);
  }
  return request;
}

type Dimensions = {
  width: number;
  height: number;
  depth: number;
};

const holdColors = [
  { name: "White", value: "#f4f4f4" },
  { name: "Grey", value: "#8c8c8c" },
  { name: "Black", value: "#4d4d4d" },
  { name: "Red", value: "#cf3f3f" },
] as const;

function applyColor(materials: THREE.Material[], color: string) {
  for (const material of materials) {
    const tinted = material as THREE.Material & { color?: THREE.Color };
    tinted.color?.set(color);
  }
}

const LIGHT_CANVAS_LUMINANCE_THRESHOLD = 0.12;

function isDarkColor(hex: string) {
  const value = Number.parseInt(hex.slice(1), 16);
  const [r, g, b] = [16, 8, 0].map((shift) => {
    const channel = ((value >> shift) & 0xff) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * r + 0.7152 * g + 0.0722 * b < LIGHT_CANVAS_LUMINANCE_THRESHOLD;
}

function cloneMaterials(object: THREE.Object3D) {
  const materials: THREE.Material[] = [];

  object.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    const cloned = Array.isArray(child.material)
      ? child.material.map((material) => material.clone())
      : child.material.clone();
    const clonedMaterials = Array.isArray(cloned) ? cloned : [cloned];

    for (const material of clonedMaterials) {
      if (material instanceof THREE.MeshStandardMaterial) {
        material.metalness = 0.15;
        material.roughness = 0.6;
      }
    }

    child.material = cloned;
    materials.push(...clonedMaterials);
  });

  return materials;
}

type ViewerIconButtonProps = {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
};

function ViewerIconButton({ label, active = false, onClick, children }: ViewerIconButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={`group relative grid size-9 place-items-center border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
        active
          ? "border-white bg-white text-neutral-950"
          : "border-line/60 bg-canvas/80 text-neutral-300 hover:text-white"
      }`}
    >
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 border border-line bg-canvas px-2 py-1 font-mono text-[10px] tracking-[0.2em] whitespace-nowrap text-neutral-300 uppercase opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        {label}
      </span>
    </button>
  );
}

type ColorPickerProps = {
  color: string;
  onSelect: (color: string) => void;
};

function ColorPicker({ color, onSelect }: ColorPickerProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <ViewerIconButton
        label="model color"
        active={open}
        onClick={() => setOpen((current) => !current)}
      >
        <SwatchIcon className="size-4" color={color} />
      </ViewerIconButton>

      {open && (
        <div className="absolute bottom-full left-1/2 z-30 mb-2 flex -translate-x-1/2 gap-2 border border-line bg-canvas p-2 shadow-lg">
          {holdColors.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                onSelect(option.value);
                setOpen(false);
              }}
              aria-label={`Set color to ${option.name}`}
              aria-pressed={color === option.value}
              className={`size-6 border transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                color === option.value
                  ? "border-white outline-2 outline-white outline-offset-2"
                  : "border-line"
              }`}
              style={{ backgroundColor: option.value }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

type HoldViewerProps = {
  model: string;
  className?: string;
  showRotationControl?: boolean;
  showMeasurements?: boolean;
  showFullPageControl?: boolean;
  showColorPicker?: boolean;
  autoRotate?: boolean;
};

export function HoldViewer({
  model,
  className = "",
  showRotationControl = false,
  showMeasurements = false,
  showFullPageControl = false,
  showColorPicker = false,
  autoRotate = true,
}: HoldViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [dimensions, setDimensions] = useState<Dimensions | null>(null);
  const [gridPercent, setGridPercent] = useState<number | null>(null);
  const [manualRotation, setManualRotation] = useState(false);
  const [fullPage, setFullPage] = useState(false);
  const [color, setColor] = useState<string>(holdColors[0].value);
  const manualRotationRef = useRef(manualRotation);
  const autoRotateRef = useRef(autoRotate);
  const colorRef = useRef(color);
  const materialsRef = useRef<THREE.Material[]>([]);
  const pivotRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    manualRotationRef.current = manualRotation;
  }, [manualRotation]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (!autoRotate) pivotRef.current?.rotation.set(START_ROTATION_X, 0, 0);
  }, [autoRotate]);

  useEffect(() => {
    colorRef.current = color;
    applyColor(materialsRef.current, color);
  }, [color]);

  useEffect(() => {
    if (!fullPage) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFullPage(false);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [fullPage]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    setStatus("loading");
    setDimensions(null);
    setGridPercent(null);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    camera.position.set(0, 0, 120);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
    keyLight.position.set(5, 6, 8);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xffffff, 0.6);
    fillLight.position.set(-6, 2, -6);
    scene.add(fillLight);

    scene.add(new THREE.AmbientLight(0xffffff, 0.35));

    const pivot = new THREE.Group();
    pivot.rotation.x = START_ROTATION_X;
    scene.add(pivot);
    pivotRef.current = pivot;

    let dragging = false;
    let previousX = 0;
    let previousY = 0;

    const handlePointerDown = (event: PointerEvent) => {
      if (!manualRotationRef.current || event.button !== 0) return;
      dragging = true;
      previousX = event.clientX;
      previousY = event.clientY;
      renderer.domElement.setPointerCapture(event.pointerId);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!dragging || !manualRotationRef.current) return;
      const deltaX = event.clientX - previousX;
      const deltaY = event.clientY - previousY;
      previousX = event.clientX;
      previousY = event.clientY;
      pivot.rotation.y += deltaX * 0.01;
      pivot.rotation.x += deltaY * 0.01;
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      if (renderer.domElement.hasPointerCapture(event.pointerId)) {
        renderer.domElement.releasePointerCapture(event.pointerId);
      }
    };

    renderer.domElement.addEventListener("pointerdown", handlePointerDown);
    renderer.domElement.addEventListener("pointermove", handlePointerMove);
    renderer.domElement.addEventListener("pointerup", handlePointerUp);
    renderer.domElement.addEventListener("pointercancel", handlePointerUp);

    const resize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();

    const url = `${import.meta.env.BASE_URL}models/${model}`;
    loadModel(url)
      .then((gltf) => {
        if (cancelled) return;

        const object = gltf.scene.clone(true);
        materialsRef.current = cloneMaterials(object);
        applyColor(materialsRef.current, colorRef.current);
        object.scale.setScalar(0.5);
        object.updateMatrixWorld(true);

        const box = new THREE.Box3().setFromObject(object);
        const size = box.getSize(new THREE.Vector3());
        const maxDimension = Math.max(size.x, size.y, size.z);

        // GLB coordinates are millimetres; the viewer renders the model at half scale.
        const nativeSize = size.clone().multiplyScalar(2);

        object.position.sub(box.getCenter(new THREE.Vector3()));

        const fitDistance =
          (maxDimension / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))) * 1.5;
        camera.position.set(0, 0, fitDistance);
        camera.near = fitDistance / 100;
        camera.far = fitDistance * 100;
        camera.updateProjectionMatrix();

        const visibleWorldHeight =
          2 * fitDistance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const visibleNativeHeight = visibleWorldHeight * 2;

        setDimensions({
          width: Math.round(nativeSize.x),
          height: Math.round(nativeSize.y),
          depth: Math.round(nativeSize.z),
        });
        setGridPercent((10 / visibleNativeHeight) * 100);

        pivot.add(object);
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });

    renderer.setAnimationLoop(() => {
      if (!manualRotationRef.current && autoRotateRef.current) {
        pivot.rotation.y += 0.01;
        pivot.rotation.x += 0.01;
      }
      renderer.render(scene, camera);
    });

    return () => {
      cancelled = true;
      observer.disconnect();
      renderer.setAnimationLoop(null);
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      renderer.domElement.removeEventListener("pointermove", handlePointerMove);
      renderer.domElement.removeEventListener("pointerup", handlePointerUp);
      renderer.domElement.removeEventListener("pointercancel", handlePointerUp);
      for (const material of materialsRef.current) material.dispose();
      materialsRef.current = [];
      pivotRef.current = null;
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [model]);

  const showControls = showFullPageControl || showRotationControl || showColorPicker;
  const lightCanvas = isDarkColor(color);

  return (
    <div
      className={
        fullPage
          ? `fixed inset-0 z-50 flex flex-col p-5 ${
              lightCanvas ? "bg-neutral-200" : "bg-canvas"
            }`
          : "flex flex-col gap-3"
      }
    >
      <div
        className={`relative grid min-h-0 place-items-center overflow-hidden [container-type:size] ${
          fullPage
            ? "flex-1"
            : `border ${
                lightCanvas
                  ? "border-line/60 bg-neutral-200"
                  : "border-line/40 bg-neutral-900/20"
              } ${className}`
        } ${
          showRotationControl && manualRotation
            ? "touch-none cursor-grab active:cursor-grabbing"
            : ""
        }`}
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${
            lightCanvas
              ? "bg-[linear-gradient(to_right,rgba(0,0,0,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.06)_1px,transparent_1px)]"
              : "bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)]"
          }`}
          style={{
            backgroundSize: gridPercent ? `${gridPercent}cqh ${gridPercent}cqh` : "40px 40px",
          }}
        />
        <div ref={containerRef} className="absolute inset-0" />
        {showMeasurements && dimensions && (
          <div
            className={`pointer-events-none absolute bottom-3 left-3 z-10 flex flex-col gap-1 font-mono text-[10px] tracking-[0.18em] whitespace-nowrap uppercase ${
              lightCanvas ? "text-neutral-600" : "text-neutral-500"
            }`}
          >
            <span>
              ~{dimensions.width} × {dimensions.height} × {dimensions.depth} mm
            </span>
            <span>each cell = 10 mm</span>
          </div>
        )}
        {status !== "ready" && (
          <p
            className={`relative font-mono text-[10px] tracking-[0.3em] uppercase ${
              lightCanvas ? "text-neutral-600" : "text-neutral-500"
            }`}
          >
            {status === "error" ? "model unavailable" : "loading"}
          </p>
        )}
      </div>

      {showControls && (
        <div
          className={`flex flex-wrap items-center gap-2 ${
            fullPage ? "justify-center border-t border-line/60 pt-4" : ""
          }`}
        >
          {showRotationControl && (
            <ViewerIconButton
              label={manualRotation ? "auto rotate" : "manual rotate"}
              active={manualRotation}
              onClick={() => setManualRotation((current) => !current)}
            >
              <Rotate3DIcon className="size-4" />
            </ViewerIconButton>
          )}
          {showColorPicker && <ColorPicker color={color} onSelect={setColor} />}
          {showFullPageControl && (
            <ViewerIconButton
              label={fullPage ? "exit full page" : "full page"}
              active={fullPage}
              onClick={() => setFullPage((current) => !current)}
            >
              {fullPage ? <CollapseIcon className="size-4" /> : <ExpandIcon className="size-4" />}
            </ViewerIconButton>
          )}
        </div>
      )}
    </div>
  );
}
