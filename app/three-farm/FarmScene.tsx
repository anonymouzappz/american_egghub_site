"use client";

import { OrbitControls, Stars, useCursor } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import Image from "next/image";
import Link from "next/link";
import {
  type ComponentRef,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { TOUCH } from "three";
import {
  type AnimalCall,
  FarmLivestock,
  farmViews,
  isInsideLivestockPen,
} from "./FarmLivestock";
import { Board, Coop, Hen, Meadow, type Vec3 } from "./FarmModels";
import styles from "./FarmScene.module.css";

const baskets = [
  {
    label: "For sellers",
    description:
      "Create a farm profile, list eggs, and connect with nearby buyers.",
  },
  {
    label: "For buyers",
    description:
      "Find fresh local eggs and farm goods, with pickup and delivery options.",
  },
];

function subscribeToMotion(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function SoundLayer() {
  const [playing, setPlaying] = useState(false);
  const tracks = useRef<HTMLAudioElement[]>([]);

  useEffect(
    () => () => {
      for (const track of tracks.current) track.pause();
    },
    [],
  );

  function toggleSounds() {
    if (playing) {
      for (const track of tracks.current) track.pause();
      setPlaying(false);
      return;
    }
    if (!tracks.current.length) {
      tracks.current = ["/sounds/wind.mp3", "/sounds/chickens.mp3"].map(
        (url, i) => {
          const audio = new Audio(url);
          audio.loop = true;
          audio.volume = i ? 0.26 : 0.18;
          return audio;
        },
      );
    }
    tracks.current.forEach((track) => {
      void track.play().catch(() => {});
    });
    setPlaying(true);
  }

  return (
    <button type="button" onClick={toggleSounds} aria-pressed={playing}>
      Ambience {playing ? "on" : "off"}
    </button>
  );
}

function Fence() {
  const timber = "#95714e";
  return (
    <group>
      {[-3.18, 2.95].map((z) => (
        <group key={z} position={[0, 0, z]}>
          {[-4.75, -3.17, -1.59, 0, 1.59, 3.17, 4.75].map((x) => (
            <Board
              key={x}
              at={[x, 0.49, 0]}
              size={[0.13, 0.98, 0.13]}
              color={timber}
            />
          ))}
          {[0.31, 0.7].map((y) => (
            <Board
              key={y}
              at={[0, y, 0]}
              size={[9.64, 0.11, 0.083]}
              color={timber}
            />
          ))}
        </group>
      ))}
      {[-4.75, 4.75].map((x) => (
        <group key={x} position={[x, 0, -0.11]} rotation={[0, Math.PI / 2, 0]}>
          {[-1.54, 0, 1.54].map((p) => (
            <Board
              key={p}
              at={[p, 0.49, 0]}
              size={[0.13, 0.98, 0.13]}
              color={timber}
            />
          ))}
          {[0.31, 0.7].map((y) => (
            <Board
              key={y}
              at={[0, y, 0]}
              size={[6.15, 0.11, 0.083]}
              color={timber}
            />
          ))}
        </group>
      ))}
    </group>
  );
}

function Basket({
  at,
  selected,
  select,
}: {
  at: Vec3;
  selected: boolean;
  select: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);
  return (
    <group position={at}>
      <Board at={[0, 0.28, 0]} size={[0.82, 0.1, 0.64]} color="#9c7450" />
      {[-1, 1].flatMap((x) =>
        [-1, 1].map((z) => (
          <Board
            key={`${x},${z}`}
            at={[x * 0.32, 0.135, z * 0.24]}
            size={[0.085, 0.27, 0.085]}
            color="#765338"
          />
        )),
      )}
      {/* The horizontal reeds sit around an open top so the eggs remain visible. */}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: 3D raycast target with equivalent footer buttons. */}
      <group
        onClick={(event) => {
          event.stopPropagation();
          if (event.delta < 5) select();
        }}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <mesh position={[0, 0.365, 0]} castShadow>
          <cylinderGeometry args={[0.31, 0.25, 0.08, 24]} />
          <meshStandardMaterial color="#8f5835" />
        </mesh>
        {Array.from({ length: 8 }, (_, index) => index).map((i) => (
          <mesh
            key={`reed-${i}`}
            position={[0, 0.39 + i * 0.02, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
          >
            <torusGeometry
              args={[0.255 + i * 0.009, i === 7 ? 0.022 : 0.013, 5, 28]}
            />
            <meshStandardMaterial
              color={
                hovered || selected ? "#dcaa6a" : i % 2 ? "#b17b4a" : "#c18c58"
              }
              roughness={1}
            />
          </mesh>
        ))}
        {Array.from({ length: 5 }, (_, index) => index).map((i) => (
          <mesh
            key={`egg-${i}`}
            position={[
              Math.cos(i * 2.4) * 0.155,
              0.525,
              Math.sin(i * 2.4) * 0.155,
            ]}
            rotation={[0.26 * Math.sin(i), i, 0.24]}
            scale={[0.079, 0.107, 0.079]}
            castShadow
          >
            <sphereGeometry args={[1, 14, 10]} />
            <meshStandardMaterial
              color={["#f0e2c5", "#c78b59", "#e2b583"][i % 3]}
              roughness={0.7}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function FarmCamera({ view, still }: { view: number; still: boolean }) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera, size, invalidate } = useThree();
  const aspect = size.width / Math.max(size.height, 1);
  const framing = Math.max(1, 1.28 / Math.max(aspect, 0.65));

  useLayoutEffect(() => {
    const orbit = controls.current;
    if (!orbit) return;
    const { target, offset } = farmViews[view];
    orbit.target.set(...target);
    camera.position.set(
      target[0] + offset[0] * framing,
      target[1] + offset[1] * framing,
      target[2] + offset[2] * framing,
    );
    orbit.update();
    invalidate();
  }, [camera, framing, invalidate, view]);

  return (
    <OrbitControls
      key={view}
      ref={controls}
      enablePan={false}
      enableDamping={!still}
      minDistance={4.5}
      maxDistance={45}
      maxPolarAngle={Math.PI / 2.14}
      touches={{ ONE: TOUCH.ROTATE, TWO: TOUCH.DOLLY_ROTATE }}
    />
  );
}

function FarmWorld({
  view,
  night,
  still,
  selected,
  select,
  greet,
}: {
  view: number;
  night: boolean;
  still: boolean;
  selected: number | null;
  select: (index: number) => void;
  greet: (call: AnimalCall) => void;
}) {
  const sky = night ? "#162638" : "#becfd0";
  return (
    <>
      <color attach="background" args={[sky]} />
      <fog attach="fog" args={[sky, 29, 58]} />
      <hemisphereLight
        args={[night ? "#a9c4f1" : "#fff3df", "#75674b", night ? 1.15 : 2.1]}
      />
      <directionalLight
        position={[4, 8, 4]}
        color={night ? "#a8c1ff" : "#ffe5bd"}
        intensity={night ? 0.9 : 2.65}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
        shadow-normalBias={0.025}
      />
      {night && <Stars radius={35} depth={10} count={750} factor={2} fade />}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial
          color={night ? "#354633" : "#7c8b55"}
          roughness={1}
        />
      </mesh>
      <mesh
        position={[0, 0.011, -0.1]}
        scale={[5.35, 3.75, 1]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <circleGeometry args={[1, 72]} />
        <meshStandardMaterial color="#a38361" roughness={1} />
      </mesh>
      {Array.from({ length: 34 }, (_, index) => index).map((i) => (
        <mesh
          key={`stone-${i}`}
          position={[
            Math.sin(i * 78.4) * 4.55,
            0.017,
            Math.cos(i * 54.3) * 2.75,
          ]}
          scale={[0.08 + (i % 5) * 0.047, 0.012, 0.085]}
          receiveShadow
        >
          <sphereGeometry args={[1, 7, 5]} />
          <meshStandardMaterial
            color={i % 2 ? "#af906e" : "#987c60"}
            roughness={1}
          />
        </mesh>
      ))}
      <Meadow exclude={isInsideLivestockPen} />
      {Array.from({ length: 21 }, (_, index) => index).map((i) => (
        <group
          key={`tree-${i}`}
          position={[(i - 10) * 1.4, 0, -13.4 - Math.sin(i * 31) * 1.8]}
        >
          <Board at={[0, 0.85, 0]} size={[0.18, 1.7, 0.19]} color="#655845" />
          {[0, 1, 2].map((j) => (
            <mesh
              key={j}
              position={[
                (j - 1) * 0.49,
                2.04 + Math.cos(i + j) * 0.38,
                j * 0.28,
              ]}
              scale={[0.94, 1.18 + Math.sin(i) * 0.22, 0.86]}
            >
              <icosahedronGeometry args={[1, 2]} />
              <meshStandardMaterial
                color={["#69794e", "#657a52", "#7a8758"][(i + j) % 3]}
                roughness={1}
                flatShading
              />
            </mesh>
          ))}
        </group>
      ))}
      <Fence />
      <Coop night={night} />
      <FarmLivestock still={still} greet={greet} />
      <Hen
        at={[-2.45, 0.011, 1.8]}
        phase={1.1}
        plumage="#eee4d0"
        wing="#cdbca7"
        still={still}
        onSelect={() => greet("hen")}
      />
      <Hen
        at={[0.07, 0.011, 1.87]}
        phase={2.4}
        plumage="#ae6040"
        wing="#7e4430"
        still={still}
        onSelect={() => greet("hen")}
      />
      <Hen
        at={[0.9, 0.011, -1.18]}
        phase={6.1}
        plumage="#484643"
        wing="#262e2f"
        still={still}
        onSelect={() => greet("hen")}
      />
      <Hen
        at={[2.95, 0.011, -1.64]}
        phase={3.6}
        plumage="#9d9790"
        wing="#6e6e67"
        still={still}
        onSelect={() => greet("hen")}
      />
      <Hen
        at={[3.55, 0.011, 0.52]}
        phase={7.8}
        plumage="#b77747"
        wing="#884a31"
        still={still}
        onSelect={() => greet("hen")}
      />
      <Basket
        at={[-3.85, 0.011, 1.55]}
        selected={selected === 0}
        select={() => select(0)}
      />
      <Basket
        at={[2.2, 0.011, 1.83]}
        selected={selected === 1}
        select={() => select(1)}
      />
      <FarmCamera view={view} still={still} />
    </>
  );
}

export default function FarmScene() {
  const [view, setView] = useState(0);
  const [night, setNight] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const animalAudio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => () => animalAudio.current?.pause(), []);

  function playCall(call: AnimalCall) {
    animalAudio.current?.pause();
    const audio = new Audio(`/sounds/${call}-call.wav`);
    animalAudio.current = audio;
    audio.volume = 0.55;
    void audio.play().catch(() => {});
  }

  function greet(call: AnimalCall) {
    playCall(call);
    if (call === "hen") return;
    const pen = farmViews.findIndex((item) => item.call === call);
    if (pen >= 0) visit(pen);
  }
  const still = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );

  function visit(nextView: number) {
    setSelected(null);
    setView(nextView);
  }

  const currentView = farmViews[view];
  const details =
    selected === null
      ? currentView.fact && { title: currentView.name, text: currentView.fact }
      : { title: baskets[selected].label, text: baskets[selected].description };

  function select(index: number) {
    setSelected((current) => (current === index ? null : index));
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <span className={styles.brand}>
          <Image
            src="/assets/images/american_egghub.png"
            alt=""
            width={44}
            height={44}
            className={styles.logo}
          />
          American EggHub
        </span>
        <Link href="/landing" className={styles.headerLink}>
          Join the waitlist <span aria-hidden="true">↗</span>
        </Link>
      </header>
      <div className={styles.layout}>
        <section className={styles.intro}>
          <p className={styles.eyebrow}>Coming soon</p>
          <h1>
            Fresh eggs.
            <br />
            <em>Local farms.</em>
          </h1>
          <p className={styles.description}>
            American EggHub connects local egg buyers and sellers. Explore the
            farm, visit the animals, and select a basket to see how it works.
          </p>
          <Link href="/landing" className={styles.cta}>
            Join the waitlist <span aria-hidden="true">→</span>
          </Link>
        </section>
        <section aria-label="Interactive farm" className={styles.viewer}>
          <div className={styles.toolbar}>
            <h2>
              <span className={styles.dot} aria-hidden="true" />
              Explore the farm
            </h2>
            <div className={styles.controls}>
              <SoundLayer />
              <button
                type="button"
                onClick={() => setNight((value) => !value)}
                aria-pressed={night}
              >
                {night ? "Day mode" : "Night mode"}
              </button>
            </div>
          </div>
          <nav aria-label="Farm views" className={styles.views}>
            {farmViews.map(({ name }, index) => (
              <button
                key={name}
                type="button"
                aria-pressed={view === index}
                onClick={() => visit(index)}
              >
                {name}
              </button>
            ))}
            {currentView.call && (
              <button
                type="button"
                onClick={() => {
                  if (currentView.call) playCall(currentView.call);
                }}
              >
                Play animal call
              </button>
            )}
          </nav>
          <div className={styles.scene} data-night={night}>
            <Canvas
              shadows="percentage"
              dpr={[1, 1.55]}
              frameloop={still ? "demand" : "always"}
              camera={{ position: [5.2, 4.65, 9.9], fov: 49 }}
              fallback={
                <p className={styles.fallback}>The 3D farm requires WebGL.</p>
              }
            >
              <FarmWorld
                view={view}
                night={night}
                still={still}
                selected={selected}
                select={select}
                greet={greet}
              />
            </Canvas>
          </div>
          <div className={styles.footer}>
            <span>
              Tap an animal to hear it · Drag to rotate · Scroll or pinch to
              zoom
            </span>
            <div>
              {baskets.map(({ label }, index) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={selected === index}
                  onClick={() => select(index)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className={styles.details} aria-live="polite">
            {details && (
              <p>
                <strong>{details.title}.</strong> {details.text}
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
