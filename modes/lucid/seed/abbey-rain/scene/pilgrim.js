import * as T from 'three';
import {loadModel,instance} from './assets.js';
import {uniform as U, fires,rand,pi} from './stone.js';

const ease=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);
function rigArmor(model){
 // Bind the generated armor in rest space, after applying the GLB node transform.
 let object;
 model.root.updateMatrixWorld(true);
 model.root.traverse(o=>{if(o.isMesh)object=o});
 const geom=object.geometry.clone().applyMatrix4(object.matrixWorld);
 // Give the plume a leeward curve above the rigid body of the helmet.
 const vertex=geom.attributes.position;
 for(let i=0;i<vertex.count;i++){
   const x=vertex.getX(i),y=vertex.getY(i),z=vertex.getZ(i);
   const plume=ease(y,1.99,2.14)+ease(Math.abs(x),.24,.31)*ease(y,1.71,1.85)*(1-ease(y,1.99,2.14));
   vertex.setXYZ(i,x*(1+plume*.28),y+plume*.088,z+plume*.079);
 }
 const mesh=new T.SkinnedMesh(geom,object.material);
 mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;
 const bones=[];
 const joint=(parent,name,x,y,z)=>{
   const bone=new T.Bone();bone.name=name;bone.position.set(x,y,z);
   (parent||mesh).add(bone);bones.push(bone);return bone;
 };
 const hips=joint(null,'Hips',0,1,0),chest=joint(hips,'Chest',0,.08,0);
 const head=joint(chest,'Helm',0,.51,0);
 for(let s of [-1,1]){
   let thigh=joint(hips,'Thigh'+s,s*.174,.002,0);
   let knee=joint(thigh,'Knee'+s,0,-.46,0);
   joint(knee,'Boot'+s,0,-.393,0);
   let shoulder=joint(chest,'Shoulder'+s,s*.319,.34,0);
   joint(shoulder,'Forearm'+s,0,-.31,0);
 }
 const indices=[],weights=[];
 const attrib=geom.attributes.position;
 for(let i=0;i<attrib.count;i++){
   const x=attrib.getX(i),y=attrib.getY(i),w=Math.abs(x),side=x<0?3:8;
   const arms=ease(w,.235+Math.max(0,1.27-y)*.19,.286+Math.max(0,1.27-y)*.19)*(1-ease(y,1.33,1.56))*ease(y,.63,.71);
   let a,b,c,d,e,f;
   if(arms>.02){
     a=1;b=side+3;c=side+4;
     d=1-arms;e=arms*ease(y,1.035,1.165);f=arms-e;
   }else if(y<1.025){
     a=side;b=side+1;c=y>.54?0:side+2;
     d=ease(y,.47,.619)*(1-ease(y,.82,1.025));f=y>.54?ease(y,.82,1.025):1-ease(y,.119,.223);
     e=1-d-f;
   }else{
     a=0;b=1;c=2;d=1-ease(y,1.025,1.22);f=ease(y,1.51,1.63);e=1-d-f;
   }
   indices.push(a,b,c,0);weights.push(d,e,f,0);
 }
 geom.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
 geom.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
 mesh.updateMatrixWorld(true);
 mesh.bind(new T.Skeleton(bones));
 mesh.material.envMapIntensity=.7;mesh.material.color.multiplyScalar(1.35);
 mesh.material.roughness=.93;
 mesh.material.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.);
     outgoingLight+=rim*vec3(.066,.115,.219)+diffuseColor.rgb*vec3(.11,.119,.14);
     outgoingLight+=pow(max(0.,normal.x),6.)*vec3(.28,.137,.016);
     #include <opaque_fragment>`);
 };
 return {mesh,animate(t,phase,speed){
   const breathing=.013*Math.sin(2.53*t);
   hips.position.y=1+breathing*.21+speed*(.024*Math.cos(2*phase)-.025);
   hips.rotation.y=.098*Math.sin(phase)*speed;
   chest.position.y=.08+breathing;
   chest.rotation.y=-.22*speed*Math.sin(phase);
   chest.rotation.x=-.036-speed*.106;
   head.rotation.x=.11+.025*Math.cos(t*1.7);
   head.rotation.y=.125*Math.sin(.94*t)-.086;
   for(let s of [-1,1]){
     let j=s<0?3:8;
     const alpha=phase+(s<0?0:pi);
     const stride=Math.sin(alpha),lift=Math.max(0,Math.cos(alpha));
     const crouch=.74*lift*lift;
     bones[j].rotation.x=-.253*s*(1-speed)+speed*(.442*stride+.37*crouch);
     bones[j+1].rotation.x=-.038-speed*(crouch+.065);
     bones[j+2].rotation.x=-bones[j].rotation.x*.68+speed*crouch*.88;
     bones[j+3].rotation.x=-.109-s*.167*(1.-speed)-.467*speed*stride;
     bones[j+3].rotation.z=s*(.088+.024*Math.cos(2.53*t)+.039*speed);
     bones[j+4].rotation.x=.17+speed*(.18-.19*stride);
   }
 }};
}

function mantle(root){
 const geo=new T.PlaneGeometry(1,1,32,24),pos=geo.attributes.position;
 const hem=Array.from({length:33},(_,i)=>.135*rand()+.35*(i%7===2?1:0));
 const mat=new T.MeshStandardMaterial({color:0x930d21,roughness:.55,side:T.DoubleSide,vertexColors:true,
   emissive:0x37010a,emissiveIntensity:.43});
 const cols=[];
 for(let i=0;i<pos.count;i++){
   const u=geo.attributes.uv.getX(i),v=geo.attributes.uv.getY(i),f=.68+rand()*.34;
   const edge=(u===0||u===1||v<.03);
   cols.push(edge?1.16:f,edge?2.42:f,edge?1.19:f);
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));
 const cape=new T.Mesh(geo,mat);
 cape.castShadow=true;cape.receiveShadow=true;cape.frustumCulled=false;root.add(cape);
 return function wave(t,phase,speed){
   const air=.17*Math.sin(t*2.58)+.063*Math.cos(t*4.2);
   for(let i=0;i<pos.count;i++){
     const u=geo.attributes.uv.getX(i),v=1-geo.attributes.uv.getY(i),side=u-.5;
     const f=v-v**6*hem[i%33],fold=Math.sin(u*23+v*2+.52*Math.sin(t*2.31+u+v*3.45));
     let x=side*(.611+.826*f)-f*f*(.672+air-.305*speed);
     let y=1.546-f*(1.38-.56*f-.16*speed)-.19*side*side+.117*f*fold+.124*f*Math.sin(t*3.87-v*5.+u*3.3);
     let z=.191+v*.57+f*f*(.51+.19*speed)+(.041+.103*f)*fold+f*.09*Math.sin(t*3.-v*4.7);
     z-=.43*side*side*(1-f);
     y+=.012*Math.sin(t*2.53)+speed*(.025*Math.cos(2*phase)-.04);
     pos.setXYZ(i,x,y,z);
   }
   pos.needsUpdate=true;geo.computeVertexNormals();
 };
}
export async function actors(scene){
 const [body,tree,base]=await Promise.all(['pilgrim','thorn','cresset'].map(s=>loadModel('./models/'+s+'.glb')));
 const root=new T.Group();root.name='Pilgrim';scene.add(root);
 const armor=rigArmor(body);root.add(armor.mesh);
 armor.mesh.scale.x=-1.046;
 const cloth=mantle(root);
 const g=new T.RingGeometry(.8,1,28);
 const splashes=[];
 for(let i=0;i<5;i++){
   const r=new T.Mesh(g,new T.MeshBasicMaterial({transparent:true,color:0x81b8fe,opacity:0,depthWrite:false,side:T.DoubleSide}));
   r.rotation.x=-pi/2;scene.add(r);splashes.push(r);
 }
 let last=-1;
 function step(t,phase,speed){
   armor.animate(t,phase,speed);
   cloth(t,phase,speed);
   const foot=Math.floor((phase+.32)/pi);
   if(foot!==last&&speed>.4){
     let r=splashes[foot%splashes.length];r.userData.born=t;
     r.position.set((foot%2?1:-1)*.16,.038,-.14).applyQuaternion(root.quaternion).add(root.position);
   }
   last=foot;
   for(let r of splashes){
     const age=t-(r.userData.born??-1);
     r.visible=age<.71;
     if(r.visible){r.scale.setScalar(age*.52+.083);r.material.opacity=(.71-age)*.61;}
   }
 }
 tree.root.traverse(o=>{if(o.isMesh){
   o.castShadow=true;o.receiveShadow=true;
   o.material.color.set(0xc3d3e7);o.material.roughness=.63;o.material.envMapIntensity=.76;
   // Narrow the dense central trunk while leaving the crown wide.
   const geo=o.geometry,p=geo.attributes.position;
   geo.computeBoundingBox();
   const size=geo.boundingBox.getSize(new T.Vector3()),center=geo.boundingBox.getCenter(new T.Vector3());
   for(let i=0;i<p.count;i++){
     const v=(p.getY(i)-geo.boundingBox.min.y)/size.y;
     const dx=p.getX(i)-center.x;
     const factor=.784+ease(Math.abs(dx)/size.x,.07,.43)*.216;
     const bark=center.x+dx*factor+size.x*.049*Math.sin(v*6.7-1.2);
     p.setX(i,.34*bark+.66*Math.round(bark*98)/98);
     p.setZ(i,center.z+(p.getZ(i)-center.z)*.73);
   }
   o.material.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
       outgoingLight+=vec3(.016,.03,.064)*max(0.,normal.y)+vec3(.004,.007,.016);
       outgoingLight+=pow(1.-max(0.,normal.z),3.)*vec3(.045,.087,.193);
       #include <opaque_fragment>`);
   };
 }});
 for(let [x,y,z,yaw,scale] of [[-13.27,-1.05,-2.43,33,1.057],[13.67,-1.05,-15.7,166,.79],[-4.6,-.59,30,-34,.92]]){
   const {root}=instance(tree,{position:[x,y,z],yawDeg:yaw,scale});scene.add(root);
 }
 base.root.traverse(o=>{if(o.isMesh){
   o.castShadow=true;o.receiveShadow=true;
   if(o.material.metalness<.5){
     o.material.map=U.uTex.value;
     o.material.normalMap=U.uNormal.value;
     o.material.normalScale=new T.Vector2(.56,.56);
     o.material.roughnessMap=U.uORM.value;
     o.material.roughness=.73;o.material.color.multiplyScalar(2.75);
     o.material.onBeforeCompile=shader=>{
       shader.vertexShader='varying float tier;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntier=(modelMatrix*vec4(position,1.)).y;');
       shader.fragmentShader='varying float tier;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
          outgoingLight+=vec3(.003,.008,.015)*(.68+normal.y*.3);
          outgoingLight+=vec3(.25,.082,.006)*smoothstep(1.18,1.75,tier)*max(0.,normal.y);
          #include <opaque_fragment>`);
     };
   }
 }});
 for(let [x,z] of fires){
   const plinth=instance(base,{position:[x,0,z]}).root;
   plinth.scale.set(1.14,1,1.14);scene.add(plinth);
 }
 return {root,step};
}
