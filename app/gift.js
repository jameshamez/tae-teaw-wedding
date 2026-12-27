'use client'
import {useEffect,useState,useRef} from 'react'
import {burst,celebrate} from './fx'
export function Clock(){
 const [seconds,set]=useState(null)
 useEffect(()=>{
 let before
 const tick=()=>{const now=Math.floor((Date.now()-Date.parse('2026-12-27T15:09:00+07:00'))/1000);if(before<0&&now>=0)celebrate();before=now;set(now)}
 tick()
 const timer=setInterval(tick,1000)
 return ()=>clearInterval(timer)
 },[])
 const n=Math.abs(seconds)
 return <div className="clock">{seconds===null?'':seconds<0?'นับถอยหลังสู่วันแต่งงาน':'เริ่มต้นชีวิตคู่มาแล้ว'}
 <div>{[Math.floor(n/86400),Math.floor(n/3600)%24,Math.floor(n/60)%60,n%60].map((v,i)=><span key={i}><b>{String(v).padStart(2,'0')}</b>{['วัน','ชั่วโมง','นาที','วินาที'][i]}</span>)}</div></div>
}
export function Letter({small}){
 const ref=useRef(), timer=useRef()
 const [step,set]=useState('sealed')
 const open=()=>{
 if(step!=='sealed')return
 set('opening')
 timer.current=setTimeout(()=>{set('open');burst(innerWidth/2,innerHeight*.4,50,12)},matchMedia('(prefers-reduced-motion:reduce)').matches?0:1100)
 }
 const reset=()=>{clearTimeout(timer.current);set('sealed')}
 return <><button className={small?'plain':'open'} onClick={()=>ref.current.showModal()}>{small?'คำอวยพร':<><svg width="20" height="18" viewBox="0 0 24 20" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="1" y="2" width="22" height="16" rx="2"/><path d="M2 4l10 7L22 4"/></svg>เปิดจดหมายจากเพื่อน</>}</button>
 <dialog ref={ref} className={step==='open'?'letter':'sealed'} aria-label="จดหมายจากเพื่อน" onClose={reset}>
 {step!=='open'?<button className={'envelope '+step} aria-label="แกะซองจดหมาย" onClick={open}><span className="paper"/><span className="pocket"/><span className="flap"/><span className="seal">T&T</span><span className="hint">แตะเพื่อแกะซอง</span></button>
 :<div className="lines"><h2>Congrats!</h2><h3>แต้ว เต้ ยินดีด้วยน้าา</h3>
 <p>เสียดายที่ไม่ได้ไปงาน แต่ดีใจกับทั้งคู่มากจริง ๆ</p>
 <p>เห็นรูปแล้วแบบ โอ้โห สวยหล่อกันมาก<br/>ดูมีความสุขจนเรายิ้มตามเลย</p>
 <p>ขอให้รักกันไปนาน ๆ หัวเราะด้วยกันเยอะ ๆ</p>
 <p>ไว้เจอกันนะ ♡<br/>จากเจมส์</p></div>}
 <button className="close" aria-label="ปิด" onClick={()=>ref.current.close()}>×</button></dialog></>
}
export function Album({photos}){
 const ref=useRef(), start=useRef(0)
 const [i,set]=useState(0), [play,setPlay]=useState(false)
 const move=d=>set(v=>(v+d+photos.length)%photos.length)
 useEffect(()=>{
 if(!play)return
 const t=setInterval(()=>set(v=>(v+1)%photos.length),3000)
 return ()=>clearInterval(t)
 },[play,photos.length])
 return <section id="album"><h2>Sweet Moments</h2><button className="show" onClick={()=>{set(0);setPlay(true);ref.current.showModal()}}>▶ เล่นสไลด์โชว์</button><div className="grid">{photos.map((src,j)=><button key={src} onClick={()=>{set(j);ref.current.showModal()}}><img src={src} loading="lazy" alt={'แต้วกับเต้ ภาพที่ '+(j+1)}/></button>)}</div>
 <dialog ref={ref} className="viewer" aria-label="ดูภาพ" onClose={()=>setPlay(false)} onKeyDown={e=>{if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)}}>
 <button className="close" aria-label="ปิด" onClick={()=>ref.current.close()}>×</button>
 <img key={i} src={photos[i]} alt={'ภาพที่ '+(i+1)} onTouchStart={e=>start.current=e.touches[0].clientX} onTouchEnd={e=>{const dx=start.current-e.changedTouches[0].clientX;if(Math.abs(dx)>45)move(Math.sign(dx))}}/>
 <button aria-label="ก่อนหน้า" onClick={()=>move(-1)}>←</button> {i+1} / {photos.length} <button aria-label="ถัดไป" onClick={()=>move(1)}>→</button> <button aria-label={play?'หยุดสไลด์โชว์':'เล่นสไลด์โชว์'} onClick={()=>setPlay(!play)}>{play?'❚❚':'▶'}</button></dialog></section>
}
