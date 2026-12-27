'use client'
import {useEffect,useRef,useState} from 'react'
const COLORS=['#efbaba','#f8bf9d','#f3a5ae','#d5c4e7','#fae59d','#d9727f']
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
// ยิงหัวใจและกลีบดอกไม้จากตำแหน่ง x,y บนจอ
export const burst=(x,y,n=30,power=9)=>window.dispatchEvent(new CustomEvent('burst',{detail:{x,y,n,power}}))
export const celebrate=()=>[0,350,700,1050,1400].forEach((t,i)=>setTimeout(()=>burst(innerWidth*[.5,.2,.8,.35,.65][i],innerHeight*[.45,.4,.4,.3,.3][i],45,12),t))
export function Petals(){
 const ref=useRef()
 useEffect(()=>{
 if(calm())return
 const c=ref.current,g=c.getContext('2d'),R=Math.random
 let frame,last=performance.now(),bits=[]
 const size=()=>{const d=Math.min(devicePixelRatio||1,2);c.width=innerWidth*d;c.height=innerHeight*d;g.setTransform(d,0,0,d,0,0)}
 const petal=y=>({x:R()*innerWidth,y,vx:.3+R()*.6,vy:.5+R()*.8,s:6+R()*7,a:R()*6,va:(R()-.5)*.04,c:COLORS[Math.floor(R()*4)],o:.65,drift:true})
 const add=e=>{
 const {x,y,n,power}=e.detail
 // ย้าย canvas ขึ้นบนสุดเสมอ ไม่ให้ dialog บัง
 if(c.showPopover){if(c.matches(':popover-open'))c.hidePopover();c.showPopover()}
 for(let i=0;i<n&&bits.length<600;i++){const t=R()*Math.PI*2,p=power*(.3+R()*.7);bits.push({x,y,vx:Math.cos(t)*p,vy:Math.sin(t)*p-power*.35,s:6+R()*9,a:(R()-.5),va:(R()-.5)*.12,c:COLORS[Math.floor(R()*6)],o:1.3,heart:R()<.6})}
 }
 const draw=now=>{
 const k=Math.min((now-last)/16.7,3);last=now
 g.clearRect(0,0,innerWidth,innerHeight)
 bits=bits.filter(b=>b.o>0&&(b.drift||b.y<innerHeight+30))
 for(const b of bits){
 if(b.drift){b.x+=(b.vx+Math.sin(now/1400+b.s)*.5)*k;if(b.y>innerHeight+20||b.x>innerWidth+20)Object.assign(b,petal(-20))}
 else{b.vx*=.98**k;b.vy=b.vy*.98**k+.14*k;b.x+=b.vx*k;b.o-=.012*k}
 b.y+=b.vy*k;b.a+=b.va*k
 g.save();g.translate(b.x,b.y);g.rotate(b.a);g.globalAlpha=Math.max(0,Math.min(1,b.o));g.fillStyle=b.c;g.beginPath()
 const s=b.s
 if(b.heart){g.moveTo(0,s);g.bezierCurveTo(-s*1.5,-s*.1,-s*.8,-s*1.1,0,-s*.35);g.bezierCurveTo(s*.8,-s*1.1,s*1.5,-s*.1,0,s)}
 else{g.moveTo(0,-s);g.quadraticCurveTo(s,-s*.2,0,s);g.quadraticCurveTo(-s*.8,0,0,-s)}
 g.fill();g.restore()
 }
 frame=requestAnimationFrame(draw)
 }
 size();bits=Array.from({length:innerWidth<651?12:22},()=>petal(R()*innerHeight))
 if(c.showPopover&&!document.querySelector('dialog[open]'))c.showPopover()
 frame=requestAnimationFrame(draw)
 addEventListener('resize',size);addEventListener('burst',add)
 return ()=>{cancelAnimationFrame(frame);removeEventListener('resize',size);removeEventListener('burst',add)}
 },[])
 return <canvas ref={ref} className="petals" popover="manual" aria-hidden="true"/>
}
const FULL=20
export function Hearts(){
 const [n,set]=useState(0)
 const tap=e=>{
 const r=e.currentTarget.getBoundingClientRect(),next=n>=FULL?1:n+1
 set(next)
 if(next===FULL)celebrate();else burst(r.left+r.width/2,r.top+r.height/2,7,8)
 }
 const done=n===FULL
 return <div className="hearts"><button aria-label="ส่งหัวใจให้แต้วกับเต้" onClick={tap}>
 <svg key={n} viewBox="0 0 24 22" width="104" aria-hidden="true"><defs><linearGradient id="fill" x1="0" y1="1" x2="0" y2="0"><stop offset={n/FULL} stopColor="#d9727f"/><stop offset={n/FULL} stopColor="#fff9ef"/></linearGradient></defs><path fill="url(#fill)" stroke="#a55952" strokeWidth=".7" d="M12 21C-7 9 4-3 12 4c8-7 19 5 0 17z"/></svg></button>
 <p aria-live="polite">{done?'เต็มแล้ว! รักกันนาน ๆ นะแต้วเต้ 🎉':n?'อีก '+(FULL-n)+' ทีเต็ม กดต่อเลย!':'กดหัวใจรัว ๆ ให้เต็มดวง'}</p></div>
}
