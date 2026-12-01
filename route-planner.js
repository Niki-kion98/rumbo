'use strict';
(()=>{
  const catalog=window.RUMBO_CATALOG,current=document.body?.dataset.country,entry=catalog?.[current];
  if(!catalog||!entry||document.querySelector('[data-route-planner]'))return;
  const englishNames={uruguay:'Uruguay',vietnam:'Vietnam',paraguay:'Paraguay',brazil:'Brazil',argentina:'Argentina',china:'China',thailand:'Thailand',philippines:'Philippines',usa:'United States',canada:'Canada','south-africa':'South Africa',mauritius:'Mauritius',spain:'Spain',germany:'Germany',portugal:'Portugal',france:'France',italy:'Italy',montenegro:'Montenegro',serbia:'Serbia',india:'India',nepal:'Nepal','sri-lanka':'Sri Lanka',indonesia:'Indonesia',laos:'Laos',cambodia:'Cambodia',moscow:'Moscow, Russia','saint-petersburg':'Saint Petersburg, Russia',novosibirsk:'Novosibirsk, Russia',vladivostok:'Vladivostok, Russia',sweden:'Sweden',norway:'Norway',denmark:'Denmark',finland:'Finland',iceland:'Iceland',armenia:'Armenia',georgia:'Georgia',kazakhstan:'Kazakhstan',uae:'United Arab Emirates',oman:'Oman',qatar:'Qatar'};
  const destinations=Object.entries(catalog).filter(([,x])=>x.url);
  const key='rumbo-route-planner-v1';
  let state;
  try{state=JSON.parse(localStorage.getItem(key)||'null')}catch{}
  if(!state||state.version!==1)state={version:1,from:'',fromCity:'',to:current,toCity:'',date:''};
  if(!destinations.some(([id])=>id===state.from))state.from='';
  if(!destinations.some(([id])=>id===state.to))state.to=current;
  const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node};
  const section=el('section','section route-planner');section.dataset.routePlanner='';section.id='route-planner';
  section.append(el('span','eyebrow','ПЕРЕЛЁТ МЕЖДУ ЛЮБЫМИ НАПРАВЛЕНИЯМИ'),el('h2','','Постройте маршрут откуда угодно'),el('p','route-intro','Выберите пункт, где находитесь сейчас, и место, куда планируете переехать. Страна вылета и гражданство — разные вещи.'),el('p','route-citizenship','Важно: визовые и миграционные сведения на страницах Rumbo по-прежнему приведены для граждан РФ. Если у вас другой паспорт, отдельно проверьте правила для своего гражданства.'));
  const form=el('div','route-form');
  const makeSelect=(id,labelText,selected)=>{
    const label=el('label','route-field',labelText),select=el('select');select.id=id;
    const empty=el('option','','Выберите направление');empty.value='';select.append(empty);
    for(const [countryId,country]of destinations){const option=el('option','',`${country.flag||''} ${country.name}`.trim());option.value=countryId;select.append(option)}
    select.value=selected;label.append(select);return{label,select};
  };
  const makeInput=(id,labelText,value,placeholder,type='text')=>{const label=el('label','route-field',labelText),input=el('input');input.id=id;input.type=type;input.value=value||'';input.placeholder=placeholder;if(type==='text')input.maxLength=100;label.append(input);return{label,input}};
  const from=makeSelect('route-from','Страна или город вылета',state.from),fromCity=makeInput('route-from-city','Аэропорт или город вылета',state.fromCity,'Например, Хошимин');
  const to=makeSelect('route-to','Страна или город переезда',state.to),toCity=makeInput('route-to-city','Город прибытия',state.toCity,'Например, Сан-Паулу');
  const date=makeInput('route-date','Когда планируете вылет',state.date,'','date');
  for(const field of [from.label,fromCity.label,to.label,toCity.label,date.label])form.append(field);
  const actions=el('div','route-actions'),swap=el('button','outline','Поменять местами ↔');swap.type='button';
  const search=el('a','button route-search','Найти варианты перелёта ↗');search.target='_blank';search.rel='noopener';search.setAttribute('aria-disabled','true');
  actions.append(swap,search);form.append(actions);section.append(form);
  const status=el('p','route-status');status.setAttribute('aria-live','polite');section.append(status,el('p','field-hint','Rumbo не показывает наличие рейсов и не обещает прямой перелёт. Поиск откроется отдельно; проверьте пересадки, транзитные правила, багаж и перевозку питомцев у авиакомпании. Маршрут хранится только в этом браузере и не добавляется автоматически в бюджет.'));
  const page=document.querySelector('#plan-form')?.closest('.country-detail')||document.querySelector('#plan-form')||document.querySelector('main > .country-story')?.nextElementSibling;
  if(page?.parentNode)page.parentNode.insertBefore(section,page);
  else document.querySelector('main')?.append(section);
  const persist=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{status.textContent='Не удалось сохранить маршрут в этом браузере.'}};
  const update=()=>{
    state.from=from.select.value;state.fromCity=fromCity.input.value.trim();state.to=to.select.value;state.toCity=toCity.input.value.trim();state.date=date.input.value;
    const source=destinations.find(([id])=>id===state.from)?.[1],destination=destinations.find(([id])=>id===state.to)?.[1];
    if(!source||!destination){search.removeAttribute('href');search.setAttribute('aria-disabled','true');status.textContent='Выберите пункт вылета и направление переезда.';persist();return}
    const fromText=[state.fromCity,englishNames[state.from]||source.name].filter(Boolean).join(', '),toText=[state.toCity,englishNames[state.to]||destination.name].filter(Boolean).join(', ');
    const query=`Flights from ${fromText} to ${toText}${state.date?` on ${state.date}`:''}`;
    search.href='https://www.google.com/travel/flights?q='+encodeURIComponent(query);search.removeAttribute('aria-disabled');
    status.textContent=`Маршрут: ${fromText} → ${toText}${state.date?` · вылет ${state.date}`:''}.`;
    persist();
  };
  for(const control of [from.select,fromCity.input,to.select,toCity.input,date.input])control.addEventListener('change',update);
  for(const control of [fromCity.input,toCity.input])control.addEventListener('input',update);
  from.select.addEventListener('change',()=>{state.fromCity='';fromCity.input.value='';update()});
  to.select.addEventListener('change',()=>{state.toCity='';toCity.input.value='';update()});
  swap.addEventListener('click',()=>{const oldCountry=from.select.value,oldCity=fromCity.input.value;from.select.value=to.select.value;fromCity.input.value=toCity.input.value;to.select.value=oldCountry;toCity.input.value=oldCity;update()});
  update();
})();
