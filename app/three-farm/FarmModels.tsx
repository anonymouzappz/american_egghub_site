import { useCursor } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useRef, useState } from "react";
import { type Group, type InstancedMesh, Object3D } from "three";

export type Vec3 = [number, number, number];

export function Board({
  at,
  size,
  color,
  angle = 0,
}: {
  at: Vec3;
  size: Vec3;
  color: string;
  angle?: number;
}) {
  return (
    <mesh position={at} rotation={[angle, 0, 0]} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.88} />
    </mesh>
  );
}

export function Coop({ night }: { night: boolean }) {
  const cream = "#dec9a6";
  const wood = "#69452f";
  return (
    <group position={[-1.65, 0, -1.35]}>
      {[-1.45, 1.45].flatMap((x) =>
        [-0.94, 0.94].map((z) => (
          <Board
            key={`${x},${z}`}
            at={[x, 0.31, z]}
            size={[0.2, 0.62, 0.2]}
            color={wood}
          />
        )),
      )}
      <Board at={[0, 0.61, 0]} size={[3.3, 0.16, 2.18]} color={wood} />
      {Array.from({ length: 19 }, (_, index) => index).map((i) => {
        const x = (i - 9) * 0.17;
        const color = ["#985142", "#a85b49", "#a05745", "#ae6250"][i % 4];
        return (
          <group key={`siding-${i}`}>
            <Board
              at={[x, 1.36, -1.01]}
              size={[0.166, 1.53, 0.1]}
              color={color}
            />
            {(i < 11 || i > 15) && (
              <Board
                at={[x, 1.36, 1.01]}
                size={[0.166, 1.53, 0.1]}
                color={color}
              />
            )}
            {i >= 11 && i <= 15 && (
              <Board
                at={[x, 1.83, 1.01]}
                size={[0.166, 0.59, 0.1]}
                color={color}
              />
            )}
          </group>
        );
      })}
      {[-1, 1].map((side) => (
        <group
          key={side}
          position={[side * 1.6, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
        >
          {Array.from({ length: 13 }, (_, index) => index).map((i) => {
            const x = (i - 6) * 0.16;
            const height = 2.12 + (1.03 - Math.abs(x)) * 0.55 - 0.61;
            return (
              <Board
                key={`gable-${i}`}
                at={[x, 0.61 + height / 2, 0]}
                size={[0.157, height, 0.1]}
                color={i % 3 === 0 ? "#9a5142" : "#a95b49"}
              />
            );
          })}
        </group>
      ))}
      <Board at={[0, 1.05, 0.85]} size={[3.14, 0.86, 0.05]} color="#33241f" />
      {[-1.57, 0.26, 1.1, 1.57].map((x) => (
        <Board
          key={x}
          at={[x, x === 0.26 || x === 1.1 ? 1.08 : 1.39, 1.09]}
          size={[0.09, x === 0.26 || x === 1.1 ? 0.93 : 1.55, 0.1]}
          color={cream}
        />
      ))}
      <Board at={[0.68, 1.53, 1.1]} size={[0.94, 0.11, 0.12]} color={cream} />
      <Board at={[-0.78, 1.58, 1.075]} size={[0.84, 0.69, 0.1]} color={cream} />
      <mesh position={[-0.78, 1.58, 1.14]}>
        <boxGeometry args={[0.68, 0.53, 0.025]} />
        <meshStandardMaterial
          color={night ? "#efa54f" : "#374e4b"}
          emissive="#ffac4f"
          emissiveIntensity={night ? 0.9 : 0}
        />
      </mesh>
      <Board
        at={[-0.78, 1.58, 1.17]}
        size={[0.045, 0.56, 0.04]}
        color={cream}
      />
      <Board
        at={[-0.78, 1.58, 1.17]}
        size={[0.71, 0.045, 0.04]}
        color={cream}
      />
      <Board at={[-0.78, 1.22, 1.16]} size={[0.95, 0.08, 0.23]} color={cream} />
      <pointLight
        position={[-0.78, 1.55, 1.3]}
        color="#ffb768"
        intensity={night ? 4 : 0}
        distance={4}
      />
      <group position={[0.68, 0.35, 1.71]} rotation={[0.43, 0, 0]}>
        <Board at={[0, 0, 0]} size={[0.74, 0.08, 1.64]} color={wood} />
        {Array.from({ length: 7 }, (_, index) => index).map((i) => (
          <Board
            key={`tread-${i}`}
            at={[0, 0.061, (i - 3) * 0.2]}
            size={[0.73, 0.052, 0.065]}
            color="#a8835c"
          />
        ))}
      </group>
      {[-1, 1].map((side) => (
        <group
          key={side}
          position={[0, 2.39, side * 0.65]}
          rotation={[side * 0.5, 0, 0]}
        >
          <Board at={[0, 0, 0]} size={[3.72, 0.12, 1.5]} color="#354141" />
          {Array.from({ length: 10 }, (_, index) => index).map((i) => (
            <Board
              key={`seam-${i}`}
              at={[(i - 4.5) * 0.395, 0.075, 0]}
              size={[0.028, 0.048, 1.51]}
              color="#53605b"
            />
          ))}
          <Board
            at={[0, -0.025, side * 0.75]}
            size={[3.76, 0.14, 0.075]}
            color={cream}
          />
        </group>
      ))}
      <Board at={[0, 2.76, 0]} size={[3.78, 0.085, 0.17]} color="#4c5855" />
    </group>
  );
}

function Feather({
  at,
  size,
  color,
  tilt = 0,
}: {
  at: Vec3;
  size: Vec3;
  color: string;
  tilt?: number;
}) {
  return (
    <mesh position={at} scale={size} rotation={[tilt, 0, 0]} castShadow>
      <sphereGeometry args={[1, 14, 10]} />
      <meshStandardMaterial color={color} roughness={0.87} />
    </mesh>
  );
}

export function Hen({
  at,
  phase,
  plumage,
  wing,
  still,
  onSelect,
}: {
  at: Vec3;
  phase: number;
  plumage: string;
  wing: string;
  still: boolean;
  onSelect: () => void;
}) {
  const hen = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);
  const body = useRef<Group>(null);
  const head = useRef<Group>(null);
  const left = useRef<Group>(null);
  const right = useRef<Group>(null);

  useFrame(({ clock }, delta) => {
    if (
      still ||
      !hen.current ||
      !body.current ||
      !head.current ||
      !left.current ||
      !right.current
    )
      return;
    const t = (clock.elapsedTime + phase) % 9;
    const travel = Math.min(t / 5, 1);
    const distance = travel * travel * (3 - 2 * travel);
    const angle = phase + distance * Math.PI * 2;
    const pace = Math.sin(Math.PI * travel);
    const stride = angle * 6;
    const peck =
      t > 5.25 && t < 8.55 ? Math.max(0, Math.sin((t - 5.25) * 6)) ** 4 : 0;
    hen.current.position.x = at[0] + Math.sin(angle) * 0.43;
    hen.current.position.z = at[2] + Math.cos(angle) * 0.31;
    const heading = Math.atan2(Math.cos(angle) * 0.43, -Math.sin(angle) * 0.31);
    const turn = heading - hen.current.rotation.y;
    hen.current.rotation.y +=
      Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-9 * delta));
    body.current.position.y = Math.abs(Math.sin(stride)) * 0.023 * pace;
    head.current.rotation.x = peck * 1.36 + Math.sin(stride) * 0.12 * pace;
    left.current.rotation.x = Math.sin(stride) * 0.43 * pace;
    right.current.rotation.x = -left.current.rotation.x;
  });

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: A button above the scene also plays the call.
    <group
      ref={hen}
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
      <group ref={body}>
        <Feather at={[0, 0.35, 0]} size={[0.19, 0.22, 0.28]} color={plumage} />
        {[-1, 1].map((side) => (
          <group key={side}>
            <Feather
              at={[side * 0.14, 0.35, -0.04]}
              size={[0.075, 0.135, 0.21]}
              color={wing}
              tilt={-0.23}
            />
            <Feather
              at={[side * 0.165, 0.31, -0.115]}
              size={[0.045, 0.076, 0.15]}
              color={plumage}
              tilt={-0.24}
            />
          </group>
        ))}
        {[-1, 0, 1].map((i) => (
          <Feather
            key={`tail-${i}`}
            at={[i * 0.065, 0.44 - Math.abs(i) * 0.035, -0.265]}
            size={[0.058, 0.066, 0.19]}
            color={wing}
            tilt={0.62 + Math.abs(i) * 0.15}
          />
        ))}
        <group ref={head} position={[0, 0.35, 0.145]}>
          <Feather
            at={[0, 0.15, 0.035]}
            size={[0.107, 0.21, 0.116]}
            color={plumage}
            tilt={0.22}
          />
          <Feather
            at={[0, 0.28, 0.075]}
            size={[0.11, 0.12, 0.112]}
            color={plumage}
          />
          {[0, 1, 2].map((i) => (
            <Feather
              key={`comb-${i}`}
              at={[0, 0.395 + i * 0.007, 0.036 + i * 0.035]}
              size={[0.023, 0.045, 0.027]}
              color="#ad3328"
            />
          ))}
          <Feather
            at={[0, 0.204, 0.163]}
            size={[0.049, 0.055, 0.033]}
            color="#aa3629"
          />
          {[-1, 1].map((side) => (
            <Feather
              key={side}
              at={[side * 0.095, 0.3, 0.119]}
              size={[0.022, 0.023, 0.023]}
              color="#221b15"
            />
          ))}
          <mesh position={[0, 0.273, 0.199]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.046, 0.097, 8]} />
            <meshStandardMaterial color="#d69242" />
          </mesh>
        </group>
      </group>
      {[-1, 1].map((side) => (
        <group
          key={side}
          ref={side < 0 ? left : right}
          position={[side * 0.08, 0.265, 0.025]}
        >
          <Board
            at={[0, -0.116, 0]}
            size={[0.029, 0.235, 0.029]}
            color="#b27d45"
          />
          <Feather
            at={[0, -0.249, 0.032]}
            size={[0.041, 0.016, 0.066]}
            color="#b27d45"
          />
        </group>
      ))}
    </group>
  );
}

export function Meadow({
  exclude,
}: {
  exclude: (x: number, z: number) => boolean;
}) {
  const grass = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const tuft = new Object3D();
    const mesh = grass.current;
    if (!mesh) return;
    let index = 0;
    for (let i = 0; i < 1700; i++) {
      const x = Math.sin(i * 78.233) * 13;
      const z = Math.sin(i * 43.73) * 11;
      if ((Math.abs(x) < 4.9 && z > -3.25 && z < 3.3) || exclude(x, z))
        continue;
      const height = 0.08 + 0.23 * Math.abs(Math.sin(i * 14.3));
      for (const side of [-1, 1]) {
        tuft.position.set(x + side * 0.03, height / 2, z);
        tuft.scale.set(0.054, height, 0.043);
        tuft.rotation.set(0, i, side * 0.29);
        tuft.updateMatrix();
        mesh.setMatrixAt(index++, tuft.matrix);
      }
    }
    mesh.count = index;
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [exclude]);

  return (
    <instancedMesh
      ref={grass}
      args={[undefined, undefined, 3400]}
      receiveShadow
    >
      <coneGeometry args={[0.5, 1, 3]} />
      <meshStandardMaterial color="#78864a" roughness={1} />
    </instancedMesh>
  );
}
