"""
The Glaze icon donut (scripts/footer-donut/donut-illustration.png, the old Studio icon) as a real 3D
model: a chunky dough torus, a glaze mesh over the whole top with pours and
drips, sprinkles, a falling drop, toon shading from a light and an ink
outline that follows the shape from any angle.

  Blender -b -P scripts/footer-donut/donut.py -- <out_dir> [frames] [size] [step]

Builds the scene, saves scripts/footer-donut/donut.blend, then renders
frames (0 renders nothing).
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
BLEND = Path(__file__).resolve().parent / "donut.blend"
ICON = Path(__file__).resolve().parent / "donut-illustration.png"
ORTHO = 5.3  # camera's view width, world units
CAM_Z = -0.36  # camera height (it looks straight along +Y)

# Proportions measured from the icon (world units: 1 = 100 icon px).
RING = 1.54  # ring radius
TUBE_W = 0.60  # tube half-width, in the ring's plane
TUBE_H = 0.92  # tube half-height, along the hole axis
CHUNK = 2.3  # cross-section superellipse: 2 is round, more is boxier
TILT = math.radians(51.2)  # hole axis away from the view
ROLL = math.radians(31)  # long axis on screen, clockwise
GLAZE = 0.11  # glaze thickness
INK = 0.085  # outline width
INK_RADIUS = 0.125  # Line Art stroke radius (its own units)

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


def torus(segments=160, sides=64):
    bm = bmesh.new()
    rows = [
        [bm.verts.new(surface(i / segments * math.tau, j / sides * math.tau)) for j in range(sides)]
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
# Angles round the ring: -90 deg faces the viewer's lower edge in the pose.
# Each pour: (angle, half-width, how far it runs down the wall, drip length).
POURS = [  # on the seen side these sit on the icon's own pours (see trace)
    (math.radians(-115), 0.12, 1.0, 0.0),  # the lobe at lower left
    (math.radians(-80), 0.10, 1.0, 0.18),
    (math.radians(-58), 0.15, 1.0, 0.32),  # the long drip
    (math.radians(60), 0.20, 0.0, 0.0),
    (math.radians(135), 0.16, 0.0, 0.0),
    (math.radians(190), 0.18, 0.0, 0.0),
]


def modelled_hem(t):
    """The glaze edge as modelled all round (negative = below the equator)."""
    edge = 0.55 + 0.1 * math.sin(2 * t + 0.4) + 0.35 * math.exp(-((wrap(t + 0.35) / 0.5) ** 2))
    for angle, width, down, _ in POURS:
        depth = 0.9 + 0.3 * down
        edge -= depth / (1 + (wrap(t - angle) / (width * 1.25)) ** 6)
    return edge


# --- The icon's own glaze edge ----------------------------------------------
# On the side the camera sees at rest, the glaze ends exactly where the
# icon's does: walk down the outer wall from the top and stop where the icon
# turns from glaze to dough (or to the background, where a pour runs off the
# edge). It's geometry shaped by the drawing, not a picture on the model.

icon = bpy.data.images.load(str(ICON))
ICON_W, ICON_H = icon.size
ICON_PX = list(icon.pixels)
REST = root.matrix_basis.copy()


def icon_class(world):
    x = int(world.x / ORTHO * ICON_W + ICON_W / 2)
    y = int((world.z - CAM_Z) / ORTHO * ICON_H + ICON_H / 2)  # pixel rows run up
    if not (0 <= x < ICON_W and 0 <= y < ICON_H):
        return "white"
    i = (y * ICON_W + x) * 4
    r, g, b = ICON_PX[i], ICON_PX[i + 1], ICON_PX[i + 2]
    if r + g + b < 1.0:
        return "ink"
    if r + g + b > 2.85:
        return "white"  # background, or a white highlight or sprinkle
    pink = b > 0.55 and r - g > 0.15
    sprinkle = (g > 0.85 and b < 0.6) or (g < 0.35 and r > 0.7)
    return "glaze" if pink or sprinkle else "dough"


def traced_hem(t):
    """Where the icon's glaze stops on this wall, or None if it can't say.
    A sprinkle or highlight is short; the edge is a run of dough, or of
    background where a pour runs off the silhouette."""
    seen_glaze = False
    run_kind, run_start, run = None, None, 0
    p = 1.2
    while p > -1.5:
        point = REST @ surface(t, p, GLAZE * 0.4)
        normal = REST.to_3x3() @ (surface(t, p, 0.01) - surface(t, p, 0)).normalized()
        if normal.y > 0.05:  # turned away from the camera: the icon can't see it
            return p if seen_glaze else None
        kind = icon_class(point)
        if kind == "glaze":
            seen_glaze = True
            run_kind, run = None, 0
        elif kind in ("dough", "white") and seen_glaze:
            if kind != run_kind:
                run_kind, run_start, run = kind, p, 0
            run += 1
            if run >= (5 if kind == "dough" else 40):
                return run_start
        p -= 0.01
    return None


TRACE_STEPS = 720
_traced = [traced_hem(i / TRACE_STEPS * math.tau) for i in range(TRACE_STEPS)]
# Smooth the trace a little so the pixel steps don't show as ripples.
_smooth = []
for i in range(TRACE_STEPS):
    near = sorted(v for v in (_traced[(i + k) % TRACE_STEPS] for k in range(-5, 6)) if v is not None)
    _smooth.append(near[len(near) // 2] if len(near) >= 6 else None)
# Then soften the steps between a pour and the dough beside it, so each
# pour's side curves into its arch.
_soft = []
for i in range(TRACE_STEPS):
    near = [_smooth[(i + k) % TRACE_STEPS] for k in range(-4, 5)]
    near = [v for v in near if v is not None]
    _soft.append(sum(near) / len(near) if _smooth[i] is not None else None)
_smooth = _soft


def hem(t):
    """Tube angle where the glaze ends on the outer wall (negative = below)."""
    i = round(wrap(t) % math.tau / math.tau * TRACE_STEPS) % TRACE_STEPS
    traced = _smooth[i]
    return modelled_hem(t) if traced is None else traced


def inner_hem(t):
    """Tube angle where the glaze ends inside the hole."""
    # Deep on the near side (pink inside the hole), shallow on the far side
    # (its dough shows through the hole), as in the icon.
    return math.pi + 0.25 - 0.6 * math.sin(t) + 0.06 * math.sin(3 * t + 1.0)


def glaze_shell(segments=360, steps=72):
    bm = bmesh.new()
    rows = []
    for i in range(segments):
        t = i / segments * math.tau
        a, b = hem(t), inner_hem(t)
        rows.append(
            [bm.verts.new(surface(t, a + (b - a) * j / steps, GLAZE * 0.4)) for j in range(steps + 1)]
        )
    for i in range(segments):
        n = (i + 1) % segments
        for j in range(steps):
            bm.faces.new((rows[i][j], rows[n][j], rows[n][j + 1], rows[i][j + 1]))
    return bm


# Drips fall to the floor: straight down in the scene at rest, as the icon
# draws them, written in the donut's own coordinates.
DOWN = (root.matrix_basis.to_3x3().inverted() @ Vector((0, 0, -1))).normalized()


def pour(angle, width, down, drip):
    """A drip hanging from the lowest point of a pour, ending in a bead."""
    data = bpy.data.curves.new("Pour", "CURVE")
    data.dimensions = "3D"
    data.bevel_depth = 1.0
    data.bevel_resolution = 6
    data.use_fill_caps = True
    spline = data.splines.new("POLY")
    start = surface(angle, hem(angle) + 0.3, GLAZE * 0.5)
    pts = []
    for k in range(17):
        s = k / 16
        radius = width * (1.4 + 1.1 * (1 - s) ** 2)
        pts.append((start + DOWN * (0.25 + drip) * s, radius))
    spline.points.add(len(pts) - 1)
    for point, (co, radius) in zip(spline.points, pts):
        point.co = (*co, 1)
        point.radius = radius
    obj = bpy.data.objects.new("Pour", data)
    scene.collection.objects.link(obj)
    bm = bmesh.new()
    depsgraph = bpy.context.evaluated_depsgraph_get()
    bm.from_mesh(obj.evaluated_get(depsgraph).to_mesh())
    bpy.data.objects.remove(obj)
    bead = bmesh.new()
    bmesh.ops.create_uvsphere(bead, u_segments=24, v_segments=16, radius=width * 1.8)
    for v in bead.verts:
        v.co += pts[-1][0]
    tmp = bpy.data.meshes.new("tmp")
    bead.to_mesh(tmp)
    bead.free()
    bm.from_mesh(tmp)
    bpy.data.meshes.remove(tmp)
    return bm


glaze_mat = toon("Glaze", "g_dark", "g_base", "g_light", cuts=(0.3, 0.9), gloss="g_light")
glaze = from_bmesh("Glaze", glaze_shell(), glaze_mat)
thick = glaze.modifiers.new("Thickness", "SOLIDIFY")
thick.thickness = GLAZE
thick.offset = 0
parts = [glaze]
for angle, width, down, drip in POURS:
    if drip:
        parts.append(from_bmesh("Pour", pour(angle, width, down, drip), glaze_mat))

# The falling drop, under the left pour.
drop_bm = bmesh.new()
bmesh.ops.create_uvsphere(drop_bm, u_segments=24, v_segments=16, radius=0.11)
for v in drop_bm.verts:
    if v.co.z > 0:
        v.co.z *= 1.5
drop = from_bmesh("Drop", drop_bm, glaze_mat)
drop.location = surface(math.radians(-118), -0.2, 0.1) + DOWN * 1.05

# Glaze and pours become one smooth body.
bpy.ops.object.select_all(action="DESELECT")
for obj in parts:
    obj.select_set(True)
bpy.context.view_layer.objects.active = glaze
bpy.ops.object.convert(target="MESH")
bpy.ops.object.join()
remesh = glaze.modifiers.new("Merge", "REMESH")
remesh.mode = "VOXEL"
remesh.voxel_size = 0.02
smooth = glaze.modifiers.new("Smooth", "CORRECTIVE_SMOOTH")
smooth.iterations = 12
bpy.ops.object.convert(target="MESH")
for poly in glaze.data.polygons:
    poly.use_smooth = True

# The model's parts share a collection, which Line Art inks.
model = bpy.data.collections.new("Model")
scene.collection.children.link(model)
for obj in (dough, glaze, drop):
    scene.collection.objects.unlink(obj)
    model.objects.link(obj)


# --- Sprinkles -------------------------------------------------------------

rng = random.Random(11)
tones = ["s_yellow", "s_red", "s_lav", "white"]
sprinkle_mats = [flat(f"Sprinkle {c}", c) for c in tones]
for k in range(26):
    t = rng.uniform(0, math.tau)
    p = rng.uniform(1.05, 1.95)
    probe = surface(t, p, 0.4)
    hit, where, normal, _ = glaze.closest_point_on_mesh(probe)
    if not hit:
        continue
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=12, radius1=0.045, radius2=0.045, depth=0.2)
    obj = from_bmesh("Sprinkle", bm, sprinkle_mats[k % len(tones)])
    obj.lineart.usage = "EXCLUDE"  # sprinkles carry no outline in the icon
    lie = normal.to_track_quat("Z", "Y").to_matrix().to_4x4()
    turn = Matrix.Rotation(rng.uniform(0, math.pi), 4, "Z")
    obj.matrix_basis = (
        Matrix.Translation(where + normal * 0.03) @ lie @ turn @ Matrix.Rotation(math.pi / 2, 4, "X")
    )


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
camera.data.type = "ORTHO"
camera.data.ortho_scale = ORTHO
camera.location = (0, -20, CAM_Z)
camera.rotation_euler = (math.radians(90), 0, 0)

ink_lines()
bpy.ops.wm.save_as_mainfile(filepath=str(BLEND))
if RENDER_FRAMES > 0:
    bpy.ops.render.render(animation=True)
