const sample="1\n00:00:00,000 --> 00:00:02,600\nLook at the sea.\n\n2\n00:00:02,600 --> 00:00:03,600\nCan you find the two buoys?\n\n3\n00:00:03,600 --> 00:00:05,500\nFollow the white sail.\n\n4\n00:00:05,500 --> 00:00:06,500\nIt slips between the buoys.\n\n5\n00:00:06,500 --> 00:00:09,000\nNow watch the wake.\n";
'use strict';
const $=id=>document.getElementById(id),{parse,solve,stamp,encode}=CueShift;
const modes={original:'Original',greedy:'One pass',adjusted:'Adjusted'};
const el=(tag,cls='',text='')=>{const a=document.createElement(tag);a.className=cls;a.textContent=text;return a;};
let doc,mode,res,start,end,t,playing=false,epoch,external=false,last=-1,job=0;
const locks=new Set();
for(let r=8;r<=30;r++)$('rate').add(new Option(r,r));
function load(src,custom){
 const next=parse(src);
 pause();external=custom;locks.clear();doc=next;mode='adjusted';
 start=doc.cues[0].a;end=doc.cues.at(-1).b;
 t=custom?start:start+2000;
 $('scrub').min=start;$('scrub').max=end;
 $('source').textContent=(custom?'Local SRT':'Buoy Bay · Silent sample')+' · '+doc.cues.length+' cue'+(doc.cues.length===1?'':'s')+' · '+((end-start)/1000).toFixed(3)+' s';
 $('message').textContent='';
 $('end').textContent=clock(end);
 if(!custom){$('window').value=1000;$('rate').value=15;}
 render();
}
const clock=ms=>stamp(ms).replace(/^00:/,'').replace(',','.');
function pause(){playing=false;$('play').textContent='▶';$('play').setAttribute('aria-label','Play');$('play').title='Play';}
function show(){
 const {shift}=res[mode];
 paint((t-start)/(end-start),external);
 $('scrub').value=t;$('position').textContent=clock(t);
 const i=doc.cues.findIndex((c,j)=>c.a+shift[j]<=t&&t<c.b+shift[j+1]);
 if(last!==i){
   const cue=doc.cues[i];
   $('subtitle').textContent=cue?cue.text:'';
   $('subtitle').classList.toggle('long',!!cue&&cue.n>32);
   $('list').querySelector('.current')?.classList.remove('current');
   if(i>=0)$('list').children[i].querySelector('.jump').classList.add('current');
   last=i;
 }
 for(const mark of document.querySelectorAll('.needle'))mark.style.left=(100*(t-start)/(end-start))+'%';
}
function loop(ts){
 if(!playing)return;
 t=Math.min(end,Math.max(start,Math.round(ts-epoch)));show();
 if(t===end)pause();else requestAnimationFrame(loop);
}
$('play').onclick=()=>{
 if(playing){pause();return}if(t>=end)t=start;
 epoch=performance.now()-t;playing=true;
 $('play').textContent='Ⅱ';$('play').title='Pause';$('play').setAttribute('aria-label','Pause');requestAnimationFrame(loop);
};
$('scrub').oninput=e=>{pause();t=+e.target.value;show()};
function render(){
 pause();last=-2;
 const rate=+$('rate').value,limit=+$('window').value;
 res=solve(doc.cues,rate,limit,locks);
 const {score,shift,missing}=res[mode],hot=score[1];
 $('verdict').className='speed'+(hot?' hot':'');
 $('verdict').textContent=hot?hot+' above target':'All within target';
 $('bands').replaceChildren();$('modes').replaceChildren();
 for(const [key,label] of Object.entries(modes)){
   const v=res[key], b=el('button','',label);
   b.id=key;b.setAttribute('aria-pressed',key===mode);
   b.append(el('span','',v.score[1]+' fast'));b.onclick=()=>{mode=key;render();$(key).focus({preventScroll:true})};$('modes').append(b);
   const row=el('div','bar'+(mode===key?' active':'')),track=el('div','track');
   row.append(el('strong','',label),track);
   for(const [i,c] of doc.cues.entries()){
     const a=c.a+v.shift[i],w=c.b+v.shift[i+1]-a;
     const block=el('span',v.missing[i]?'fast':'',w/(end-start)>.079?i+1:'');
     block.style.left=(a-start)/(end-start)*100+'%';block.style.width=w/(end-start)*100+'%';
     track.append(block);
   }
   track.append(el('i','needle'));$('bands').append(row);
 }
 $('legend').textContent='Shortfall · '+Object.keys(modes).map(k=>modes[k]+' '+res[k].score[0]+' ms').join('  /  ');
 $('outcome').textContent=(mode==='adjusted'?'Minimum shortfall':modes[mode]+' shortfall')+' at '+rate+' chars/s is '+score[0]+' ms. '+
   (hot&&mode==='adjusted'?'Some cues still need editing.':mode==='adjusted'?shift.filter(Boolean).length+' cuts moved. Clip length unchanged.':'Choose Adjusted to try every allowed cut position.');
 $('download').title='Export '+modes[mode]+' timing';
 const scroll=$('list').scrollTop;$('list').replaceChildren();
 doc.cues.forEach((c,i)=>{
   const a=c.a+shift[i],b=c.b+shift[i+1],r=1000*c.n/(b-a);
   const item=el('div','item'),jump=el('button','jump'),txt=el('div','',c.text);
   txt.append(el('small','',clock(a)+' – '+clock(b)));jump.append(el('b','',String(i+1).padStart(2,'0')),txt);
   jump.onclick=()=>{pause();t=a;show()};
   const fixed=i===doc.cues.length-1||c.b!==doc.cues[i+1].a, locked=locks.has(i+1);
   const lock=el('button','cut',fixed?'Fixed':locked?'Locked':'Lock');
   lock.id='cut'+(i+1);lock.disabled=fixed;lock.setAttribute('aria-label',(fixed?'Fixed':'Lock')+' cut after cue '+(i+1));
   if(!fixed)lock.setAttribute('aria-pressed',locked);
   lock.onclick=()=>{if(locked)locks.delete(i+1);else locks.add(i+1);mode='adjusted';render();$(lock.id).focus({preventScroll:true})};
   const readout=el('span','rate'+(missing[i]?' hot':''),(missing[i]?'! ':'')+(r>999?'>999':r.toFixed(1)));
   readout.title=c.n+' characters · '+(b-a)+' ms · '+missing[i]+' ms short';
   item.append(jump,readout,lock);$('list').append(item);
 });
 $('list').scrollTop=scroll;show();
}
$('about').onclick=()=>{pause();$('info').showModal()};
$('window').onchange=$('rate').onchange=()=>{mode='adjusted';render()};
$('open').onclick=()=>{pause();$('file').click()};
$('file').onchange=async e=>{
 const f=e.target.files[0]; if(!f)return;
 const current=++job;e.target.value='';
 try{
   if(f.size>131072)throw Error('Use a plain SRT file up to 128 KiB.');
   const decoded=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await f.arrayBuffer());
   if(current===job)load(decoded,true);
 }catch(e){if(current===job)$('message').textContent=e instanceof TypeError?'Use a UTF-8 subtitle file.':e.message;}
};
$('reset').onclick=()=>{job++;load(sample,false)};
$('download').onclick=()=>{
 const data=encode(doc,res[mode].shift);
 const a=el('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));
 a.download='CueShift-'+mode+'.srt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
};
load(sample,false);
