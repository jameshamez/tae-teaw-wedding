import {readdirSync} from 'node:fs'
import {Clock,Letter,Album} from './gift'
import {Petals,Hearts} from './fx'
export default function Page(){
 const photos=readdirSync('public/photos').filter(f=>/\.(png|jpe?g|webp|avif)$/i.test(f)).sort((a,b)=>a.localeCompare(b,'th',{numeric:true})).map(f=>'/photos/'+encodeURIComponent(f))
 return <main><Petals/>
 <header id="home">
 <nav><a className="logo" href="#home">T & T</a><div><a href="#day">วันสำคัญ</a>{photos.length>0&&<a href="#album">อัลบั้ม</a>}<Letter small/></div></nav>
 <div className="title"><small>TAE-W WEDDING</small>
 <h1>แต้ว <i>&</i> เต้</h1>
 <div className="date">27 . 12 . 2569</div>
 <Letter/></div>
 <a className="down" aria-label="เลื่อนดูรายละเอียด" href="#day">↓</a>
 </header>
 <section id="day"><h2>Your Special Day</h2>
 <h3>วันอาทิตย์ที่ 27 ธันวาคม 2569</h3>
 <p>ฤกษ์พิธี 15.09 น.</p>
 <Clock/>
 <h3>โรงเรียนบ้านคำนกกก</h3><p>ต.หนองแวง อ.บ้านแพง จ.นครพนม</p>
 </section>
 {photos.length>0&&<Album photos={photos}/>}
 <footer><h2>With love</h2><p>ตัวไม่ได้ไป แต่ส่งหัวใจไปให้เต็ม ๆ</p><Hearts/><Letter/></footer>
 </main>
}
