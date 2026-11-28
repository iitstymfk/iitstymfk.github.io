"""Builds zombies/assets/cemetery.glb: dead trees (Quaternius Stylized Nature MegaKit), iron fence + gate, dry-stone wall + column
(all_fences pack), a street lamp (URBAN pack) and five gravestones modelled here. One named object per piece, origin at its base.
Run: python3 build_cemetery.py /path/to/unpacked/sources out.glb"""
import bpy, bmesh, math, sys, os, mathutils
sys.path.insert(0, os.path.dirname(__file__))
import blender_kit as K
SRC, OUT = sys.argv[-2], sys.argv[-1]
K.reset()
pieces = {}
def grab(fname, name, height=None, length=None):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(SRC, fname))
    new = [o for o in bpy.data.objects if o not in before]
    ms = [o for o in new if o.type == 'MESH']
    bpy.ops.object.select_all(action='DESELECT')
    for o in new: o.select_set(True)
    bpy.context.view_layer.objects.active = ms[0]
    bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
    bpy.ops.object.select_all(action='DESELECT')
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active = ms[0]
    if len(ms) > 1: bpy.ops.object.join()
    o = bpy.context.active_object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    for e in new:
        if e.name in bpy.data.objects and e != o: bpy.data.objects.remove(e)
    pts = [mathutils.Vector(c) for c in o.bound_box]
    mn = mathutils.Vector([min(p[i] for p in pts) for i in range(3)]); mx = mathutils.Vector([max(p[i] for p in pts) for i in range(3)])
    o.data.transform(mathutils.Matrix.Translation((-(mn.x + mx.x) / 2, -(mn.y + mx.y) / 2, -mn.z)))
    s = 1
    if height: s = height / (mx.z - mn.z)
    if length: s = length / (mx.x - mn.x)
    o.data.transform(mathutils.Matrix.Scale(s, 4)); o.name = name; pieces[name] = o
    return o
for i, hgt in zip(range(1, 6), (5.5, 6.5, 7, 7.5, 8.5)): grab(f'DeadTree_{i}.gltf', f'tree{i}', height=hgt)
grab('metalfence_one_side_topbar.glb', 'fence', length=3.2)   # two cells long
grab('metal_fence_gate_with_gate.glb', 'gate', height=1.9)
grab('drystone_wall_capped.glb', 'dwall', length=3.2)
grab('drystone_column_capped.glb', 'dcol', height=1.0)
grab('street_light.glb', 'lamp', height=4.2)
# gravestones (modelled here), stone uses the walls' concrete texture
stone = None
for m in bpy.data.materials:
    if m.node_tree and any(n.type == 'TEX_IMAGE' and n.image and 'concrete' in n.image.name for n in m.node_tree.nodes): stone = m; break
stone = stone or K.mat('stone', (.42, .41, .39), .95)
dark = K.mat('stone_dark', (.22, .22, .21), .95); dirt = K.mat('grave_dirt', (.16, .11, .07), 1)
def piece(name, build):
    before = set(bpy.data.objects); build(); new = [o for o in bpy.data.objects if o not in before and o.type == 'MESH']
    bpy.ops.object.select_all(action='DESELECT')
    for o in new: o.select_set(True)
    bpy.context.view_layer.objects.active = new[0]
    if len(new) > 1: bpy.ops.object.join()
    o = bpy.context.active_object; o.name = name
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.cube_project(cube_size=1.0); bpy.ops.object.mode_set(mode='OBJECT')
    pieces[name] = o
def g1():  # rounded headstone
    K.box('a', (.6, .12, .55), (0, 0, .275), stone, bevel=.01); K.cyl('b', .3, .12, (0, 0, .55), stone, rot=(math.pi / 2, 0, 0), verts=20)
def g2():  # cross
    K.box('a', (.12, .12, 1.05), (0, 0, .525), dark, bevel=.008); K.box('b', (.52, .12, .12), (0, 0, .75), dark, bevel=.008); K.box('c', (.34, .24, .1), (0, 0, .05), stone)
def g3():  # obelisk
    K.box('a', (.5, .5, .22), (0, 0, .11), stone, bevel=.01); K.box('b', (.36, .36, .16), (0, 0, .3), stone)
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=.2, radius2=.13, depth=1.2, location=(0, 0, .98), rotation=(0, 0, math.pi / 4)); o = bpy.context.active_object; o.data.materials.append(stone)
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=.13, radius2=0, depth=.18, location=(0, 0, 1.67), rotation=(0, 0, math.pi / 4)); o = bpy.context.active_object; o.data.materials.append(stone)
def g4():  # leaning slab on a fresh mound
    K.box('a', (.55, .1, .62), (0, -.75, .3), stone, rot=(math.radians(-12), 0, math.radians(6)), bevel=.01)
    K.sphere('m', .5, (0, .05, 0), dirt, scale=(1.1, 1.9, .32))
def g5():  # flat ledger with a small headstone
    K.box('a', (.85, 1.8, .16), (0, .1, .08), stone, bevel=.015); K.box('b', (.8, .1, .5), (0, -.85, .25), dark, bevel=.01)
for n, f in (('grave1', g1), ('grave2', g2), ('grave3', g3), ('grave4', g4), ('grave5', g5)): piece(n, f)
# lay the pieces out in a row so nothing overlaps (positions are reset by the game)
for i, (n, o) in enumerate(pieces.items()): o.location = (i * 9, 0, 0)
for img in bpy.data.images:
    if img.size[0] > 512: img.scale(512, int(512 * img.size[1] / img.size[0]))
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=True, export_image_format='JPEG', export_jpeg_quality=80)
print('BUILT', OUT, os.path.getsize(OUT), sorted(pieces))
