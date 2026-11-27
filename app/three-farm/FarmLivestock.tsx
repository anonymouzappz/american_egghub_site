import { useCursor } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import type { Group } from "three";
import { Board, type Vec3 } from "./FarmModels";

const pens = [
  {
    name: "Cattle",
    fact: "Cattle pull grass with their tongues and later chew it again as cud. Their pen has an open grazing area, a shaded shelter, and a water trough.",
    kind: "cow",
    center: [-8.8, 0, -0.6],
    color: "#8a5741",
    ground: "#85905c",
  },
  {
    name: "Sheep",
    fact: "Sheep graze together in flocks. Their wool grows continuously in many breeds, so farmers shear them regularly. The covered shelter gives the flock a dry place to rest.",
    kind: "sheep",
    center: [8.8, 0, -0.6],
    color: "#776d52",
    ground: "#8c995f",
  },
  {
    name: "Pigs",
    fact: "Pigs use their strong snouts to root through soil for food. They also wallow in mud to cool off. Their pen has soft ground to explore and a covered place to rest.",
    kind: "pig",
    center: [1, 0, -8.1],
    color: "#a3674d",
    ground: "#98745b",
  },
] as const satisfies ReadonlyArray<{
  name: string;
  fact: string;
  kind: string;
  center: Vec3;
  color: string;
  ground: string;
}>;

const penHalfWidth = 3.5;
const penHalfDepth = 3;

export function isInsideLivestockPen(x: number, z: number) {
  return pens.some(
    ({ center }) =>
      Math.abs(x - center[0]) < penHalfWidth + 0.1 &&
      Math.abs(z - center[2]) < penHalfDepth + 0.1,
  );
}

export type AnimalCall = "hen" | (typeof pens)[number]["kind"];

type FarmView = {
  name: string;
  target: Vec3;
  offset: Vec3;
  fact?: string;
  call?: AnimalCall;
};

export const farmViews: readonly FarmView[] = [
  {
    name: "Chickens",
    call: "hen",
    target: [-0.45, 0.92, -0.1],
    offset: [5.65, 3.73, 10],
  },
  ...pens.map<FarmView>(({ name, center, fact, kind }) => ({
    name,
    fact,
    call: kind,
    target: [center[0], 0.85, center[2]],
    offset: [2.9, 3.4, 7.1],
  })),
  {
    name: "Whole farm",
    target: [0, 0.7, -3.1],
    offset: [7.8, 13, 20],
  },
];

type Kind = (typeof pens)[number]["kind"];

const builds = {
  cow: {
    coat: "#efe5d5",
    face: "#e8ddc8",
    feet: "#38322b",
    nose: "#bd8d80",
    height: 0.9,
    width: 0.35,
    length: 0.64,
  },
  sheep: {
    coat: "#e7ddc7",
    face: "#544a43",
    feet: "#544a43",
    nose: "#453d37",
    height: 0.59,
    width: 0.3,
    length: 0.44,
  },
  pig: {
    coat: "#cf927d",
    face: "#d79b86",
    feet: "#93685d",
    nose: "#b97369",
    height: 0.43,
    width: 0.3,
    length: 0.46,
  },
};

function Oval({ at, size, color }: { at: Vec3; size: Vec3; color: string }) {
  return (
    <mesh position={at} scale={size} castShadow>
      <sphereGeometry args={[1, 12, 9]} />
      <meshStandardMaterial color={color} roughness={0.86} />
    </mesh>
  );
}

function Livestock({
  kind,
  at,
  phase,
  still,
  onSelect,
}: {
  kind: Kind;
  at: Vec3;
  phase: number;
  still: boolean;
  onSelect: () => void;
}) {
  const { coat, face, feet, nose, height, width, length } = builds[kind];
  const head = useRef<Group>(null);
  const tail = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);

  useFrame(({ clock }) => {
    if (still || !head.current || !tail.current) return;
    const t = clock.elapsedTime + phase;
    const feeding = Math.max(0, Math.sin(t * 0.6)) ** 2;
    head.current.rotation.x = feeding * (kind === "cow" ? 1.12 : 0.88);
    head.current.rotation.y = Math.sin(t * 1.1) * (1 - feeding) * 0.19;
    tail.current.rotation.y = Math.sin(t * 4.4) * 0.32;
  });

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: The farm view buttons provide the same interaction by keyboard.
    <group
      position={at}
      rotation={[0, phase, 0]}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(event) => {
        event.stopPropagation();
        if (event.delta < 5) onSelect();
      }}
    >
      <Oval
        at={[0, height, 0]}
        size={[width, width * 0.99, length]}
        color={coat}
      />
      {kind === "cow" && (
        <>
          <Oval
            at={[0.245, height + 0.08, -0.14]}
            size={[0.116, 0.24, 0.29]}
            color="#33302c"
          />
          <Oval
            at={[-0.259, height - 0.025, 0.16]}
            size={[0.104, 0.22, 0.25]}
            color="#33302c"
          />
          <Oval
            at={[0.02, height + 0.28, -0.3]}
            size={[0.21, 0.081, 0.225]}
            color="#33302c"
          />
        </>
      )}
      {kind === "sheep" &&
        [-0.24, 0, 0.24].flatMap((z) =>
          [-0.17, 0, 0.17].map((x) => (
            <Oval
              key={`${x},${z}`}
              at={[x, height + 0.14, z]}
              size={[0.15, 0.16, 0.17]}
              color={coat}
            />
          )),
        )}
      {[-1, 1].flatMap((side) =>
        [-1, 1].map((end) => (
          <group
            key={`${side},${end}`}
            position={[side * width * 0.63, 0, end * length * 0.61]}
          >
            <Oval
              at={[0, height * 0.5, 0]}
              size={[width * 0.23, height * 0.53, width * 0.24]}
              color={kind === "sheep" ? feet : coat}
            />
            <Oval
              at={[0, 0.07, 0.02]}
              size={[width * 0.26, 0.07, width * 0.32]}
              color={feet}
            />
          </group>
        )),
      )}
      <Oval
        at={[0, height + width * 0.08, length * 0.63]}
        size={[width * 0.6, width * 0.66, length * 0.39]}
        color={coat}
      />
      <group ref={head} position={[0, height + width * 0.11, length * 0.69]}>
        <Oval
          at={[0, 0.02, 0.11]}
          size={[width * 0.62, width * 0.71, width * 0.92]}
          color={face}
        />
        <Oval
          at={[0, -0.055, width * 1.04]}
          size={[width * 0.57, width * 0.32, width * 0.22]}
          color={nose}
        />
        {[-1, 1].map((side) => (
          <group key={side}>
            <mesh
              position={[side * width * 0.62, width * 0.45, 0.06]}
              rotation={[0, 0, -side * 0.69]}
              castShadow
            >
              <coneGeometry args={[width * 0.27, width * 0.66, 9]} />
              <meshStandardMaterial color={face} roughness={0.95} />
            </mesh>
            <Oval
              at={[side * width * 0.49, 0.075, width * 0.69]}
              size={[0.027, 0.028, 0.024]}
              color="#261f1c"
            />
            {kind === "pig" && (
              <Oval
                at={[side * 0.042, -0.049, width * 1.25]}
                size={[0.019, 0.021, 0.012]}
                color="#784c45"
              />
            )}
          </group>
        ))}
      </group>
      <group ref={tail} position={[0, height + width * 0.24, -length * 0.75]}>
        {kind === "pig" ? (
          <>
            <Oval
              at={[0, 0.02, -0.085]}
              size={[0.024, 0.023, 0.105]}
              color={coat}
            />
            <mesh position={[0, 0.078, -0.15]}>
              <torusGeometry args={[0.062, 0.017, 7, 16]} />
              <meshStandardMaterial color={coat} />
            </mesh>
          </>
        ) : (
          <Oval
            at={[0, -height * 0.14, -0.115]}
            size={[0.042, height * 0.23, 0.055]}
            color={kind === "cow" ? feet : coat}
          />
        )}
      </group>
    </group>
  );
}

function AnimalPen({
  pen,
  still,
  onSelect,
}: {
  pen: (typeof pens)[number];
  still: boolean;
  onSelect: () => void;
}) {
  const { center, kind, color, ground } = pen;
  const timber = "#8a6b4d";
  return (
    <group position={center}>
      <mesh
        position={[0, 0.013, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[penHalfWidth * 2, penHalfDepth * 2]} />
        <meshStandardMaterial color={ground} roughness={1} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          {[-2.85, 0, 2.85].map((z) => (
            <Board
              key={z}
              at={[side * 3.42, 0.46, z]}
              size={[0.13, 0.92, 0.13]}
              color={timber}
            />
          ))}
          {[-1.7, 0, 1.7].map((x) => (
            <Board
              key={x}
              at={[x, 0.46, side * 2.85]}
              size={[0.13, 0.92, 0.13]}
              color={timber}
            />
          ))}
          {[0.29, 0.65].map((y) => (
            <group key={y}>
              <Board
                at={[side * 3.42, y, 0]}
                size={[0.09, 0.1, 5.8]}
                color={timber}
              />
              <Board
                at={[0, y, side * 2.85]}
                size={[6.9, 0.1, 0.09]}
                color={timber}
              />
            </group>
          ))}
        </group>
      ))}

      <group position={[0, 0, -1.64]}>
        <Board at={[0, 0.045, 0]} size={[3.65, 0.09, 1.9]} color="#745942" />
        <Board at={[0, 0.94, -0.9]} size={[3.6, 1.86, 0.13]} color={color} />
        {[-1.73, 1.73].map((x) => (
          <group key={x}>
            <Board at={[x, 0.86, 0]} size={[0.13, 1.72, 1.81]} color={color} />
            <Board
              at={[x, 1.07, 0.92]}
              size={[0.17, 2.14, 0.17]}
              color="#b89572"
            />
          </group>
        ))}
        <Board
          at={[0, 1.99, 0]}
          size={[3.88, 0.14, 2.15]}
          color="#46514c"
          angle={-0.16}
        />
        <Board at={[0, 2.15, 1.06]} size={[3.91, 0.12, 0.09]} color="#d2b38b" />
        <Board at={[0, 0.79, 0]} size={[0.091, 1.43, 1.78]} color="#886747" />
      </group>

      <group position={[2.16, 0.013, -0.82]}>
        {[-0.4, 0.4].map((x) => (
          <Board
            key={x}
            at={[x, 0.071, 0]}
            size={[0.15, 0.142, 0.39]}
            color="#514943"
          />
        ))}
        <Board at={[0, 0.19, 0]} size={[1.13, 0.13, 0.46]} color="#514943" />
        {[-1, 1].map((side) => (
          <group key={side}>
            <Board
              at={[0, 0.26, side * 0.24]}
              size={[1.18, 0.22, 0.07]}
              color="#776d5e"
            />
            <Board
              at={[side * 0.57, 0.26, 0]}
              size={[0.07, 0.22, 0.46]}
              color="#776d5e"
            />
          </group>
        ))}
        <Board at={[0, 0.27, 0]} size={[1.04, 0.018, 0.39]} color="#758f8e" />
      </group>

      <Livestock
        kind={kind}
        at={[-1.18, 0.013, 0.76]}
        phase={0.59}
        still={still}
        onSelect={onSelect}
      />
      <Livestock
        kind={kind}
        at={[1.05, 0.013, 1.27]}
        phase={2.18}
        still={still}
        onSelect={onSelect}
      />
    </group>
  );
}

export function FarmLivestock({
  still,
  greet,
}: {
  still: boolean;
  greet: (call: AnimalCall) => void;
}) {
  return pens.map((pen) => (
    <AnimalPen
      key={pen.kind}
      pen={pen}
      still={still}
      onSelect={() => greet(pen.kind)}
    />
  ));
}
