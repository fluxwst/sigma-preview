const $ = selector => document.querySelector(selector)
const services = [
  ['Детейлинг','экстерьера',3500,0,'Глубокая очистка кузова, полировка и защита покрытия. Перед записью уточните, какие работы нужны вашему автомобилю.'],
  ['Детейлинг','интерьера',3500,1,'Очистка и восстановление кожи, пластика и текстиля в салоне. Уточните, какие поверхности требуют особого внимания.'],
  ['Полировка','кузова',10000,2,'Убираем мелкие царапины и потёртости, возвращаем блеск лаку. Степень полировки зависит от состояния кузова.'],
  ['Химчистка','салона',5000,3,'Чистка поверхностей салона от загрязнений. Укажите, нужна ли обработка всего салона или отдельных элементов.'],
  ['Тонирование','стёкол',1800,4,'Для расчёта укажите модель автомобиля и какие стёкла хотите затонировать.'],
  ['Оклейка','автомобиля',3000,5,'Плёнка для отдельных деталей или всего кузова. Укажите, какие зоны хотите защитить.'],
  ['Керамическое','покрытие',9900,6,'Защитное покрытие для кузова. Спросите мастера, потребуется ли предварительная полировка.'],
  ['Детейлинг','двигателя',3000,7,'Мойка подкапотного пространства. Перед записью уточните у мастера, как подготовить автомобиль.'],
  ['Покраска','кожи',1000,8,'Восстановление цвета кожаных элементов салона. К сообщению можно приложить фотографию повреждения.'],
  ['Удаление','вмятин',1500,9,'Выправление вмятин без покраски. Приложите фото детали с нескольких ракурсов, чтобы мастер оценил повреждение.']
]
const money = n => 'от '+n.toLocaleString('ru-RU')+' ₽'
const motion = matchMedia('(prefers-reduced-motion: reduce)')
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
  card.innerHTML='<span class="photo"></span><strong><span>'+first+'</span>'+second+'</strong><span class="cost">'+money(cost)+'<span class="round"><svg><use href="#arrow"/></svg></span></span>'
  setPhoto(card.firstElementChild,i)
  $('#cards').append(card)
  reveal.observe(card)
  select.add(new Option(name+' — '+money(cost),name))
  card.onclick=()=>{
    setPhoto(dlg.querySelector('.photo'),i)
    $('#detail').textContent=name
    $('.desc p').textContent=desc
    $('.desc strong').textContent=money(cost)
    $('.desc a').onclick=()=>{select.value=name;compose();dlg.close()}
    dlg.showModal()
  }
})
$('.close').onclick=()=>dlg.close()
dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
$('#more').onclick=function(){
  const expand=this.getAttribute('aria-expanded')!=='true'
  this.setAttribute('aria-expanded',expand)
  this.firstChild.nodeValue=expand?'Свернуть':'Все услуги (10)'
  const cards=document.querySelectorAll('.card')
  cards.forEach((card,i)=>card.hidden=i>=4&&!expand)
  const destination=expand?cards[4]:$('#services')
  destination.scrollIntoView({block:'start'})
}
function compose(){
  const car=$('#car').value.trim()
  $('#msg').value='Здравствуйте! '+(select.value?'Хочу записаться на услугу «'+select.value+'».':'Помогите подобрать услугу.')+(car?' Автомобиль — '+car+'.':'')+' Подскажите, пожалуйста, стоимость и ближайшее свободное время.'
  $('.feedback').textContent=''
}
compose()
$('#order').oninput=compose
$('#order').onsubmit=e=>e.preventDefault()
$('#copy').onclick=async()=>{
  const msg=$('#msg')
  let ok=false
  try{await navigator.clipboard.writeText(msg.value);ok=true}
  catch{msg.focus();msg.select();try{ok=document.execCommand('copy')}catch{}}
  $('.feedback').textContent=ok?'Скопировано. Вставьте текст в диалог с группой VK.':'Выделите и скопируйте текст вручную.'
}
$('#map').onclick=function(){
  const frame=document.createElement('iframe')
  frame.title='Sigma Detailing на Яндекс Картах'
  frame.src='https://yandex.ru/map-widget/v1/org/sigma_detailing/207083487416/?z=16'
  frame.referrerPolicy='no-referrer'
  $('#mapIntro').hidden=true
  $('.map').prepend(frame)
  $('.unload').hidden=false
  $('.unload').focus({preventScroll:true})
}
$('.unload').onclick=()=>{
  $('.map iframe')?.remove()
  $('.unload').hidden=true
  $('#mapIntro').hidden=false
  $('#map').focus({preventScroll:true})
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
const scene=$('.motion'),glow=$('.glow'),hero=$('.hero')
let raf=0, x=0,y=0,tx=0,ty=0,zoom=1
function paint(){
  raf=0
  const top=window.scrollY
  header.classList.toggle('solid',top>28)
  if(motion.matches||top>hero.offsetHeight){scene.style.removeProperty('--zoom');glow.style.opacity=0;return}
  const target=1+Math.min(.063,top*.0001)
  zoom+=(target-zoom)*.18
  x+=(tx-x)*.1;y+=(ty-y)*.1
  scene.style.setProperty('--zoom',zoom)
  glow.style.transform='translate3d('+x+'px,'+y+'px,0)'
  if(Math.abs(tx-x)+Math.abs(ty-y)>0.4||Math.abs(target-zoom)>.0001)requestPaint()
}
function requestPaint(){if(!raf)raf=requestAnimationFrame(paint)}
hero.onpointermove=e=>{
  if(e.pointerType!=='mouse'||motion.matches)return
  tx=(e.clientX/innerWidth-.5)*innerWidth*.68+innerWidth*.16
  ty=(e.clientY+scrollY-hero.offsetHeight/2)*.6
  glow.style.opacity=.7
  requestPaint()
}
hero.onpointerleave=()=>glow.style.opacity=0
addEventListener('scroll',requestPaint,{passive:true})
motion.onchange=requestPaint
paint()
