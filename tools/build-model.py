"""Build the original GLB medallion used by the phase 4 visual study.

Uses only Python's standard library. The asset is a technical stand-in for
commissioned product and world models.
"""

from __future__ import annotations

import json
import math
import struct
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "lab" / "assets" / "rift-token.glb"
STEPS = 64
binary = bytearray()
views = []
accessors = []
primitives = []


def aligned(data: bytes) -> tuple[int, int]:
    while len(binary) % 4:
        binary.append(0)
    offset = len(binary)
    binary.extend(data)
    return offset, len(data)


def accessor(values: list, component: int, kind: str, target: int) -> int:
    fmt = "f" if component == 5126 else "H"
    flat = [part for value in values for part in (value if isinstance(value, tuple) else (value,))]
    offset, length = aligned(struct.pack("<" + fmt * len(flat), *flat))
    views.append({"buffer": 0, "byteOffset": offset, "byteLength": length, "target": target})
    item = {"bufferView": len(views) - 1, "componentType": component, "count": len(values), "type": kind}
    if kind == "VEC3" and target == 34962:
        item["min"] = [min(v[i] for v in values) for i in range(3)]
        item["max"] = [max(v[i] for v in values) for i in range(3)]
    accessors.append(item)
    return len(accessors) - 1


def primitive(vertices: list[tuple], normals: list[tuple], indices: list[int], material: int) -> None:
    primitives.append({
        "attributes": {
            "POSITION": accessor(vertices, 5126, "VEC3", 34962),
            "NORMAL": accessor(normals, 5126, "VEC3", 34962),
        },
        "indices": accessor(indices, 5123, "SCALAR", 34963),
        "material": material,
        "mode": 4,
    })


def cylinder(radius: float, depth: float, z: float, material: int) -> None:
    v, n, ix = [], [], []
    for facing, face_z in ((1, z + depth / 2), (-1, z - depth / 2)):
        center = len(v)
        v.append((0, 0, face_z))
        n.append((0, 0, facing))
        for step in range(STEPS):
            angle = 2 * math.pi * step / STEPS
            v.append((radius * math.cos(angle), radius * math.sin(angle), face_z))
            n.append((0, 0, facing))
        for step in range(STEPS):
            a, b = center + 1 + step, center + 1 + (step + 1) % STEPS
            ix.extend((center, a, b) if facing == 1 else (center, b, a))
    for step in range(STEPS):
        angle_a = 2 * math.pi * step / STEPS
        angle_b = 2 * math.pi * (step + 1) / STEPS
        base = len(v)
        for angle, face_z in ((angle_a, z + depth / 2), (angle_a, z - depth / 2),
                              (angle_b, z - depth / 2), (angle_b, z + depth / 2)):
            v.append((radius * math.cos(angle), radius * math.sin(angle), face_z))
            n.append((math.cos(angle), math.sin(angle), 0))
        ix.extend((base, base + 1, base + 2, base, base + 2, base + 3))
    primitive(v, n, ix, material)


def ring(inner: float, outer: float, z: float, material: int) -> None:
    v, n, ix = [], [], []
    for step in range(STEPS):
        angle = 2 * math.pi * step / STEPS
        v.extend(((inner * math.cos(angle), inner * math.sin(angle), z),
                  (outer * math.cos(angle), outer * math.sin(angle), z)))
        n.extend(((0, 0, 1), (0, 0, 1)))
    for step in range(STEPS):
        a = 2 * step
        b = 2 * ((step + 1) % STEPS)
        ix.extend((a, a + 1, b + 1, a, b + 1, b))
    primitive(v, n, ix, material)


def prism(points: list[tuple[float, float]], front: float, back: float, material: int) -> None:
    v, n, ix = [], [], []
    for face_z, facing in ((front, 1), (back, -1)):
        base = len(v)
        for x, y in points:
            v.append((x, y, face_z))
            n.append((0, 0, facing))
        for step in range(1, len(points) - 1):
            ix.extend((base, base + step, base + step + 1) if facing == 1
                      else (base, base + step + 1, base + step))
    for step in range(len(points)):
        x1, y1 = points[step]
        x2, y2 = points[(step + 1) % len(points)]
        dx, dy = x2 - x1, y2 - y1
        length = math.hypot(dx, dy)
        normal = (dy / length, -dx / length, 0)
        base = len(v)
        v.extend(((x1, y1, front), (x1, y1, back), (x2, y2, back), (x2, y2, front)))
        n.extend((normal,) * 4)
        ix.extend((base, base + 1, base + 2, base, base + 2, base + 3))
    primitive(v, n, ix, material)


cylinder(1.0, 0.17, 0, 0)
cylinder(0.78, 0.015, 0.092, 1)
ring(0.86, 0.93, 0.093, 2)
ring(0.69, 0.71, 0.102, 0)
prism([(0, 0.42), (0.29, 0), (0, -0.42), (-0.29, 0)], 0.16, 0.105, 3)
prism([(0, 0.25), (0.13, 0), (0, -0.25), (-0.13, 0)], 0.18, 0.161, 1)
for angle in (0, math.pi / 2, math.pi, 3 * math.pi / 2):
    x, y = 0.55 * math.cos(angle), 0.55 * math.sin(angle)
    points = [(x + 0.085 * math.cos(angle + d), y + 0.085 * math.sin(angle + d))
              for d in (0, 2.3, 3.7)]
    prism(points, 0.14, 0.105, 2)


def material(name: str, color: list[float], metallic: float, roughness: float) -> dict:
    return {"name": name, "pbrMetallicRoughness": {
        "baseColorFactor": color + [1], "metallicFactor": metallic, "roughnessFactor": roughness}}


gltf = {
    "asset": {"version": "2.0", "generator": "RIFTLINE phase 4 study"},
    "scene": 0,
    "scenes": [{"nodes": [0]}],
    "nodes": [{"mesh": 0, "name": "Rift token"}],
    "meshes": [{"primitives": primitives}],
    "materials": [
        material("brushed silver", [0.58, 0.58, 0.64], 0.85, 0.28),
        material("obsidian", [0.065, 0.06, 0.105], 0.3, 0.36),
        material("warm copper", [0.86, 0.35, 0.24], 0.75, 0.24),
        material("violet enamel", [0.45, 0.34, 0.67], 0.45, 0.23),
    ],
    "buffers": [{"byteLength": len(binary)}],
    "bufferViews": views,
    "accessors": accessors,
}
json_chunk = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
json_chunk += b" " * (-len(json_chunk) % 4)
binary.extend(b"\0" * (-len(binary) % 4))
length = 12 + 8 + len(json_chunk) + 8 + len(binary)
OUTPUT.parent.mkdir(parents=True, exist_ok=True)
OUTPUT.write_bytes(
    struct.pack("<4sII", b"glTF", 2, length)
    + struct.pack("<I4s", len(json_chunk), b"JSON") + json_chunk
    + struct.pack("<I4s", len(binary), b"BIN\0") + binary
)
print(f"{OUTPUT.name}: {OUTPUT.stat().st_size} bytes, {len(primitives)} primitives")
