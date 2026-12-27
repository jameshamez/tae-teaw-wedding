'use client'
import {useState} from 'react'
import {play,setSound} from './sound'
import {burst} from './fx'
// ม่านเปิดตัว: ต้องมีการแตะก่อน เบราว์เซอร์จึงยอมให้เล่นเพลง
export function Intro({children}){
 const [open,setOpen]=useState(false), [on,setOn]=useState(false)
 const sound=v=>{setSound(v);setOn(v)}
 const start=()=>{
 if(open)return
 sound(true);setOpen(true)
 play('curtain');play('chime')
 burst(innerWidth/2,innerHeight/2,70,15,'spark')
 }
 return <><noscript><style>{'.intro{display:none}html{overflow:auto!important}'}</style></noscript>
 <div className={open?'':'waiting'} inert={!open}>{children}</div>
 <div className={open?'intro gone':'intro'} inert={open}><span className="drape"/><span className="drape right"/>
 <button autoFocus onClick={start}><small>27 . 12 . 2569</small><span className="names">Taew <i>&</i> Te</span><span className="wax">T&T</span><span className="tap">แตะเพื่อเปิดม่าน</span><span className="tip">มีเพลงด้วยนะ เปิดเสียงได้เลย ♫</span></button></div>
 {open&&<button className={on?'music on':'music'} aria-label={on?'ปิดเสียง':'เปิดเสียง'} aria-pressed={on} onClick={()=>sound(!on)}><i/><i/><i/><i/></button>}</>
}
