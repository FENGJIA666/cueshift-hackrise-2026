// CueShift · plain UTF-8 SRT. All times are integer milliseconds.
'use strict';
const CueShift = (()=>{
  const segmenter = new Intl.Segmenter('en',{granularity:'grapheme'});
  const count = text => Array.from(segmenter.segment(text.replace(/\r?\n/g,' '))).length;
  const pad=(n,width=2)=>String(n).padStart(width,'0');
  function stamp(t) {
    return [pad(Math.floor(t/3600000)),pad(Math.floor(t/60000)%60),pad(Math.floor(t/1000)%60)].join(':')+','+pad(t%1000,3);
  }
  function read(s) {
    const [h,m,sec,ms]=s.split(/[:,]/).map(Number);
    return 3600000*h+60000*m+1000*sec+ms;
  }
  const time='(\\d{2}:[0-5]\\d:[0-5]\\d,\\d{3})';
  const arrow=new RegExp('^'+time+' --> '+time+'$');
  function parse(src) {
    if(typeof src!=='string'||new TextEncoder().encode(src).length>131072)throw Error('Choose an SRT file up to 128 KiB.');
    const bom=src.startsWith('\uFEFF')?'\uFEFF':'';
    const eol=src.includes('\r\n')?'\r\n':'\n';
    const body=src.slice(bom.length);
    if(/[\r\n]/.test(body.split(eol).join('')))throw Error('Use one newline style throughout (LF or CRLF).');
    const tail=body.match(/(?:\r?\n)*$/)[0];
    const parts=body.slice(0,body.length-tail.length).split(eol+eol);
    if(parts.length>200)throw Error('Limit your clip to 200 captions.');
    let last=-1;
    const cues=parts.map((p,i)=>{
      const [num,line,...lines]=p.split(eol),match=arrow.exec(line);
      const fail=s=>{throw Error('Cue '+(i+1)+'. '+s);};
      if(!/^\d{1,6}$/.test(num)||+num!==i+1)fail('Use consecutive cue numbers from 1.');
      if(!match)fail('Use HH:MM:SS,mmm --> HH:MM:SS,mmm.');
      const a=read(match[1]),b=read(match[2]);
      if(a>=b||last>a)fail('Use positive durations in order, without overlaps.');
      last=b;
      if(!lines.length||lines.length>2||lines.some(t=>!t.trim()||/[<>\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(t)||count(t)>48))
        fail('Use one or two plain lines, up to 48 characters each. Remove tags and controls.');
      const text=lines.join(eol);
      return {a,b,text,num,n:count(text)};
    });
    return {cues,bom,eol,tail};
  }
  function encode(doc,shift) {
    const {cues,bom,eol,tail}=doc;
    return bom+cues.map((c,i)=>c.num+eol+stamp(c.a+shift[i])+' --> '+stamp(c.b+shift[i+1])+eol+c.text).join(eol+eol)+tail;
  }
  const cost=(c,rate,x,y)=>Math.max(0,Math.ceil(1000*c.n/rate)-(c.b+y-c.a-x));
  const better=(p,q)=>!q||p[0]<q[0]||(p[0]===q[0]&&(p[1]<q[1]||(p[1]===q[1]&&p[2]<q[2])));
  function stats(cues,rate,shift) {
    const missing=cues.map((c,i)=>cost(c,rate,shift[i],shift[i+1]));
    return {shift,missing,score:[missing.reduce((a,x)=>a+x,0),missing.filter(Boolean).length,shift.reduce((a,x)=>a+Math.abs(x),0)]};
  }
  function solve(cues,rate,limit,locks=new Set()) {
    if(!Number.isInteger(rate)||rate<1||rate>60||!Number.isInteger(limit)||limit<0||limit>1000||limit%100)
      throw Error('Invalid rate or movement limit.');
    const n=cues.length, start=Array(n+1).fill(0), options=[0];
    for(let x=100;x<=limit;x+=100)options.push(-x,x);
    const moves=i=>i===0||i===n||locks.has(i)||cues[i-1].b!==cues[i].a?[0]:options;
    let layer=new Map([[0,{score:[0,0,0]}]]);
    const greedy=start.slice();
    for(let i=0;i<n;i++) {
      const cue=cues[i], next=new Map();
      let best;
      for(const y of moves(i+1)){
        // Left-to-right baseline. Never leave a nonpositive next cue.
        if(cue.b+y>cue.a+greedy[i]&&(i===n-1||cue.b+y<cues[i+1].b)){
          const trial=[cost(cue,rate,greedy[i],y),0,Math.abs(y)];
          if(better(trial,best)){greedy[i+1]=y;best=trial;}
        }
        for(const [x,prev] of layer) {
          if(cue.b+y<=cue.a+x)continue;
          const d=cost(cue,rate,x,y), p=prev.score;
          const score=[p[0]+d,p[1]+Number(d>0),p[2]+Math.abs(y)];
          if(better(score,next.get(y)?.score))next.set(y,{score,y,prev});
        }
      }
      layer=next;
    }
    const shift=start.slice();
    let node=layer.get(0);
    for(let i=n;i>0;i--){shift[i]=node.y;node=node.prev;}
    return {original:stats(cues,rate,start),adjusted:stats(cues,rate,shift),greedy:stats(cues,rate,greedy)};
  }
  return {count,parse,encode,solve,stamp};
})();
if(typeof module!=='undefined')module.exports=CueShift;
