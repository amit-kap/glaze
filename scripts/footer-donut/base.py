"""
The footer donut, built in steps against the icon
(scripts/footer-donut/donut-illustration.png, the old Studio icon):
  1. the dough base in the icon's pose (fitted to its outline and hole);
  2. the glaze over it, its edge traced from the icon on the seen side,
     with drips; the long one runs on down to the floor and pools there,
     so the donut stands on its own glaze.
The camera circles it (an Orbit empty, driven by the frame). Sprinkles
come next.

  Blender -b -P scripts/footer-donut/base.py -- <out_dir> [frames] [size] [step]

Saves scripts/footer-donut/base.blend, then renders.
"""

import math
import random
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix, Vector

argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
OUT = argv[0] if argv else "/tmp/donut"
RENDER_FRAMES = int(argv[1]) if len(argv) > 1 else 1
SIZE = int(argv[2]) if len(argv) > 2 else 512
STEP = int(argv[3]) if len(argv) > 3 else 1
BLEND = Path(__file__).resolve().parent / "base.blend"
ICON = Path(__file__).resolve().parent / "donut-illustration.png"
ORTHO = 5.3  # view width at the donut, world units
CAM_DIST = 7.15  # perspective camera distance: the near side reads bigger, as drawn
SHIFT = (-0.02, -0.57)  # lens shift (world units at the donut) to frame it like the icon

# Pose, proportions and camera fitted to the icon's outline and hole
# (outline IoU 0.95, hole IoU 0.87).
RING = 1.44  # ring radius
TUBE_W = 0.713  # tube half-width, in the ring's plane
TUBE_H = 0.837  # tube half-height, along the hole axis
OVAL = 1.05  # the ring is a touch oval, like the drawn one
OVAL_AXIS = math.radians(-25)  # its long axis, round the hole
CHUNK = 2.19  # cross-section superellipse: 2 is round, more is boxier
TILT = math.radians(42.8)  # hole axis away from the view
ROLL = math.radians(24.4)  # long axis on screen, clockwise
GLAZE = 0.05  # glaze thickness: thin, so its outline meets the dough's
INK = 0.085  # outline width
INK_RADIUS = 0.1  # Line Art stroke radius (its own units)

COLOURS = {
    "ink": "#320672",
    "g_dark": "#B653AD", "g_base": "#EC75C7", "g_light": "#F2ABF0",
    "d_dark": "#AC725C", "d_base": "#E1A259", "d_light": "#F3D7B4",
    "s_yellow": "#F3DF80", "s_red": "#DD417A", "s_lav": "#BF81CF",
    "white": "#FFFFFF",
}


def rgba(hex_):
    h = hex_.lstrip("#")
    c = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return (*[x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c], 1)


# --- Scene -----------------------------------------------------------------

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "BLENDER_EEVEE"
scene.render.resolution_x = scene.render.resolution_y = SIZE
scene.render.film_transparent = True
scene.render.fps = 24
scene.frame_start, scene.frame_end, scene.frame_step = 1, max(RENDER_FRAMES, 1), STEP
scene.view_settings.view_transform = "Standard"
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.filepath = f"{OUT}/frame_"
scene.world = bpy.data.worlds.new("World")


def toon(name, dark, base, light, cuts=(0.3, 0.72), gloss=None):
    """Cel shading: the light's strength picked into three flat tones."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.use_backface_culling = True
    nt = mat.node_tree
    nt.nodes.clear()
    diffuse = nt.nodes.new("ShaderNodeBsdfDiffuse")
    to_rgb = nt.nodes.new("ShaderNodeShaderToRGB")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "CONSTANT"
    e = ramp.color_ramp.elements
    e[0].position, e[0].color = 0.0, rgba(COLOURS[dark])
    e[1].position, e[1].color = cuts[0], rgba(COLOURS[base])
    e.new(cuts[1]).color = rgba(COLOURS[light])
    emit = nt.nodes.new("ShaderNodeEmission")
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(diffuse.outputs[0], to_rgb.inputs[0])
    nt.links.new(to_rgb.outputs[0], ramp.inputs[0])
    colour = ramp.outputs[0]
    if gloss:
        # Highlights from the lights on a glossy coat: where the sheen passes
        # a level the glaze turns light pink, past a higher one, white.
        shine = nt.nodes.new("ShaderNodeBsdfGlossy")
        shine.inputs["Roughness"].default_value = 0.42
        shine.inputs["Color"].default_value = (0.55, 0.55, 0.55, 1)  # keeps white rare
        shine_rgb = nt.nodes.new("ShaderNodeShaderToRGB")
        cut = nt.nodes.new("ShaderNodeValToRGB")
        cut.color_ramp.interpolation = "CONSTANT"
        ce = cut.color_ramp.elements
        ce[0].color = (0, 0, 0, 0)
        ce[1].position = 0.5
        ce[1].color = (*rgba(COLOURS[gloss])[:3], 1)
        ce.new(0.995).color = (1, 1, 1, 1)
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        nt.links.new(shine.outputs[0], shine_rgb.inputs[0])
        nt.links.new(shine_rgb.outputs[0], cut.inputs[0])
        nt.links.new(cut.outputs["Alpha"], mix.inputs["Factor"])
        nt.links.new(colour, mix.inputs["A"])
        nt.links.new(cut.outputs["Color"], mix.inputs["B"])
        colour = mix.outputs["Result"]
    nt.links.new(colour, emit.inputs[0])
    nt.links.new(emit.outputs[0], out.inputs[0])
    return mat


def flat(name, colour):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.use_backface_culling = True
    nt = mat.node_tree
    nt.nodes.clear()
    emit = nt.nodes.new("ShaderNodeEmission")
    emit.inputs[0].default_value = rgba(COLOURS[colour])
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(emit.outputs[0], out.inputs[0])
    return mat


INK_MAT = flat("Ink", "ink")

# Everything hangs off one root in the icon's pose; the spin turns it later.
root = bpy.data.objects.new("Donut", None)
scene.collection.objects.link(root)
root.rotation_euler = (math.radians(90) - TILT, ROLL, 0)


def link(obj):
    scene.collection.objects.link(obj)
    obj.parent = root
    return obj


def from_bmesh(name, bm, material):
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(material)
    for poly in mesh.polygons:
        poly.use_smooth = True
    return link(bpy.data.objects.new(name, mesh))


def outline(obj, width=INK):
    """Inverted hull: a slightly larger inward-facing copy in ink."""
    obj.data.materials.append(INK_MAT)
    hull = obj.modifiers.new("Ink", "SOLIDIFY")
    hull.thickness = width
    hull.offset = 1
    hull.use_flip_normals = True
    hull.use_rim = False
    hull.material_offset = len(obj.data.materials) - 1


# --- Dough -----------------------------------------------------------------


def wrap(a):
    return math.atan2(math.sin(a), math.cos(a))


FRONT = math.radians(-80)  # the ring angle facing the camera's lower edge


def section(p, grow=0.0, t=None):
    """The tube's cross-section at angle p (0 outside, pi/2 top): (out, up).
    The icon's cheat, kept: on the side facing the viewer the tube runs
    deeper below its middle, so the dough wall under the glaze shows as
    tall as it's drawn."""
    c, s = math.cos(p), math.sin(p)
    e = 2 / CHUNK
    height = TUBE_H
    if t is not None and s < 0:
        height *= 1 + 0.55 * math.exp(-((wrap(t - FRONT) / 0.9) ** 2))
    return (
        (TUBE_W + grow) * math.copysign(abs(c) ** e, c),
        (height + grow) * math.copysign(abs(s) ** e, s),
    )


def surface(t, p, grow=0.0):
    out, up = section(p, grow, t)
    radius = RING + out
    return Vector((radius * math.cos(t), radius * math.sin(t), up))


def plain(t, p, grow=0.0):
    out, up = section(p, grow)
    x, y = (RING * OVAL + out) * math.cos(t), (RING / OVAL + out) * math.sin(t)
    c, s = math.cos(OVAL_AXIS), math.sin(OVAL_AXIS)
    return (x * c - y * s, x * s + y * c, up)


def torus(segments=160, sides=64):
    bm = bmesh.new()
    rows = [
        [bm.verts.new(Vector(plain(i / segments * math.tau, j / sides * math.tau))) for j in range(sides)]
        for i in range(segments)
    ]
    for i in range(segments):
        for j in range(sides):
            n, m = (i + 1) % segments, (j + 1) % sides
            bm.faces.new((rows[i][j], rows[n][j], rows[n][m], rows[i][m]))
    return bm


dough = from_bmesh(
    "Dough", torus(), toon("Dough", "d_dark", "d_base", "d_light", cuts=(0.35, 0.8))
)


# --- Glaze -----------------------------------------------------------------
# The glaze edge is smooth curves: a gentle spline all round, minus rounded
# tongues where it pours. Fitted to the icon's own edge on the seen side
# (fit_edge.py traces the icon and prints these numbers).

REST = root.matrix_basis.copy()
# The camera looks down on the floor a little, so the puddle reads; the
# donut keeps the icon's pose to the camera.
ELEV = math.radians(20)
UP_W = Vector((0, -math.sin(ELEV), math.cos(ELEV)))  # up, in the camera's frame
DOWN = (REST.to_3x3().inverted() @ -UP_W).normalized()  # the floor, in the donut's frame
UP = -DOWN
FLOOR = min(UP_W.dot(REST @ Vector(plain(i / 90 * math.tau, j / 24 * math.tau))) for i in range(90) for j in range(24)) - 0.55
PUDDLE = (0.62, 0.1)  # radius, height

# Outer edge, tube angle every 30 deg round the ring (0 = outside, + = up).
# Where the icon's glaze runs over the silhouette (top right, back) the edge
# sits lower, out of sight, so it never bumps the outline.
EDGE = [0.934, 0.575, 0.55, 0.4, 0.4, 0.42, 0.45, 0.55, 0.794, 0.869, 0.416, 0.556]
# Inner edge, inside the hole: shallow on the far side, deep on the near.
INNER_EDGE = [2.95, 3.05, 2.85, 2.82, 2.85, 2.9, 3.15, 3.1, 3.0, 3.05, 3.1, 3.05]
# Pours: (ring angle, half-width, depth) in degrees, degrees, tube radians.
POURS = [
    (15.0, 14.0, 0.35),  # a slow sag at the right
    (125.0, 9.0, 0.55),  # round the back
    (160.0, 7.0, 0.45),
    (232.0, 8.0, 0.3),  # small tongues, seen as the donut turns
    (62.0, 7.0, 0.25),
]
# The front, facing you at rest: one wide pour runs down and under the donut,
# and the dough shows through it in round arches.
FRONT_POUR = (294.0, 31.0, 1.9)  # centre, half-width (deg), depth
ARCHES = [(285.0, 11.5, 0.6, 0.45), (306.5, 5.5, 0.45, 0.28)]  # centre, half-width (deg), top, height
# Drips leave a pour and hang free: (ring angle, radius, bottom in icon px).
DRIPS = [(298.5, 0.16, 408), (314.5, 0.24, None)]  # None: to the floor


def spline(values, deg):
    """Periodic Catmull-Rom: smooth through every control value."""
    n = len(values)
    x = deg % 360 / (360 / n)
    i, f = int(x), x - int(x)
    p0, p1, p2, p3 = (values[(i + k) % n] for k in (-1, 0, 1, 2))
    return 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f ** 3)


def hem(t):
    deg = math.degrees(t)
    edge = spline(EDGE, deg)
    for angle, width, depth in POURS:
        d = (deg - angle + 180) % 360 - 180
        edge -= depth * math.exp(-abs(d / width) ** 3)  # a rounded tongue
    angle, width, depth = FRONT_POUR
    d = (deg - angle + 180) % 360 - 180
    edge -= depth * math.exp(-abs(d / width) ** 4)  # a tongue: narrows as it runs down
    for angle, width, top, height in ARCHES:
        x = ((deg - angle + 180) % 360 - 180) / width
        if abs(x) < 1:  # a round-topped arch, its sides running on down
            edge = max(edge, top - height * (1 - math.sqrt(1 - x * x)))
    return edge


def inner_hem(t):
    return spline(INNER_EDGE, math.degrees(t))


LIP = 0.22  # tube angle over which the glaze rises from its edge
BEAD = 0.075  # the rolled, rounded edge glaze gathers into


def lip(d):
    """Glaze height at tube distance d from its edge: sunk in the dough at
    the edge (where Line Art draws the hem), swelling into a plump rounded
    bead, then settling to its even coat."""
    x = min(d / LIP, 1.0)
    rise = math.sin(math.pi / 2 * min(x / 0.55, 1.0))  # quarter round up to the bead
    bead = BEAD * rise - (BEAD - GLAZE) * (0.5 - 0.5 * math.cos(math.pi * max(0.0, (x - 0.55) / 0.45)))
    return bead - 0.35 * GLAZE * (1 - rise)


def glaze_shell(segments=720, steps=220):
    bm = bmesh.new()
    rows = []
    for i in range(segments):
        t = i / segments * math.tau
        a, b = hem(t), inner_hem(t)
        row = []
        for j in range(steps + 1):
            f = 0.5 - 0.5 * math.cos(math.pi * j / steps)  # rows bunch up at both edges
            p = a + (b - a) * f
            row.append(bm.verts.new(Vector(plain(t, p, lip(min(p - a, b - p))))))
        rows.append(row)
    for i in range(segments):
        n = (i + 1) % segments
        for j in range(steps):
            bm.faces.new((rows[i][j], rows[n][j], rows[n][j + 1], rows[i][j + 1]))
    return bm


# --- Placing things where the icon has them ----------------------------------

EYE = Vector((0, -CAM_DIST, 0))


def to_icon(world):
    """Where the icon-framed camera sees a world point, in icon pixels
    (x right, y down)."""
    k = CAM_DIST / ((world.y + CAM_DIST) * ORTHO)
    u = world.x * k - SHIFT[0] / ORTHO + 0.5
    v = world.z * k - SHIFT[1] / ORTHO + 0.5
    return u * 512, (1 - v) * 512


def from_icon(x, y, depth):
    """The world point at icon pixel (x, y), `depth` in front of the camera's plane."""
    k = CAM_DIST / ((depth + CAM_DIST) * ORTHO)
    return Vector(((x / 512 - 0.5 + SHIFT[0] / ORTHO) / k, depth, ((1 - y / 512) - 0.5 + SHIFT[1] / ORTHO) / k))


def tube(points, radii, name):
    """A smooth round tube along points (a Bezier through them), closed with
    round ends, as a bmesh."""
    data = bpy.data.curves.new(name, "CURVE")
    data.dimensions = "3D"
    data.bevel_depth = 1.0
    data.bevel_resolution = 8
    data.resolution_u = 16
    data.use_fill_caps = True
    spline_ = data.splines.new("BEZIER")
    spline_.bezier_points.add(len(points) - 1)
    for bp, co, r in zip(spline_.bezier_points, points, radii):
        bp.co = co
        bp.handle_left_type = bp.handle_right_type = "AUTO"
        bp.radius = r
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    bm = bmesh.new()
    bm.from_mesh(obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh())
    bpy.data.objects.remove(obj)
    bmesh.ops.create_uvsphere(  # the round end
        bm, u_segments=32, v_segments=16, radius=radii[-1], matrix=Matrix.Translation(points[-1])
    )
    return bm


NECKS = []  # where each drip leaves the wall: smoothed into a fillet
PUDDLES = []  # where a stream meets the floor


def drip(angle_deg, radius, bottom):
    """A drip that carries on from its pour: it runs down the front wall,
    lets go and hangs free, a touch fuller at its round end."""
    angle = math.radians(angle_deg)
    def facing_down(p):
        return (Vector(plain(angle, p, 0.01)) - Vector(plain(angle, p))).normalized().dot(DOWN)

    # It runs flush down the front wall, mostly buried in the glaze so the
    # glaze swells into it, and lets go at the donut's bottom edge as seen
    # at rest (where the wall turns away from you), so it hangs in the open.
    def away(p):
        world = REST @ Vector(plain(angle, p))
        normal = REST.to_3x3() @ (Vector(plain(angle, p, 0.01)) - Vector(plain(angle, p)))
        return normal.dot(world - EYE)

    p_leave = next(-k * 0.01 for k in range(200) if away(-k * 0.01) > 0)
    starts = [p_leave + 0.6, p_leave + 0.35, p_leave + 0.15, p_leave]
    sizes = [0.6, 0.85, 1.0, 1.0]
    shows = [0.1, 0.25, 0.4, 0.55]  # share of the tube standing proud of the glaze
    pts = [Vector(plain(angle, p, radius * k * (2 * f - 1) + GLAZE)) for p, k, f in zip(starts, sizes, shows)]
    hug, leave = pts[:3], pts[3]

    def bottom_px(length):
        return to_icon(REST @ (leave + DOWN * length))[1] + radius * 1.04 * 97

    if bottom is None:  # a stream to the floor, swelling into its puddle
        length = UP_W.dot(REST @ leave) - FLOOR
        pts = hug + [leave] + [leave + DOWN * length * s for s in (0.3, 0.6, 0.85, 1.0)]
        radii = [radius * k for k in sizes] + [radius * 0.9, radius * 0.85, radius * 0.95, radius * 1.45]
        NECKS.extend([leave, pts[-1]])
        PUDDLES.append(pts[-1])
        return tube(pts, radii, "Stream")

    lo, hi = 0.05, 3.0
    for _ in range(30):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if bottom_px(mid) < bottom else (lo, mid)
    pts = hug + [leave] + [leave + DOWN * lo * s for s in (0.35, 0.7, 1.0)]
    radii = [radius * k for k in sizes] + [radius * 0.9, radius * 0.95, radius * 1.04]  # fuller end
    NECKS.append(leave)
    return tube(pts, radii, "Drip")


def puddle(centre):
    """A round, soft-edged pool on the floor, a little lobed."""
    radius, height = PUDDLE
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=96, v_segments=32, radius=1.0)
    for v in bm.verts:
        a = math.atan2(v.co.y, v.co.x)
        r = radius * (1 + 0.07 * math.sin(3 * a + 0.7) + 0.03 * math.sin(5 * a + 2.1))
        v.co.x *= r
        v.co.y *= r
        v.co.z *= height
    bm.transform(Matrix.Translation(centre) @ UP.to_track_quat("Z", "Y").to_matrix().to_4x4())
    return bm


GLAZE_MAT = toon("Glaze", "g_dark", "g_base", "g_light", cuts=(0.3, 0.9), gloss="g_light")
glaze = from_bmesh("Glaze", glaze_shell(), GLAZE_MAT)
body = glaze.modifiers.new("Body", "SOLIDIFY")  # a closed skin, so it can merge
body.thickness = GLAZE
body.offset = -1
parts = [glaze] + [from_bmesh("Drip", drip(*d), GLAZE_MAT) for d in DRIPS]
parts += [from_bmesh("Puddle", puddle(c), GLAZE_MAT) for c in PUDDLES]

# Glaze and drips become one smooth, candy-like body.
bpy.ops.object.select_all(action="DESELECT")
for obj in parts:
    obj.select_set(True)
bpy.context.view_layer.objects.active = glaze
bpy.ops.object.convert(target="MESH")
bpy.ops.object.join()
remesh = glaze.modifiers.new("Merge", "REMESH")
remesh.mode = "VOXEL"
remesh.voxel_size = 0.012
smooth = glaze.modifiers.new("Smooth", "CORRECTIVE_SMOOTH")
smooth.iterations = 20
smooth.use_only_smooth = True
bpy.ops.object.convert(target="MESH")
# Round the crease where each drip leaves the glaze into a soft fillet, so
# the donut's edge curves on into the drip's sides as one surface.
neck = glaze.vertex_groups.new(name="Necks")
for v in glaze.data.vertices:
    w = max(math.exp(-((v.co - c).length / 0.22) ** 2) for c in NECKS)
    if w > 0.01:
        neck.add([v.index], w, "REPLACE")
fillet = glaze.modifiers.new("Fillet", "SMOOTH")
fillet.vertex_group = "Necks"
fillet.factor = 1.0
fillet.iterations = 40
bpy.ops.object.convert(target="MESH")
# Whatever reaches below the floor sits flat on it.
for v in glaze.data.vertices:
    h = UP_W.dot(REST @ v.co) - FLOOR
    if h < 0:
        v.co -= UP * h
for poly in glaze.data.polygons:
    poly.use_smooth = True



model = bpy.data.collections.new("Model")
scene.collection.children.link(model)
for obj in list(root.children):
    for c in obj.users_collection:
        c.objects.unlink(obj)
    model.objects.link(obj)


# --- Ink -------------------------------------------------------------------
# Line Art draws the outline from the geometry each frame: the contour, and
# where the glaze cuts into the dough (its hem). Sprinkles stay unlined.


def ink_lines():
    bpy.ops.object.grease_pencil_add(type="LINEART_SCENE")
    lines = bpy.context.active_object
    lines.name = "Ink"
    art = lines.modifiers[0]
    art.source_type = "COLLECTION"
    art.source_collection = model
    art.use_contour = True
    art.use_intersection = True
    art.use_crease = False
    art.use_loose = False
    art.use_material = False
    art.use_edge_mark = False
    art.radius = INK_RADIUS
    for mat in lines.data.materials:
        if mat and mat.grease_pencil:
            mat.grease_pencil.color = rgba(COLOURS["ink"])
    return lines


# --- Light and camera ------------------------------------------------------

sun = bpy.data.objects.new("Sun", bpy.data.lights.new("Sun", "SUN"))
scene.collection.objects.link(sun)
sun.data.energy = 3
sun.data.use_shadow = False  # the outline hull would shade everything
sun.rotation_euler = (math.radians(50), math.radians(-35), math.radians(-20))

# A rim light from behind on the left: the white edge along the icon's left.
rim = bpy.data.objects.new("Rim", bpy.data.lights.new("Rim", "SUN"))
scene.collection.objects.link(rim)
rim.data.energy = 0.8
rim.data.use_shadow = False
rim.data.specular_factor = 0  # lights the edge only, no extra gloss
rim.rotation_euler = Vector((1.0, -0.25, -0.15)).to_track_quat("-Z", "Y").to_euler()

camera = bpy.data.objects.new("Camera", bpy.data.cameras.new("Camera"))
scene.collection.objects.link(camera)
scene.camera = camera
camera.data.sensor_fit = "HORIZONTAL"
camera.data.sensor_width = 36
camera.data.lens = 36 * CAM_DIST / ORTHO
camera.data.shift_x = SHIFT[0] / ORTHO
camera.data.shift_y = SHIFT[1] / ORTHO
camera.location = (0, -CAM_DIST, 0)
camera.rotation_euler = (math.radians(90), 0, 0)

# Level the world: the floor flat, then the camera and its lights ride an
# Orbit empty round the donut's upright axis, one turn per 72 frames.
stage = Matrix.Rotation(-ELEV, 4, "X")
orbit = bpy.data.objects.new("Orbit", None)
scene.collection.objects.link(orbit)
bpy.context.view_layer.update()
for obj in (root, camera, sun, rim):
    obj.matrix_world = stage @ obj.matrix_world
for obj in (camera, sun, rim):
    obj.parent = orbit
drive = orbit.driver_add("rotation_euler", 2).driver
drive.type = "SCRIPTED"
drive.expression = "(frame - 1) * 6.283185307 / 72"

ink_lines()
bpy.ops.wm.save_as_mainfile(filepath=str(BLEND))
if RENDER_FRAMES > 0:
    bpy.ops.render.render(animation=True)
