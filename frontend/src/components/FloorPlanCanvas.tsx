import { Group, Layer, Line, Rect, Stage, Text } from "react-konva";
import type { FloorPlan, PlacedItem } from "../types";

interface Props {
  floorplan: FloorPlan;
  items?: PlacedItem[];
  selectedItemId?: string | null;
  width?: number;
  height?: number;
  onSelectItem?: (id: string) => void;
  onMoveItem?: (id: string, x: number, y: number) => void;
}

// Convert plan units -> pixels. plan coords are in `units`, scale = px/unit.
export default function FloorPlanCanvas({
  floorplan,
  items = [],
  selectedItemId,
  width = 720,
  height = 520,
  onSelectItem,
  onMoveItem,
}: Props) {
  const s = floorplan.scale || 0.5;

  // Compute plan bounds to center it on the stage.
  const xs = floorplan.rooms.flatMap((r) => r.polygon.map((p) => p.x));
  const ys = floorplan.rooms.flatMap((r) => r.polygon.map((p) => p.y));
  const minX = xs.length ? Math.min(...xs) : 0;
  const minY = ys.length ? Math.min(...ys) : 0;
  const planW = (xs.length ? Math.max(...xs) - minX : 0) * s;
  const planH = (ys.length ? Math.max(...ys) - minY : 0) * s;
  const offsetX = (width - planW) / 2 - minX * s;
  const offsetY = (height - planH) / 2 - minY * s;

  return (
    <Stage width={width} height={height} className="rounded-lg bg-white">
      <Layer x={offsetX} y={offsetY}>
        {/* Rooms */}
        {floorplan.rooms.map((room) => {
          const pts = room.polygon.flatMap((p) => [p.x * s, p.y * s]);
          const cx =
            (room.polygon.reduce((a, p) => a + p.x, 0) /
              room.polygon.length) *
            s;
          const cy =
            (room.polygon.reduce((a, p) => a + p.y, 0) /
              room.polygon.length) *
            s;
          return (
            <Group key={room.id}>
              <Line
                points={pts}
                closed
                fill="#f5f3ef"
                stroke="#3f3f46"
                strokeWidth={2}
              />
              <Text
                x={cx - 50}
                y={cy - 14}
                width={100}
                align="center"
                text={`${room.name}\n${room.area.toFixed(1)} m²`}
                fontSize={12}
                fill="#52525b"
              />
            </Group>
          );
        })}

        {/* Furniture items */}
        {items.map((item) => {
          const selected = item.id === selectedItemId;
          return (
            <Rect
              key={item.id}
              x={item.x * s}
              y={item.y * s}
              width={item.width * s}
              height={item.depth * s}
              rotation={item.rotation}
              fill={item.color}
              stroke={selected ? "#2563eb" : "#27272a"}
              strokeWidth={selected ? 3 : 1}
              cornerRadius={3}
              draggable={!!onMoveItem}
              onClick={() => onSelectItem?.(item.id)}
              onTap={() => onSelectItem?.(item.id)}
              onDragEnd={(e) =>
                onMoveItem?.(item.id, e.target.x() / s, e.target.y() / s)
              }
            />
          );
        })}
      </Layer>
    </Stage>
  );
}
