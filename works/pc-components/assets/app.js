/* ПК и его комплектующие — содержательные данные подключаются к разметке.
   GSAP ScrollTrigger отвечает за прогресс объяснений, Lenis — за плавный скролл. */
'use strict';
const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
const iconSet = [
  '<rect x="130" y="150" width="131" height="131" rx="10" fill="#192622" stroke="#e1bf7b" stroke-width="3"/><rect x="153" y="173" width="85" height="85" rx="8" fill="url(#metal)" stroke="#e7deb8" stroke-width="2"/><path d="M162 150V119h50m-25 0v-13m-52 13h-31m173 62h44v59h-82m-33 2v44h104v-43" fill="none" stroke="#82b89e" stroke-width="4"/><path d="M139 299v-20m18 20v-20m18 20v-20m18 20v-20m18 20v-20m18 20v-20m18 20v-20" stroke="#c6a065" stroke-width="3"/><text x="196" y="225" fill="#28463b" text-anchor="middle" font-size="23" font-family="Consolas,monospace" font-weight="bold">CPU</text>',
  '<rect x="100" y="133" width="190" height="175" rx="12" fill="#19382e" stroke="#68a38a" stroke-width="3"/><g stroke="#68a38a" fill="none" stroke-width="3"><path d="M119 170h60l23 23h40l19 19m-155-22h90l25 25m-113 35h76l26 26h42m-149-13h54m21-73h40m-99-96v40m62-40v20m-45 23v-23"/></g><rect x="165" y="177" width="65" height="68" rx="5" fill="#283b32" stroke="#c7ba8d" stroke-width="2"/><text x="197" y="219" fill="#f2dd9b" text-anchor="middle" font-size="17" font-family="Consolas,monospace">MB</text><g fill="#ebca73"><circle cx="114" cy="145" r="3"/><circle cx="272" cy="148" r="3"/><circle cx="264" cy="297" r="3"/><circle cx="118" cy="294" r="3"/></g>',
  '<rect x="103" y="106" width="43" height="214" rx="6" fill="#214b3d" stroke="#b7c9a8" stroke-width="3"/><rect x="165" y="106" width="43" height="214" rx="6" fill="#214b3d" stroke="#b7c9a8" stroke-width="3"/><rect x="227" y="106" width="43" height="214" rx="6" fill="#214b3d" stroke="#b7c9a8" stroke-width="3"/><rect x="287" y="106" width="43" height="214" rx="6" fill="#214b3d" stroke="#88b9a2" stroke-width="3"/><g fill="#4f7563"><rect x="110" y="117" width="29" height="83" rx="3"/><rect x="172" y="117" width="29" height="83" rx="3"/><rect x="234" y="117" width="29" height="83" rx="3"/><rect x="294" y="117" width="29" height="83" rx="3"/></g><path d="M110 219h29m33 0h29m33 0h29m33 0h29M110 236h29m33 0h29m33 0h29m33 0h29M110 253h29m33 0h29m33 0h29m33 0h29M110 270h29m33 0h29m33 0h29m33 0h29M110 290h29m33 0h29m33 0h29m33 0h29" stroke="#d1b872" stroke-width="5" stroke-dasharray="4 4"/><g><circle cx="126" cy="135" r="3" fill="#aab8a3"/><circle cx="188" cy="135" r="3" fill="#aab8a3"/><circle cx="250" cy="135" r="3" fill="#aab8a3"/><circle cx="310" cy="135" r="3" fill="#aab8a3"/></g><text x="337" y="290" fill="#d1bb7a" font-size="16" font-family="Consolas,monospace">ОЗУ</text>',
  '<path d="M96 138H467V297H96L74 277V161Z" fill="#294b43" stroke="#839d8f" stroke-width="3"/><path d="M97 154H458V279H97L83 267V168Z" fill="#19362f" stroke="#668b7a" stroke-width="2"/><g transform="translate(224 216)" stroke="#c2ac7d" stroke-width="3" fill="#102721"><circle r="69"/><path d="M-64 0H64M0-64V64M-46-44L46 44M-45 45L45-45M-22-52L22 52M-24 51L24-51" fill="none" opacity=".5"/></g><circle cx="224" cy="216" r="40" fill="#254a41" stroke="#ecdcab" stroke-width="3"/><path d="M207 209c4-17 22-21 31-10 14 2 17 15 12 24-3 12-14 16-26 12-15 3-23-10-17-26Z" fill="#d0bb86"/><path d="M72 173h16m19 0h58m38 0h86m38 0h135" stroke="#a4b899" stroke-width="2" stroke-dasharray="3 6"/><rect x="50" y="238" width="23" height="35" rx="3" fill="#a7ad88" stroke="#e8d392" stroke-width="2"/><text x="321" y="264" fill="#a1c6b3" font-size="14" font-family="Consolas,monospace">GPU</text>',
  '<rect x="98" y="151" width="211" height="139" rx="8" fill="#284a41" stroke="#a2b8a4" stroke-width="3"/><rect x="107" y="159" width="192" height="107" rx="6" fill="url(#metal)" stroke="#e2d4a2" stroke-width="2"/><g transform="translate(202 212)" stroke="#355a4c" stroke-width="3" fill="#1f4137"><circle r="43"/><circle r="34" fill="none" opacity=".8"/><path d="M-28-30L28 30M-36-13L37 13M-13-37L13 37"/></g><circle r="13" fill="#bfc5a8" stroke="#6d9080"/><g stroke="#5b7c67" stroke-width="3" fill="#c1bc8c"><rect x="91" y="157" width="8" height="17"/><rect x="91" y="257" width="8" height="17"/></g><text x="105" y="186" fill="#274839" font-family="Consolas,monospace" font-size="11">STORAGE</text><path d="M306 241H453v-48h-37" fill="none" stroke="#95bfa6" stroke-width="3"/><path d="M319 232h66m-110 71h81" stroke="#89a18b" stroke-width="2"/>',
  '<rect x="112" y="116" width="188" height="153" rx="8" fill="#24413a" stroke="#9ab6a2" stroke-width="3"/><rect x="130" y="131" width="152" height="105" rx="3" fill="#162b25" stroke="#638776" stroke-width="2"/><text x="206" y="170" text-anchor="middle" fill="#ebd39b" font-size="27" font-weight="bold" font-family="Consolas,monospace">AC</text><path d="M168 177h77" stroke="#e8c282" stroke-width="2"/><text x="206" y="213" text-anchor="middle" fill="#b6d5bc" font-size="21" font-family="Consolas,monospace">→ DC</text><g fill="none" stroke-linecap="round"><path d="M150 286V257m0 0h9m-3 10V254m6 13h15" stroke="#e6bb6e" stroke-width="3"/><path d="M315 191h51q24 0 24 22m-24 35h-65m-57 36v-25h-42" stroke="#83bca1" stroke-width="3"/></g><path d="M401 190v9m0 32v9m-101-20h12m-16 26v10" stroke="#7b9b8b" stroke-width="1.5"/><path d="M357 166v60m0-23h-30" stroke="#527c6a" stroke-width="2"/><circle cx="327" cy="203" r="3" fill="#edbd78"/><text x="105" y="300" fill="#8bb8a0" font-family="Consolas,monospace" font-size="12">PSU</text>',
];
const parts = JSON.parse($('#project-data').textContent).facts;
$('#parts-content').innerHTML = parts.map((p,i) => `<article class="part${i===0?' active':''}" data-part="${i}"><button type="button" id="part-heading-${i}" aria-controls="part-body-${i}" aria-expanded="${i===0}"><span class="index">${p.n}</span><span class="part-title"><h3>${p.title}</h3><span class="part-sub">${p.sub}</span></span><span class="toggle-sign" aria-hidden="true">+</span></button><div class="part-body" id="part-body-${i}" aria-labelledby="part-heading-${i}"><div><p>${p.text}</p><small>→ ${p.note}</small></div></div></article>`).join('');
$('#part-layers').innerHTML = `<svg viewBox="0 0 400 365" role="img" aria-label="${parts[0].title}"><defs><linearGradient id="metal" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#55665f"/><stop offset=".36" stop-color="#c5cbb7"/><stop offset=".53" stop-color="#91a38e"/><stop offset="1" stop-color="#496358"/></linearGradient><pattern id="pc-grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0v22" fill="none" stroke="#88b3a1" stroke-width=".55" opacity=".15"/></pattern></defs><rect x="13" y="8" width="374" height="349" rx="19" fill="url(#pc-grid)"/><g stroke="#afc7b4" stroke-width=".7" opacity=".45"><path d="M20 37h22m-16-4v8m331 33h17m-8-5v10m-341 207h18m-9-4v8m295 42h27m-14-5v10"/></g>${parts.map((p,i)=>`<g class="${i===0?'current-layer':'inactive-layer'}" data-layer="${i}">${iconSet[i]}<path class="signal-line" d="M332 348H82V310" fill="none" stroke="#f0906a" stroke-width="2" stroke-dasharray="1 7" stroke-linecap="round"/></g>`).join('')}</svg>`;
let currentPart = 0;
function selectPart(index, open=true, load=false){
  const was = currentPart; currentPart=index;
  document.dispatchEvent(new CustomEvent('pc:part',{detail:{index,open,load,was}}));
  $$('.part').forEach((el,i)=>{
    const on=i===index&&open;
    el.classList.toggle('active',on);
    $('button',el).setAttribute('aria-expanded',on);
  });
  $$('[data-layer]').forEach((el,i)=>{el.classList.toggle('current-layer',i===index);el.classList.toggle('inactive-layer',i!==index);});
  $('#part-current').textContent=parts[index].n;
  $('[data-rail]').style.transform=`translateY(${index*100}%)`;
  if(load) return;
  if(was!==index && motion){
    gsap.fromTo(`[data-layer="${index}"]`,{opacity:.2,scale:.94,svgnames:false},{opacity:1,scale:1,duration:.47,ease:'power2.out',svgOrigin:'200 270'});
    gsap.fromTo('#part-current',{y:-5,opacity:.4},{y:0,opacity:1,duration:.3});
  }
}
$$('.part button').forEach((btn,i)=>btn.addEventListener('click',()=>{userPicking=true;selectPart(i,!btn.closest('.part').classList.contains('active'));if(motion&&window.gsap)gsap.fromTo(btn.querySelector('.index'),{x:4},{x:0,duration:.25,ease:'power2.out',clearProps:'transform'});}));
let userPicking=false;
document.addEventListener('pc:part',e=>{if(e.detail.load&&userPicking)userPicking=false;});

// Every point is authored independently of the presenter animation.
const tasksData={
 study:{name:'учёба',title:'Чёткий фокус для учёбы.',lead:'Текстовым документам и сайтам достаточно скромного объёма памяти и быстрого SSD. Умеренный процессор тоже справится с учебными задачами.',note:'Проверьте слот и тип RAM: они должны быть в списке совместимости материнской платы.',check:'Слот и тип RAM есть в списке совместимости материнской платы.',profile:[62,40,52,68,39],
  req:[['Процессор','Подходящий для документов, браузера и видеозвонков'],['Память','Достаточный объём для открытых вкладок и приложений'],['Хранение','SSD ускоряет запуск системы и открытие файлов']]},
 create:{name:'творчество',title:'Больше памяти для проектов.',lead:'Для монтажа, обработки фотографий и 3D важны объём ОЗУ, скорость накопителя и подходящий ускоритель. Требования зависят от программы и размера проекта.',note:'Проверьте, какие графические ускорители поддерживает выбранное программное обеспечение.',check:'Накопитель и ОЗУ рассчитаны на рабочие файлы и кэш выбранной программы.',profile:[64,81,86,68,62],
  req:[['Процессор','Подходит для многопоточных вычислений вашего ПО'],['Память','Хватает для проекта и одновременных приложений'],['Графика','Модель входит в список поддержки программы']]},
 game:{name:'игры',title:'Сначала кадр, затем цифры.',lead:'Для игр важны графика, процессор и скорость накопителя, но их вклад зависит от игры, настроек и разрешения монитора. Одной видеокартой выбор не ограничивается.',note:'Проверьте место карты в корпусе, мощность блока питания и нужные кабели.',check:'Блок питания и корпус соответствуют требованиям выбранной видеокарты.',profile:[62,91,72,71,74],
  req:[['Графика','Подходит для нужного разрешения и игр'],['Процессор','Не сдерживает выбранную графическую карту'],['Питание','Подходящий блок питания и разъёмы']]}
};
const profilePoints=[[194,28],[341,124],[285,295],[103,295],[47,124]];
function setTask(key){
  const d=tasksData[key];
  $$('.task').forEach(btn=>{const on=btn.dataset.task===key;btn.classList.toggle('active',on);btn.setAttribute('aria-pressed',on);});
  for(const [id,text] of [['compat-lead',d.lead],['compat-task-title',d.title],['compat-note',d.note],['compat-check',d.check]]) $('#'+id).textContent=text;
  $('#compat-requirements').innerHTML=d.req.map(r=>`<div class="requirement"><span>${r[0].toLowerCase()}</span><strong>${r[1]}</strong></div>`).join('');
  const center=[194,161], p=d.profile.map((val,i)=>[center[0]+(profilePoints[i][0]-center[0])*val/100,center[1]+(profilePoints[i][1]-center[1])*val/100]);
  const str='M'+p.map(x=>x.join(' ')).join(' L')+' Z';
  $('#radar-shape').setAttribute('d',str);
  $$('.radar-point').forEach((el,i)=>{el.setAttribute('cx',p[i][0]);el.setAttribute('cy',p[i][1]);});
  $('#balance-dots').innerHTML=d.profile.map((val,i)=>`<circle cx="${22+i*48}" cy="15" r="${2.8+val/35}" fill="${val>=68?'#d55b3e':'#799c88'}" opacity="${.25+val/120}"/>`).join('');
  if(motion){
    gsap.fromTo('#compat-requirements .requirement',{opacity:.25,x:9},{opacity:1,x:0,stagger:.05,duration:.3,ease:'power1.out',overwrite:true});
    gsap.fromTo('#radar-shape',{opacity:.5,scale:.92,svgOrigin:'194 161'},{opacity:1,scale:1,duration:.45,ease:'back.out(1.3)',overwrite:true});
  }
}
$$('.task').forEach(btn=>btn.addEventListener('click',()=>setTask(btn.dataset.task)));
setTask('game');setTask('study');

// Маленькие, отдельные инструкции сохраняют единую шкалу прогресса и доступность.
const asmSteps=[
 ['Разложить инструмент и защитить чувствительную технику от статики.','Обесточьте компьютер. Работайте на непроводящей поверхности; аккуратно обращайтесь с электроникой.','Инструкция платы и корпуса'],
 ['Установить процессор и куль, затем модули RAM и плату.','Процессор ставят по меткам в сокет. Наносят рекомендованный тепловой интерфейс и закрепляют подходящий кулер. Модули памяти фиксируют по инструкции платы.','CPU → сокет → охлаждение'],
 ['Соединить питание, накопители и карты расширения.','Кабели питания подключают к нужным разъёмам, не принуждая разъёмы без совпадения формы. Видеокарту устанавливают в соответствующий слот и фиксируют.','Проверьте каждый разъём'],
 ['Установить ОС и драйверы, проверить охлаждение.','Сначала убедитесь в правильности сборки. После запуска проверьте работу и температуру под нагрузкой; при сомнениях обратитесь к специалисту.','Температуры и стабильность']
];
const asmVectors=[
 '<path d="M73 160v-40m-18 40h36m24 92h165v43H155v-22m0-42v41" stroke="#6f9787" stroke-width="2" fill="none" stroke-dasharray="5 6"/><g transform="translate(219 143)"><circle r="58" fill="#17362e" stroke="#5f9e82" stroke-width="2"/><circle r="39" fill="none" stroke="#376552"/><path d="M-39 0H39M0-39V39M-28-28l56 56m-56 0l56-56" stroke="#4d836d"/><path d="M-22 0H22M0 0L-8-8m8 8L8-8" stroke="#f4c580" stroke-width="4" stroke-linecap="round"/><circle r="4" fill="#f4c580"/></g><path d="M76 203l22-12v24z" fill="#f4c580"/><g fill="#b0c9b7"><rect x="92" y="106" width="9" height="57"/><rect x="105" y="106" width="9" height="57"/><rect x="118" y="106" width="9" height="57"/></g><g transform="translate(302 210)" stroke="#e5c58a" stroke-width="2" fill="none"><path d="M0-30L-24-16H-57V16H-24L0 30Z"/><path d="M15-16Q28 0 15 16"/></g><text x="93" y="345" fill="#a7c1b0" font-size="11" font-family="Consolas,monospace">01 / ПОДГОТОВКА</text>',
 '<rect x="153" y="124" width="235" height="185" rx="9" fill="#225545" stroke="#77a58f" stroke-width="3"/><g fill="#e8bf70" stroke="#122f25" stroke-width="2"><circle cx="189" cy="156" r="4"/><circle cx="344" cy="156" r="4"/><circle cx="189" cy="280" r="4"/><circle cx="344" cy="280" r="4"/></g><rect x="212" y="153" width="115" height="125" rx="6" fill="#122e25" stroke="#7c9e87" stroke-width="2"/><rect x="230" y="171" width="79" height="86" rx="5" fill="#acc8af" stroke="#f2e2a9" stroke-width="2"/><text x="268" y="222" font-family="Consolas,monospace" text-anchor="middle" font-weight="bold" font-size="24" fill="#204a3c">ПК</text><g stroke="#d4ae6e" stroke-width="7"><path d="M267 297v38m-24-23h48"/></g><g transform="translate(268 158)" fill="none" stroke="#ff9873" stroke-width="3"><path d="M-57-18Q0-37 57-18"/><path d="M-45-33Q0-55 45-33"/></g><g transform="translate(268 77)"><path d="M-27 19L-5-13H27L5 19Z" fill="#f7d28f" stroke="#213b32" stroke-width="2"/><path d="M-18 14L-2-8h15l-16 22Z" fill="#ecd8ad"/><path d="M12-10v-13h26v31h-15" fill="none" stroke="#eec17e" stroke-width="3"/></g><g fill="#8eb8a0"><rect x="78" y="185" width="11" height="98"/><rect x="96" y="185" width="11" height="98"/><rect x="114" y="185" width="11" height="98"/></g><path d="M306 278h99m-99 6h99" stroke="#c4a976" stroke-width="3"/><text x="93" y="345" fill="#a7c1b0" font-size="11" font-family="Consolas,monospace">02 / ОСНОВА СОБРАНА</text>',
 '<rect x="125" y="94" width="264" height="211" rx="10" fill="#14352b" stroke="#668f7c" stroke-width="2"/><path d="M140 119h233m-233 162h233" stroke="#658d76" stroke-width="1" opacity=".6"/><g fill="#6e9681"><circle cx="142" cy="107" r="3"/><circle cx="154" cy="107" r="3"/><circle cx="166" cy="107" r="3"/></g><path d="M41 137h124q9 0 9 10v73q0 9 10 9h35" stroke="#e9bb76" stroke-width="5" fill="none"/><path d="M242 266V143h33m-33 15h17m-17 14h9" stroke="#d8bc89" stroke-width="4" fill="none"/><path d="M291 230h66v-51h20" stroke="#e1b36e" stroke-width="5" stroke-dasharray="3 7" fill="none"/><g transform="translate(71 128)"><rect width="99" height="114" rx="8" fill="#9aa892" stroke="#d1dabf" stroke-width="2"/><circle cx="49" cy="55" r="34" fill="#214937" stroke="#446f57"/><circle cx="49" cy="55" r="27" fill="none" stroke="#7eab8e"/><path d="M35 53h28m-14-14v28" stroke="#ecc786" stroke-width="4"/></g><g transform="translate(226 134) rotate(90)"><path d="M-32-24L-12 24H20L-2-24Z" fill="#a7b6a5" stroke="#edf0c8" stroke-width="2"/><rect x="-14" y="-7" width="28" height="15" fill="#1d3e32"/><rect x="-5" y="-3" width="10" height="6" fill="#ebcf82"/></g><g transform="translate(333 222)" fill="none" stroke="#d4bc85" stroke-width="2"><path d="M0-35H-47V35H0m4 0h20M0-27v54"/></g><rect x="22" y="54" width="68" height="45" rx="2" fill="#183a31" stroke="#dbb46f"/><text text-anchor="middle" font-family="Consolas,monospace" font-size="9" font-weight="bold" fill="#ecd098" transform="translate(56 0)"> <tspan x="0" y="73">ATX 24p</tspan><tspan x="0" y="86">EPS · SATA</tspan></text><path d="M239 135h16m-8-7v14m62 158h17m-9-7v14" stroke="#e8c479" stroke-width="2"/><text x="93" y="345" fill="#a7c1b0" font-size="11" font-family="Consolas,monospace">03 / ВСЁ ПОДКЛЮЧЕНО</text>',
 '<rect x="75" y="87" width="339" height="193" rx="8" fill="#15352e" stroke="#7c9f88" stroke-width="3"/><rect x="92" y="105" width="305" height="157" rx="3" fill="#0e2a22"/><path d="M114 182h61l27-29h63l29 29h89" fill="none" stroke="#72aa91" stroke-width="2"/><g fill="#ebcd87"><circle cx="116" cy="182" r="7"/><circle cx="206" cy="153" r="7"/><circle cx="400" cy="182" r="7"/><circle cx="311" cy="215" r="7"/></g><path d="M147 239h61l26-24h80l25 24h36" fill="none" stroke="#f19273" stroke-width="3"/><g fill="#ff9a76"><circle cx="148" cy="239" r="6"/><circle cx="311" cy="239" r="6"/><circle cx="398" cy="239" r="6"/></g><g transform="translate(241 181)"><circle r="48" fill="#214d3e" stroke="#9cc6a6" stroke-width="3"/><path d="M-35 8l17-14 17 14" stroke="#9be2ad" fill="none" stroke-width="7" stroke-linejoin="round"/><circle r="36" fill="none" stroke="#bdcc9c" stroke-dasharray="2 7" opacity=".7"/><circle cx="0" cy="-17" r="3" fill="#ebd28c"/></g><path d="M71 300h362" stroke="#517f66" stroke-width="2"/><text x="95" y="324" fill="#90b7a2" font-size="11" font-family="Consolas,monospace">BOOT  /  DRIVERS  /  THERMALS</text><g transform="translate(305 80)"><rect x="-49" y="-17" width="97" height="29" rx="3" fill="#f6d78e"/><text x="0" y="3" font-size="15" text-anchor="middle" fill="#15362b" font-weight="bold" font-family="Consolas,monospace">OK / 01</text></g>'
];
function setAssembly(i){
  $$('.assembly-rail button').forEach((el,j)=>el.setAttribute('aria-pressed',j===i));
  $('#asm-kicker').textContent=`ШАГ 0${i+1} / 04`;
  $('#asm-more').textContent=asmSteps[i][0];
  $('#asm-art').innerHTML=`<svg viewBox="0 0 460 345" aria-label="${asmSteps[i][2]}">${asmVectors[i]}</svg>`;
  if(motion) gsap.fromTo('#asm-art svg',{opacity:.25,scale:.98},{opacity:1,scale:1,duration:.34,ease:'power2.out'});
}
$$('.assembly-rail button').forEach((btn,i)=>btn.addEventListener('click',()=>setAssembly(i)));
setAssembly(0);

// Анализ фотографии: области по описанию изображения и официальным источникам.
const project = JSON.parse($('#project-data').textContent);
const hotspots=project.hotspots;
$('#practice-intro').textContent=project.practiceIntro;
$('#photo-overlay').innerHTML=hotspots.map((h,i)=>`<rect data-outline="${i}" x="${h.box[0]*14.4}" y="${h.box[1]*10.8}" width="${h.box[2]*14.4}" height="${h.box[3]*10.8}" fill="#e875520a" stroke="#ffb491" stroke-width="1.7" stroke-dasharray="8 7" vector-effect="non-scaling-stroke" opacity=".48"/>`).join('');
$('#pin-layer').innerHTML=hotspots.map((h,i)=>`<button class="pin" aria-label="Увеличить: ${h.title}" aria-pressed="false" data-pin="${i}" style="left:${h.pin[0]}%;top:${h.pin[1]}%;transform:translate(-50%,-50%)">${h.letter}</button>`).join('');
$('#photo-dots').innerHTML=hotspots.map((h,i)=>`<button type="button" aria-label="Показать ${h.title}" aria-pressed="${i===0}" data-pin="${i}">${h.letter}</button>`).join('');
$('#part-legend').innerHTML=hotspots.map((h,i)=>`<button type="button" aria-pressed="${i===0}" data-pin="${i}">${h.letter} · ${h.title}</button>`).join('');
let selectedPhoto=0;
function focusPhoto(i, animate=true){
  if(i==null){resetPhoto(animate);return;}
  selectedPhoto=i; const h=hotspots[i], [x,y,w,hh]=h.box;
  $$('.pin').forEach(btn=>{const on=+btn.dataset.pin===i;btn.setAttribute('aria-pressed',on);});
  $$('#part-legend button').forEach(btn=>btn.setAttribute('aria-pressed',+btn.dataset.pin===i));
  $$('.photo-dots button').forEach(btn=>btn.setAttribute('aria-pressed',+btn.dataset.pin===i));
  $$('[data-outline]').forEach(el=>{el.setAttribute('opacity',+el.dataset.outline===i?'1':'.29');});
  $('.photo-controls>.tiny').textContent=`0${i+1} / 0${hotspots.length}`;
  $('#hotspot-info').innerHTML=`<div><span class="hs-number">ОБЛАСТЬ ${h.letter}</span><h3>${h.title}</h3><p>${h.text}</p><p class="hs-proof">${h.proof}</p></div>`;
  // Keep label positions readable by overlaying original viewport labels instead of scaling buttons.
  const frame=$('#photo-frame');
  const box=frame.getBoundingClientRect();
  const fullW=box.width, fullH=box.height;
  const pad = parseInt(getComputedStyle(frame).width)*.025;
  const f=Math.min((box.width-pad*2)/(w*14.4),(box.height-pad*2)/(hh*10.8), h.maxZoom||5);
  const imgX=box.left+f*x*14.4, imgY=box.top+f*y*10.8;
  // Center horizontally near 50% if enough space; otherwise reveal the side of the part. Recomputed on resize.
  const tx = Math.max(Math.min(-f*14.4*x + Math.min((box.width-w*14.4*f)*.52, Math.max(0,(box.width-w*14.4*f)*.24)),0),box.width-1440*f);
  const ty = Math.max(Math.min(-f*10.8*y + Math.min((box.height-hh*10.8*f)*.5,Math.max(0,(box.height-hh*10.8*f)*.3)),0),box.height-1080*f);
  // To show the selected area nearest the viewport centre while still keeping edge coverage.
  let offsetX=box.width*.5-w*14.4*f*.5, offsetY=box.height*.5-hh*10.8*f*.5;
  const gx=Math.min(0,Math.max(box.width-1440*f,offsetX)),gy=Math.min(0,Math.max(box.height-1080*f,offsetY));
  const prop={x:gx, y:gy, scale:f};
  $$('.pin').forEach((btn,j)=>{
    const raw=hotspots[j].pin;
    const px=(raw[0]/100*1440)*f+gx-box.left, py=(raw[1]/100*1080)*f+gy-box.top;
    // Label for the selected area stays inside the viewport when zoomed.
    const target= j===i?[Math.max(20,Math.min(box.width-30,px)),Math.max(24,Math.min(box.height-27,py))]:[raw[0]/100*box.width,raw[1]/100*box.height];
    btn.dataset.x=target[0];btn.dataset.y=target[1];
    if(animate&&motion) gsap.to(btn,{left:target[0],top:target[1],duration:.6,ease:'power3.out'});
    else{btn.style.left=target[0]+'px';btn.style.top=target[1]+'px';}
  });
  if(motion) gsap.to('#photo-frame>img, #photo-overlay',{...prop,duration:animate?.69:.2,ease:'power3.out',overwrite:true,onUpdate:()=>{if($('#inspect').dataset.manual==='1')return;$('#inspect').dataset.progress=((gx*-1)/(1440*f-box.width)).toFixed(3);}});
  else {const imgs=$('#photo-frame>img'), ov=$('#photo-overlay');for(const el of [imgs,ov]){el.style.transform=`translate(${gx}px,${gy}px) scale(${f})`;}}
  if(motion) gsap.fromTo('#hotspot-info',{opacity:.3,y:9},{opacity:1,y:0,duration:.31,overwrite:true,ease:'power1.out'});
}
function resetPhoto(animate=true){
  selectedPhoto=null; $('#inspect').dataset.progress='0';
  $$('.pin').forEach(btn=>{btn.setAttribute('aria-pressed','false');if(animate&&motion)gsap.to(btn,{left:hotspots[+btn.dataset.pin].pin[0]+'%',top:hotspots[+btn.dataset.pin].pin[1]+'%',duration:.55,ease:'power3.out'});else{btn.style.left=hotspots[+btn.dataset.pin].pin[0]+'%';btn.style.top=hotspots[+btn.dataset.pin].pin[1]+'%';}});
  $$('#part-legend button').forEach(btn=>btn.setAttribute('aria-pressed','false'));
  $$('.photo-dots button').forEach(btn=>btn.setAttribute('aria-pressed','false'));
  $$('[data-outline]').forEach(el=>el.setAttribute('opacity','.48'));
  $('.photo-controls>.tiny').textContent='ОБЗОР';
  if(motion) gsap.to('#photo-frame>img, #photo-overlay',{scale:1,x:0,y:0,duration:animate?.67:.2,ease:'power3.out',overwrite:true}); else for(const el of [$('#photo-frame>img'),$('#photo-overlay')])el.style.transform='';
  $('#hotspot-info').innerHTML='<div><span class="hs-number">ОБЗОР СБОРКИ</span><h3>Сначала — общий вид.</h3><p>Посмотрите, как детали занимают место внутри корпуса, а затем выберите метку на снимке. Камеру можно приблизить к интересующей области.</p><p class="hs-proof">На этой странице фотография становится наглядной схемой. По одному снимку определяют наблюдаемые узлы, но не все технические характеристики.</p></div>';
}
$$('.pin, .photo-dots button, #part-legend button').forEach(btn=>btn.addEventListener('click',()=>{focusPhoto(+btn.dataset.pin);}));
$('#reset-zoom').addEventListener('click',()=>resetPhoto());
function pinResize(){if(selectedPhoto!==null)focusPhoto(selectedPhoto,false);}
window.addEventListener('resize',pinResize);
resetPhoto(false);
$('#observation-table').innerHTML=project.practiceRows.map((r,i)=>`<div class="obs-row"><h4><span>${String(i+1).padStart(2,'0')}</span>${r[0]}</h4><p>${r[1]}</p><p>${r[2]}</p></div>`).join('');
$('#guide-legend').innerHTML=(project.guideMarks||[]).map(g=>`<span><b>${g.n}</b> ${g.title}</span>`).join('');
$('#conclusion-lead').textContent=project.conclusion[0];
$('#conclusion-rest').innerHTML=project.conclusion.slice(1).map(p=>`<p>${p}</p>`).join('');
$('#source-list').innerHTML=project.sources.map((s,i)=>`<article class="source"><span class="source-number">${String(i+1).padStart(2,'0')}</span><div><h4>${s.title}</h4><p>${s.publisher} · ${s.used}<br><a href="${s.url}" target="_blank" rel="noopener">${s.url.replace(/^https:\/\//,'').replace(/\/$/,'')} ↗</a></p></div></article>`).join('');

// To escape the zoom, click the empty photo area, the reset button, or press Escape.
$('#photo-frame').addEventListener('click',(event)=>{if(event.target===$('#photo-frame>img'))resetPhoto();});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){closeModal();if($('#drawer').hidden===false)closeDrawer();}
  if(e.key==='ArrowRight'&&$('#inspect').dataset.progress!=='0'&&!$('#photo-frame').contains(document.activeElement))focusPhoto((selectedPhoto??0)+1>hotspots.length-1?0:(selectedPhoto??0)+1);
  if(e.key==='ArrowLeft'&&$('#inspect').dataset.progress!=='0'&&!$('#photo-frame').contains(document.activeElement))focusPhoto((selectedPhoto??0)-1<0?hotspots.length-1:(selectedPhoto-1));
});
function closeModal(){const modal=$('#guide-modal');if(modal.hidden)return;modal.hidden=true;$('#guide-enlarge').focus();}
$('#guide-enlarge').addEventListener('click',()=>{$('#guide-modal').hidden=false;$('.guide-close').focus();});
$('.guide-close').addEventListener('click',closeModal);$('#guide-modal').addEventListener('click',e=>{if(e.target.id==='guide-modal')closeModal();});

// Навигация доклада
function closeDrawer(){const d=$('#drawer');d.hidden=true;document.body.classList.remove('drawer-open');$('.menu-btn').setAttribute('aria-expanded','false');$('.menu-btn').setAttribute('aria-label','Открыть содержание');}
$('.menu-btn').addEventListener('click',()=>{const d=$('#drawer');d.hidden=false;document.body.classList.add('drawer-open');$('.menu-btn').setAttribute('aria-expanded','true');$('.drawer-close').focus();});
$('.drawer-close').addEventListener('click',closeDrawer);
$$('#drawer a').forEach(a=>a.addEventListener('click',closeDrawer));

// Motion layer. Native scroll remains authoritative. No smooth scroll when reduced.
const useLenis=motion&&typeof Lenis!=='undefined'&&window.innerWidth>790;
/* On a single static page the native scrollbar gives keyboard users and screen readers
   stable navigation anchors. Smoothing only wheel/touch input preserves this API. */
let lenis=null;
if(motion&&typeof Lenis!=='undefined'){
  lenis=new Lenis({autoRaf:false, lerp:.115, wheelMultiplier:.92, touchMultiplier:1.2, smoothWheel:true, syncTouch:false});
}
let headerTouched=false;
function headerPaint(){const y=window.scrollY||document.documentElement.scrollTop; $('[data-header]').classList.toggle('scrolled',y>24);$('[data-scroll-line]').style.transform=`scaleX(${Math.min(1,y/Math.max(1,document.documentElement.scrollHeight-innerHeight))})`;}
window.addEventListener('scroll',headerPaint,{passive:true});headerPaint();

if(motion&&window.gsap&&window.ScrollTrigger){
  gsap.registerPlugin(ScrollTrigger,SplitText,ScrollToPlugin);
  if(lenis){
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(time=>lenis.raf(time*1000));
    gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach(link=>link.addEventListener('click',event=>{
    const id=link.getAttribute('href'); if(!id||id==='#')return;
    const target=$(id);if(!target)return;event.preventDefault();
    const top=target.getBoundingClientRect().top+scrollY-(id==='#top'?0:66);
    if(lenis)lenis.scrollTo(top,{duration:1.35,easing:x=>1-Math.pow(1-x,4),force:true});
    else gsap.to(window,{scrollTo:{y:top,duration:.8,ease:'power2.inOut'},overwrite:true});
  }));
  const context=gsap.context(()=>{
    // A single, highly choreographed first screen.
    const split=new SplitText('.hero-title',{type:'lines',mask:'lines',linesClass:'title-line'});
    const tl=gsap.timeline({defaults:{ease:'power3.out'}});
    tl.from('.hero [data-enter]:not(.hero-actions)',{y:17,opacity:0,duration:.65,stagger:.1},.08)
      .from('.hero-actions',{y:17,opacity:0,duration:.65},.46)
      .from(split.lines,{yPercent:108,duration:1.05,stagger:.105},.22);
    // The board enters, then the signal travels once along its printed traces.
    tl.from('.board-shadow',{scale:.91,transformOrigin:'55% 53%',rotation:3,opacity:0,duration:1.45,ease:'power3.out'},.12)
      .from('.processor',{scale:.76,filter:'brightness(1.7)',transformOrigin:'259px 170px',duration:1.15},.72)
      .from('.memory',{scaleY:.65,opacity:.4,transformOrigin:'405px 87px',duration:.8},1.11)
      .from('.part-label',{opacity:0,x:-8,duration:.45,stagger:.18},1.0)
      .fromTo('.flow-line path',{strokeDashoffset:36},{strokeDashoffset:0,duration:.8,stagger:.15},"<");
    tl.to('[data-enter]',{y:-13,duration:.65,ease:'power2.in'},.73)
      .to('.board-art',{y:-39,rotation:2,duration:.73,ease:'power2.in'},.73);
    // Ambient data pulses, stopped for reduced-motion users.
    gsap.to('.orbit-c',{y:-11,duration:2.6,repeat:-1,yoyo:true,ease:'sine.inOut'});
    gsap.to('.orbit-a',{x:6,y:-3,duration:3.7,repeat:-1,yoyo:true,ease:'sine.inOut'});
    gsap.to('.orbit-b',{rotation:-5,transformOrigin:'center',duration:3.2,repeat:-1,yoyo:true,ease:'sine.inOut'});
    gsap.to('.flow-line path',{strokeDashoffset:-44,duration:3.2,repeat:-1,ease:'none'});
    gsap.to('.processor',{filter:'brightness(1.12)',duration:2.8,repeat:-1,yoyo:true,ease:'sine.inOut'});
    // Continuous progress, exact reveal timings and clickable destinations share one timeline.
    const partsTl=gsap.timeline({scrollTrigger:{trigger:'#inside',start:'top 58%',end:'bottom 22%',scrub:.65,onUpdate:self=>{
      const i=Math.min(5,Math.floor(self.progress*6)); if(i!==currentPart&&!userPicking)selectPart(i,false,true);
    }}});
    const triggers=[0,975,1950,2925,3900,4875];
    triggers.forEach((delay,i)=>{
      partsTl.to({},{duration:.08},delay/1000);
      partsTl.fromTo('.parts-stage',{opacity:.88},{opacity:1,duration:1.8,ease:'none',immediateRender:false,overwrite:'auto'},delay/1000+.09);
      partsTl.to({},{duration:.06},(delay+895)/1000);
    });
    partsTl.set({},{duration:.01});
    partsTl.scrollTrigger.vars.end='+=5900';
    ScrollTrigger.refresh();
    // Four visual state changes tied to one scrubbed cycle.
    let lastPhase=-1;
    const cycleStages=[
      ['3 + 2 = ?','Команда и значения находятся в памяти.'],
      ['3 + 2 = ?','Процессор выбирает и расшифровывает инструкцию «сложить».'],
      ['3 + 2 = 5','Вычислительный блок складывает значения. Результат записывается.'],
      ['3 + 2 = 5','Готово. Цикл выбирает следующую инструкцию — снова и снова.']
    ];
    const cycleTl=gsap.timeline({scrollTrigger:{trigger:'#work',start:'top 62%',end:'bottom 60%',scrub:.75,onUpdate(self){
      const phase=Math.min(3,Math.floor(self.progress*4));
      if(phase===lastPhase)return;lastPhase=phase;
      $('#cycle-expression').textContent=cycleStages[phase][0];
      $('#cycle-caption').textContent=cycleStages[phase][1];
      $('#cycle-progress').style.width=`${phase*32+12}%`;
      $('[data-sum]').textContent=phase>1?'5':'—';
      $('.node-cpu').style.outline=phase===1?'2px solid #f1bd72':'0';
      $('[data-register="a"] b').style.color=phase>=1?'#f4ce8e':'';
      $('[data-register="b"] b').style.color=phase>=1?'#f4ce8e':'';
      $('[data-result]').style.borderColor=phase>=2?'#f1bd72':'';
      const meter=$('#cycle-progress'); gsap.fromTo(meter,{opacity:.5},{opacity:1,duration:.35});
    }}});
    cycleTl.to({},{duration:.8});
    // Guided inspection by scroll; moving horizontally is bounded to the photograph, not the browser.
    ScrollTrigger.create({trigger:'#inspect',start:'top 70%',end:'bottom 32%',scrub:.55,onUpdate:self=>{
      if(self.isActive&&$('#inspect').dataset.manual==='1') return;
      if(!self.isActive||$('#inspect').dataset.manual==='1')return;
      const ix=Math.min(hotspots.length-1,Math.floor(Math.min(.999,self.progress)*hotspots.length));
      if(selectedPhoto!==ix){focusPhoto(ix,false);}
    }});
    // User choosing a hotspot takes back ownership until the section is entered again.
    $$('.pin, .photo-dots button, #part-legend button, #reset-zoom').forEach(btn=>btn.addEventListener('click',()=>{$('#inspect').dataset.manual='1';}));
    ScrollTrigger.create({trigger:'#inspect',onEnter:()=>{$('#inspect').dataset.manual='0';},onEnterBack:()=>{$('#inspect').dataset.manual='0';}});
    // Assembly changes by user on desktop; the stages reveal but don't hijack the scroll.
    $$('.assembly-rail button').forEach(btn=>btn.addEventListener('click',()=>{
      gsap.from(btn,{x:-6,duration:.23,ease:'power2.out',clearProps:'transform'});
    }));
    // Each new content block rises on entrance. No looping fade on every visual.
    ScrollTrigger.batch('.part:not(:first-child),.source,.obs-row',{
      start:'top 94%',once:true,batchMax:6,interval:.12,
      onEnter:batch=>gsap.fromTo(batch,{opacity:.1,y:15},{opacity:1,y:0,duration:.53,ease:'power2.out',stagger:.055,overwrite:'auto',clearProps:'opacity,transform'})
    });
    gsap.from('.companion-title',{y:22,duration:.7,ease:'power2.out',scrollTrigger:{trigger:'#conclusion',start:'top 80%',once:true},clearProps:'transform'});
    const resizeObs=new ResizeObserver(()=>{ScrollTrigger.refresh();if(selectedPhoto!==null)pinResize();});
    resizeObs.observe(document.body);
    document.fonts?.ready.then(()=>ScrollTrigger.refresh());
    document.documentElement.dataset.motionReady='true';
  },document.body);
  window.__pcMotion={context,gsap,ScrollTrigger,lenis};
}
