const $ = selector => document.querySelector(selector)
const services = [
  ['Бронирование','кузова',null,5,'Защитная плёнка помогает уберечь лак от сколов и царапин. Для расчёта укажите модель автомобиля и детали, которые хотите защитить.'],
  ['Полировка','кузова',10000,2,'Убираем мелкие царапины и потёртости, возвращаем блеск лаку. Степень полировки зависит от состояния кузова.'],
  ['Химчистка','салона',5000,3,'Чистка поверхностей салона от загрязнений. Укажите, нужна ли обработка всего салона или отдельных элементов.'],
  ['Детейлинг','экстерьера',3500,0,'Глубокая очистка кузова, полировка и защита покрытия. Перед записью уточните, какие работы нужны вашему автомобилю.'],
  ['Детейлинг','интерьера',3500,1,'Очистка и восстановление кожи, пластика и текстиля в салоне. Уточните, какие поверхности требуют особого внимания.'],
  ['Тонирование','стёкол',1800,4,'Для расчёта укажите модель автомобиля и какие стёкла хотите затонировать.'],
  ['Керамическое','покрытие',9900,6,'Защитное покрытие для кузова. Спросите мастера, потребуется ли предварительная полировка.'],
  ['Детейлинг','двигателя',3000,7,'Мойка подкапотного пространства. Перед записью уточните у мастера, как подготовить автомобиль.'],
  ['Покраска','кожи',1000,8,'Восстановление цвета кожаных элементов салона. К сообщению можно приложить фотографию повреждения.'],
  ['Удаление','вмятин',1500,9,'Выправление вмятин без покраски. Приложите фото детали с нескольких ракурсов, чтобы мастер оценил повреждение.']
]
const money = n => n===null?'По запросу':'от '+n.toLocaleString('ru-RU')+' ₽'
const header = $('header'), menu = $('#menu'), select = $('#service'), dlg = $('dialog')
function navigation(open){
  header.classList.toggle('open',open)
  menu.setAttribute('aria-expanded',open)
}
menu.onclick=()=>navigation(!header.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))navigation(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){navigation(false);menu.focus()}})
function setPhoto(el,i){
  const n=i<6?3:2,j=i<6?i:i-6
  el.classList.toggle('alt',i>=6)
  el.style.setProperty('--pos',((j%n)*99.2/(n-1)+.4)+'% '+(j>=n?99.5:.5)+'%')
}
const reveal = new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries)if(isIntersecting){
    target.classList.add('enter')
    reveal.unobserve(target)
  }
},{rootMargin:'0px 0px -4% 0px'})
document.querySelectorAll('.heading,.split,figure,.compare,.promo').forEach(el=>reveal.observe(el))
services.forEach(([first,second,cost,i,desc],index)=>{
  const name = first+' '+second
  const card=document.createElement('button')
  card.className='card'
  card.hidden=index>=4
  card.setAttribute('aria-haspopup','dialog')
  card.append($('#serviceCard').content.cloneNode(true))
  card.querySelector('strong span').textContent=first
  card.querySelector('strong').append(second)
  card.querySelector('.cost').prepend(money(cost))
  setPhoto(card.firstElementChild,i)
  $('#cards').append(card)
  reveal.observe(card)
  select.add(new Option(name,name))
  card.onclick=()=>{
    setPhoto(dlg.querySelector('.photo'),i)
    $('#detail').textContent=name
    $('.desc p').textContent=desc
    $('.desc strong').textContent=money(cost)
    $('.desc a').onclick=()=>{select.value=name;changeService();dlg.close()}
    dlg.showModal()
  }
})
$('#filmQuote').onclick=()=>{
  select.value='Бронирование кузова'
  changeService()
}
$('#angle').onclick=function(){
  const wide=$('#lampsWide'),detail=$('#lampsDetail')
  wide.hidden=!wide.hidden
  detail.hidden=!wide.hidden
  this.textContent=wide.hidden?'Общий план':'Крупный план'
}
const track=$('#examples'), controls=$('.gallery-controls')
const works=Array.from(track.children)
let slides=works.filter(item=>!item.hidden)
if(slides.length>1){
  const [prev,next]=controls.querySelectorAll('button')
  const counter=controls.querySelector('span')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const compact=matchMedia('(max-width:960px)')
  function current(){
    const step=slides[1].offsetLeft-slides[0].offsetLeft
    return Math.min(slides.length-1,Math.max(0,Math.round(track.scrollLeft/step)))
  }
  function updateGallery(){
    const index=current()
    const label=(index+1)+' из '+slides.length
    if(counter.textContent!==label){
      counter.textContent=label
      prev.disabled=index===0
      next.disabled=index===slides.length-1
    }
  }
  function moveTo(index){
    const slide=slides[index]
    if(slide)track.scrollTo({left:slide.offsetLeft-slides[0].offsetLeft,behavior:reduced.matches?'instant':'smooth'})
  }
  prev.onclick=()=>moveTo(current()-1)
  next.onclick=()=>moveTo(current()+1)
  track.addEventListener('keydown',e=>{
    if(!compact.matches||!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    moveTo(current()+(e.key==='ArrowLeft'?-1:1))
  })
  track.addEventListener('scroll',updateGallery,{passive:true})
  function galleryMode(){
    controls.hidden=!compact.matches
    track.tabIndex=compact.matches?0:-1
    updateGallery()
  }
  const filters=document.querySelectorAll('.work-filter button')
  filters.forEach((button,i)=>button.onclick=()=>{
    filters.forEach(item=>item.setAttribute('aria-pressed',String(item===button)))
    works.forEach(item=>item.hidden=item.dataset.group!==String(i))
    slides=works.filter(item=>!item.hidden)
    track.scrollTo({left:0,behavior:'instant'})
    track.setAttribute('aria-label',button.textContent)
    galleryMode()
  })
  compact.addEventListener('change',galleryMode)
  galleryMode()
}
$('.close').onclick=()=>dlg.close()
dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
$('#more').onclick=function(){
  const expand=this.getAttribute('aria-expanded')!=='true'
  this.setAttribute('aria-expanded',expand)
  this.firstChild.nodeValue=expand?'Свернуть':'Все услуги (10)'
  const cards=document.querySelectorAll('.card')
  cards.forEach((card,i)=>card.hidden=i>=4&&!expand)
  const destination=expand?cards[4]:$('#services')
  if(expand) destination.focus({preventScroll:true})
  destination.scrollIntoView({block:'start'})
}
const msg=$('#msg'),feedback=$('.feedback')
let intro=''
function changeService(){
 const next=select.value?'Здравствуйте! Хочу записаться на услугу «'+select.value+'».':'Здравствуйте! Помогите, пожалуйста, подобрать услугу.'
 const rest=intro&&msg.value.startsWith(intro)?msg.value.slice(intro.length).trim():msg.value.trim()
 msg.value=next+'\n\n'+(rest||'Подскажите стоимость и ближайшее свободное время.')
 intro=next
 feedback.textContent=''
}
select.onchange=changeService
msg.oninput=()=>feedback.textContent=''
changeService()
$('#order').onsubmit=async e=>{
 e.preventDefault()
 const text=msg.value.trim()
 if(!text){msg.focus();feedback.textContent='Введите текст сообщения.';return}
 let ok=false
 try{await navigator.clipboard.writeText(text);ok=true}
 catch{msg.focus();msg.select();try{ok=document.execCommand('copy')}catch{}}
 if(!ok){feedback.textContent='Скопируйте текст вручную и нажмите «Открыть чат».';return}
 feedback.textContent='Текст скопирован. Вставьте его в чат и отправьте.'
 window.location.assign('https://vk.me/arsenij.klyukin')
}
const legal=$('#legal'),article=legal.querySelector('article')
document.querySelectorAll('button[data-doc]').forEach(btn=>{
  btn.onclick=()=>{
    article.replaceChildren(document.getElementById(btn.dataset.doc).content.cloneNode(true))
    article.querySelector('h3').id='docTitle'
    article.querySelector('[data-operator]')?.replaceWith($('#operator').content.cloneNode(true))
    legal.showModal()
    legal.scrollTop=0
  }
})
legal.querySelector('button').onclick=()=>legal.close()
legal.onclick=e=>{if(e.target===legal)legal.close()}
function syncHeader(){
  header.classList.toggle('solid',window.scrollY>28)
}
addEventListener('scroll',syncHeader,{passive:true})
syncHeader()
