/**
 * Patio de contenedores visto desde el aire, a pantalla completa. Todo sale de
 * un módulo cuadrado: cuatro carriles, y en cada uno cabe un contenedor de 40'
 * o dos de 20', acostados (`h`) o parados (`v`).
 */

const CONTAINER_WIDTH = 48;
const GAP = 6;
const MODULE = CONTAINER_WIDTH * 4 + GAP * 3;
const HALF = (MODULE - GAP) / 2;
const MODULE_GAP = 12;
const AISLE = 64;
const ROAD = 124;

type Tone = "deep" | "green" | "amber";

const TONES: Record<Tone, [string, string]> = {
    deep: [
        "color-mix(in srgb, var(--color-success) 36%, var(--color-ink))",
        "color-mix(in srgb, var(--color-success) 46%, var(--color-ink))",
    ],
    green: [
        "color-mix(in srgb, var(--color-success) 72%, var(--color-ink))",
        "color-mix(in srgb, var(--color-success) 86%, var(--color-ink))",
    ],
    amber: [
        "var(--color-primary)",
        "color-mix(in srgb, var(--color-primary) 88%, var(--color-ink))",
    ],
};

const TONE_BY_KEY: Record<string, Tone> = { d: "deep", g: "green", a: "amber" };

/** Carga de cada carril: `4` = uno de 40', `2` = dos de 20', `1` = uno de 20' y un hueco. */
const LOADS = ["4244", "2442", "4421", "4424", "2144", "4242", "1442"];

/** Cada fila lista sus módulos (orientación + tono); `|` abre un pasillo. */
const ROWS = [
    { y: -290, x: -250, modules: "hd vg | hg hd | vd ha vd | hg vd hd" },
    { y: 44, x: -160, modules: "vg hd | vd hg vd | hd vg | ha vd hg" },
    { y: 44 + MODULE + MODULE_GAP, x: -160, modules: "hd va | hg vd hd | vg hd | vd hg vd" },
    { y: 598, x: -270, modules: "vd hg vd | ha vd | hg vd hd | vg hd va" },
    { y: 932, x: -190, modules: "hg vd | hd vg ha | vd hg | hd vg hd" },
    { y: 932 + MODULE + MODULE_GAP, x: -190, modules: "vd hd | vg hd vd | hg va | vd hd vg" },
];

const ROADS = [-80, 474, 808];

/** `parkedAt` es la posición fija cuando el usuario pide menos movimiento. */
const TRUCKS = [
    { road: ROADS[0], heading: "east", parkedAt: 1180, duration: 58, delay: -34 },
    { road: ROADS[1], heading: "east", parkedAt: 250, duration: 52, delay: -12 },
    { road: ROADS[1], heading: "west", parkedAt: 220, duration: 64, delay: -15 },
    { road: ROADS[2], heading: "west", parkedAt: 1300, duration: 56, delay: -36 },
    { road: ROADS[2], heading: "east", parkedAt: 1380, duration: 68, delay: -43 },
] as const;

type Container = {
    x: number;
    y: number;
    width: number;
    height: number;
    fill: string;
    ribs: string;
};

function buildModule(x: number, y: number, key: string, index: number): Container[] {
    const isHorizontal = key[0] === "h";
    const shades = TONES[TONE_BY_KEY[key[1]]];
    const loads = LOADS[index % LOADS.length];

    return [...loads].flatMap((load, lane) => {
        const across = lane * (CONTAINER_WIDTH + GAP);
        const length = load === "4" ? MODULE : HALF;
        const starts = load === "2" ? [0, HALF + GAP] : [0];

        return starts.map((along, slot) => ({
            x: x + (isHorizontal ? along : across),
            y: y + (isHorizontal ? across : along),
            width: isHorizontal ? length : CONTAINER_WIDTH,
            height: isHorizontal ? CONTAINER_WIDTH : length,
            fill: shades[(lane + slot + index) % 2],
            ribs: isHorizontal ? "url(#yard-ribs-h)" : "url(#yard-ribs-v)",
        }));
    });
}

const CONTAINERS = ROWS.flatMap((row, rowIndex) => {
    let x = row.x;

    return row.modules.split(" ").flatMap((key, index) => {
        if (key === "|") {
            x += AISLE - MODULE_GAP;
            return [];
        }

        const containers = buildModule(x, row.y, key, index + rowIndex * 3);
        x += MODULE + MODULE_GAP;
        return containers;
    });
});

/** Cabezal ámbar con furgón refrigerado; apunta a la derecha y el origen es la puerta trasera. */
function Truck() {
    return (
        <>
            <rect x={202} y={-12} width={26} height={24} fill="var(--color-ink-muted)" />
            <rect y={-24} width={206} height={48} rx={3} fill="var(--color-canvas)" />
            <rect x={6} y={-19} width={176} height={38} fill="url(#yard-ribs-trailer)" />
            <rect x={188} y={-17} width={12} height={34} rx={2} fill="var(--color-ink-subtle)" />

            <rect x={250} y={-28} width={5} height={56} rx={2} fill="var(--color-ink-muted)" />
            <rect x={218} y={-22} width={52} height={44} rx={7} fill="var(--color-primary)" />
            <path d="M250 -17 L260 -14 V14 L250 17 Z" fill="var(--color-ink-deep)" />
        </>
    );
}

export function ContainerYardBackground() {
    return (
        <svg
            aria-hidden
            viewBox="0 0 1920 1080"
            preserveAspectRatio="xMidYMid slice"
            className="pointer-events-none fixed inset-0 size-full bg-ink"
        >
            <defs>
                <pattern id="yard-ribs-h" width={12} height={12} patternUnits="userSpaceOnUse">
                    <rect width={4} height={12} fill="var(--color-ink-deep)" fillOpacity={0.3} />
                </pattern>
                <pattern id="yard-ribs-v" width={12} height={12} patternUnits="userSpaceOnUse">
                    <rect width={12} height={4} fill="var(--color-ink-deep)" fillOpacity={0.3} />
                </pattern>
                <pattern id="yard-ribs-trailer" width={12} height={12} patternUnits="userSpaceOnUse">
                    <rect width={3} height={12} fill="var(--color-line-strong)" />
                </pattern>
            </defs>

            <g transform="rotate(-14 960 540)">
                {CONTAINERS.map(({ x, y, width, height, fill, ribs }) => (
                    <g key={`${x}-${y}`}>
                        <rect x={x} y={y} width={width} height={height} rx={2} fill={fill} />
                        <rect x={x + 5} y={y + 5} width={width - 10} height={height - 10} fill={ribs} />
                    </g>
                ))}

                {ROADS.map((y) => (
                    <line
                        key={y}
                        x1={-300}
                        x2={2220}
                        y1={y + ROAD / 2}
                        y2={y + ROAD / 2}
                        stroke="var(--color-canvas)"
                        strokeOpacity={0.4}
                        strokeWidth={3}
                        strokeDasharray="30 26"
                    />
                ))}

                {TRUCKS.map(({ road, heading, parkedAt, duration, delay }) => (
                    <g
                        key={`${road}-${heading}`}
                        transform={
                            heading === "east"
                                ? `translate(0 ${road + ROAD * 0.75})`
                                : `translate(1920 ${road + ROAD * 0.25}) rotate(180)`
                        }
                    >
                        <g
                            className="yard_truck"
                            style={{
                                transform: `translateX(${parkedAt}px)`,
                                animationDuration: `${duration}s`,
                                animationDelay: `${delay}s`,
                            }}
                        >
                            <Truck />
                        </g>
                    </g>
                ))}
            </g>
        </svg>
    );
}
