import {execFileSync} from 'node:child_process'
const palette={
 k:'201831',d:'462142',m:'832549',r:'c83347',o:'ff5641',a:'ff8c50',p:'ffc579',w:'fff2bc',i:'ffffed',
 D:'332859',V:'513680',v:'7750b3',l:'a278da',L:'d09aec',P:'ffccf1',
 t:'823848',c:'c75b37',b:'ef8e32',y:'ffca4b',
 G:'124651',g:'137264',s:'15ab77',u:'66db77',h:'c0f578',
 f:'ba2065',F:'ff4687',H:'ff90ac'
}
import {writeFileSync} from "node:fs"
writeFileSync("cactus-crab/motions/scuttle/palette.json",JSON.stringify({kind:"pneuma-sprite-palette",version:1,source:"Pico hand palette",colors:Object.values(palette).map(v=>"#"+v)},null,2))
for(let k in palette)palette[k]=Buffer.from(palette[k]+'ff','hex')
const R=Math.round, N=96, sheet=Buffer.alloc(384*384*4)
function save(buf,n,z,path){
 execFileSync('ffmpeg',['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',n+'x'+n,'-i','-','-vf','scale=iw*'+z+':ih*'+z+':flags=neighbor','-frames:v','1','cactus-crab/'+path],{input:buf})
}
for(let j=0;j<16;j++){
 const canvas=Buffer.alloc(N*N*4)
 let X=0,Y=0
 function dot(c,x,y){x=R(x)+X;y=R(y)+Y+3;if(x<0||x>=N||y<0||y>=N)throw Error([x,y]);palette[c].copy(canvas,(y*N+x)*4)}
 function rect(c,x,y,w=1,h=1){for(let a=0;a<w;a++)for(let b=0;b<h;b++)dot(c,x+a,y+b)}
 function line(c,n,...v){
 for(let i=2;i<v.length;i+=2){
 let x=v[i-2],y=v[i-1],dx=v[i]-x,dy=v[i+1]-y,m=Math.max(1,Math.abs(dx),Math.abs(dy))
 for(let a=0;a<=m;a++)for(let b=0;b<n;b++)for(let e=0;e<n;e++)
 if((b-(n-1)/2)**2+(e-(n-1)/2)**2<=(n/2)**2)dot(c,x+dx*a/m+b-(n>>1),y+dy*a/m+e-(n>>1))
 }}
 function poly(c,...v){
 for(let y=0;y<96;y++){
 let xs=[]
 for(let i=0,b=v.length-2;i<v.length;b=i,i+=2)if((v[i+1]>y)!=(v[b+1]>y))xs.push(v[i]+(v[b]-v[i])*(y-v[i+1])/(v[b+1]-v[i+1]))
 xs.sort((a,b)=>a-b)
 for(let i=0;i<xs.length;i+=2)for(let x=Math.ceil(xs[i]);x<xs[i+1];x++)dot(c,x,y)
 }
 line(c,1,...v,...v.slice(0,2))
 }
 function stamp(x,y,str){str.trim().split('\n').forEach((row,b)=>[...row].forEach((c,a)=>{if(c!='.')dot(c,x+a,y+b)}))}
 const wave=(a,t=j)=>a[(t+16)%a.length], bob=[0,1,1,0,-2,-3,-2,-1], B=wave(bob), sway=wave([0,-1,-1,0,1,1,1,0,0,0,-1,-1,0,1,1,0])
 // Toe travels back at one pixel per beat during stance.
 function leg(root,knee,foot,phase,far){
 let t=(j+phase)%16, x=foot+wave([-5,-4,-3,-2,-1,0,1,2,3,4,5,4,2,0,-3,-5],t)
 let lift=wave([0,0,0,0,0,0,0,0,0,0,0,2,5,7,6,3],t),y=(far?84:88)-lift
 let a=knee+R((x-foot)*.44)+sway,b=73+B-R(lift*.55),r=root+sway
 line('k',9,r,72+B,a,b)
 line('k',7,a,b,a+R((x-a)*.55),y-5)
 let q=a+R((x-a)*.55)
 poly('k',q-4,y-6,q+3,y-6,x+1,y,x-2,y)
 line('m',5,r,72+B,a,b)
 line(far?'m':'r',4,a,b,q,y-5)
 poly(far?'m':'o',q-2,y-6,q+1,y-6,x,y-1)
 line(far?'r':'o',3,r,71+B,a,b-1,a+R((x-a)*.42),b+3)
 line(far?'o':'a',2,a-2,b-2,a+1,b-2)
 if(!far){rect('p',a-2,b-3,2);line('a',1,q-1,y-6,x-1,y-3)}
 }
 leg(33,27,21,0,true);leg(42,39,34,8,true);leg(61,64,66,0,true)
 // spiral shell
 X=sway;Y=wave(bob,j-1)
 poly('k',37,57,40,46,47,38,55,34,68,33,77,36,84,42,88,50,88,61,85,68,78,73,67,76,48,75)
 poly('V',40,57,42,46,50,38,64,35,76,38,83,44,86,51,86,61,82,68,74,72,58,74)
 poly('v',44,47,52,38,67,35,76,38,83,44,86,51,86,58,82,64,75,68,66,67,57,62)
 poly('l',49,43,58,36,71,37,78,40,83,46,85,53,83,58,81,50,75,44,67,42,57,48)
 line('L',3,72,38,78,41,82,46)
 line('P',2,76,40,79,42)
 line('D',3,55,66,59,54,64,48,69,46,75,47,80,52,80,59,76,64,69,65,64,61,64,56,67,53,72,53,74,55,74,58,71,59)
 line('l',2,59,62,62,54,66,50,71,48,75,49,78,52)
 line('L',2,65,51,69,49,73,49)
 line('l',1,66,59,67,56,70,55)
 line('v',2,69,68,77,67,83,62)
 rect('P',81,48,2,2);rect('L',83,52,1,2)
 // flared shell mouth
 line('k',10,44,46,51,44,56,48,59,55,59,63,55,70)
 line('t',7,44,46,51,44,56,48,59,55,59,63,55,70)
 line('p',6,44,45,51,43,56,47,59,55,59,61)
 line('w',4,44,44,51,43,55,46,58,52)
 rect('i',50,42,3,2);rect('w',59,57,2,3)
 // planter
 Y=wave(bob,j-1);X=wave([0,-1,-1,-1,0,1,1,1],j-1)
 poly('k',49,26,78,26,75,38,72,41,55,41,52,38)
 poly('c',51,28,76,28,73,38,71,39,56,39,54,37)
 poly('b',52,29,70,29,68,38,56,38,54,37)
 rect('t',53,29,22,3)
 stamp(54,32,`..w......w......w
.www....www....ww
wwyww..wwyww..wwy
.www....www....ww
..w......w......w`)
 // cactus arms and ribs
 let bend=wave([-1,-1,0,1,2,1,0,-1],j-2)
 for(let [x,y,side] of [[52,16,-1],[75,13,1]]){
 let z=x+bend,top=y+side*bend
 line('k',9,63,23,x+side*-3,22,x,19,z,top)
 line('g',6,63,23,x+side*-3,22,x,19,z,top)
 line('u',3,x+side*-3,21,x-1,19,z-1,top-1)
 rect('h',z-2,top-2,2);dot('w',z+1,top)
 }
 let C=63+bend
 line('k',15,63,24,C,13)
 line('g',12,63,24,C,13)
 line('s',9,62,23,C-1,12)
 line('u',5,61,23,C-2,12)
 line('h',2,59,19,C-3,12,C,10)
 line('g',1,64,23,C+1,14)
 for(let [x,y] of [[-5,14],[0,17],[4,13],[-4,21],[4,20]]){
 rect('w',C+x,y,2);dot('G',C+x,y+1)}
 stamp(47,24,`
..kkkkkkkkkkkkkkkkkkkkkkkkkkkkkk
.kttttttttttttttttttttttttttttttk
kcyyyyyyyyyyyyyyyyyyyyyyyyyyyybcck
kywwwwwwyyyyyyyyyyyyyyyyyybbbbccck
kbyyyyyyyyyyyyyyyyyyyyybbbbbbcccctk
.kccccccccccccccccccccccccccccccck
..kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk`)
 stamp(C+wave([-1,0,1,1,1,0,-1,-1],j-3)-3,3+R(bend/2),`
....kkk
.kkkHHFkkkk
.kHHFHFkHHk
.kFHHFFHHFk
kkFFwwwFFfkk
kHHFwybFHHFk
kfFFFbFFFffk
.kkfFHFFfkk
...kfFffk
....kkkk`)
 // face and belly
 X=sway;Y=B
 poly('k',21,65,25,58,34,55,47,55,54,59,59,67,60,74,53,80,37,81,26,77)
 poly('r',23,65,26,59,34,57,46,57,53,60,57,67,57,74,52,78,37,79,27,75)
 poly('o',23,65,27,59,36,56,46,57,53,61,55,67,51,73,41,76,30,74)
 poly('a',24,64,28,59,38,57,46,58,51,61,47,63,32,64)
 poly('p',27,69,34,67,40,68,46,67,51,70,48,75,40,77,31,74)
 line('w',2,31,70,34,69,38,70,43,69)
 line('k',2,33,67,35,69,38,69,40,67)
 rect('m',44,66,5,2);rect('H',44,66,4);rect('p',50,63,2);dot('p',52,65)
 for(let x of [29,44]){
 let y=(x==29?50:49)+wave([0,0,1,1,1,1,0,0],j+(x==29?1:0))
 line('k',7,x,59,x-1,y)
 line('o',4,x,59,x-1,y)
 rect('a',x-2,56,2,4)
 stamp(x-7,y-7,`
....kkkkk
..kkaaaarkk
.kapwwwwwark
.kaawwwwwwok
kaikkkkkkwwok
kawkiikkkwwok
kowkiikkkwwrk
kowkkkkikwwrk
krwkkkkVkwwrk
.krwkkkkwwrk
.krowwwwwork
..kmroooormk
....kkkkkk`)
 }
 // small pincer
 X=sway+wave([0,1,2,2,1,0,-1,-1]);Y=B+wave([0,1,2,2,0,-2,-3,-2])
 stamp(29,71,`
........kkkkkk
..kkkkkkpppaook
.kppaaaooooooork
.kaooooorrrooormk
..krrrrrkkkroommk
...kkkkk..kroormk
..kkkaakkkroormk
.kpaaoooooorrmmk
.kroooooorrmmkk
..krrrmmmmkkk
...kkkkkkk`)
 X=Y=0
 leg(67,79,85,8,false);leg(59,66,68,1,false);leg(52,54,51,9,false)
 // leading arm
 X=sway;Y=B
 line('k',10,33,74,25,76,21,69)
 line('r',6,33,74,25,76,21,69)
 line('o',3,31,73,26,74,23,70)
 X+=wave([0,1,2,2,2,1,0,-1,-2,-3,-3,-2,-2,-2,-1,0])
 Y+=wave([0,1,2,3,3,2,1,0,-1,-2,-3,-3,-2,-1,0,0])
 // upper finger hinges shut, then springs back
 let snap=wave([2,3,3,2,1,0,0,0,0,0,0,2,7,7,5,3])
 function jaw(c,...v){for(let a=0;a<v.length;a+=2)v[a+1]+=R(snap*Math.max(0,24-v[a])/18);poly(c,...v)}
 jaw('k',6,53,8,51,16,51,23,54,29,60,29,69,20,69,17,62,13,62,12,59,8,58)
 jaw('r',8,53,16,53,23,56,27,61,27,67,21,66,18,60,14,60,13,57,9,56)
 jaw('o',8,53,16,53,22,56,26,61,22,63,18,58,13,56,9,56)
 jaw('a',8,53,16,53,21,56,15,55,10,55)
 jaw('w',8,53,13,53,11,55,9,55)
 poly('k',6,65,10,64,13,65,16,64,18,66,21,61,26,58,30,61,32,66,31,73,27,77,21,79,14,77,9,73,6,69)
 poly('m',8,66,13,67,16,66,19,68,22,62,26,60,29,63,30,70,27,75,21,77,15,75,10,71)
 poly('r',8,66,13,67,16,66,19,68,22,62,26,60,29,63,29,69,25,74,18,75,12,72)
 poly('o',8,66,13,67,16,66,19,68,22,62,26,60,28,64,27,69,22,72,15,72,10,69)
 line('a',3,12,68,18,70,21,68,23,63,26,62)
 line('w',2,9,67,11,67);rect('p',22,63,3,2);rect('i',23,63,2);rect('p',20,66,2);dot('a',26,67);rect('o',23,74,2)
 for(let y=0;y<N;y++)canvas.copy(sheet,((j>>2)*N*384+(j%4)*N+y*384)*4,y*N*4,(y+1)*N*4)
 if(!j)save(canvas,N,6,'refs/pico.png')
}
save(sheet,384,3,'motions/scuttle/sheet-raw.png')
