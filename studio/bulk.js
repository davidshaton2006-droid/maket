const headers=['Ниша','Название','Город','Телефон','Адрес','Мессенджер','Часы работы','Цвет','Логотип','Фото','Прайс','Тарифы','Заголовок','Описание','Слоты','Отзывы','Поколения','Парк','Занятость'];
const columns=['slug','name','city','phone','address','messenger','hours','color','logo','photos','services','rates','headline','intro','slots','reviews','generations','fleet','busy'];
function parseTable(s){
 s=s.replace(/^\uFEFF/,'').trim();let h=s.split(/\r?\n/)[0],sep=h.includes('\t')?'\t':h.includes(';')?';':',',row=[],cell='',quoted=false,rows=[];
 for(let i=0;i<=s.length;i++){let c=s[i]??'\n';if(c==='"'){if(quoted&&s[i+1]==='"'){cell+='"';i++}else quoted=!quoted}else if(!quoted&&(c===sep||c==='\n')){row.push(cell.trim());cell='';if(c==='\n'){if(row.some(Boolean))rows.push(row);row=[]}}else if(c!=='\r')cell+=c}
 if(quoted)throw Error('Незакрытые кавычки в таблице');return rows
}
function csv(rows){return '\uFEFF'+rows.map(r=>r.map(v=>'"'+String(v??'').replace(/^(?=[=+@-])/,"'").replaceAll('"','""')+'"').join(';')).join('\r\n')}
function download(name,rows){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv(rows)],{type:'text/csv;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
function example(n){return [headers,...Array.from({length:n},(_,i)=>{let d=schema[items()[i%5]];return [d.title,'Организация '+(i+1),'Краснодар','','','','Пн–Пт 9–18',d.color,'','',d.services.map(([a,b])=>a+' | по запросу | '+b).join(' || '),d.rates.map(x=>x[1]).join('|'),...Array(7).fill('')]})]}
$('template').onclick=()=>download('companies.csv',example(5));$('demo50').onclick=()=>download('companies-50.csv',example(50));
async function xlsx(file){
 const bytes=new Uint8Array(await file.arrayBuffer()),v=new DataView(bytes.buffer),u=i=>v.getUint16(i,true),w=i=>v.getUint32(i,true),entries=new Map();let pos=bytes.length-22;
 while(pos>=0&&w(pos)!==0x06054b50)pos--;if(pos<0)throw Error('Проверьте формат XLSX');let ptr=w(pos+16);
 for(let i=0;i<u(pos+10);i++){let name=dec.decode(bytes.slice(ptr+46,ptr+46+u(ptr+28)));entries.set(name,ptr);ptr+=46+u(ptr+28)+u(ptr+30)+u(ptr+32)}
 async function xml(path){let a=entries.get(path);if(a===undefined)throw Error('Не найден лист XLSX. Сохраните таблицу в CSV.');let b=w(a+42),start=b+30+u(b+26)+u(b+28),buf=bytes.slice(start,start+w(a+20));if(w(a+24)>12000000)throw Error('Слишком большой лист');let stream=new Blob([buf]).stream();if(u(a+10)===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'));let reader=stream.getReader(),str='',decoder=new TextDecoder();while(true){let {done,value}=await reader.read();if(done)break;str+=decoder.decode(value,{stream:true});if(str.length>12000000)throw Error('Слишком большой лист')}return new DOMParser().parseFromString(str+decoder.decode(),'application/xml')}
 const strings=entries.has('xl/sharedStrings.xml')?Array.from((await xml('xl/sharedStrings.xml')).querySelectorAll('si'),x=>x.textContent):[];
 let sheet=await xml('xl/worksheets/sheet1.xml');return Array.from(sheet.querySelectorAll('row'),r=>{let row=[];for(let c of r.querySelectorAll('c')){let letters=c.getAttribute('r').replace(/\d/g,''),i=[...letters].reduce((a,x)=>a*26+x.charCodeAt(0)-64,0)-1;if(i<0||i>150)continue;let t=c.getAttribute('t'),z=c.querySelector('v')?.textContent||'';if(c.querySelector('f'))throw Error('Замените формулы значениями перед импортом');row[i]=String(t==='s'?strings[+z]:t==='inlineStr'?c.textContent:z).trim()}return row}).filter(r=>r.some(Boolean))
}
const aliases={'компания':'name','название компании':'name','фотографии':'photos','услуги':'services','прайс-лист':'services','номер телефона':'phone','фирменный цвет':'color','ссылка на мессенджер':'messenger'};
function normalize(rows){
 let map=Array.from(rows[0]||[],x=>{let k=(x||'').trim().toLowerCase();return aliases[k]||columns[headers.findIndex(h=>h.toLowerCase()===k)]||k});
 if(!map.includes('slug')||!map.includes('name'))throw Error('Нужны столбцы «Ниша» и «Название»');if(rows.length<2||rows.length>101)throw Error('Ожидается от 1 до 100 организаций');
 let seen=new Set();return rows.slice(1).map((r,i)=>{let o=Object.fromEntries(map.map((k,j)=>[k,(r[j]||'').trim()])),name=o.name;try{
 let slug=items().find(s=>[s,schema[s].title.toLowerCase()].includes(o.slug.toLowerCase()));if(!slug)throw Error('Неизвестная ниша');if(!name)throw Error('Нет названия');
 let unique=[slug,name,o.city,o.address,o.phone].join('/').toLowerCase();if(seen.has(unique))throw Error('Повтор компании');seen.add(unique);
 let x=blank(slug);for(let f of fields)if(o[f])x[f]=o[f];x.phone=x.phone.replace(/^'(?=\+)/,'');if(!/^#[\da-f]{6}$/i.test(x.color))throw Error('Неверный цвет');x.photos=x.photos.split(/[|\n]/).map(s=>s.trim()).filter(Boolean).join('\n');
 if(o.services)x.services=o.services.split(/\|\||\n/).filter(v=>v.trim()).map(line=>{let [a,b='',...c]=line.split('|').map(v=>v.trim());return [a,c.join(' '),/^\d+$/.test(b)?Number(b).toLocaleString('ru-RU')+' ₽':b]});
 if(o.rates){let rates=o.rates.split('|');if(rates.length>x.rates.length)throw Error('Лишние тарифы');rates.forEach((v,j)=>{if(!v.trim())return;let n=Number(v.replace(/\s/g,'').replace(',','.'));if(!Number.isFinite(n)||n<0)throw Error('Ошибка тарифа '+(j+1));x.rates[j]=n})}
 return {name,i:i+2,x}
 }catch(e){return {name,i:i+2,error:e.message}}})
}
const vaultId='maket-publisher-v1',status=s=>$('vaultStatus').textContent=s,report=s=>$('batchStatus').textContent=s,apiRoot='https://api.github.com/repos/davidshaton2006-droid/maket/';
let secret='',batch=[],busy=false;
async function api(path,body,token=secret||$('token').value.trim()){
 if(!token)throw Error('Разблокируйте подключение GitHub.');let r=await fetch(apiRoot+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},redirect:'error',cache:'no-store',body:body?JSON.stringify(body):undefined});if(!r.ok)throw Error('GitHub '+r.status+'. Проверьте права Contents, срок действия токена и состояние main.');return r.json()
}
async function vault(saveIt){
 try{let pass=$('vault').value;if(pass.length<12)throw Error('Пароль должен содержать минимум 12 символов.');let v=saveIt?{salt:Array.from(crypto.getRandomValues(new Uint8Array(16))),iv:Array.from(crypto.getRandomValues(new Uint8Array(12)))}:JSON.parse(localStorage.getItem(vaultId));if(!v)throw Error('Сначала сохраните подключение');
 let k=await crypto.subtle.deriveKey({name:'PBKDF2',salt:new Uint8Array(v.salt),iterations:600000,hash:'SHA-256'},await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']),alg={name:'AES-GCM',iv:new Uint8Array(v.iv)};
 let t=saveIt?$('token').value.trim():dec.decode(await crypto.subtle.decrypt(alg,k,new Uint8Array(v.cipher)));if(!t)throw Error('Введите токен один раз');await api('branches/main',null,t);
 if(saveIt){v.cipher=Array.from(new Uint8Array(await crypto.subtle.encrypt(alg,k,enc.encode(t))));localStorage.setItem(vaultId,JSON.stringify(v))}
 secret=t;$('token').value='';$('mode').value='github';status('GitHub разблокирован до выхода из панели.')}catch(e){status(e.message||'Проверьте пароль')}finally{$('vault').value=''}
}
$('connect').onclick=()=>vault(true);$('unlock').onclick=()=>vault(false);$('forget').onclick=()=>{secret='';localStorage.removeItem(vaultId);$('mode').value='local';$('vault').value=$('token').value='';status('Локальное подключение удалено.')};
if(localStorage.getItem(vaultId)){$('connection').open=true;status('Введите пароль подключения и нажмите «Разблокировать».')}
async function publishSet(list,progress){
 let t=secret||$('token').value.trim();if(!t){$('connection').open=true;throw Error('Подключите GitHub в разделе коротких ссылок.')}
 let payload=list.map(c=>({id:String(items().indexOf(c.slug))+uuid().replaceAll('-','').slice(0,20),text:JSON.stringify(c)}));
 let size=payload.reduce((s,x)=>s+enc.encode(x.text).length,0);if(size>60000000)throw Error('Больше 60 МБ. Разделите таблицу или используйте ссылки на изображения.');
 if(!confirm('Опубликовать '+list.length+' сайт(ов) в открытом репозитории maket? Данные и фото останутся в истории Git.'))throw Error('Публикация отменена.');
 let tree=[];for(let x of payload){let entry={path:'studio/clients/'+x.id+'.json',mode:'100644',type:'blob'};if(x.text.length>40000){progress('Загрузка файлов '+(tree.length+1)+' / '+list.length);entry.sha=(await api('git/blobs',{content:b64(enc.encode(x.text)),encoding:'base64'},t)).sha}else entry.content=x.text;tree.push(entry)}
 progress('Публикуем '+list.length+' сайтов…');let head=(await api('branches/main',null,t)).commit,root=await api('git/trees',{base_tree:head.commit.tree.sha,tree},t),commit=await api('git/commits',{message:'Publish '+list.length+' client sites',tree:root.sha,parents:[head.sha]},t);
 let r=await fetch(apiRoot+'git/refs/heads/main',{method:'PATCH',redirect:'error',headers:{Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({sha:commit.sha,force:false})});if(!r.ok)throw Error('GitHub '+r.status+'. Обновление main отклонено. Повторите после проверки доступа.');
 return payload.map(x=>new URL('../s/?'+x.id,location.href).href)
}
async function persist(list){let records=[];for(let x of list){let iv=crypto.getRandomValues(new Uint8Array(12)),data=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify({...x,updated:Date.now()})));records.push([x.id,{iv,data}])}let tx=db.transaction('projects','readwrite');await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=()=>no(Error('Не хватает места для черновиков. Скачайте ссылки CSV.'));for(let [id,v] of records)tx.objectStore('projects').put(v,id)})}
function paintRows(){$('rowsView').replaceChildren(...batch.map(b=>{let d=document.createElement('p');d.textContent=b.i+'. '+(b.name||'—')+' · '+(b.error||schema[b.x.slug].title);if(b.error)d.style.color='#ad3311';if(b.url){let a=document.createElement('a');a.textContent=' Открыть ↗';a.href=b.url;a.target='_blank';a.rel='noreferrer';d.append(a)}return d}));$('exportRows').disabled=!batch.some(b=>b.url);$('buildRows').disabled=!batch.some(b=>!b.error&&!b.url)}
function resetRows(){batch=[];report('');paintRows()}
for(let id of ['tableFile','pictures','tableText'])$(id).onchange=resetRows;
$('tableText').oninput=resetRows;
function block(flag){busy=flag;for(let id of ['checkRows','tableFile','tableText','pictures','mode','publish','create','buildRows','exit'])$(id).disabled=flag;if(!flag)paintRows()}
$('checkRows').onclick=async()=>{resetRows();block(true);try{
 let file=$('tableFile').files[0],source=$('tableText').value,rows;if(source.trim()&&file)throw Error('Выберите один источник: файл или вставленный текст.');if(source.trim())rows=parseTable(source);else if(!file)throw Error('Выберите таблицу или вставьте строки');else if(file.size>10000000)throw Error('Таблица больше 10 МБ');else if(/\.xlsx$/i.test(file.name))rows=await xlsx(file);else{let data=await file.arrayBuffer();let str=dec.decode(data);rows=parseTable(str.includes('�')?new TextDecoder('windows-1251').decode(data):str)}
 batch=normalize(rows);let pics=new Map(Array.from($('pictures').files,f=>[f.name,f]));for(let b of batch){if(b.error)continue;let x=b.x;try{report('Проверка строки '+b.i);if(x.logo&&!safe(x.logo)){if(!pics.has(x.logo))throw Error('Нет логотипа '+x.logo);x.logoData=await image(pics.get(x.logo),460);x.logo=''}let ordered=[];for(let u of lines(x.photos)){if(safe(u))ordered.push(u);else if(pics.has(u))ordered.push(await image(pics.get(u),1480));else throw Error('Нет фотографии '+u)}x.photos=ordered.filter(u=>safe(u)).join('\n');x.images=ordered.filter(u=>!safe(u));x.photoOrder=ordered.map(u=>safe(u)?'url':'file');validate(x)}catch(e){b.error=e.message}}
 let n=batch.filter(b=>!b.error).length;report('Готово к созданию: '+n+' из '+batch.length+'. Строки с ошибками будут пропущены.')
 }catch(e){report(e.message)}finally{block(false)}};
$('buildRows').onclick=async()=>{block(true);try{let group=batch.filter(b=>!b.error&&!b.url),urls=[],online=$('mode').value==='github';if(online)urls=await publishSet(group.map(b=>validate(b.x)),report);else for(let b of group){let u=new URL(b.x.slug+'.html',location.href);u.hash=await pack(validate(b.x));if(u.href.length>12000)throw Error('Строка '+b.i+' требует коротких ссылок. Переключите режим на GitHub.');urls.push(u.href)}
 group.forEach((b,i)=>{b.url=b.x.last=urls[i]});await persist(group.map(b=>b.x));all.unshift(...group.map(b=>b.x));projects();report('Создано: '+urls.length+'. Скачайте ссылки CSV.'+(online?' Дождитесь сборки GitHub Pages перед отправкой.':' Проверьте длинные ссылки перед отправкой.'))
 }catch(e){report(e.message)}finally{block(false)}};
$('exportRows').onclick=()=>download('sites.csv',[['Строка','Название','Ниша','Телефон','Ссылка','Ошибка'],...batch.map(b=>[b.i,b.name,b.x?schema[b.x.slug].title:'',b.x?.phone,b.url,b.error])]);
let quick=$('create').onclick;
$('publish').onclick=async()=>{let target=p;block(true);try{let [url]=await publishSet([validate(target)],s=>$('msg').textContent=s);target.last=url;await persist([target]);result(url,'Ссылка создана. Проверяем доступность…');let id=new URL(url).search.slice(1);for(let i=0;i<30;i++){if($('link').value!==url)return;let r=await fetch('clients/'+id+'.json?check='+i,{method:'HEAD',cache:'no-store'});if(r.ok){$('msg').textContent='Сайт опубликован. Можно отправлять.';return}await new Promise(ok=>setTimeout(ok,3500))}$('msg').textContent='Проверьте ссылку после сборки GitHub Pages.'}catch(e){say(e.message)}finally{block(false)}};
$('create').onclick=()=>$('mode').value==='github'?$('publish').onclick():quick();
