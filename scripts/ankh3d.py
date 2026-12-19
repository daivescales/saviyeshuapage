"""Builds the 3D silver ankh for the landing page in Blender and exports assets/ankh.glb
(plus a rendered still, assets/ankh-3d.webp, used before WebGL loads or when it can't).

Run:  /Applications/Blender.app/Contents/MacOS/Blender -b -P scripts/ankh3d.py
Then crop the still to WebP:
      python3 -c "from PIL import Image as I;i=I.open('assets/ankh-3d.png');b=i.getbbox();i.crop((b[0]-8,b[1]-8,b[2]+8,b[3]+8)).save('assets/ankh-3d.webp',quality=88,method=6)" && rm assets/ankh-3d.png

Shape: drawn as a 2D outline in a 100 x 180 box (y down, like the SVG mark), then extruded with a
rounded bevel so the edges catch light. Tweak the outline or the THICK / ROUND values and re-run.
"""
import bpy, math, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_GLB = os.path.join(ROOT, 'assets', 'ankh.glb')
OUT_PNG = os.path.join(ROOT, 'assets', 'ankh-3d.png')

THICK = 0.06   # half the body thickness before the bevel (scene units; the ankh is 1.8 tall)
ROUND = 0.045   # bevel radius: how rounded the edges are

# Outline (cubic beziers). Outer contour, then the loop's hole.
OUTER = """
M 43 78
C 30 64 22 50 22 36   C 22 17 35 4 50 4     C 65 4 78 17 78 36    C 78 50 70 64 57 78
C 70 78 84 76 95 68   C 93 80 93 92 95 104  C 84 96 70 94 58.5 94
C 59.5 125 62 155 68 176  C 56 172.5 44 172.5 32 176  C 38 155 40.5 125 41.5 94
C 30 94 16 96 5 104   C 7 92 7 80 5 68      C 16 76 30 78 43 78 Z
"""
INNER = """
M 50 17
C 40.5 17 34.5 25 34.5 37  C 34.5 49 41 60 50 69  C 59 60 65.5 49 65.5 37  C 65.5 25 59.5 17 50 17 Z
"""


def parse(d):
    """'M x y C ... Z' (absolute, cubic only) -> list of segments [(p0, c1, c2, p1)]."""
    t = re.findall(r'[MCZ]|-?\d*\.?\d+', d)
    i, segs, cur = 0, [], None
    num = lambda: float(t[i])
    while i < len(t):
        k = t[i]; i += 1
        if k == 'M':
            cur = (float(t[i]), float(t[i + 1])); i += 2
        elif k == 'C':
            while i < len(t) and t[i] not in 'MCZ':
                v = [float(x) for x in t[i:i + 6]]; i += 6
                c1, c2, p = (v[0], v[1]), (v[2], v[3]), (v[4], v[5])
                segs.append((cur, c1, c2, p)); cur = p
        elif k == 'Z':
            pass
    return segs


def to3(p):
    # 100x180 box, y down  ->  centred, y up, 1.8 units tall
    return ((p[0] - 50) / 100, (90 - p[1]) / 100, 0)


def add_spline(cu, segs):
    sp = cu.splines.new('BEZIER')
    sp.bezier_points.add(len(segs) - 1)
    for n, (p0, c1, c2, p1) in enumerate(segs):
        a = sp.bezier_points[n]
        a.co = to3(p0)
        a.handle_right_type = a.handle_left_type = 'FREE'
        a.handle_right = to3(c1)
        b = sp.bezier_points[(n + 1) % len(segs)]
        b.handle_left_type = 'FREE'
        b.handle_left = to3(c2)
    sp.use_cyclic_u = True
    sp.resolution_u = 24


# --- clean scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# --- curve -> flat face -> solidify -> rounded bevel (bevel modifier keeps sharp corners clean)
cu = bpy.data.curves.new('AnkhCurve', 'CURVE')
cu.dimensions = '2D'
cu.fill_mode = 'BOTH'
add_spline(cu, parse(OUTER))
add_spline(cu, parse(INNER))
ob = bpy.data.objects.new('Ankh', cu)
scene.collection.objects.link(ob)
bpy.context.view_layer.objects.active = ob
ob.select_set(True)
bpy.ops.object.convert(target='MESH')
ob = bpy.context.active_object
ob.name = 'Ankh'
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.remove_doubles(threshold=0.0004)
bpy.ops.mesh.dissolve_limited(angle_limit=math.radians(1))   # one clean n-gon face
bpy.ops.object.mode_set(mode='OBJECT')

so = ob.modifiers.new('solid', 'SOLIDIFY'); so.thickness = THICK * 2; so.offset = 0
bv = ob.modifiers.new('bevel', 'BEVEL')
bv.width = ROUND; bv.segments = 7; bv.limit_method = 'ANGLE'; bv.angle_limit = math.radians(50)
bv.profile = 0.5; bv.use_clamp_overlap = True; bv.harden_normals = False
tri = ob.modifiers.new('tri', 'TRIANGULATE')
for m in list(ob.modifiers):
    bpy.ops.object.modifier_apply(modifier=m.name)
bpy.ops.object.shade_smooth()
try:
    bpy.ops.object.shade_auto_smooth(angle=math.radians(35))
except Exception:
    pass
for m in list(ob.modifiers):
    bpy.ops.object.modifier_apply(modifier=m.name)

# --- material: polished silver (glTF metal/rough)
mat = bpy.data.materials.new('Silver')
bs = mat.node_tree.nodes.get('Principled BSDF')
bs.inputs['Base Color'].default_value = (0.80, 0.81, 0.83, 1)
bs.inputs['Metallic'].default_value = 1.0
bs.inputs['Roughness'].default_value = 0.18
ob.data.materials.append(mat)

# stand it up: the outline was drawn flat on Blender's ground plane (Z up); glTF is Y up
ob.rotation_euler = (math.radians(90), 0, 0)
bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)

# --- export GLB (the site sets its own lighting/reflections)
bpy.ops.export_scene.gltf(filepath=OUT_GLB, export_format='GLB', use_selection=False,
                          export_apply=True, export_yup=True, export_normals=True,
                          export_texcoords=False, export_materials='EXPORT',
                          export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=10,
                          export_draco_position_quantization=14, export_draco_normal_quantization=12)
print('wrote', OUT_GLB, os.path.getsize(OUT_GLB), 'bytes')

# --- still render (fallback + check)
if '--no-render' not in sys.argv:
    ob.rotation_euler = (math.radians(-90), math.radians(-28), 0)  # back to the render's frame, turned a little
    cam_d = bpy.data.cameras.new('Cam'); cam_d.lens = 85
    cam = bpy.data.objects.new('Cam', cam_d); scene.collection.objects.link(cam)
    cam.location = (0, 0.0, 4.9); scene.camera = cam
    # studio lighting: big soft key, rim lights, gradient world for reflections
    def area(name, loc, rot, size, power):
        l = bpy.data.lights.new(name, 'AREA'); l.size = size; l.energy = power
        o = bpy.data.objects.new(name, l); o.location = loc; o.rotation_euler = rot
        scene.collection.objects.link(o)
    area('Key', (2.5, 2.5, 4), (math.radians(-35), math.radians(30), 0), 4, 900)
    area('RimL', (-3.5, 1, -1.5), (0, math.radians(-115), 0), 3, 700)
    area('RimR', (3.5, -1, -1), (0, math.radians(115), 0), 2, 500)
    area('Top', (0, 4, 1), (math.radians(-80), 0, 0), 3, 300)
    w = bpy.data.worlds.new('W'); scene.world = w; w.use_nodes = True
    nt = w.node_tree; bg = nt.nodes['Background']
    grad = nt.nodes.new('ShaderNodeTexGradient'); tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ'); ramp = nt.nodes.new('ShaderNodeValToRGB')
    nt.links.new(tc.outputs['Generated'], sep.inputs[0])
    nt.links.new(sep.outputs['Z'], ramp.inputs['Fac'])
    ramp.color_ramp.elements[0].color = (0.05, 0.05, 0.055, 1)
    ramp.color_ramp.elements[1].color = (0.95, 0.95, 0.97, 1)
    nt.links.new(ramp.outputs['Color'], bg.inputs['Color'])
    bg.inputs['Strength'].default_value = 0.8
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 96
    scene.cycles.use_denoising = True
    scene.render.film_transparent = True
    scene.render.resolution_x, scene.render.resolution_y = 520, 860
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGBA'
    scene.view_settings.view_transform = 'AgX' if 'AgX' in [v.identifier for v in scene.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Filmic'
    scene.render.filepath = OUT_PNG
    bpy.ops.render.render(write_still=True)
    print('wrote', OUT_PNG)
