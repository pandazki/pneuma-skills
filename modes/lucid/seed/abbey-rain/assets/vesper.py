"""Hollow bronze bell, crown and clapper."""
import os
import sys

import bpy

import kit

TAG = "[make_prop]"


def log(message):
    print("%s %s" % (TAG, message), flush=True)


def die(message):
    print("ERROR: %s" % message, file=sys.stderr, flush=True)
    sys.exit(1)


# ---------------------------------------------------------------------------
import math
kit.reset()
# A revolved section, with a real lip and hollow interior.
profile=[(.062,1.34),(.24,1.32),(.37,1.24),(.44,1.13),(.5,.821),(.543,.676),(.62,.51),(.77,.359),(.78,.317),(.75,.283),(.658,.274),(.555,.421),(.443,.662),(.345,1.038),(.275,1.127),(.062,1.159)]
n=24
verts=[(r*math.cos(i*math.tau/n),r*math.sin(i*math.tau/n),z) for r,z in profile for i in range(n)]
faces=[]
for j in range(len(profile)):
    a=j*n
    b=(j+1)%len(profile)*n
    for i in range(n):
        k=(i+1)%n
        faces.append((a+i,b+i,b+k,a+k))
data=bpy.data.meshes.new("bell")
data.from_pydata(verts,[],faces)
data.update()
bell=bpy.data.objects.new("bell",data)
bpy.context.collection.objects.link(bell)
kit.set_material(bell,color=(.46,.237,.076),roughness=.31,metallic=.72)
parts=[bell]
def add(tone):
    obj=bpy.context.object
    kit.set_material(obj,color=tone,roughness=.32,metallic=.68)
    parts.append(obj)
gilt=(.74,.437,.157)
bronze=(.184,.086,.04)
for z,r in [(.374,.755),(.473,.663),(.73,.538),(1.126,.449),(1.185,.423)]:
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=.021,major_segments=24,minor_segments=6,location=(0,0,z))
    add(gilt)
bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=.053,depth=1.274,location=(0,0,.782))
add(bronze)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=.144,location=(0,0,.146))
add(bronze)
bpy.ops.mesh.primitive_torus_add(major_radius=.136,minor_radius=.047,location=(0,0,1.378),rotation=(math.pi/2,0,0))
add(gilt)
bpy.ops.mesh.primitive_cube_add(size=.103,location=(.493,0,.87),rotation=(math.pi/4,0,0))
add(gilt)
kit.array(parts[-1],count=16,spin=360)
kit.apply_transforms(parts)
kit.ground(parts)
kit.single_sided(parts)
kit.export_glb(os.path.abspath(kit.script_args()[0]),parts)
