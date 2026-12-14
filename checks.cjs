// Run with Node.js 20 or newer. No installed packages.
const C=require('./engine.js'), assert=require('node:assert/strict'), fs=require('node:fs');
const sample=C.parse(fs.readFileSync(__dirname+'/bay.srt','utf8')).cues;
const example=C.solve(sample,15,1000);
assert.deepEqual(example.original.score,[1600,2,0]);
assert.deepEqual(example.greedy.score,[200,1,2200]);
assert.deepEqual(example.adjusted.score,[0,0,1600]);
assert.deepEqual(C.solve(sample,15,1000,new Set([1])).adjusted.score,[167,1,2000]);
assert.deepEqual(C.solve(sample,15,0).adjusted,example.original);
let leaves=0;
const compare=(a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2];
// Enumerate independent absolute end times, without caching partial paths.
function brute(cues,rate,radius,pinned){
 const ends=[],N=cues.length;
 let best=[Infinity,Infinity,Infinity];
 function walk(i) {
   if(i===N){
     let missing=0,fast=0,move=0;
     for(let j=0;j<N;j++) {
       const c=cues[j], a=(j && cues[j-1].b===c.a)?ends[j-1]:c.a;
       if(ends[j]<=a)return;
       const left=1000*c.n-rate*(ends[j]-a);
       if(left>0){fast++;missing+=Math.floor((left+rate-1)/rate)}
       move+=Math.abs(ends[j]-c.b);
     }
     leaves++;
     const score=[missing,fast,move];
     if(compare(score,best)<0)best=score;
     return;
   }
   const c=cues[i], r=(pinned.has(i+1)||i===N-1||cues[i+1].a!==c.b)?0:radius;
   for(let stop=c.b-r;stop<=c.b+r;stop+=100){ends[i]=stop;walk(i+1)}
 }
 walk(0);
 return best;
}
function verify(cues,r,b,p=new Set()){
 const result=C.solve(cues,r,b,p), optimal=brute(cues,r,b,p);
 assert.deepEqual(result.adjusted.score,optimal);
 assert.deepEqual(C.solve(cues,r,b,p),result);
 for(const plan of Object.values(result)){
   const s=plan.shift;
   assert.equal(s[0],0);assert.equal(s.at(-1),0);
   let missing=0,fast=0,move=0;
   for(const [i,c] of cues.entries()){
     if(p.has(i)||i&&cues[i-1].b!==c.a)assert.equal(s[i],0);
     assert(Math.abs(s[i])<=b&&s[i]%100===0);
     const dt=c.b+s[i+1]-c.a-s[i];assert(dt>0);
     if(dt*r<c.n*1000){fast++;missing+=Math.ceil((c.n*1000-dt*r)/r)}
     move+=Math.abs(s[i]);
   }
   assert.deepEqual(plan.score,[missing,fast,move]);assert(compare(optimal,plan.score)<=0);
 }
 return result;
}
const tight=[30,30,5].map((n,i)=>({a:i*1000,b:i*1000+1000,n}));
for(const [cut,expected] of [[0,250],[1,500],[2,1000]]){
 const ans=verify(tight,20,1000,new Set(cut?[cut]:[])).adjusted;
 assert.equal(ans.score[0],expected);
 console.log('Three-second case, locked cut',cut,'score',ans.score,'offsets',ans.shift);
}
const fraction=verify([{a:50,b:1550,n:30},{a:1550,b:2050,n:10}],20,1000);
assert.deepEqual(fraction.adjusted.score,[0,0,0]);
assert.equal(C.count('A\u0301🇸🇬👩‍🚀'),3);
const text='\uFEFF001\r\n00:00:00,050 --> 00:00:00,550\r\nA\u0301🇸🇬👩‍🚀\r\nCafe\u0301 / Bay\r\n\r\n002\r\n00:00:00,550 --> 00:00:02,550\r\n潮\r\n\r\n';
const d=C.parse(text), out=verify(d.cues,15,1000);
assert.equal(C.encode(d,out.original.shift),text);
const after=C.encode(d,out.adjusted.shift);
assert.notEqual(after,text);
assert.equal(after.replace(/00:00:0\d,\d\d\d/g,'TIME'),text.replace(/00:00:0\d,\d\d\d/g,'TIME'));
assert.deepEqual(C.parse(after).cues.map(c=>c.text),d.cues.map(c=>c.text));
for(const bad of ['',text.replace('002','003'),text.replace('潮','<i>Hi</i>'),text.replace('02,550','00,550'),text.replace('02,550','01,00'),text.replace('550 -->','549 -->'),text.replace('潮','🌊'.repeat(49)),text.replace('潮','\t'),text.replace('\r\n','\n'),'x'.repeat(131073)])assert.throws(()=>C.parse(bad));
let seed=29092;
const rand=n=>Math.floor((seed=(Math.imul(1664525,seed)+1013904223)>>>0)*n/4294967296);
let wins=0;
for(let k=0;k<10000;k++){
 let t=rand(99), n=1+rand(6);const cues=[],p=new Set();
 for(let j=0;j<n;j++){
   const a=t,b=t+1+rand(Math.floor(3000/n)-50);t=b+(rand(7)?0:rand(50));
   if(rand(8)===0)p.add(j);
   cues.push({a,b,n:1+rand(22)});
 }
 const result=verify(cues,8+rand(23),rand(n<4?11:n===4?6:3)*100,p);
 if(compare(result.adjusted.score,result.greedy.score)<0)wins++;
}
console.log('10000 seeded timelines passed. Strict score improvements over one pass',wins,'. Feasible assignments including edge fixtures',leaves);
