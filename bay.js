// Original vector illustration for the silent sample.
const paint=(()=>{
const canvas=document.getElementById('art'),c=canvas.getContext('2d');
c.scale(2,2);
const shape=(f,d)=>{c.fillStyle=f;c.fill(new Path2D(d))};
const line=(f,w,d)=>{c.strokeStyle=f;c.lineWidth=w;c.stroke(new Path2D(d))};
const rect=(f,x,y,w,h)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
const dot=(f,x,y,r)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
const navy='#132f52',sand='#fff0ce',red='#fc5a38',blue='#14448a',sun='#fff7cd',gold='#ffc549';
return (t,bare)=>{
if(bare){rect('#172e53',0,0,672,345);return;}
rect('#ffd39b',0,0,672,345);dot(sun,446,94,64);
for(const [x,y,w] of [[1,58,148],[140,49,58],[526,33,86],[529,53,134],[331,85,56],[350,102,96]]){
 rect('#ffad7f',x,y,w,3);rect('#ffe1b3',x-12,y+5,w/2,3);
}
for (const [x,y,k] of [[112,73,1],[149,91,.65],[530,72,.76],[556,95,.6]]){
 c.save();c.translate(x+t*18,y-5*t);c.scale(k,k);line(navy,2,'M-13 -5 Q-6 -6 0 0 Q3 -9 12 -11');c.restore();
}
shape('#fc966a','M0 113L77 131L102 122L157 139L188 129L219 147L276 135L365 158H0 M420 158L516 127L543 131L592 96L672 116V159');
shape('#a54b55','M0 110L51 103L97 130L123 130L149 158H0 M481 157L546 138L597 124L620 136L672 106V167');
shape(navy,'M0 89L60 132L83 129L125 150L187 151L208 162H0 M503 162L541 146L612 137L631 117L672 99V162');
shape(sand,'M564 144L570 78H586L592 144Z');shape(red,'M568 97H588L590 113H566Z');rect(navy,566,77,24,5);rect(navy,570,63,16,15);rect(gold,574,66,8,9);
shape(red,'M565 63L578 53L591 63Z');rect(navy,576,121,5,21);
rect('#1989af',0,158,672,190);
shape('#1565a0','M0 191L332 209L672 181V345H0');shape(blue,'M0 263L672 217V345H0');
let s=315;const rand=()=>((s=s*16807%2147483647)/2147483647);
for(let i=0;i<95;i++){
 const x=rand()*720-40,y=160+rand()*186;rect(i%5?'#50bbc3':'#f0e0b4',x+8*Math.sin(t*10+x),y,rand()*48+6,1+rand()*2);
}
for(let i=0;i<14;i++)rect('#ffda86',433-6*i+Math.cos(t*9+i)*21,160+i*4,26+i*8,2);
function buoy(x,y){
 c.save();c.translate(x,y+Math.sin(6*Math.PI*t+x)*2);rect(navy,-16,0,35,4);rect(gold,-8,-16,16,16);rect(navy,-8,-10,16,5);rect(navy,-1,-28,2,14);dot(gold,0,-26,4);c.restore()
}
buoy(416,191);
c.save();c.translate(135+396*t,213+2*Math.sin(t*20));c.rotate(.015*Math.sin(16*t));
shape('#9cdfd9','M-39 -6L-180 3L-78 2L-138 9L-25 -1Z');
line(navy,3,'M0 -9V-165');shape(red,'M-1 -165h-42l42 14Z');shape('#fffdf2','M-5 -150 Q-23 -71 -64 -31H-5Z');shape(sand,'M5 -134L66 -31L6 -31Q15 -83 5 -134');
shape(red,'M-8 -65H-45L-51 -54H-8Z');rect(navy,-68,-30,66,4);rect(sand,-30,-25,57,14);rect(navy,-25,-21,13,7);rect(navy,-9,-21,13,7);
shape(navy,'M-67 -13L83 -18L55 1H-48Z');shape(red,'M-67 -13L83 -18L76 -13L-63 -8Z');rect(sand,-47,-1,108,3);
c.restore();buoy(263,247);
};
})();
