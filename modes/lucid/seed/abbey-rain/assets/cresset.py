"""Ember Abbey • relieved stone plinth and iron fire bowl."""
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
stones=(.108,.123,.16)
light=(.195,.208,.24)
iron=(.062,.051,.047)
gold=(.4,.238,.077)
materials={}
parts=[]
def block(name,x,y,z,w,d,h,tone=None,bevel=.015):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z+h/2))
    ob=bpy.context.object
    ob.name=name
    ob.dimensions=(w,d,h)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bevel:
        kit.bevel(ob,width=bevel,segments=1)
    if tone:
        if tone in materials:
            ob.data.materials.append(materials[tone])
        else:
            kit.set_material(ob,color=tone,roughness=.38 if tone in [iron,gold] else .62,metallic=.72 if tone in [iron,gold] else .12)
            materials[tone]=ob.data.materials[0]
        parts.append(ob)
    return ob
# Nested courses of cut stone.
for z,w,h,c in [(0,1.34,.22,stones),(.22,1.22,.1,light),(.32,1.07,.12,stones),(.42,1.17,.085,light),(1.31,1.11,.14,stones),(1.45,1.27,.14,light),(1.59,1.18,.09,iron)]:
    for i in [-1,1]:
        for j in [-1,1]:
            block("cornice",i*w/4,j*w/4,z,w*.5-.007,w*.5-.007,h,c)
shaft=block("shaft",0,0,.5,.87,.87,.83,stones)
for j in range(4):
    a=j*math.pi/2
    bit=block("inset",math.cos(a)*.46,math.sin(a)*.46,.62,.21,.305,.55,bevel=.024)
    bit.rotation_euler.z=a
    kit.boolean(shaft,bit)
for i in [-1,1]:
    for j in [-1,1]:
        for n in range(3):
            block("pilaster",i*.39,j*.39,.5+n*.27,.219,.219,.265,stones if n!=1 else light)
for j in range(4):
    a=j*math.pi/2
    ob=block("stud",math.cos(a)*.402,math.sin(a)*.402,.84,.086,.086,.12,gold)
    ob.rotation_euler.z=a
tray=block("bowl",0,0,1.67,.89,.89,.232,iron)
kit.boolean(tray,block("cut",0,0,1.722,.78,.78,.24))
for i in [-1,1]:
    block("lip",i*.439,0,1.881,.054,.924,.055,gold,.006)
    block("lip",0,i*.439,1.881,.924,.054,.055,gold,.006)
rivet=block("rivet",.444,-.296,1.725,.054,.065,.068,gold,.007)
kit.array(rivet,count=5,offset=(0,.148,0))
kit.array(rivet,count=4,spin=360)
kit.apply_transforms(parts)
kit.ground(parts)
kit.single_sided(parts)
kit.export_glb(os.path.abspath(kit.script_args()[0]),parts)
