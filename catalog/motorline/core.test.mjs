// Run with node --test core.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultCar,day,parseCar,phoneDigits,slots,recommend,services,availability} from './core.mjs';
const context=()=>({car:defaultCar});
test('Разговор о подвеске до выбора времени',()=>{
  const c=context(), say=t=>recommend(t,c,[]);
  assert.equal(say('У меня Kia Rio 2019, стук в подвеске').card,'susp');
  assert.deepEqual(c.car,{model:'Kia Rio',year:'2019',km:'',fuel:''});
  assert.match(say('На неровностях').reply,/стабилизатора/);
  assert.match(say('А сколько это стоит?').reply,/1\s200/);
  assert.deepEqual(say('Запиши на завтра в 15:00').times,['15:00']);
  assert.equal(say('А сколько стоит ТО?').card,'to');
});
test('Переход из прайса к консультанту',()=>{
  for(const s of Object.values(services)){
    const c=context();
    assert.equal(recommend('Сколько стоит '+s.title+'?',c,[]).card,s.id);
  }
});
test('Риски важнее намерения записаться',()=>{
  for(const text of ['запиши, отказали тормоза','не работают тормоза','перегрев','запах бензина','у меня красная лампа давления масла','руль заклинило','мигает чек']){
    const c=context(),r=recommend(text,c,[]);
    assert.match(r.reply,/Не продолжайте/,text);assert.equal(r.card,'');
    assert.match(recommend('Да',c,[]).reply,/эвакуатор/);
  }
});
test('Свободное время учитывает пересечение, отмену, перенос и московские сутки',()=>{
  const now=Date.parse('2026-12-26T06:35:00Z');
  assert.equal(day(0,Date.parse('2026-12-26T22:00:00Z')),'2026-12-27');
  const o={key:'1',date:day(0,now),time:'12:00',id:'to',status:0};
  const get=(except='')=>slots(o.date,'diag',[o],except,now);
  assert.equal(get()[0],'10:30');assert.equal(get().at(-1),'20:00');
  for(const t of ['11:30','12:00','12:30','13:00'])assert.ok(!get().includes(t));
  for(const t of ['11:00','13:30'])assert.ok(get().includes(t));
  assert.ok(get('1').includes('12:00'));o.status=4;assert.ok(get().includes('12:00'));
  assert.equal(availability('diag',[],'',now).length,14);
});
test('Автомобиль и контакты',()=>{
  assert.equal(parseCar('Тойота Камри 2018 года',defaultCar).model,'Тойота Камри');
  assert.equal(parseCar('пробег 102 тыс км',defaultCar).km,'102000');
  assert.equal(phoneDigits('8 900 000 00 00'),'+79000000000');
  assert.equal(phoneDigits('+7 (900) 000-00-00'),'+79000000000');
  assert.equal(phoneDigits('нет номера'),'');
});
test('Уточнение услуги после запроса времени',()=>{
  const c=context();recommend('Запишите меня на завтра в 11:30',c,[]);
  assert.deepEqual(recommend('Диагностика',c,[]).times,['11:30']);
});
test('Различает похожие формулировки и голосовое время',()=>{
  const cases=[['замена масла в двигателе','oil'],['масло поменять в акпп','gearOil'],['замена шин','tyre'],['машина не едет','engine'],['сход развал','align'],['замена тормозных дисков','disc']];
  for(const [text,expected] of cases)assert.equal(recommend(text,context(),[]).card,expected);
  assert.equal(parseCar('у меня ваз 2114',defaultCar).model,'ВАЗ 2114');
  assert.deepEqual(recommend('Запиши на замену масла завтра в три',context(),[]).times,['15:00']);
});
test('Все названия и кнопки уточнения сохраняют смысл запроса',()=>{
  for(const s of Object.values(services)){
    assert.equal(recommend(s.title,context(),[]).card,s.id);
    for(const text of s.options){
      const ctx={...context(),id:s.id,awaiting:true};
      const response=recommend(text,ctx,[]);
      if(ctx.danger)assert.match(response.reply,/Не продолжайте/);
      else assert.equal(response.card,s.id,text);
    }
  }
});
