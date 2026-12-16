const slides=[...document.querySelectorAll('section')]
const partStarts=slides.flatMap((slide,i)=>slide.matches('.overview')?[i]:[])
partStarts.forEach((start,i)=>{
 const end=partStarts[i+1] ?? slides.findIndex(slide=>slide.matches('.recap'))
 slides.slice(start,end).forEach((slide,j)=>{
  const count=document.createElement('small')
  count.className='part-count'
  count.textContent=`(${j+1}/${end-start})`
  slide.querySelector('header a').append(' ',count)
 })
})
const [prev,next,full]=['prev','next','full'].map(id=>document.getElementById(id))
const timing=document.querySelector('#timing')
const schedule=[[2,'도입 3분','11:23'],[7,'1부 8분','11:31'],[14,'2부 16분','11:47'],[19,'3부 8분','11:55'],[23,'4부 8분','12:03'],[24,'강연 요약 1분','12:04'],[25,'질의응답 6분','12:10']]
// Stagger content in reading order, including individual cards.
slides.forEach(slide=>{
 const items=slide.querySelectorAll('#agenda li, .stage > :not(.cards,.matrix), .matrix tr, .cards > div')
 items.forEach((item,index)=>item.style.setProperty('--delay',(110+index*80)+'ms'))
})
let current=0
function show(n){
 current=Math.max(0,Math.min(slides.length-1,n))
 slides.forEach((slide,i)=>slide.hidden=i!==current)
 if(location.hash!=='#'+(current+1))history.replaceState(null,'','#'+(current+1))
 const [,part,end]=schedule.find(([last])=>current<last)
 timing.textContent=part+' · '+end+'까지'
 prev.disabled=current===0
 next.disabled=current===slides.length-1
 document.querySelector('output').value=[current+1,slides.length].map(x=>String(x).padStart(2,'0')).join(' / ')
}
prev.onclick=()=>show(current-1)
next.onclick=()=>show(current+1)
full.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
document.querySelector('main').onclick=e=>{if(!e.target.closest('nav,a,button,li')&&!window.getSelection().toString())show(current+(e.clientX<innerWidth*.25?-1:1))}
const demoScreen=document.querySelector('#demo-screen')
document.querySelector('.demo-launch').onclick=()=>demoScreen.showModal()
demoScreen.onclick=e=>e.stopPropagation()
const picker=document.getElementById('page-picker')
const jump=document.getElementById('jump')
const grid=picker.querySelector('.page-grid')
const pageButtons=slides.map((slide,i)=>{
 const button=document.createElement('button')
 const number=document.createElement('b')
 number.textContent=String(i+1).padStart(2,'0')
 const caption=document.createElement('span')
 const label=slide.matches('#cover')?'표지':slide.matches('#agenda')?'강연 목차':
   slide.matches('.recap')?'내일부터 달라질 일하는 방식':slide.matches('.end')?'감사합니다 · Q&A':
   slide.querySelector('header span').textContent.replace(/^\d+\.\s*/,'')
 caption.textContent=label
 button.append(number,caption)
 button.onclick=()=>{picker.close();show(i)}
 grid.append(button)
 return button
})
jump.onclick=()=>{
 pageButtons.forEach((button,i)=>button.setAttribute('aria-current',i===current?'page':'false'))
 picker.showModal()
 pageButtons[current].focus()
}
picker.querySelector('.picker-head button').onclick=()=>picker.close()
picker.onclick=e=>{
 e.stopPropagation()
 const r=picker.getBoundingClientRect()
 if(e.target===picker && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom))picker.close()
}
onkeydown=e=>{
 if(picker.open){
  const index=pageButtons.indexOf(e.target)
  const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5}[e.key]
  if(delta && index>=0){e.preventDefault();pageButtons[index+delta]?.focus()}
  return
 }
 if(!demoScreen.open && !e.ctrlKey && !e.altKey && !e.metaKey && e.key.toLowerCase()==='g'){jump.click();return}
 if(demoScreen.open || (e.target.closest?.('button') && e.key===' '))return
 if(e.key.toLowerCase()==='t')timing.hidden=!timing.hidden
 if(e.key==='Home')show(0)
 if(e.key==='End')show(slides.length-1)
 if(e.metaKey||e.ctrlKey||e.altKey)return
 if(e.key==='ArrowRight'||e.key===' '){e.preventDefault();show(current+1)}
 if(e.key==='ArrowLeft')show(current-1)
 if(e.key.toLowerCase()==='f')full.click()
}
function fromHash(){show((Number(location.hash.slice(1))||1)-1)}
window.addEventListener('hashchange',fromHash)
fromHash()
document.querySelectorAll('#agenda li:has(a)').forEach(li=>li.onclick=e=>{
 if(!e.target.closest('a'))show(Number(li.querySelector('a').hash.slice(1))-1)
})
// Background network, independent of the cover illustration.
const network=document.querySelector('.network')
const routes=[
 [[-20,180],[312,125],[535,204],[705,97],[938,149],[1150,28],[1420,98],[1620,8]],
 [[-20,576],[395,645],[674,506],[798,337],[938,149],[1193,259],[1420,98],[1540,274],[1620,310]],
 [[425,915],[635,775],[674,506],[867,619],[1020,490],[1193,259],[1385,454],[1540,274]],
 [[535,204],[798,337],[1020,490],[1240,607],[1385,454],[1550,573],[1620,548]],
 [[635,775],[867,619],[1060,809],[1240,607],[1450,725],[1550,573],[1620,766]]
]
const nodes=new Set()
routes.forEach((points,i)=>{
 const path=document.createElementNS(network.namespaceURI,'path')
 path.setAttribute('d','M'+points.join(' L'))
 network.append(path)
 const pulse=path.cloneNode()
 pulse.setAttribute('class','signal')
 pulse.setAttribute('pathLength','100')
 pulse.style.setProperty('--time',(9+i)+'s')
 pulse.style.setProperty('--delay',(-2.6*i)+'s')
 network.append(pulse)
 points.forEach(([x,y])=>{
  if(nodes.has(x+','+y))return
  nodes.add(x+','+y)
  const dot=document.createElementNS(network.namespaceURI,'circle')
  dot.setAttribute('cx',x)
  dot.setAttribute('cy',y)
  dot.setAttribute('r',3)
  network.append(dot)
 })
})
