import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import { spawnSync } from 'node:child_process';

// Original composition and sound synthesis. No samples or external music.
// Usage: node synth-score.mjs [output_directory]
const OUT = process.argv[2] || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../assets');
fs.mkdirSync(OUT, { recursive: true });
const SR = 48000, DUR = 15, N = SR * DUR, TAU = Math.PI * 2;
let seed = 1241249;
function random() { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 4294967296; }
const L = new Float64Array(N), R = new Float64Array(N);
const SL = new Float64Array(N), SRR = new Float64Array(N);
const midi = n => 440 * Math.pow(2, (n - 69) / 12);
const smooth = x => { x=Math.max(0,Math.min(1,x)); return x*x*(3-2*x); };
function add(i, v, pan=0, wet=.35) {
  if(i<0 || i>=N)return;
  const a=(pan+1)*Math.PI/4;
  const l=v*Math.cos(a),r=v*Math.sin(a);
  L[i]+=l;R[i]+=r;SL[i]+=l*wet;SRR[i]+=r*wet;
}
function pad(start,dur,notes,level=.1,attack=.9,release=1.4) {
  const st=Math.round(start*SR),len=Math.round(dur*SR);
  for(let ni=0;ni<notes.length;ni++) {
    const f=midi(notes[ni]),pan=(ni/(notes.length-1)-.5)*1.3;
    const phase=random()*TAU;
    for(let k=0;k<len&&st+k<N;k++) {
      const t=k/SR;
      const env=smooth(t/attack)*smooth((dur-t)/release);
      const motion=1+.055*Math.sin(TAU*(.17+ni*.023)*t+phase);
      const s=(Math.sin(TAU*f*.9983*t+phase)+Math.sin(TAU*f*1.0017*t+phase))*.39
        + Math.sin(TAU*f*2*t+phase)*.13 + Math.sin(TAU*f*3*t+phase)*.035;
      add(st+k,s*env*level*motion/Math.sqrt(notes.length),pan,.62);
    }
  }
}
function pluck(start,note,level=.15,pan=0,decay=1.5,bright=.4) {
  const st=Math.round(start*SR),f=midi(note),dur=Math.min(4,decay*3),len=Math.round(dur*SR);
  for(let k=0;k<len&&st+k<N;k++) {
    const t=k/SR;
    const env=(1-Math.exp(-t*550))*Math.exp(-t/decay)*smooth((dur-t)/.3);
    // Harmonic glass/wood hybrid with a quiet non-harmonic attack.
    const s=Math.sin(TAU*f*t)*.75+Math.sin(TAU*f*2*t)*.22*Math.exp(-t*2)
      + Math.sin(TAU*f*3*t)*bright*.14*Math.exp(-t*5)
      + Math.sin(TAU*f*4.012*t)*bright*.07*Math.exp(-t*9);
    const strike=(random()*2-1)*.07*Math.exp(-t*95);
    add(st+k,(s+strike)*env*level,pan,.52);
  }
}
function bass(start,note,level=.17,dur=1.3) {
  const st=Math.round(start*SR),f=midi(note),len=Math.round(dur*SR);
  for(let k=0;k<len&&st+k<N;k++) {
    const t=k/SR,env=smooth(t/.025)*Math.exp(-t*2.1)*smooth((dur-t)/.3);
    add(st+k,(Math.sin(TAU*f*t)+.1*Math.sin(TAU*f*2*t))*env*level,0,.13);
  }
}
function air(start,dur,level=.08,pan=0,rise=true) {
  const st=Math.round(start*SR),len=Math.round(dur*SR);
  let lo=0,hi=0,prev=0;
  for(let k=0;k<len&&st+k<N;k++) {
    const t=k/SR,x=t/dur;
    const cut=800+3500*(rise?x:1-x),a=1-Math.exp(-TAU*cut/SR);
    lo+=a*((random()*2-1)-lo);
    hi=.96*(hi+lo-prev);prev=lo;
    const env=Math.pow(Math.sin(Math.PI*x),rise?1.4:2.5);
    add(st+k,hi*env*level,pan+Math.sin(x*Math.PI)*.22,.42);
  }
}
function paper(start,dur=.16,level=.025,pan=-.3) {
  const st=Math.round(start*SR),len=Math.round(dur*SR);let lo=0;
  for(let k=0;k<len&&st+k<N;k++) {
    const t=k/SR,x=t/dur;lo+=.12*((random()*2-1)-lo);
    const env=Math.pow(Math.sin(Math.PI*x),1.8)*(0.8+.2*Math.sin(TAU*83*t));
    add(st+k,lo*env*level,pan,.15);
  }
}

// I. Suspended thought. Spacious Dmaj9, almost tactile paper details.
pad(0,4.3,[50,57,61,64,66],.15,.65,1.25);
pluck(.22,74,.13,-.45,1.7,.23);
pluck(1.28,69,.075,.27,1.25,.15);
pluck(2.18,76,.10,.4,1.3,.2);
paper(.47,.25,.043,-.6);paper(1.6,.3,.034,.5);paper(2.62,.25,.039,-.15);
air(2.50,.65,.12,-.35);

// II. Blue ribbon unfurls. Low pulse, wider harmony, articulated glass motif.
pad(2.86,4.9,[47,54,57,61,62],.165,.6,1.3);
bass(3.10,35,.25,1.7);
pluck(3.10,78,.17,-.2,1.8,.45);
pluck(3.64,73,.105,.4,1.35,.3);
pluck(4.20,74,.11,-.4,1.5,.3);
pluck(4.84,81,.125,.24,1.7,.4);
pluck(5.52,78,.08,-.16,1.1,.25);
air(5.80,.72,.14,.18);

// III. Ideas become objects. Lighter ascending figure over Gmaj9.
pad(6.16,4.45,[43,50,54,57,59],.18,.65,1.3);
bass(6.50,31,.25,1.6);
pluck(6.50,74,.155,-.48,1.8,.35);
pluck(6.88,78,.135,-.16,1.65,.4);
pluck(7.26,81,.12,.19,1.7,.4);
pluck(7.70,83,.14,.48,1.8,.35);
pluck(8.30,78,.09,.17,1.1,.2);
air(8.89,.64,.145,-.2);

// IV. An elegant contraction, suspended A harmony and a rising breath.
pad(9.17,3.8,[45,52,59,62,64],.17,.45,1.1);
bass(9.50,33,.23,1.5);
pluck(9.50,76,.13,.34,1.1,.35);
pluck(10.10,81,.085,-.35,1.05,.2);
pluck(10.72,83,.08,.32,1.1,.25);
air(10.88,1.14,.16,-.3);

// V. Three-note sonic signature: D – E – A, resolving in open Dmaj9.
pad(11.68,3.32,[50,57,61,64,66],.22,.58,1.0);
bass(12.00,38,.25,1.8);
pluck(12.00,74,.19,-.28,1.2,.3);
pluck(12.22,76,.155,0,1.15,.25);
pluck(12.52,81,.19,.28,1.45,.32);
pluck(12.53,69,.062,-.05,1.4,.15);
air(12.02,.8,.05,.2,false);

// Soft filtered diffuse stereo reverb, formed from eight feedback combs.
function reverb(input,other,delays) {
  const out=new Float64Array(N);
  for(let d=0;d<delays.length;d++) {
    const len=Math.round(delays[d]*SR),buf=new Float64Array(len);
    let p=0,lp=0;const fb=.72+(d%3)*.016;
    for(let i=0;i<N;i++) {
      const y=buf[p];lp+=.24*(y-lp);
      buf[p]=input[i]+other[i]*.12+lp*fb;
      out[i]+=y/delays.length;p=(p+1)%len;
    }
  }
  // A compact all-pass diffusor to remove audible discrete echoes.
  for(const duration of [.0047,.0113]) {
    const buf=new Float64Array(Math.round(duration*SR));let p=0;
    for(let i=0;i<N;i++) {const x=out[i],d=buf[p],y=-.56*x+d;buf[p]=x+.56*y;out[i]=y;p=(p+1)%buf.length;}
  }
  return out;
}
const rvL=reverb(SL,SRR,[.0311,.0373,.0419,.0477,.0533,.0611,.0673,.0797]);
const rvR=reverb(SRR,SL,[.0329,.0387,.0437,.0491,.0571,.0637,.0719,.0839]);
let peak=0,prevL=0,prevR=0,hpL=0,hpR=0;
for(let i=0;i<N;i++) {
  let l=L[i]+rvL[i]*.73,r=R[i]+rvR[i]*.73;
  // Remove DC and subsonic motion. Smooth ends, no truncated reverb.
  hpL=.9974*(hpL+l-prevL);prevL=l;hpR=.9974*(hpR+r-prevR);prevR=r;
  const t=i/SR,env=smooth(t/.018)*smooth((DUR-t)/.58);
  L[i]=Math.tanh(hpL*1.2)/1.2*env;R[i]=Math.tanh(hpR*1.2)/1.2*env;
  peak=Math.max(peak,Math.abs(L[i]),Math.abs(R[i]));
}
function writeWav(file,l,r,gain) {
  const b=Buffer.alloc(44+N*6);
  b.write('RIFF',0);b.writeUInt32LE(b.length-8,4);b.write('WAVE',8);b.write('fmt ',12);b.writeUInt32LE(16,16);
  b.writeUInt16LE(1,20);b.writeUInt16LE(2,22);b.writeUInt32LE(SR,24);b.writeUInt32LE(SR*6,28);b.writeUInt16LE(6,32);b.writeUInt16LE(24,34);b.write('data',36);b.writeUInt32LE(N*6,40);
  for(let i=0;i<N;i++) {b.writeIntLE(Math.max(-8388608,Math.min(8388607,Math.round(l[i]*gain*8388607))),44+i*6,3);b.writeIntLE(Math.max(-8388608,Math.min(8388607,Math.round(r[i]*gain*8388607))),47+i*6,3);}
  fs.writeFileSync(file,b);
}
const raw=path.join(OUT,'brand-score-premaster.wav');
writeWav(raw,L,R,.76/peak);
const final=path.join(OUT,'brand-score.wav');
const ff=spawnSync('ffmpeg',['-hide_banner','-y','-i',raw,'-af','loudnorm=I=-17:TP=-1.5:LRA=8,atrim=duration=15,afade=t=out:st=14.48:d=0.52','-ar','48000','-ac','2','-c:a','pcm_s24le',final],{encoding:'utf8'});
if(ff.status!==0)throw new Error(ff.stderr);
fs.writeFileSync(path.join(OUT,'sound-design.json'),JSON.stringify({title:'思绪，流动成光 / Thought Into Light',duration:15,sampleRate:48000,channels:2,format:'24-bit PCM WAV',composer:'Original procedural score for this brand-film composition',samples:'None',license:'No third-party recordings used',seed:1241249,tonality:'D major / open ninths',masterTarget:{integratedLUFS:-17,truePeakDBTP:-1.5},sections:[{start:0,end:3.1,description:'Suspended Dmaj9, felt-glass keys, tactile paper texture'},{start:3.1,end:6.5,description:'B minor ninth, low pulse and unfolding ribbon'},{start:6.5,end:9.5,description:'G major ninth, airy ascending glass phrase'},{start:9.5,end:12,description:'A suspended harmony, rising breath'},{start:12,end:15,description:'D major ninth resolution, D-E-A sonic signature and natural tail'}],transitionAccents:[3.1,6.5,9.5,12]},null,2));
console.log(JSON.stringify({file:final,duration:DUR,samples:N,sampleRate:SR,channels:2,rawPeak:peak},null,2));
