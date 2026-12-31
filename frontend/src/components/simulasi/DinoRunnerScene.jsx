import React, { useEffect, useMemo, useRef } from "react";

// Authentic Chrome-style pixel-art T-Rex (20x22 integer grid, 2px per pixel = 40x44)
const DINO_BODY = [
  "..........########..",
  ".........##########.",
  ".........##.#######.",
  ".........##########.",
  ".........##########.",
  ".........#####......",
  ".........########...",
  "........######......",
  "#......########.....",
  "#.....###########...",
  "##...##########.#...",
  "###.###########.....",
  "###############.....",
  ".##############.....",
  "..############......",
  "...##########.......",
  "....########........",
];

const DINO_LEGS_JUMP = [
  "....###..###........",
  "....##....##........",
  "....##....##........",
  "....##....##........",
  "....###...###.......",
];

const DINO_LEGS_RUN_A = [
  "....###..###........",
  "....##....###.......",
  "....##..............",
  "....##..............",
  "....###.............",
];

const DINO_LEGS_RUN_B = [
  "....###..###........",
  "....###...##........",
  "..........##........",
  "..........##........",
  "..........###.......",
];

// Tall single saguaro cactus (11x19 grid -> 22x38)
const CACTUS_TALL = [
  "....###....",
  "....###....",
  "....###....",
  ".#..###....",
  "##..###..#.",
  "##..###..##",
  "##..###..##",
  "##..###..##",
  "#######..##",
  ".######..##",
  "....#######",
  "....######.",
  "....###....",
  "....###....",
  "....###....",
  "....###....",
  "....###....",
  "....###....",
  "....###....",
];

// Double cluster cactus (17x14 grid -> 34x28)
const CACTUS_DOUBLE = [
  "...##............",
  "...##......##....",
  "#..##......##....",
  "#..##..#...##..#.",
  "#..##..#.#.##..#.",
  "#####..#.#.##..#.",
  ".####..#.#####.#.",
  "...#####..######.",
  "...####....##....",
  "...##......##....",
  "...##......##....",
  "...##......##....",
  "...##......##....",
  "...##......##....",
];

// Pixel cloud (24x6 grid)
const CLOUD_GRID = [
  "........######..........",
  "......##########........",
  "....##############......",
  "..##################....",
  ".#####################..",
  "########################",
];

// Merge horizontal runs per row into compact SVG path rectangles
function gridToSvgPath(rows, scale = 2, yOffset = 0) {
  let d = "";
  for (let r = 0; r < rows.length; r++) {
    const line = rows[r];
    let c = 0;
    while (c < line.length) {
      if (line[c] === "#") {
        const start = c;
        while (c < line.length && line[c] === "#") c++;
        const x = start * scale;
        const y = (r + yOffset) * scale;
        const w = (c - start) * scale;
        d += `M${x} ${y}h${w}v${scale}h-${w}z`;
      } else {
        c++;
      }
    }
  }
  return d;
}

// Seamless 280px ground tile path (baseline + pixel terrain bumps + pebbles)
const GROUND_TILE_W = 280;
const GROUND_Y = 104;
const GROUND_BUMPS = [
  { x: 18, y: 108, w: 6, h: 2 },
  { x: 48, y: 110, w: 2, h: 2 },
  { x: 74, y: 102, w: 12, h: 2 },
  { x: 78, y: 100, w: 4, h: 2 },
  { x: 112, y: 109, w: 4, h: 2 },
  { x: 146, y: 107, w: 8, h: 2 },
  { x: 178, y: 111, w: 2, h: 2 },
  { x: 204, y: 102, w: 10, h: 2 },
  { x: 236, y: 108, w: 6, h: 2 },
  { x: 262, y: 110, w: 4, h: 2 },
];

const DINO_X = 44;
const DINO_BASE_Y = 60; // 60 + 44 = 104 (GROUND_Y), leaving 60px headroom for 54px peak jump
const RUN_SPEED = 260; // px/sec — snappy Chrome cruise speed
const CLOUD_SPEED = 24; // px/sec
const JUMP_VELOCITY = -405; // px/sec
const GRAVITY = 1520; // px/sec^2 -> peak ~54px, airtime 0.533s, horizontal clear ~139px

const DinoRunnerScene = React.memo(function DinoRunnerScene({ reducedMotion = false }) {
  const dinoGroupRef = useRef(null);
  const legsRunARef = useRef(null);
  const legsRunBRef = useRef(null);
  const legsJumpRef = useRef(null);
  const groundRef = useRef(null);
  const cactus1Ref = useRef(null);
  const cactus2Ref = useRef(null);
  const cloud1Ref = useRef(null);
  const cloud2Ref = useRef(null);
  const manualJumpRef = useRef(false);

  const paths = useMemo(
    () => ({
      dinoBody: gridToSvgPath(DINO_BODY, 2, 0),
      legsA: gridToSvgPath(DINO_LEGS_RUN_A, 2, 17),
      legsB: gridToSvgPath(DINO_LEGS_RUN_B, 2, 17),
      legsJump: gridToSvgPath(DINO_LEGS_JUMP, 2, 17),
      cactusTall: gridToSvgPath(CACTUS_TALL, 2, 0),
      cactusDouble: gridToSvgPath(CACTUS_DOUBLE, 2, 0),
      cloud: gridToSvgPath(CLOUD_GRID, 1.5, 0),
    }),
    []
  );

  useEffect(() => {
    if (reducedMotion) return undefined;

    let rafId = 0;
    let lastTime = 0;

    // Physics state — starts mid-run with cacti already visible on the horizon
    let groundOffset = 0;
    let dinoY = 0;
    let dinoVy = 0;
    let strideTimer = 0;
    let strideToggle = false;

    const cacti = [
      { x: 235, y: GROUND_Y - 38, ref: cactus1Ref }, // tall saguaro
      { x: 495, y: GROUND_Y - 28, ref: cactus2Ref }, // double cluster
    ];

    const clouds = [
      { x: 185, y: 18, ref: cloud1Ref },
      { x: 430, y: 32, ref: cloud2Ref },
    ];

    const gaps = [275, 320, 260, 345, 295];
    let gapIdx = 0;

    const setLegPose = (pose) => {
      if (legsRunARef.current) {
        legsRunARef.current.style.opacity = pose === "a" ? "1" : "0";
      }
      if (legsRunBRef.current) {
        legsRunBRef.current.style.opacity = pose === "b" ? "1" : "0";
      }
      if (legsJumpRef.current) {
        legsJumpRef.current.style.opacity = pose === "jump" ? "1" : "0";
      }
    };

    const tick = (now) => {
      if (!lastTime) lastTime = now;
      const dt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;

      // 1. Scroll ground seamlessly
      groundOffset = (groundOffset + RUN_SPEED * dt) % GROUND_TILE_W;
      if (groundRef.current) {
        groundRef.current.setAttribute(
          "transform",
          `translate(${(-groundOffset).toFixed(2)}, 0)`
        );
      }

      // 2. Drift clouds
      for (const cl of clouds) {
        cl.x -= CLOUD_SPEED * dt;
        if (cl.x < -54) cl.x = 576;
        if (cl.ref.current) {
          cl.ref.current.setAttribute("transform", `translate(${cl.x.toFixed(1)}, ${cl.y})`);
        }
      }

      // 3. Move cacti & recycle cleanly
      for (let i = 0; i < cacti.length; i++) {
        const c = cacti[i];
        c.x -= RUN_SPEED * dt;
        if (c.x < -46) {
          const other = cacti[1 - i];
          const spacing = gaps[gapIdx % gaps.length];
          gapIdx++;
          c.x = Math.max(576, other.x + spacing);
        }
        if (c.ref.current) {
          c.ref.current.setAttribute("transform", `translate(${c.x.toFixed(1)}, ${c.y})`);
        }
      }

      // 4. Autonomous jump whenever a cactus approaches (plus optional click-to-jump)
      const shouldAutoJump = cacti.some((c) => c.x >= 80 && c.x <= 140);
      if (dinoY === 0 && (shouldAutoJump || manualJumpRef.current)) {
        dinoVy = JUMP_VELOCITY;
        manualJumpRef.current = false;
      }

      // 5. Dino vertical physics & running legs stride
      if (dinoY < 0 || dinoVy !== 0) {
        dinoY += dinoVy * dt;
        dinoVy += GRAVITY * dt;
        if (dinoY >= 0) {
          dinoY = 0;
          dinoVy = 0;
        }
        setLegPose("jump");
      } else {
        strideTimer += dt;
        if (strideTimer >= 0.105) {
          strideTimer = 0;
          strideToggle = !strideToggle;
        }
        setLegPose(strideToggle ? "b" : "a");
      }

      if (dinoGroupRef.current) {
        dinoGroupRef.current.setAttribute(
          "transform",
          `translate(${DINO_X}, ${(DINO_BASE_Y + dinoY).toFixed(1)})`
        );
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  const handleStageClick = () => {
    manualJumpRef.current = true;
  };

  return (
    <div
      className="sim-dino-stage"
      onClick={handleStageClick}
      aria-hidden="true"
    >
      <svg
        className="sim-dino-svg"
        viewBox="0 0 560 118"
        width="560"
        height="118"
        shapeRendering="crispEdges"
        preserveAspectRatio="xMidYMax meet"
      >
        <defs>
          <clipPath id="sim-dino-clip">
            <rect x="0" y="0" width="560" height="118" />
          </clipPath>
        </defs>

        <g clipPath="url(#sim-dino-clip)">
          {/* Drifting Pixel Clouds */}
          <g ref={cloud1Ref} transform="translate(185, 18)">
            <path d={paths.cloud} fill="rgba(var(--ink-rgb), 0.12)" />
          </g>
          <g ref={cloud2Ref} transform="translate(430, 32)">
            <path d={paths.cloud} fill="rgba(var(--ink-rgb), 0.08)" />
          </g>

          {/* Scrolling Pixel Horizon & Pebbles (3 seamless 280px tiles) */}
          <g ref={groundRef} transform="translate(0, 0)">
            {[0, 1, 2].map((tileIdx) => {
              const offsetX = tileIdx * GROUND_TILE_W;
              return (
                <g key={tileIdx} transform={`translate(${offsetX}, 0)`}>
                  <rect x="0" y={GROUND_Y} width={GROUND_TILE_W} height="2" fill="#525B66" />
                  {GROUND_BUMPS.map((b, bi) => (
                    <rect
                      key={bi}
                      x={b.x}
                      y={b.y}
                      width={b.w}
                      height={b.h}
                      fill={b.y < GROUND_Y ? "#525B66" : "rgba(var(--ink-rgb), 0.2)"}
                    />
                  ))}
                </g>
              );
            })}
          </g>

          {/* Scrolling Pixel Cacti */}
          <g ref={cactus1Ref} transform={`translate(235, ${GROUND_Y - 38})`}>
            <path d={paths.cactusTall} fill="var(--text-secondary)" />
          </g>
          <g ref={cactus2Ref} transform={`translate(495, ${GROUND_Y - 28})`}>
            <path d={paths.cactusDouble} fill="var(--text-secondary)" />
          </g>

          {/* Auto-Running Pixel T-Rex */}
          <g ref={dinoGroupRef} transform={`translate(${DINO_X}, ${DINO_BASE_Y})`}>
            <path d={paths.dinoBody} fill="var(--text-primary)" />
            <path
              ref={legsRunARef}
              d={paths.legsA}
              fill="var(--text-primary)"
              style={{ opacity: reducedMotion ? 0 : 1 }}
            />
            <path
              ref={legsRunBRef}
              d={paths.legsB}
              fill="var(--text-primary)"
              style={{ opacity: 0 }}
            />
            <path
              ref={legsJumpRef}
              d={paths.legsJump}
              fill="var(--text-primary)"
              style={{ opacity: reducedMotion ? 1 : 0 }}
            />
          </g>
        </g>
      </svg>
    </div>
  );
});

export default DinoRunnerScene;
