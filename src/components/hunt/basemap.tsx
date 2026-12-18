import { useEffect, useState } from "react";

import { tileRect } from "@/lib/devon-house";

export type Basemap = "satellite" | "street" | "drawn";

export const basemaps: { id: Basemap; label: string }[] = [
  { id: "satellite", label: "Satellite" },
  { id: "street", label: "Street" },
  { id: "drawn", label: "Drawn" },
];

const tileUrl = (basemap: "satellite" | "street", zoom: number, x: number, y: number) =>
  basemap === "satellite"
    ? `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${zoom}/${y}/${x}`
    : `https://tile.openstreetmap.org/${zoom}/${x}/${y}.png`;

type Area = { left: number; top: number; width: number; height: number };

function TileLayer({
  basemap,
  zoom,
  area,
}: {
  basemap: "satellite" | "street";
  zoom: number;
  area: Area;
}) {
  const { size, originX, originY } = tileRect(zoom);
  const firstX = Math.floor((area.left - originX) / size);
  const lastX = Math.floor((area.left + area.width - originX) / size);
  const firstY = Math.floor((area.top - originY) / size);
  const lastY = Math.floor((area.top + area.height - originY) / size);
  const tiles = [];
  const count = 2 ** zoom;
  for (let y = Math.max(0, firstY); y <= Math.min(count - 1, lastY); y++)
    for (let x = firstX; x <= lastX; x++) tiles.push({ x, y });

  return tiles.map(({ x, y }) => (
    <Tile
      key={`${basemap}/${zoom}/${x}/${y}`}
      href={tileUrl(basemap, zoom, ((x % count) + count) % count, y)}
      x={originX + x * size}
      y={originY + y * size}
      size={size}
    />
  ));
}

/** Stays hidden until it loads, so the drawn map shows through on a weak signal. */
function Tile({ href, x, y, size }: { href: string; x: number; y: number; size: number }) {
  const [loaded, setLoaded] = useState(false);
  // The small overlap hides hairline gaps between tiles.
  const overlap = size / 400;
  return (
    <image
      href={href}
      x={x}
      y={y}
      width={size + overlap}
      height={size + overlap}
      preserveAspectRatio="none"
      opacity={loaded ? 1 : 0}
      onLoad={() => setLoaded(true)}
      pointerEvents="none"
    />
  );
}

/** Real map pictures behind the pins. `unit` is how many map units one screen pixel covers. */
export function BasemapTiles({
  basemap,
  area,
  unit,
}: {
  basemap: "satellite" | "street";
  area: Area;
  unit: number;
}) {
  // Wait for the browser, so the server never asks for tiles.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) return null;

  const sharp = basemap === "satellite" && window.devicePixelRatio > 1 ? 0.6 : 0;
  const zoom = Math.min(19, Math.max(1, Math.round(19 - Math.log2(unit) + sharp)));
  return (
    <>
      {basemap === "satellite" && zoom > 17 && (
        <TileLayer basemap="satellite" zoom={17} area={area} />
      )}
      <TileLayer key={zoom} basemap={basemap} zoom={zoom} area={area} />
    </>
  );
}

export function Attribution({ basemap }: { basemap: Basemap }) {
  return (
    <p
      data-map-control
      className="absolute right-2 bottom-1.5 max-w-[60%] rounded bg-background/85 px-1.5 py-0.5 text-right text-[0.65rem] leading-tight text-muted-foreground"
    >
      {basemap === "satellite" && (
        <>
          <a href="https://www.esri.com" target="_blank" rel="noopener noreferrer">
            Powered by Esri
          </a>
          {" · Esri, Vantor, Earthstar Geographics, GIS User Community · "}
        </>
      )}
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
        © OpenStreetMap contributors
      </a>
    </p>
  );
}
