'use client'
// เพลงและเสียงเอฟเฟกต์ทั้งหมดสังเคราะห์สดด้วย Web Audio ไม่มีไฟล์เสียง
// ทำนอง: Canon in D ของ Pachelbel (สาธารณสมบัติ)
let ctx,master,music,sfx,on=false,timer,step=0,next=0
const STEP=.225 // ความยาวโน้ตเขบ็ต 2 ชั้น (วินาที)
const freq=n=>{const [,p,o]=/^([A-G]#?)(\d)$/.exec(n);return 440*2**((['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'].indexOf(p)-9)/12+(+o-4))}
const CHORDS=['D3 A3 D4 F#4','A2 E3 A3 C#4','B2 F#3 B3 D4','F#2 C#3 F#3 A3','G2 D3 G3 B3','D3 A3 D4 F#4','G2 D3 G3 B3','A2 E3 A3 C#4'].map(s=>s.split(' '))
// แต่ละท่อนมี 64 ช่อง, _ = ลากเสียงต่อ
const every=(s,n)=>s.split(' ').flatMap(x=>[x,...Array(n-1).fill('_')])
const PARTS=[
 [every('F#5 E5 D5 C#5 B4 A4 B4 C#5',8)],
 [every('F#5 E5 D5 C#5 B4 A4 B4 C#5',8),every('D5 C#5 B4 A4 G4 F#4 G4 E4',8)],
 [every('D5 F#5 A5 G5 F#5 D5 F#5 E5 D5 B4 D5 A5 G5 B5 A5 G5 F#5 D5 E5 C#6 D6 F#6 A6 A5 B5 G5 A5 F#5 D5 D6 _ C#6',2)],
 ['A5 _ F#5 G5 A5 _ F#5 G5 A5 A4 B4 C#5 D5 E5 F#5 G5 F#5 _ D5 E5 F#5 _ F#4 G4 A4 B4 A4 G4 A4 F#4 G4 A4 G4 _ B4 A4 G4 _ F#4 E4 F#4 E4 D4 E4 F#4 G4 A4 B4 G4 _ B4 A4 B4 _ C#5 D5 A4 B4 C#5 D5 E5 F#5 G5 A5'.split(' ')]
]
function tone(bus,f,t,{v=.1,len=1,type='sine',attack=.005,to}={}){
 const o=ctx.createOscillator(),g=ctx.createGain()
 o.type=type;o.frequency.setValueAtTime(f,t)
 if(to)o.frequency.exponentialRampToValueAtTime(to,t+len)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(g).connect(bus);o.start(t);o.stop(t+len+.05)
}
const bell=(bus,f,t,v,len=2.2)=>{tone(bus,f,t,{v,len,type:'triangle'});tone(bus,f*2,t,{v:v*.3,len:len*.6});tone(bus,f*4,t,{v:v*.16,len:.35})}
let hiss
function noise(t,{v=.2,len=.3,from=1000,to=from,q=1,type='bandpass',attack=.005}={}){
 if(!hiss){hiss=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain()
 s.buffer=hiss;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+len)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 s.connect(f).connect(g).connect(sfx);s.start(t,Math.random());s.stop(t+len+.05)
}
function schedule(){
 if(ctx.state!=='running')return
 if(next<ctx.currentTime)next=ctx.currentTime+.1
 while(next<ctx.currentTime+.6){
 const i=step%64,part=Math.floor(step/64)%PARTS.length,chord=CHORDS[i>>3],at=next+Math.random()*.008
 PARTS[part].forEach((line,j)=>{if(line[i]!=='_')bell(music,freq(line[i]),at,j?.07:.13,part>1?1.7:2.8)})
 if(i%8===0)chord.forEach((n,j)=>tone(music,freq(n)*(j?1:.5),next,{v:j?.022:.07,len:2.4,attack:.5,type:'triangle'}))
 if(i%2===0)bell(music,freq(chord[(i%8)/2]),at,.055,1.6)
 step++;next+=STEP
 }
}
function setup(){
 ctx=new (window.AudioContext||window.webkitAudioContext)()
 if(navigator.audioSession)navigator.audioSession.type='playback'
 master=ctx.createGain();master.gain.value=0
 const limit=ctx.createDynamicsCompressor();limit.threshold.value=-10;limit.ratio.value=8
 master.connect(limit).connect(ctx.destination)
 music=ctx.createGain();music.gain.value=.75
 sfx=ctx.createGain();sfx.gain.value=.8
 // เสียงก้องแบบห้องโถง
 const len=ctx.sampleRate*2.6,buf=ctx.createBuffer(2,len,ctx.sampleRate)
 for(let c=0;c<2;c++){const d=buf.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len)**3}
 const hall=ctx.createConvolver(),wet=ctx.createGain();hall.buffer=buf;wet.gain.value=.4
 music.connect(master);sfx.connect(master);music.connect(hall);sfx.connect(hall);hall.connect(wet).connect(master)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)ctx.suspend();else if(on)ctx.resume()})
}
export function setSound(value){
 on=value
 if(on&&!ctx)setup()
 if(!ctx)return
 clearInterval(timer)
 if(on){ctx.resume();timer=setInterval(schedule,100)}
 master.gain.cancelScheduledValues(ctx.currentTime)
 master.gain.setTargetAtTime(on?.8:0,ctx.currentTime,on?.25:.08)
}
const SCALE=['D5','E5','F#5','A5','B5']
const SOUNDS={
 pop:(t,n=0)=>{const f=freq(SCALE[n%5])*(1+Math.floor(n/5)*.25);tone(sfx,f*.5,t,{v:.25,len:.13,to:f});bell(sfx,f,t+.03,.13,.8)},
 chime:t=>['D5','F#5','A5','D6','F#6','A6'].forEach((n,i)=>bell(sfx,freq(n),t+i*.085,.13,2.4)),
 paper:t=>{noise(t,{v:.35,len:.07,from:2200,q:.7});noise(t+.12,{v:.22,len:.55,from:900,to:5200,q:.8,attack:.12})},
 swish:t=>noise(t,{v:.16,len:.32,from:700,to:3200,attack:.09}),
 shutter:t=>{noise(t,{v:.35,len:.04,from:3400});noise(t+.09,{v:.25,len:.06,from:2300})},
 curtain:t=>noise(t,{v:.3,len:1.6,from:260,to:1500,q:.6,attack:.5}),
 rocket:t=>tone(sfx,420,t,{v:.045,len:.7,to:1500,attack:.1}),
 boom:t=>{tone(sfx,130,t,{v:.5,len:.55,to:38});noise(t,{v:.35,len:.7,from:1500,to:180,type:'lowpass'});for(let i=0;i<12;i++)noise(t+.18+Math.random()*.7,{v:.06+Math.random()*.08,len:.035,from:3000+Math.random()*4000,q:3})}
}
export const play=(name,arg)=>{if(on&&ctx?.state!=='suspended')SOUNDS[name](ctx.currentTime+.01,arg)}
