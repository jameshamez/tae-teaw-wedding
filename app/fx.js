'use client'
import {useEffect,useRef,useState} from 'react'
import {play} from './sound'
const COLORS=['#efbaba','#f8bf9d','#f3a5ae','#d5c4e7','#fae59d','#d9727f']
const GOLD=['#e0a63c','#f2c65d','#d9727f','#fff0c2','#c98a2b']
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
// ยิงหัวใจและกลีบดอกไม้จากตำแหน่ง x,y บนจอ
export const burst=(x,y,n=30,power=9,kind)=>window.dispatchEvent(new CustomEvent('burst',{detail:{x,y,n,power,kind}}))
// พลุชุดใหญ่ปิดท้ายด้วยหัวใจ
export const celebrate=()=>{
 play('chime')
 if(calm())return
 ;[.5,.2,.8,.35,.65,.12,.88,.5].forEach((x,i)=>setTimeout(()=>burst(innerWidth*x,innerHeight*[.25,.35,.3,.18,.22,.3,.25,.2][i],1,0,'rocket'),i*420))
 setTimeout(()=>burst(innerWidth/2,innerHeight*.45,90,16),900)
}
export function Petals(){
 const ref=useRef()
 useEffect(()=>{
 if(calm())return
 const c=ref.current,g=c.getContext('2d'),R=Math.random
 let frame,last=performance.now(),bits=[]
 const size=()=>{const d=Math.min(devicePixelRatio||1,2);c.width=innerWidth*d;c.height=innerHeight*d;g.setTransform(d,0,0,d,0,0)}
 const petal=y=>({x:R()*innerWidth,y,vx:.3+R()*.6,vy:.5+R()*.8,s:6+R()*7,a:R()*6,va:(R()-.5)*.04,c:COLORS[Math.floor(R()*4)],o:.65,drift:true})
 const add=e=>{
 const {x,y,n,power,kind}=e.detail
 // ย้าย canvas ขึ้นบนสุดเสมอ ไม่ให้ dialog บัง
 if(c.showPopover){if(c.matches(':popover-open'))c.hidePopover();c.showPopover()}
 if(kind==='rocket'){bits.push({x,y:innerHeight,vx:0,vy:-(innerHeight-y)/42,ty:y,s:3,a:0,va:0,c:GOLD[1],o:1,rocket:true});play('rocket');return}
 if(kind==='spark'){explode(x,y,n,power);return}
 for(let i=0;i<n&&bits.length<900;i++){const t=R()*Math.PI*2,p=power*(.3+R()*.7);bits.push({x,y,vx:Math.cos(t)*p,vy:Math.sin(t)*p-power*.35,s:6+R()*9,a:(R()-.5),va:(R()-.5)*.12,c:COLORS[Math.floor(R()*6)],o:1.3,heart:R()<.6})}
 }
 const explode=(x,y,n,power)=>{
 const tint=COLORS[Math.floor(R()*6)]
 for(let i=0;i<n&&bits.length<900;i++){const t=R()*Math.PI*2,p=power*(R()<.6?.75+R()*.25:R()*.7);bits.push({x,y,vx:Math.cos(t)*p,vy:Math.sin(t)*p,s:1.4+R()*1.8,a:0,va:0,c:R()<.3?tint:GOLD[Math.floor(R()*5)],o:1.1+R()*.5,spark:true})}
 }
 // ละอองทองตามปลายนิ้วหรือเมาส์
 let trail=0
 const follow=e=>{
 const now=performance.now()
 if(now-trail<35||bits.length>700)return
 trail=now
 bits.push({x:e.clientX+(R()-.5)*14,y:e.clientY+(R()-.5)*14,vx:(R()-.5)*.8,vy:R()*.6,s:3+R()*5,a:R(),va:.04,c:GOLD[Math.floor(R()*3)],o:.9,star:true})
 }
 const draw=now=>{
 const k=Math.min((now-last)/16.7,3);last=now
 g.clearRect(0,0,innerWidth,innerHeight)
 bits=bits.filter(b=>b.o>0&&(b.drift||b.y<innerHeight+30))
 for(const b of bits){
 if(b.drift){b.x+=(b.vx+Math.sin(now/1400+b.s)*.5)*k;if(b.y>innerHeight+20||b.x>innerWidth+20)Object.assign(b,petal(-20))}
 else if(b.rocket){if(b.y<=b.ty){b.o=0;explode(b.x,b.y,80,8);play('boom');continue}}
 else if(b.spark){b.vx*=.955**k;b.vy=b.vy*.955**k+.05*k;b.x+=b.vx*k;b.o-=.016*k}
 else if(b.star){b.x+=b.vx*k;b.o-=.022*k}
 else{b.vx*=.98**k;b.vy=b.vy*.98**k+.14*k;b.x+=b.vx*k;b.o-=.012*k}
 b.y+=b.vy*k;b.a+=b.va*k
 g.save();g.translate(b.x,b.y);g.rotate(b.a);g.globalAlpha=Math.max(0,Math.min(1,b.o));g.fillStyle=b.c;g.beginPath()
 const s=b.s
 if(b.spark||b.rocket){g.strokeStyle=b.c;g.lineWidth=s;g.lineCap='round';g.moveTo(0,0);g.lineTo(-b.vx*2.6,-b.vy*2.6-.1);g.stroke();g.restore();continue}
 if(b.star){for(let i=0;i<8;i++){const r=i%2?s*.22:s,t=i*Math.PI/4;g.lineTo(Math.cos(t)*r,Math.sin(t)*r)}g.fill();g.restore();continue}
 if(b.heart){g.moveTo(0,s);g.bezierCurveTo(-s*1.5,-s*.1,-s*.8,-s*1.1,0,-s*.35);g.bezierCurveTo(s*.8,-s*1.1,s*1.5,-s*.1,0,s)}
 else{g.moveTo(0,-s);g.quadraticCurveTo(s,-s*.2,0,s);g.quadraticCurveTo(-s*.8,0,0,-s)}
 g.fill();g.restore()
 }
 frame=requestAnimationFrame(draw)
 }
 size();bits=Array.from({length:innerWidth<651?12:22},()=>petal(R()*innerHeight))
 if(c.showPopover&&!document.querySelector('dialog[open]'))c.showPopover()
 frame=requestAnimationFrame(draw)
 addEventListener('resize',size);addEventListener('burst',add);addEventListener('pointermove',follow)
 return ()=>{cancelAnimationFrame(frame);removeEventListener('resize',size);removeEventListener('burst',add);removeEventListener('pointermove',follow)}
 },[])
 return <canvas ref={ref} className="petals" popover="manual" aria-hidden="true"/>
}
const FULL=20
export function Hearts(){
 const [n,set]=useState(0)
 const tap=e=>{
 const r=e.currentTarget.getBoundingClientRect(),next=n>=FULL?1:n+1
 set(next)
 play('pop',next-1)
 if(next===FULL)celebrate();else burst(r.left+r.width/2,r.top+r.height/2,7,8)
 }
 const done=n===FULL
 return <><div className="balloons" aria-hidden="true">{Array.from({length:7+n},(_,i)=><svg key={i} viewBox="0 0 40 84" style={{left:(i%2?64:2)+i*11.7%25+'%',width:30+i*13%30,color:['#e79a9f','#f6c3bd','#d9727f','#fff6ea','#e8bd78'][i%5],animationDuration:16+i*7%11+'s',animationDelay:i<7?-i*3.1+'s':'0s'}}><path d="M20 37q-5 12 0 23t-1 23" fill="none" stroke="#b98a6c" strokeWidth=".8"/><path d="M20 35C-9 17 6-5 20 6c14-11 29 11 0 29zM17 38l3-4 3 4z" fill="currentColor"/><path d="M8 17c-1-5 2-8 5-8" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="2.2" strokeLinecap="round"/></svg>)}</div>
 <div className="hearts"><button aria-label="ส่งหัวใจให้แต้วกับเต้" onClick={tap}>
 <svg key={n} viewBox="0 0 24 22" width="104" aria-hidden="true"><defs><linearGradient id="fill" x1="0" y1="1" x2="0" y2="0"><stop offset={n/FULL} stopColor="#d9727f"/><stop offset={n/FULL} stopColor="#fff9ef"/></linearGradient></defs><path fill="url(#fill)" stroke="#a55952" strokeWidth=".7" d="M12 21C-7 9 4-3 12 4c8-7 19 5 0 17z"/></svg></button>
 <p aria-live="polite">{done?'เต็มแล้ว! รักกันนาน ๆ นะแต้วเต้ 🎉':n?'อีก '+(FULL-n)+' ทีเต็ม กดต่อเลย!':'กดหัวใจรัว ๆ ปล่อยลูกโป่งให้เต็มฟ้า'}</p></div></>
}
