import config from './config.js'
import {createScene} from './scene.js'
import {setupCamera} from './hands.js'
const $=selector=>document.querySelector(selector)
const scene=createScene($('canvas'))
const title=$('h1')
title.textContent=config.christmas
$('article h2').textContent=config.letterTitle
decorateGifts()
decorateLetter()

function decorateGifts(){
  const palette={
    red:['#680719','#ed2828','#ff7361','#b10b1d','#740c1a'],
    gold:['#af6210','#ffce47','#fff6bf','#e6a62a','#9a500c'],
    pearl:['#92867b','#fff6e1','#ffffff','#ece4d9','#a79995']
  }
  const gradients=Object.entries(palette).map(([name,colors])=>
    `<linearGradient id="${name}" x2="1" y2=".24">${colors.map((color,i)=>
      `<stop offset="${i/4}" stop-color="${color}"/>`).join('')}</linearGradient>`).join('')
  function box(x,y,w,h,wrap,bow,flip=1){
    const ribbon='url(#'+bow+')'
    const loop=sign=>`<g transform="scale(${sign} 1)">
      <path d="M0 0Q32 -37 36 -14Q37 0 0 2Z" fill="${ribbon}"/>
      <path d="M4 0Q32 -22 32 -11Q30 -4 4 0" fill="#390300" opacity=".42"/>
      <path d="M0 1C14 11 9 29 27 34L15 32L11 39Q5 11 0 5" fill="${ribbon}"/>
    </g>`
    return `<g transform="translate(${x} ${y}) scale(${flip*w/100} ${h/80}) translate(-50 0)">
      <path d="M0 8L21 0H100V72L79 80H0Z" fill="url(#${wrap})"/>
      <path d="M79 8L100 0V72L79 80Z" fill="#260005" opacity=".34"/>
      <path d="M0 8L21 0H100L79 8Z" fill="#fff9d5" opacity=".48"/>
      <path d="M0 39H79L100 31V44L79 52H0Z" fill="${ribbon}"/>
      <path d="M32 80V8L53 0H69L48 8V80Z" fill="${ribbon}"/>
      <path d="M0 20H79L100 12" stroke="#380810" opacity=".32" fill="none" stroke-width="2"/>
      <path fill="#f5fbff" d="M-2 9Q7 -1 21 0Q29 -6 43 -3Q57 -6 63 -2Q96 -6 101 1L80 11Q73 10 68 16Q64 20 61 11Q50 14 44 10Q19 8 12 13Q-2 16 -2 9"/>
      <g transform="translate(40 43) scale(.87)">${loop(1)}${loop(-1)}
      <rect x="-7" y="-6" width="14" height="14" rx="5" fill="${ribbon}"/></g>
    </g>`
  }
  $('#gift svg').innerHTML=`<defs>${gradients}</defs>
    <ellipse cx="210" cy="112" rx="208" ry="20" fill="#e3f4ff"/>
    ${box(66,50,94,62,'red','pearl')}
    ${box(347,44,94,62,'gold','pearl',-1)}
    ${box(202,38,104,65,'red','gold')}
    ${box(127,19,84,60,'pearl','gold')}
    ${box(294,11,87,70,'red','gold',-1)}
    ${box(97,66,75,54,'gold','red')}
    ${box(302,69,95,54,'red','pearl',-1)}
    ${box(197,61,117,67,'pearl','red')}
    <path fill="#f4fbff" d="M6 113Q25 99 51 108T111 118Q131 109 150 123T214 127Q270 112 287 119Q308 106 346 111T411 113Q389 135 209 135T6 113"/>`
}

function decorateLetter(){
  for(const side of document.querySelectorAll('.bouquet')){
    const photos=side.classList.contains('right')?[5,4]:[1,3]
    for(const id of photos){
      const print=document.createElement('div')
      print.className='print rose-'+id
      print.innerHTML=`<img src="images/roses/${id}.png" alt="" decoding="async">`
      side.append(print)
    }
  }
  for(let i=0;i<28;i++){
    const flake=document.createElement('span')
    const size=9+Math.random()*19
    flake.style.cssText=`left:${Math.random()*100}%;width:${size}px;--drift:${Math.random()*36-18}vw;--speed:${4+Math.random()*5}s;--wait:${.45+Math.random()*5}s;--spin:${Math.random()*600+240}deg`
    $('#falling').append(flake)
  }
}
let photo=0, mode=1, timer, toast
const invite=$('#invite')
let lastPhoto=false
function backgroundMode(){return scene.open?2:1}
function setBackground(key){
  scene.open=key===2
}
let photos=config.photos.slice(0,10).map(name=>'images/'+encodeURIComponent(name))
const upcoming=new Image()
upcoming.decoding='async'
function preparePhoto(){
  if(photos.length)upcoming.src=photos[photo%photos.length]
}
preparePhoto()
const picker=$('input[type=file]')
picker.onchange=()=>{
  const files=Array.from(picker.files)
  if(!files.length)return
  if(files.length>10){
    $('#album').textContent='Bạn đã chọn hơn 10 ảnh. Vui lòng chọn lại.'
    picker.value=''
    return
  }
  lastPhoto=false
  if(mode===3)act(backgroundMode())
  for(const src of photos)if(src.startsWith('blob:'))URL.revokeObjectURL(src)
  photos=files.map(file=>URL.createObjectURL(file))
  photo=0
  preparePhoto()
  $('#album').textContent='Đã chọn '+photos.length+' ảnh. Đóng hướng dẫn để bắt đầu.'
}
function showPhoto(){
  lastPhoto=false
  const img=$('figure img')
  if(!photos.length){
    img.onerror=null
    img.src='images/demo.jpg'
    $('figcaption').textContent='Ảnh mẫu · Nhấn ? để chọn ảnh'
    return
  }
  const index=photo%photos.length
  const src=photos[index]
  photo=(index+1)%photos.length
  lastPhoto=index===photos.length-1
  img.onerror=()=>{
    if(photos[index]!==src)return
    photos.splice(index,1)
    photo=index
    if(mode===3)showPhoto()
  }
  img.onload=preparePhoto
  img.alt='Kỷ niệm '+(index+1)+' trên '+photos.length
  img.src=src
  $('figcaption').textContent='♡  '+(index+1)+' / '+photos.length
  if(lastPhoto)$('figcaption').textContent+='  ·  Xem xong ›'
}
function notify(text){
  clearTimeout(toast)
  $('output').textContent=text
  toast=setTimeout(()=>$('output').textContent='',3600)
}
const buttons=['Cây thông','Bung hạt','Kỷ niệm'].map((label,i)=>{
  const key=i+1
  const btn=document.createElement('button')
  const icon=['tree-pine','sparkles','images'][i]
  btn.innerHTML='<i style="--icon:url(node_modules/lucide-static/icons/'+icon+'.svg)"></i>'+label
  btn.title=label+' ('+key+')'
  btn.onclick=()=>act(key)
  $('nav').append(btn)
  return btn
})
function fitLetter(){
  const p=$('article p')
  const heading=$('article h2')
  heading.style.marginTop='0'
  const text=p.textContent,scroll=p.scrollTop
  p.textContent=config.letter
  const min=innerWidth<600?15:16
  for(let size=innerWidth<600?17:20;size>=min;size-=.5){
    p.style.fontSize=size+'px'
    if(p.scrollHeight<=p.clientHeight+1)break
  }
  // Reserve room for the whole message before the typing animation starts.
  const paper=p.parentElement
  const free=paper.clientHeight-parseFloat(getComputedStyle(paper).paddingBottom)-p.offsetTop-p.scrollHeight
  heading.style.marginTop=Math.max(0,free*.43)+'px'
  p.textContent=text
  p.scrollTop=scroll
}
function revealLetter(){
  const p=$('article p')
  p.textContent=''
  fitLetter()
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){
    p.textContent=config.letter
    return
  }
  const start=performance.now()+2440
  const length=config.letter.length
  const pace=Math.min(24,10500/length)
  timer=setInterval(()=>{
    const i=Math.max(0,Math.floor((performance.now()-start)/pace))
    const follow=p.scrollHeight-p.clientHeight-p.scrollTop<4
    p.textContent=config.letter.slice(0,i)
    if(follow)p.scrollTop=p.scrollHeight
    if(i>=length)clearInterval(timer)
  },32)
}
addEventListener('resize',()=>{if(mode===5)fitLetter()})
function act(key){
  const finished=mode===3&&lastPhoto&&key!==5
  if(finished){
    lastPhoto=false
    key=1
  }
  if(key===mode && key===5)key=backgroundMode()
  mode=key
  clearInterval(timer)
  if(key<3)setBackground(key)
  document.body.classList.toggle('photo',key===3)
  document.body.classList.toggle('letter',key===5)
  $('#gift').hidden=scene.open||key===3||key===5
  if(key===3)showPhoto()
  if(key===5){
    revealLetter()
  }
  buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(key===i+1)))
  if(finished)invite.showModal()
}
act(1)
function acceptLetter(){
  invite.close()
  act(5)
}
$('#accept').onclick=acceptLetter
$('#later').onclick=()=>invite.close()
$('#gift').onclick=()=>act(5)
$('#dismiss').onclick=()=>act(backgroundMode())
for(const el of ['figure','#shade'])$(el).onclick=()=>act(backgroundMode())
$('#guide').onclick=()=>$('dialog').showModal()
$('#close').onclick=()=>$('dialog').close()
$('#full').onclick=async()=>{
  try{await (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())}
  catch{notify('Trình duyệt chưa hỗ trợ toàn màn hình')}
}
addEventListener('keydown',e=>{
  if(invite.open)return
  if(e.repeat||$('dialog').open||e.ctrlKey||e.altKey||e.metaKey)return
  if(/^[1235]$/.test(e.key))act(+e.key)
  if(e.key==='Escape')act(1)
})
const canvas=$('#scene')
canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
canvas.onpointermove=e=>{
  if(canvas.hasPointerCapture(e.pointerId)){
    scene.yaw+=e.movementX*.009
    scene.pitch+=e.movementY*.007
  }
}
setupCamera($('#cam'),$('video'),notify,gesture=>{
  if(invite.open){
    if(gesture===7)acceptLetter()
    return
  }
  if(gesture===7)return
  if($('dialog').open||mode===5)return
  if(gesture===0){
    if(mode===3)act(backgroundMode())
  }else if(mode===3){
    if([1,2].includes(gesture))setBackground(gesture)
  }else act(gesture)
},(dx,dy)=>{
  if(scene.open){scene.yaw+=dx*5;scene.pitch+=dy*4}
})
