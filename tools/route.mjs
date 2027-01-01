import { build } from 'esbuild'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'

// Чтобы не добавлять тестовые команды в игру, собираем отдельный сценарий в памяти.
const script = await readFile('src/game.js', 'utf8')
const result = await build({
  stdin: {
    resolveDir: process.cwd() + '/src',
    contents:
      script.slice(0, script.indexOf('\ninit().catch')) +
      `
 import { parkedFinish, rubber } from './vehicles.js'
 window.check=(async()=>{
 await prepareParking()
 houses();street();trees();landscaping()
 const showPuddles=puddles()
 const updateLocals=await createGopniks(scene)
 const locals=scene.children.filter(n=>n.getObjectByName('Gopnik'))
 const byStop=locals.filter(n=>n.position.x< -20&&n.position.z<40)
 if(byStop.length<2 || !locals.some(n=>n.position.x>10&&n.position.z<5))
   throw Error('Нет гопников у остановки или подъездов')
 if(new Set(locals.map(n=>n.getObjectByName('Gopnik').skeleton)).size!==locals.length)
   throw Error('У гопников общий скелет')
 for(const local of locals){
   const label=local.getObjectByName('Wrist').getObjectByName('Medovoe')
   if(!label?.isMesh||label.getWorldScale(new T.Vector3()).x<=0)
     throw Error('Этикетка Медовое отсутствует или отражена зеркально')
 }
 const neck=byStop[0].getObjectByName('Neck')
 const firstGreeting=updateLocals(1,-25,32)
 const glance=neck.rotation.x
 updateLocals(1,20,20)
 if(!(glance>.14&&Math.abs(neck.rotation.x)<.06))throw Error('Нет реакции на прохожего')
 const smoker=byStop[0],drinker=byStop[1]
 const wrist=drinker.getObjectByName('Wrist')
 const smoke=smoker.getObjectByName('Дым')
 if(!smoke||drinker.getObjectByName('Сигарета'))throw Error('Перепутаны роли у павильона')
 const talk=(seconds,px,pz,sound=true)=>{
   const lines=[]
   for(let frame=0;frame<Math.round(seconds*25);frame++){
     const line=updateLocals(.04,px,pz,sound)
     if(line&&line.text!==lines.at(-1)?.text)lines.push(line)
   }
   return lines
 }
 const phrases=talk(3.1,14.95,5.86)
 if(phrases.length!==2||phrases[0].text===firstGreeting.text||
    phrases[0].person!==phrases[1].person)throw Error('Обращение у дома 53')
 const courtyardLines=talk(8.7,14.95,5.86)
 if(courtyardLines.at(-1)?.text!=='Ага. Вон, на асфальте.')throw Error('Нет ответа у подъезда')
 talk(4,20,20)
 const callout=talk(.95,-25,32)
 const initial=wrist.getWorldPosition(new T.Vector3())
 callout.push(...talk(2.1,-25,32).slice(1))
 const rim=wrist.localToWorld(new T.Vector3(-.079,.085,-.003))
 const mouth=drinker.getObjectByName('Neck').localToWorld(new T.Vector3(-.03,-.011,-.144))
 if(rim.distanceTo(mouth)>.016||callout.length!==2)throw Error('Горлышко не доходит до губ или пропущена реплика')
 talk(3.7,-25,32)
 if(!smoke.visible||!smoke.children.some(p=>p.visible)||wrist.getWorldPosition(new T.Vector3()).distanceTo(initial)>.03)
   throw Error('Нет дыма или рука не вернулась на место')
 const replies=talk(19,-25,32)
 if(replies.length!==2||replies[0].person===replies[1].person||replies[0].text!=='Слышь, сто десятый ушёл?')
   throw Error('Разговор у остановки или повторное обращение без ухода')
 // Быстро возвращаемся, не дожидаясь окончания разговора. Проверяем два полных круга.
 const startsOfGreetings=[firstGreeting.text,phrases[0].text,callout[0].text]
 const clips=new Map([...phrases,...courtyardLines,...replies,...callout].map(l=>[l.recording,l.duration]))
 for(let i=3;i<18;i++){
   if(talk(.08,Infinity,0).length)throw Error('Обращение слышно издали')
   const silent=talk(.8,-25,32,false)
   const lines=talk(3.2,-25,32)
   if(lines.length!==2||silent[0]?.text!==lines[0].text||lines[0].text===startsOfGreetings.at(-1))
     throw Error('Повтор при возвращении или смена реплики при включении звука')
   startsOfGreetings.push(lines[0].text)
   for(const line of lines)clips.set(line.recording,line.duration)
 }
 for(const round of [startsOfGreetings.slice(0,9),startsOfGreetings.slice(9)]){
   if(new Set(round).size!==9||!round.includes('Эй, есть сигаретка?'))throw Error('Неполный набор обращений')
 }
 if(clips.size!==22)throw Error('Для каждой реплики нужна отдельная запись')
 const decoder=new OfflineAudioContext(1,1,24000)
 for(const [clip,duration] of clips){
   const buffer=await decoder.decodeAudioData(clip.slice().buffer)
   if(!(Math.abs(duration-buffer.duration)<.05)||buffer.duration<.8||buffer.duration>2.5||!buffer.getChannelData(0).some(v=>Math.abs(v)>.04))
     throw Error('Пустая реплика или время анимации не соответствует записи')
 }
 finish()
 // Проверяем стоянки до смены уровня детализации и сравниваем с потоком ниже.
 const parts=scene.children.filter(m=>m.isInstancedMesh && (m.material===parkedFinish || m.material===rubber))
 const parkedBodies=parts.filter(m=>m.material===parkedFinish)
 const parkedGeometry=new Set(parts.map(m=>m.geometry))
 const parked=[]
 for(const m of parkedBodies)for(let i=0;i<m.count;i++){
   const matrix=new T.Matrix4(), color=new T.Color()
   m.getMatrixAt(i,matrix)
   m.getColorAt(i,color)
   const {x,z}=new T.Vector3().setFromMatrixPosition(matrix)
   parked.push({x,z,paint:color.getHex(),geometry:m.geometry})
 }
 const wheelCount=parts.filter(m=>m.material===rubber).reduce((n,m)=>n+m.count,0)
 if(parked.length!==206 || wheelCount!==4*parked.length)
   throw Error('Неверное количество припаркованных машин или колёс '+parked.length+'/'+wheelCount)
 if(new Set(parked.map(p=>p.geometry)).size!==9 || new Set(parked.map(p=>p.paint)).size<30)
   throw Error('Недостаточно моделей или расцветок на стоянках')
 for(let i=0;i<parked.length;i++){
   const a=parked[i]
   for(const b of parked.slice(i+1)){
     const distance=Math.hypot(a.x-b.x,a.z-b.z)
     if(distance<2 || (distance<6.5 && a.paint===b.paint))
       throw Error('Наложение машин или одинаковая краска рядом с '+[a.x,a.z])
   }
 }
 const row492=parked.filter(p=>Math.abs(p.x-32.12)<.02 && p.z>181 && p.z<204)
 const row491=parked.filter(p=>Math.abs(p.z-211.1)<.02 && p.x>10 && p.x<41)
 if(row492.length!==8 || row491.length!==5)throw Error('Неверные ряды парковки у 49/2 и 49/1')
 const yard493=parked.filter(p=>p.x>38 && p.x<50 && p.z>106 && p.z<176)
 if(yard493.length!==19 || !yard493.some(p=>p.x<42) || !yard493.some(p=>p.x>48))
   throw Error('Нет двух рядов машин у дома 49/3')
 const curb=parked.filter(p=>Math.abs(p.x+27.97)<.01 && (p.z===-5 || p.z===1))
 if(curb.length!==2 || curb[0].geometry===curb[1].geometry)
   throw Error('На бульваре у рынка должны стоять разные машины')
 const originals=parts.map(m=>m.geometry)
 updateDetail(-1000,-1000)
 if(parts.some((m,i)=>m.geometry.index.count>=originals[i].index.count))
   throw Error('Детализация дальних кузовов и колёс не снижена')
 parts.forEach((m,i)=>{
   const point=m.boundingBox.getCenter(new T.Vector3())
   updateDetail(point.x,point.z)
   if(m.geometry!==originals[i])throw Error('Вблизи не вернулась исходная геометрия машины')
 })
 scene.updateMatrixWorld(true)
 // Проверяем реальные поверхности в собранной сцене. Первый луч попадает в
 // простенок, остальные в лоджию, окно квартиры и угловую нишу.
 function facadeY(u,z){
   const ray=new T.Raycaster(new T.Vector3(u,z,2),new T.Vector3(0,0,-1),0,3)
   return ray.intersectObjects(scene.children)[0]?.point.z
 }
 function railwayY(x,z){
   const ray=new T.Raycaster(new T.Vector3(x,z,-23),new T.Vector3(0,0,1),0,14)
   return ray.intersectObjects(scene.children)[0]?.point.z
 }
 // Сравниваем цвет реальных плит со стороны двора и переулка с домом 53.
 function panelColors(x){
   return [1,-1].map(side=>{
     const ray=new T.Raycaster(new T.Vector3(x,7,side>0?7:-20),new T.Vector3(0,0,-side),0,17)
     const hit=ray.intersectObjects(scene.children)[0]
     const color=new T.Color()
     hit.object.getColorAt(hit.instanceId,color)
     return color.getHexString()
   }).join('/')
 }
 const reference=panelColors(10.3)
 for(const [id,u] of [['53/1',79.3],['53/2',107.3],['20/2',164.8],['20/1',217.3]]){
   const colors=panelColors(u)
   if(colors!==reference)throw Error('Облицовка '+id+' отличается от 53: '+colors+' вместо '+reference)
 }
 // Проверяем швы над окнами на готовом фасаде и разрыв шва в проёме кухни.
 const tile=(11.5-.035)/18
 const seamHeight=5.38+5*3.13+1.15
 for(let u=.5;u<18;u+=.5){
   // Смещение на 2 мм оставляет луч внутри шва и вне стыка двух граней стены.
   const [x]=facadeX(7.6,11.58-u*tile+.002,seamHeight)
   const joint=Number.isInteger(u) && u!==2 && u!==4
   if(Math.abs(x-(joint?7.33:7.32))>.002 || !Number.isFinite(x))
     throw Error('Неверный шов на фасаде дома 53 у отметки '+u+', X='+x)
 }
 for(let floor=0;floor<8;floor++){
   const z=5.38+floor*3.13
   // У арки остался только край панели, затем одна лоджия и простенок.
   const cornerY=railwayY(65.81,z+.07)
   const loggiaY=railwayY(65.1,z+.07)
   if(!(Math.abs(cornerY+13.05)<.01 && loggiaY-cornerY>.12 && loggiaY-cornerY<.2 && Math.abs(railwayY(61.45,z)-cornerY)<.01))
     throw Error('Неверное положение лоджии на углу дома 53 на этаже '+(floor+2))
   const landing=z-3.13/2
   const [kitchen]=facadeX(7.6,11.58-13*tile,z)
   if(!(kitchen>7 && kitchen<7.21))throw Error('Шов пересекает окно кухни на этаже '+(floor+2))
   // Измеряем оба края проёмов в долях ширины фасадной плиты.
   for(const [left,right,h] of [[1,5,z],[8,11,z],[12.5,14,z],[16,18,landing]]){
     for(const [u,inside] of [[left-.09,false],[left+.09,true],[right-.09,true],[right+.04,false]]){
       const [surface]=facadeX(7.6,11.58-u*tile,h+.12)
       if(!(inside ? surface<7.21 && surface>7 : surface>7.31))
         throw Error('Край проёма у плиты '+u+' на этаже '+(floor+2)+' у дома 53, X='+surface)
     }
   }
   const [glassX]=facadeX(8.7,.91,landing)
   const [wallX]=facadeX(8.7,.91,z+.06)
   const [aboveX]=facadeX(8.7,.91,landing+.5)
   const [belowX]=facadeX(8.7,.91,landing-.5)
   if(!(wallX-glassX>.15 && wallX-glassX<.25 && Math.abs(aboveX-wallX)<.01 && Math.abs(belowX-wallX)<.01))
     throw Error('Неверная высота окна на лестничной площадке дома 53, этаж '+(floor+2)+' '+[wallX,glassX,aboveX,belowX])
   const wallY=facadeY(19.8,z)
   const balcony=wallY-facadeY(16.16,z)
   const flat=wallY-facadeY(21.33,z)
   const niche=wallY-facadeY(8.65,z)
   if(!(balcony>.09 && balcony<.27 && flat>.12 && flat<.3 && niche>.85 && niche<1.4))
     throw Error('Неверная глубина проёмов на этаже '+(floor+2)+' '+[wallY,balcony,flat,niche])
 }
 // Смотрим на окна снаружи, вдоль оси X. На дальнем доме
 // проверяем и отступ от фасада, и расстояние до стены за стеклом.
 function facadeX(x,y,z){
   const ray=new T.Raycaster(new T.Vector3(x,z,y),new T.Vector3(-1,0,0),0,3)
   return ray.intersectObjects(scene.children).map(hit=>hit.point.x)
 }
 // Вдоль всего ряда можно пройти, а с зебры подойти прямо к дверям.
 x=-45.3;y=-49
 for(let j=0;j<1000;j++)move(0,.1)
 if(y<50.99||Math.abs(x+45.3)>.01)throw Error('Закрыт тротуар у рынка Юрматы')
 x=-26;y=-13
 for(let j=0;j<245;j++)move(-.1,0)
 if(!(x>-48 && x<-47.4))throw Error('Нет подхода от зебры к дверям рынка, x='+x)
 for(const u of [-9.6,-4.8,4.8,9.6]){
   const y=-13-u
   const bay=facadeX(-46,y,1.45)[0],roof=facadeX(-46,y,4.15)[0]
   if(!(bay>-47.6&&roof<bay&&roof>-48.6))throw Error('Неверная геометрия башенки у '+y)
 }
 // У дома 49 проверяем боковину выступающего балкона и заглублённое окно лестницы.
 const [west49,start49,width49]=footprints.find(lot=>lot[4]==='49')
 const [west51,start51,,depth51]=footprints.find(lot=>lot[4]==='51')
 const end51=start51+depth51
 const road49=roads.find(([u,v,a,b,w,paved])=>u<=-26.5 && a>=10 && v===b && v>end51 && v<start49 && !paved)
 if(!road49 || Math.abs(start49-end51-11)>.1 || Math.abs(west49-west51+4)>.1 ||
    road49[4]<6 || road49[1]-road49[4]/2<end51+1.5 || road49[1]+road49[4]/2>start49-1.5)
   throw Error('Неверный просвет между домами 51 и 49 или ширина проезда')
 for(const offset of [-4,4]){
   x=-20;y=road49[1]+offset
   for(let j=0;j<255;j++)move(.1,0)
   if(Math.abs(x-5.5)>.01 || Math.abs(y-road49[1]-offset)>.01)
     throw Error('Закрыт проход вдоль торца у въезда во двор 49')
 }
 const wall49=west49+width49
 const parapet49=facadeX(wall49+2,start49+1.68,4.54)[0]
 const stairs49=facadeX(wall49+2,start49+8.595,4.98)[0]
 const panel49=facadeX(wall49+2,start49+8.595,5.75)[0]
 if(!(parapet49>wall49+1.1 && stairs49<wall49-.1 && stairs49>wall49-.3 && Math.abs(panel49-wall49)<.01))
   throw Error('Неверные проёмы или вынос балкона на углу дома 49')
 // Смотрим перпендикулярно стене каждого корпуса, в том числе из угла двора.
 for(const [id,cx,cy,,a] of residences.filter(([id])=>['49','49/1','49/2'].includes(id))){
   function depthAt(u,h){
     const c=Math.cos(a),s=Math.sin(a)
     const origin=new T.Vector3(cx+u*c-9*s,h,cy+u*s+9*c)
     const ray=new T.Raycaster(origin,new T.Vector3(s,0,-c),0,3)
     return 2-ray.intersectObjects(scene.children)[0]?.distance
   }
   const window=depthAt(8.8125+2.67,5.52)
   const balcony=depthAt(-1.68,4.52)
   const glass=depthAt(-1.68,5.9)
   if(!(window<-.13 && window>-.2 && balcony>1.17 && glass>1.06 && glass<balcony-.05))
     throw Error('Неверное заглубление окон и лоджий у дома '+id+' '+[window,balcony,glass])
 }
 for(const hash of ['#yard49','#parking68']){
   const building=footprints.find(lot=>lot[5]===hash)
   if(!building)throw Error('На карте нет трансформаторной будки '+hash)
   const [u,v,w,d]=building
   x=u+w/2;y=v-.5
   for(let i=0;i<15;i++)move(0,.1)
   if(y>=v)throw Error('Можно пройти сквозь стену будки '+hash)
 }
 // Сравниваем лицевую поверхность парапета с остеклением и рамами обеих лоджий.
 function west493(start,v,h){
   const ray=new T.Raycaster(new T.Vector3(start,h,v),new T.Vector3(1,0,0),0,3)
   return ray.intersectObjects(scene.children)[0]?.point.x
 }
 for(const base of [3.9,6.79]){
   const parapet=west493(50.9,111.42,base+.65)
   for(const v of [111.42,111.7,111.81]){
     const glass=west493(50.9,v,base+2)
     if(!(parapet>51.77&&parapet<51.82&&glass>parapet+.06&&glass<51.94))
       throw Error('Неверный вынос остекления лоджии 49/3 на высоте '+base+' м, координаты '+[parapet,glass])
   }
 }
 for(const [v,h] of [[111.42,2.08],[108.05,5.49],[118.45,8.38],[174.25,2.08]]){
   const paneX=west493(52.6,v,h)
   if(!(paneX>53.13&&paneX<53.19))throw Error('Окно 49/3 вне проёма у '+[v,h,paneX])
 }
 // На боковине белой лоджии стекло тоже должно оставаться в пределах ограждения.
 // Проезд между торцами и тротуар к шести подъездам дома 45.
 x=-6;y=278
 for(let j=0;j<70;j++)move(.1,0)
 for(let j=0;j<100;j++)move(.1,.065)
 for(let j=0;j<80;j++)move(.1,3.39/80)
 for(let j=0;j<15;j++)move(.1,0)
 if(Math.abs(x-20.5)>.01||Math.abs(y-287.89)>.01)throw Error('Закрыт проход между 45 и 47 у '+[x,y])
 for(let j=0;j<1400;j++)move(0,.1)
 if(Math.abs(y-427.89)>.01)throw Error('Закрыт проезд вдоль 45 у '+[x,y])
 for(let i=0;i<6;i++){
   x=20.8;y=298.5+i*23
   for(let j=0;j<110;j++)move(-.1,0)
   if(!(x>11.28 && x<11.63))throw Error('Нет подхода к подъезду 45 у '+[x,y])
 }
 for(const entry of [48.5,71.5]){
   x=entry-1;y=404
   for(let j=0;j<80;j++)move(0,.1)
   if(!(y>410.4 && y<410.8))throw Error('Нет подхода к подъезду Фронтовых Бригад 3 у '+[x,y])
 }
 for(const entry of [359.25,391.75]){
   x=75;y=entry+1
   for(let j=0;j<80;j++)move(.1,0)
   if(!(x>81.4 && x<81.8))throw Error('Нет подхода к подъезду Фронтовых Бригад 5 у '+[x,y])
 }
 for(const door of [297.81,301.58,304.44]){
   x=103;y=door
   for(let j=0;j<50;j++)move(-.1,0)
   if(!(x>99.65 && x<100))throw Error('Неверная граница ТП 47Д у '+[x,y])
 }
 for(const v of [271.2,278.3]){
   const glazed=west493(8,v,9.2),open=west493(8,v,24.85)
   if(!(glazed>9.1&&glazed<9.22&&open>9.6&&open<10))throw Error('Неверные лоджии торца 47 '+[v,glazed,open])
 }
 for(const entry of [23.5,50.5,77.5,104.5]){
   x=entry;y=288
   for(let j=0;j<60;j++)move(0,-.1)
   if(!(y>282.8 && y<283.3))throw Error('Нет подхода к подъезду 47 у '+[x,y])
   for(const [u,start,dir,face] of [[entry+6.68,282.25,-1,282],[128-entry-6.84,266.75,1,267]]){
     const hit=new T.Raycaster(new T.Vector3(u,6.07,start),new T.Vector3(0,0,dir),0,3.1)
       .intersectObjects(scene.children)[0]?.point.z
     const depth=(hit-face)*dir
     if(!(depth>.1 && depth<1))throw Error('Остекление 47 вне ниши у '+[u,face,hit])
   }
 }
 const side493=h=>new T.Raycaster(new T.Vector3(52.48,h,109),new T.Vector3(0,0,1),0,1)
   .intersectObjects(scene.children)[0]?.point.z
 const sideDepth=side493(8.79)-side493(7.44)
 if(!(sideDepth>.035&&sideDepth<.14))throw Error('Неверная глубина бокового стекла 49/3, м '+sideDepth)
 // Проверяем ширину и перекрытие прохода отдельно от препятствий для игрока.
 function passageHit(direction){
   const ray=new T.Raycaster(new T.Vector3(55,1.55,177.31),direction,0,3)
   return ray.intersectObjects(scene.children)[0]?.distance
 }
 const span=passageHit(new T.Vector3(0,0,1))+passageHit(new T.Vector3(0,0,-1))
 const ceiling=1.55+passageHit(new T.Vector3(0,1,0))
 if(!(span>2&&span<2.2&&ceiling>3&&ceiling<3.35))
   throw Error('Неверные габариты прохода между 49/3 и 49/2, м '+[span,ceiling])
 x=50.7;y=177.81
 for(const direction of [1,-1]){
   const target=x+direction*11
   for(let j=0;j<110;j++)move(direction*.1,0)
   if(Math.hypot(x-target,y-177.81)>.01)throw Error('Закрыт проход между 49/3 и 49/2 у '+[x,y])
 }
 x=51.5;y=177.31
 for(const [u,v] of [[57.1,177.31],[64,183],[78,190]]){
   const dx=(u-x)/160,dy=(v-y)/160
   for(let j=0;j<160;j++)move(dx,dy)
   if(Math.hypot(x-u,y-v)>.01)throw Error('Перекрыта дорожка от 49/3 к школьному забору у '+[x,y])
 }
 // Отражения рассчитываются только для ближайшего двора.
 const pools=scene.children.filter(m=>m.isReflector)
 for(const [u,v,name] of [[221,15,'Лужи во дворе 20/1'],[90,111,'Лужи у школьного забора'],[45,108,'Лужи у дома 49/3'],[46,154,'Лужи у дома 49/3'],[50,10,null]]){
   showPuddles(u,v)
   const visible=pools.filter(m=>m.visible)
   if(visible.length!==(name?1:0) || name && visible[0].name!==name)
     throw Error('Неверный набор отражений около '+u+', '+v)
 }
 function roofHeight(u,v){
   return new T.Raycaster(new T.Vector3(u,15,v),new T.Vector3(0,-1,0),0,9).intersectObjects(scene.children)[0]?.point.y
 }
 // Луч проходит между козырьками соседних окон мансарды.
 const profile=[roofHeight(200.45,54),roofHeight(204,54),roofHeight(207.2,55.64),roofHeight(186,59)]
 const [ridge,slope,eave,wing]=profile
 if(!(ridge>12.5 && slope>10 && slope<ridge && eave>7.5 && eave<9 && wing>12.5))
   throw Error('Неверный профиль мансарды детского сада № 264, высоты '+profile)
 x=221.59;y=10
 for(let i=0;i<80;i++)move(0,.1)
 if(!(y>15.5 && y<16.2))throw Error('Не удалось пройти через лужи до припаркованной машины у 20/1')
 x=213.5;y=10
 for(let i=0;i<34;i++)move(0,.1)
 if(y<13.35)throw Error('Закрыт вход на площадку во дворе 20/1')
 // Сравниваем вынос витрин и аптеки с плоскостью жилых этажей.
 function west53(y,z){
   const ray=new T.Raycaster(new T.Vector3(-26,z,y),new T.Vector3(1,0,0),0,24)
   return ray.intersectObjects(scene.children)[0]?.point.x
 }
 const front53=west53(9,3.63)
 if(!(Math.abs(west53(9,9)-front53-7.2)<.3 && Math.abs(front53-west53(-10,2.4)-6.1)<.25))
   throw Error('Неверный выступ витрин или аптеки дома 53')
 const gap53=[-1,1].map(s=>new T.Raycaster(new T.Vector3(-3,3.7,28.7),new T.Vector3(0,0,s),0,10)
   .intersectObjects(scene.children)[0]?.distance)
 if(!(Math.abs(gap53[0]+gap53[1]-13.4)<.2))throw Error('Неверный просвет между пристройкой и домом 51')
 const frontY=railwayY(64.42,2)
 const [gateX]=facadeX(67.8,-19.48,1.9)
 if(!(railwayY(64.42,8)-frontY>8.5 && railwayY(63.53,2)-frontY>.12 && gateX>65.69 && gateX<65.89))
   throw Error('Неверный вынос пристройки или положение ворот у арки 53/1')
 const [west,,width]=footprints.find(([x,y,,d])=>x<-53&&y===-17&&d===108)
 const [glass,back]=facadeX(west+width+2,37,5.23)
 const [panel]=facadeX(west+width+2,38.38,5.23)
 if(!(panel-glass>.12 && glass-back>.10)) throw Error('Стекло дальнего дома совпало со стеной')
 // Луч начинается между ветками и оконной решёткой.
 for(let floor=0;floor<9;floor++){
   const z=floor===0?2.11:5.48+(floor-1)*2.89
   const [flat]=facadeX(7.5,42.41,z)
   const [stair]=facadeX(7.5,45.1,z-.95)
   if(!(flat<6.9 && flat>6.75 && (!floor || stair<6.9 && stair>6.75)))
     throw Error('Неверные проёмы дома 51 на этаже '+(floor+1))
 }
 for(const v of [44.8125,62.4375,80.0625,97.6875]){
   const [door]=facadeX(9,v,1.6)
   const [canopy]=facadeX(9,v,2.6)
   if(!(door>7 && door<7.2 && canopy>8.7))throw Error('Неверная глубина входа дома 51 у '+v)
 }
 if(Math.abs(facadeX(7.5,39.77,2.11)[0]-7)>.01 || facadeX(7.5,42.1325,2.11)[0]<7.05)
   throw Error('У угла дома 51 должно быть одно окно с решёткой')
 if(facadeX(9,42.41,28.37).length) throw Error('Лишний этаж дома 51')
 for(const hash of [...districtViews.map(([name])=>name),'#corner','#20','#ferina','#peace','#20-1','#yard201','#bins201','#clinic-corner','#railway201','#53-2','#railway-annexes','#yanabi-south','#yurmaty','#shoppers','#traffic','#crossing53','#market-gate','#yanabi-north','#north68','#east68','#20-2','#entry202','#22А','#262','#school','#drive49','#yard49','#court49','#passage49','#bins49','#parking68','#field','#trail','#court','#264','#drive','#playground','#stairs','#51','#annex','#garden51','#garages','#entry531','#cars','#yard531','#boulevard51','#stores51','#animals','#cat','#bus','#passengers','#cool-man','#driver','#dok-view','#dok','#stop-rail','#stop-school','#stop-ferina']){
   const [startX,startY]=viewpoints.get(hash)
   x=startX;y=startY;move(0,0)
   if(Math.hypot(x-startX,y-startY)>.001)throw Error('Точка обзора пересекает препятствие '+hash)
 }
 // Над пристройками остаётся просвет, справа магазин примыкает к дому.
 function northFace(u,z){
   return new T.Raycaster(new T.Vector3(u,z,-24),new T.Vector3(0,0,1),0,26).intersectObjects(scene.children)[0]?.point.z
 }
 if(!(northFace(277,9)>-4 && northFace(277,9)<-3 && northFace(277,2)<-18.9 &&
      Math.abs(northFace(259,2)+20.44)<.25 && !northFace(259,9)))throw Error('Смешаны контуры пристроек и жилых этажей')
 x=262.5;y=-27
 for(let j=0;j<170;j++)move(0,.1)
 for(let j=0;j<110;j++)move(-2/110,.1)
 for(let j=0;j<50;j++)move(-.05,.1)
 if(Math.hypot(x-258,y-6)>.01)throw Error('Закрыт проход между домами 20 и 20/1')
 // Проверяем взаимное положение жилых корпусов независимо от угла обзора.
 const [west20,start20,,length20]=footprints.find(lot=>lot[4]==='20')
 const [west22,start22,width22,length22]=footprints.find(lot=>lot[4]==='22')
 const gap=start22-(start20+length20)
 if(gap<1||gap>5||west22+width22>=west20||Math.abs(length20/length22-.5)>.06)
   throw Error('Неверное положение торцов 20 и 22, просвет '+gap)
 x=232;y=start22-gap/2
 for(let j=0;j<390;j++)move(.1,0)
 if(x<270.9)throw Error('Закрыт проход между торцами 20 и 22')
 // Проверяем обе половины центрального блока на всех жилых этажах дома 20.
 function yardFace20(u,z){
   return new T.Raycaster(new T.Vector3(260,z,center20+u),new T.Vector3(1,0,0),0,4).intersectObjects(scene.children)[0]?.point.x
 }
 for(let i=0;i<11;i++){
   const base=3.92+i*2.89
   for(const side of [-1,1]){
     const wall=yardFace20(side*2.42,base+1.94)
     const slab=yardFace20(side*1.15,base+.56)
     const inset=yardFace20(side*1.15,base+1.94)-wall
     if(!(Math.abs(slab-wall)<.01 && inset>.08 && inset<.3))throw Error('Глубина лоджии дома 20, этаж '+(i+2)+' '+[wall,slab,inset,side])
   }
 }
 // Из двора доходим до каждой двери и проверяем открытые переходы над ней.
 for(const v of entries20){
   x=254;y=v
   for(let j=0;j<85;j++)move(.1,0)
   if(x<261.8||x>262.1||elevation20(x,y)<.8)throw Error('Закрыт вход дома 20 у '+v)
   const hit=(z)=>new T.Raycaster(new T.Vector3(260,z,v-1),new T.Vector3(1,0,0),0,4).intersectObjects(scene.children)[0]?.point.x
   for(let j=0;j<11;j++){
     const base=3.92+2.89*j
     if(!(hit(base+.5)<261.2&&hit(base+1.6)>262))throw Error('Неверная глубина перехода дома 20, этаж '+(j+2))
   }
   if(hit(39))throw Error('Лишний этаж над домом 20')
 }
 // Сравниваем облицовку и стекло каждой лоджии с соседним простенком.
 for(const door of doors201){
   for(const side of [-1,1]){
     for(let row=0;row<8;row++){
       const z=5.56+2.89*row
       const u=door+side*7.02+.18
       const wall=facadeY(door+side*2.85,z)
       const slab=facadeY(u,z-1.32)
       const inset=wall-facadeY(u,z)
       if(!(Math.abs(wall-slab)<.012 && inset>.12 && inset<.23))throw Error('Выступ лоджии 20/1 у '+u+' на этаже '+(row+2))
     }
   }
   x=door;y=9
   for(let j=0;j<67;j++)move(0,-.1)
   if(elevation201(x,y)<.5||y>3.4)throw Error('Закрыт вход дома 20/1 у '+door)
 }
 x=170;y=183.5
 for(let j=0;j<110;j++)move(-.1,0)
 if(schoolElevation(x,y)<1||x<159)throw Error('Закрыта лестница на торце лицея')
 x=119;y=132.4
 for(let j=0;j<420;j++)move(.1,0)
 if(x<160.9)throw Error('Полоса препятствий перекрывает беговую дорожку')
 x=117.6;y=136
 for(let j=0;j<140;j++)move(0,.1)
 if(y<149.1||schoolElevation(x,y)<.7)throw Error('Закрыта лестница со стороны спортплощадки')
 for(const height of [2.13,5.21,8.29]){
   const ray=new T.Raycaster(new T.Vector3(145.35,height,170),new T.Vector3(0,0,1),0,8)
   const z=ray.intersectObjects(scene.children)[0]?.point.z
   if(!(z>176.7&&z<176.97))throw Error('Неверная плоскость окон учебного корпуса на высоте '+height)
 }
 x=-21.9;y=19
 for(let j=0;j<120;j++)move(0,.1)
 if(y<30.9)throw Error('Закрыт проход с тротуара у киоска')
 // На одной линии расположены витрины трёх домов и облицовка над ними.
 for(const [wall,shop] of [[65.81,30],[92.16,115],[177.11,209]]){
   const panel=northFace(wall,10.5), front=northFace(shop,2)
   if(!(Math.abs(panel+13.05)<.05 && Math.abs(front+20.44)<.2 && northFace(shop,4.35)>-14))
     throw Error('Неверный вынос пристройки у '+shop+' м, фасад '+panel+', витрина '+front+', над крышей '+northFace(shop,4.35))
 }
 for(const u of [96,112,131.4,147.8,198.1,237]){
   x=u;y=-22
   for(let j=0;j<45;j++)move(0,.1)
   if(railwayElevation(x,y)<.26||y<-19.98)throw Error('Закрыта входная ниша с переулка у '+u)
 }
 // Со двора на втором этаже обычные окна, выше две пары лоджий.
 function yard202Y(x,z){
   const ray=new T.Raycaster(new T.Vector3(x,z,7),new T.Vector3(0,0,-1),0,3)
   return ray.intersectObjects(scene.children)[0]?.point.z
 }
 for(const side of [-1,1]){
   for(const u of [4.5,8.35]){
     const column=164.5+side*u
     if(!(yard202Y(column,5.7)<5.2))throw Error('Закрыто окно под лоджией 20/2 у '+column)
     for(let i=0;i<7;i++){
       if(!(yard202Y(column,7.6+i*2.9)>6.35))throw Error('Нет выноса лоджии 20/2 на этаже '+(i+3))
     }
   }
 }
 if(!(yard202Y(163.23,1.52)>5.45 && yard202Y(163.23,2.52)>6.5 && yard202Y(159.7,3.04)<5.25))
   throw Error('Неверный профиль двери, козырька или стеклоблоков 20/2')
 x=163.23;y=9
 for(let j=0;j<42;j++)move(0,-.1)
 if(!(y>5.6&&y<5.85))throw Error('Перекрыта дверь 20/2 или можно пройти сквозь неё, y='+y)
 // Две непрерывные полосы остекления и две выступающие лоджии у вставки.
 for(const side of [-1,1]){
   const windowX=164.5+side*1.98
   if(!(northFace(164.5+side*5.2,12)<-6 && northFace(windowX,12)>-5.22 && northFace(windowX,16)>-5.22))
     throw Error('Неверный профиль вставки 20/2')
 }
 x=164.5;y=-11
 for(let j=0;j<57;j++)move(0,.1)
 if(infillElevation(x,y)<.87||y<-5.65)throw Error('Закрыта лестница вставки 20/2')
 x=93;y=-22
 for(let j=0;j<1660;j++)move(.1,0)
 if(x<258.9)throw Error('Перекрыт тротуар у '+x)
 for(const u of [131.4,198.1,156,173]){
   const crossing=u<152||u>177
   x=u;y=crossing?-44:-32.5
   const end=crossing?-22:9
   for(let j=0;j<(crossing?220:415);j++)move(0,.1)
   if(y<end-.01||Math.abs(x-u)>.01)throw Error('Перекрыт проход с переулка у '+u+' на '+x+', '+y)
 }
 const counts={'49':6,'49/1':2,'49/2':2,'49/3':4,'24':6,'24/1':2,'24/2':2,'24/3':4,'22':4}
 for(const [id,cx,cy,n,a] of residences){
   if(n!==counts[id])throw Error('Неверное количество подъездов '+id)
   for(let j=0;j<n;j++){
     const offset=(j+.5-n/2)*17.625
     const ox=cx+offset*Math.cos(a),oy=cy+offset*Math.sin(a)
     x=ox-13*Math.sin(a); y=oy+13*Math.cos(a)
     for(let k=0;k<52;k++)move(.11*Math.sin(a),-.11*Math.cos(a))
     if(Math.hypot(x-ox,y-oy)>7.52)throw Error('Закрыт подход к подъезду '+[id,j+1,x,y])
   }
   delete counts[id]
 }
 if(Object.keys(counts).length)throw Error("Не все дома построены")
 x=-14.8;y=65.12
 for(let k=0;k<37;k++)move(.1,0)
 if(storeElevation51(x,y)<.78)throw Error('Не удалось подняться к магазинам дома 51')
 x=34.13;y=42;move(.2,0);if(x>34.19)throw Error("Проход сквозь ограду")
 x=66;y=14.05;move(0,.15)
 if(y>14.12)throw Error('Игрок прошёл сквозь стену постройки у 53/1')
 // Проверяем проезд длинного кузова мимо машин и ограждений за полный круг.
 const testScene=new T.Scene()
 const startVehicles=barriers.length
 const testBus=bus=await createBus(testScene)
 const man=testScene.getObjectByName('Пассажир в футболке')
 const scanned=man.getObjectByName('Nathan')
 const joint=name=>scanned.skeleton.getBoneByName(name)
 const hip=joint('hips'), head=joint('head')
 if(!scanned.material.map?.image.width || scanned.geometry.index.count>27000)
   throw Error('Нет текстуры пассажира или загружен исходный скан')
 const cool=testScene.getObjectByName('Cool Man')
 const wheel=testScene.getObjectByName('Руль')
 const driver=testScene.getObjectByName('Водитель ЛиАЗа')
 const driverHead=driver.getObjectByName('head')
 const hand=cool.getObjectByName('RightHand')
 const coolHips=cool.getObjectByName('Hips')
 let saluted=false,coolSeated=false,steered=false,checkedDoors=false
 const gaze=head.rotation.y
 if(!scanned.isSkinnedMesh || man.position.y>.1 || hip.position.y<.85)throw Error('Пассажир не ждёт у остановки')
 let stepped=false, seated=false
 const pedestrians=testScene.getObjectByName('Тени пассажиров на тротуаре')
 if(pedestrians.count!==20)throw Error('Очередь у павильона не собралась')
 const customers=testScene.getObjectByName('Тени покупателей Юрматы')
 if(customers.count!==13)throw Error('Не все покупатели появились на рынке')
 const shoppingMen=[]
 for(const name of ['Покупатель в футболке','Cool Man в пальто']){
   const men=testScene.children.filter(node=>node.name===name)
   const shoppers=men.filter(node=>node.getObjectByName('Сумка с покупками'))
   const waiting=men.find(node=>!node.getObjectByName('Сумка с покупками')&&node.position.y<.1&&node.position.x>0)
   if(shoppers.length<2||!waiting)throw Error('Нет покупателей или очереди на остановке '+name)
   const outfit=node=>{
     let color
     node.traverse(part=>{
       if(part.name==='Nathan')color=part.material.userData.shirt
       if(part.material?.name.startsWith('Wolf3D_Outfit_Top'))color=part.material.color.getHex()
     })
     return color
   }
   if(new Set(shoppers.map(outfit)).size<2)throw Error('Одинаковые костюмы '+name)
   shoppingMen.push(...shoppers)
 }
 const women=['Modern Indian Woman','Maxine','Woman'].map(name=>{
   const models=testScene.children.filter(node=>node.name===name)
   const shopper=models.find(node=>node.getObjectByName('Сумка с покупками'))
   const passenger=models.find(node=>node.position.x> -27&&node.position.x< -23&&node.position.z>25&&node.position.z<46)
   const body=node=>node.children.find(child=>child.isSkinnedMesh)
   if(!shopper||!body(shopper)?.material.map.image.width)throw Error('Не загружена покупательница '+name)
   const other=models.find(node=>node!==shopper)
   if(!other||body(other).skeleton===body(shopper).skeleton||body(other).geometry!==body(shopper).geometry)
     throw Error('Неверное копирование скелета или геометрии '+name)
   return {shopper,passenger,bag:shopper.getObjectByName('Сумка с покупками'),walked:false}
 })
 if(women.filter(w=>w.passenger).length<2)throw Error('Пассажирки не появились у обеих дверей')
 const hull=barriers.at(-1)
 const allCars=testScene.children.filter(node=>node.userData.paint)
 const staticPlates=scene.getObjectByName('Госномера на стоянках')
 const registrations=[...staticPlates.userData.numbers]
 if(registrations.length!==parked.length)throw Error('Не у всех припаркованных машин есть госномера')
 const liaz=testScene.children.find(node=>node.position===testBus.position)
 for(const vehicle of [...allCars,liaz]){
   const pair=vehicle?.getObjectByName('Госномер')
   if(!pair?.isMesh || pair.material.map!==staticPlates.material.map)throw Error('Нет общего атласа номеров')
   registrations.push(pair.userData.number)
   const {position,uv}=pair.geometry.attributes
   const faces=[[],[]]
   for(let i=0;i<position.count;i++){
     if(uv.getX(i)>0)faces[position.getZ(i)>0?0:1].push(uv.getX(i),uv.getY(i))
   }
   if(!faces[0].length || faces[0].join()!==faces[1].join())throw Error('Нет пары одинаковых знаков '+vehicle.name)
 }
 if(registrations.some(n=>!/^[АВЕКМНОРСТУХ][0-9]{3}[АВЕКМНОРСТУХ]{2} 102$/.test(n)) ||
   new Set(registrations).size!==registrations.length)throw Error('Неверный формат или повтор госномера')
 const fleet=allCars.slice(0,20)
 if(allCars.length!==fleet.length+4)throw Error('Недостаточно машин для движения во дворах')
 if(fleet.length!==20 || new Set(fleet.map(c=>c.name)).size!==10)throw Error('Неполный набор автомобилей')
 for(const car of fleet){
   const same=fleet.filter(c=>c.name===car.name)
   if(same.length!==2||same[0].userData.paint===same[1].userData.paint)throw Error('Нет двух расцветок '+car.name)
   const body=car.getObjectByName('body')
   const surfaces=new Set(body.geometry.attributes._surface.array)
   if(!surfaces.has(1)||!surfaces.has(2)||!surfaces.has(3))throw Error('Нет краски, стёкол или фар '+car.name)
   if(car.children.filter(n=>n.name.startsWith('wheel-')).length!==4)throw Error('Нет четырёх колёс '+car.name)
 }
 const logan=fleet.find(car=>car.name==='Dacia Logan').getObjectByName('body').geometry
 const logans=parked.filter(car=>car.geometry===logan)
 if(new Set(logans.map(car=>car.paint)).size<5 ||
    !logans.some(car=>car.paint===0x101114 && Math.hypot(car.x-104.5,car.z-293.3)<.01))
   throw Error('Нет чёрного Логана у подъезда 4 дома 47 или недостаточно расцветок')
 const niva=fleet.find(car=>car.name==='Lada Niva')
 const nivaBody=niva.getObjectByName('body').geometry
 const nivaWheel=niva.getObjectByName('wheel-front-left').geometry
 if(nivaBody.index.count+4*nivaWheel.index.count>30000 || !parkedGeometry.has(nivaBody))
   throw Error('Нива слишком детализирована или её нет на стоянках')
 // При прокатывании шины высота оси должна меняться меньше чем на миллиметр.
 const tire=niva.getObjectByName('wheel-front-left')
 const point=new T.Vector3(),rimPoints=[]
 const vertices=tire.geometry.attributes.position
 for(let i=0;i<vertices.count;i++){
   point.fromBufferAttribute(vertices,i).multiply(tire.scale)
   if(Math.hypot(point.y,point.z)>tire.position.y-.001)rimPoints.push(point.clone())
 }
 for(let i=0;i<360;i++){
   const angle=i*Math.PI/180
   const radius=Math.max(...rimPoints.map(p=>p.y*Math.cos(angle)+p.z*Math.sin(angle)))
   if(Math.abs(radius-tire.position.y)>.001)throw Error('Биение колеса Нивы '+radius)
 }
 const trafficGeometry=new Set(allCars.flatMap(car=>car.children.map(part=>part.geometry)))
 for(const g of parkedGeometry)if(!trafficGeometry.has(g))throw Error('Стоянка дублирует геометрию транспорта')
 const carMesh=testScene.getObjectByName('ВАЗ-2110')
 const frontWheel=carMesh.getObjectByName('wheel-front-left')
 const startCar=carMesh.position.clone()
 const moving=barriers.slice(startVehicles)
 const nearby=barriers.slice(0,startVehicles).filter(([x,y])=>x<-19 || x>285 || y< -22 || y>230)
 if(moving.length!==allCars.length+1)throw Error('Не загружены автомобили')
 function overlaps(a,b) {
   const dx=a[0]-b[0],dy=a[1]-b[1]
   function separated(u,v){
     const c=Math.abs(u[4]*v[4]+u[5]*v[5]),s=Math.abs(u[4]*v[5]-u[5]*v[4])
     return Math.abs(dx*u[4]+dy*u[5])>=u[2]+c*v[2]+s*v[3] ||
       Math.abs(dy*u[4]-dx*u[5])>=u[3]+s*v[2]+c*v[3]
   }
   return !separated(a,b)&&!separated(b,a)
 }
 // На старте четыре места заняты. Отслеживаем именно те же кузова до включения в поток.
 const drivewayCars=moving.slice(fleet.length,allCars.length)
 const spaces=drivewayCars.map(([u,v])=>[u,v])
 const lanes49=new Set()
 const merged=new Set(),replacement=new Set(),backedIn=new Set()
 const yardWalls=barriers.slice(0,startVehicles).filter(([u,v,w,d])=>
    u+w+d> -27 && u-w-d<46 && v+w+d>1 && v-w-d<124)
 const lastCarPos=moving.map(m=>m.slice())
 function checkYards(i){
   moving.forEach((v,j)=>{
     if(v===hull)return
     const prev=lastCarPos[j],dx=v[0]-prev[0],dy=v[1]-prev[1]
     if(!(Math.hypot(dx,dy)<.6))throw Error('Скачок машины у '+v)
     if(j>=fleet.length && v[0]< -27.8 && v[1]<(j<fleet.length+2?21:102))merged.add(j)
     if(v[0]>-19 && v[0]<-8 && v[1]>end51 && v[1]<start49 && Math.abs(dx)>.001){
       const side=Math.sign(dx)
       const offset=(v[1]-road49[1])*side
       if(offset<v[2] || offset+v[2]>road49[4]/2)throw Error('Машина вышла за пределы своей полосы у 49')
       lanes49.add(side)
     }
     if(v[0]>-27 && v[0]<45 && v[1]>2 && v[1]<123){
       if(i%3===0)for(const obj of yardWalls)if(overlaps(v,obj))throw Error('Касание во дворе '+v+' с '+obj)
       if(dy*v[4]-dx*v[5]<-.01)backedIn.add(j)
       spaces.forEach(([u,w],k)=>{
         if(j!==fleet.length+k && Math.hypot(v[0]-u,v[1]-w)<.001 && backedIn.has(j))replacement.add(k)
       })
     }
     prev[0]=v[0];prev[1]=v[1]
   })
 }
 const marketStreet=barriers.slice(0,startVehicles).filter(([x,y])=>x<0 && y<55 && y> -60).concat(moving)
 const fromMarket=new Set(),atHouse=new Set()
 let walked=false
 const positions=customers.instanceMatrix.array
 const startY=positions[6*16+14]
 function checkMarket(){
   for(const shopper of shoppingMen){
     const bag=shopper.getObjectByName('Сумка с покупками')
     const body=shopper.getObjectByName('Nathan')
     if(body && (body.geometry!==scanned.geometry || body.skeleton===scanned.skeleton ||
       Math.abs(body.getObjectByName('grip'+bag.parent.name.at(-1)).rotation.z)<.4))
       throw Error('Не разделены позы пассажира и покупателя или пальцы не держат сумку')
     const vertical=new T.Vector3(0,1,0).transformDirection(bag.matrixWorld)
     const grip=shopper.worldToLocal(bag.getWorldPosition(new T.Vector3()))
     if(!(vertical.y>.98&&grip.y>.6&&grip.y<1&&Math.abs(grip.x)>.26))
       throw Error('Сумка задевает ноги или поднята слишком высоко '+shopper.name+' '+grip.toArray())
   }
   for(const woman of women){
     const {bag,shopper}=woman
     const vertical=new T.Vector3(0,1,0).transformDirection(bag.matrixWorld)
     if(!(vertical.y>.98&&bag.position.length()<.13))throw Error('Неверная поза сумки '+shopper.name)
     const leg=side=>shopper.getObjectByName(side+'UpLeg')
     if(Math.abs(leg('Left').rotation.x-leg('Right').rotation.x)>.25)woman.walked=true
   }
   for(let k=0;k<customers.count;k++){
     const u=positions[k*16+12],v=positions[k*16+14]
     if(u< -44.4)fromMarket.add(k)
     if(fromMarket.has(k)&&u> -22)atHouse.add(k)
     if(k===6&&Math.abs(v-startY)>5)walked=true
     if(u> -44.4&&u< -26.5&&Math.abs(v+13)>1.45)throw Error('Переход вне зебры '+[k,u,v])
     const person=[u,v,.233,.233,1,0]
     for(const obj of marketStreet)if(overlaps(person,obj))throw Error('Покупатель задел препятствие '+[k,u,v]+' с '+obj)
     for(let j=0;j<k;j++){
       if(Math.hypot(u-positions[j*16+12],v-positions[j*16+14])<.75)throw Error('Покупатели столкнулись '+[k,j,u,v])
     }
   }
 }
 // На прямом участке у витрин опорный кед должен оставаться на месте несколько кадров.
 const modern=testScene.children.find(n=>n.name==='Modern Indian Woman'&&Math.abs(n.position.x+46.65)<.1)
 const feet=['LeftFoot','RightFoot'].map(name=>modern.getObjectByName(name))
 const freeWrist=modern.getObjectByName('LeftHand')
 const freeFinger=modern.getObjectByName('LeftHandIndex1')
 const gripFinger=modern.getObjectByName('RightHandIndex1')
 if(!(Math.abs(freeFinger.rotation.z)<.2&&Math.abs(gripFinger.rotation.z)>1))
   throw Error('Свободная кисть и хват сумки не различаются')
 const wristRange=new T.Box3()
 const lastFeet=feet.map(()=>new T.Vector3())
 const planted=[0,0]
 let visits=0,open=false,opposite=false,alighted=false,boarded=false
 for(let i=0;i<7200&&visits<6;i++){
   testBus.update(.04,18.4,5.32)
   if(i<65)wristRange.expandByPoint(modern.worldToLocal(freeWrist.getWorldPosition(new T.Vector3())))
   if(i<65)feet.forEach((foot,j)=>{
     const p=foot.getWorldPosition(new T.Vector3())
     if(i>10&&p.y<.17&&p.distanceTo(lastFeet[j])<.003)planted[j]++
     lastFeet[j].copy(p)
   })
   if(i%4===0)checkMarket()
   checkYards(i)
   if(i===25 && (carMesh.position.distanceTo(startCar)<3 || !frontWheel.rotation.x))throw Error('Машина или колесо неподвижны')
   for(let k=0;k<moving.length;k++){
     const v=moving[k]
     for(let j=0;j<k;j++)if(overlaps(v,moving[j]))throw Error('Столкновение '+v+' и '+moving[j])
     if(v===hull || i%4===0)for(const obj of nearby)if(overlaps(v,obj))throw Error('Касание на маршруте '+v+' с '+obj)
   }

   if(visits===0 && hand.getWorldPosition(new T.Vector3()).y>1.5)saluted=true
   if(visits===1&&testBus.speed>0)for(const {passenger} of women){
     if(passenger&&(passenger.position.y!==1||passenger.getObjectByName('Hips').position.y>.6))
       throw Error('Пассажирка не села в автобус '+passenger.name)
   }
   if(testBus.speed>0 && visits===1 && cool.position.y===1 && coolHips.position.y<.65)coolSeated=true
   if(testBus.doors===1 && driverHead.rotation.y<-.4)checkedDoors=true
   if(wheel.rotation.z<-.3)steered=true
   if(i%8===0){
     for(const [side,sign] of [['L',-1],['R',1]]){
       const palm=driver.getObjectByName('elbow'+side).localToWorld(new T.Vector3(sign*.009,-.337,-.034))
       const rim=wheel.localToWorld(new T.Vector3(sign*.21,.03,0))
       if(!(palm.distanceTo(rim)<.005))throw Error('Кисть водителя не на руле '+palm.distanceTo(rim))
     }
   }
   if(cool.position.y>.9 && testBus.doors===1 && !coolSeated && i%5===0){
     cool.updateMatrixWorld(true)
     const bounds=new T.Box3().setFromObject(cool,true)
     if(!(bounds.max.y<2.59 && bounds.min.y>cool.position.y-.05))throw Error('Cool Man пересекает пол или потолок')
   }
   if(man.position.y>.95 && testBus.doors===1){
     man.updateMatrixWorld(true)
     const top=head.getWorldPosition(new T.Vector3()).y+.17
     if(!Number.isFinite(top) || top>2.59)throw Error('Пассажир задел потолок '+top)
   }
   if(man.position.y>.1 && man.position.y<.99 &&
      Math.abs(joint('kneeL').rotation.x-joint('kneeR').rotation.x)>.25)stepped=true
   if(testBus.speed>0 && visits===1 && man.position.y===1 && hip.position.y<.6 &&
      joint('thighL').rotation.x>1.3 && joint('kneeR').rotation.x< -1.2)seated=true
   if(pedestrians.count===24 && testBus.doors===1)alighted=true
   if(alighted && pedestrians.count===20 && testBus.doors===1)boarded=true
   if(testBus.speed>0 && pedestrians.count!==20)throw Error('ЛиАЗ уехал во время посадки')
   if(testBus.doors>0 && testBus.speed>0)throw Error('ЛиАЗ тронулся с открытыми дверями')
   if(testBus.doors===1 && !open){
     const stop=stops[visits%stops.length]
     if(Math.hypot(hull[0]-stop.x,hull[1]-stop.y)>.01)throw Error('Двери открылись вне остановки')
     const traveller=passenger(testBus)
     for(const z of testBus.doorOffsets){
       const point=stop.at(2.6,z)
       if(!traveller.nearestDoor(...point)?.reachable)throw Error('Дверь недоступна на '+stop.name)
       ;[x,y]=point
       move(0,0)
       if(Math.hypot(x-point[0],y-point[1])>.01)throw Error('Нет прохода на '+stop.name)
     }
     visits++
   }
   open=testBus.doors===1
   if(hull[0]>294 && hull[1]>100)opposite=true
 }
 if(lanes49.size!==2)throw Error('Нет движения в обе стороны у дома 49')
 if(merged.size!==4 || !replacement.has(0) || !replacement.has(2))
   throw Error('Машины не выехали на бульвар или не сменились на стоянках '+[...merged]+' / '+[...replacement])
 if(!(wristRange.min.z<-.06&&wristRange.max.z>.09))
   throw Error('Кисть не проходит вдоль бедра при ходьбе')
 if(Math.min(...planted)<10)throw Error('Скольжение ног у покупательницы в очках '+planted)
 if(women.some(w=>!w.walked))throw Error('Не отработала ходьба покупательницы')
 if(!walked||atHouse.size!==6)throw Error('Не завершена прогулка вдоль рынка или переход к дому 53 '+atHouse.size)
 if(!alighted||!boarded)throw Error('Не завершён обмен пассажиров')
 if(visits!==6||!opposite)throw Error('ЛиАЗ не прошёл полный круг '+visits)
 if(!saluted || !coolSeated)throw Error('Cool Man не поприветствовал автобус или не занял место')
 if(!steered || !checkedDoors)throw Error('Водитель не повернул руль или не проверил посадку')
 if(!stepped || !seated || head.rotation.y===gaze)throw Error('Не отработала анимация пассажира в футболке')
 for(let i=0;i<110;i++)testBus.update(.04,18.4,5.32)
 if(cool.position.y>.1 || coolHips.position.y<.9)throw Error('Cool Man не вышел из ЛиАЗа после круга')
 if(man.position.y>.1 || hip.position.y<.8)throw Error('Пассажир не вышел из ЛиАЗа после круга')
 // Игрок занимает проезд перед капотом, затем отходит и проходит через освободившееся место.
 testBus.arrive(25)
 const lead=drivewayCars[0]
 for(let i=0;i<150;i++)testBus.update(.04,27.16,8.35)
 if(lead[1]<10.95 || lead[1]>11.63)throw Error('Машина не остановилась перед игроком во дворе '+lead)
 for(let i=0;i<180;i++)testBus.update(.04,18.4,5.32)
 if(lead[0]>18)throw Error('Машина не продолжила выезд')
 x=27.16;y=11.64;move(0,0)
 if(x!==27.16||y!==11.64)throw Error('На пустом месте осталось препятствие')
 // Пешеход на встречной полосе перед первой машиной.
 testBus.arrive(25)
 const oncoming=moving[fleet.length/2]
 const crossingY=oncoming[1]+14
 for(let i=0;i<130;i++)testBus.update(.04,-34.5,crossingY)
 if(crossingY-oncoming[1]<3.4 || crossingY-oncoming[1]>4)throw Error('Машина не остановилась перед игроком')
 for(let i=0;i<60;i++)testBus.update(.04,-22,crossingY)
 if(oncoming[1]<crossingY)throw Error('Машина не продолжила движение')
 testBus.arrive(20)
 for(let i=0;i<180;i++)testBus.update(.04,-28.05,41)
 if(testBus.speed>0 || hull[1]<47)throw Error('Автобус не пропустил пешехода')
 rider=passenger(testBus)
 rider.interact(-25,35)
 if(rider.aboard) throw Error('Посадка на ходу')
 testBus.arrive()
 for(let i=0;i<120;i++)rider.update(.04,-25,35)
 if(rider.action(-25,37.55)||rider.action(-21,33)||rider.action(-29,34.75))throw Error('Посадка вдали от дверей')
 if(!rider.action(-25.5,40.37))throw Error('Нельзя сесть через заднюю дверь')
 ;[x,y,yaw]=viewpoints.get('#bus')
 for(let j=0;j<68&&!rider.action(x,y);j++)move(.1*Math.cos(yaw),.1*Math.sin(yaw))
 if(!rider.action(x,y))throw Error('Перекрыт подход от точки обзора к двери')
 rider.interact(0,0)
 if(rider.aboard) throw Error('Посадка за пределами остановки')
 rider.interact(-25,35)
 if(!rider.aboard)throw Error('Не удалось сесть у павильона')
 const front=rider.position.clone()
 rider.changeSeat()
 if(front.distanceTo(rider.position)<2)throw Error('Не удалось пересесть')
 rider.interact(-25,35)
 if(rider.aboard)throw Error('Не удалось выйти на остановке')
 rider.interact(-25,35)
 let travelled=false
 for(let i=0;i<6000 && rider.aboard;i++){
   const p=rider.position
   rider.update(.04,p.x,p.z)
   if(!travelled && p.x>295 && p.z>165){
     travelled=true
     rider.interact(p.x,p.z)
     if(!rider.aboard||!rider.requested)throw Error('Выход на ходу')
     rider.interact(p.x,p.z)
     if(rider.requested)throw Error('Не удалось отменить выход')
     rider.interact(p.x,p.z)
   }
 }
 if(!travelled || rider.aboard || testBus.doors!==1)throw Error('Не удалось выйти у лицея')
 disembark()
 move(0,0)
 if(testBus.station!==stops[3] || Math.hypot(x-131.95,y-234.45)>.01)throw Error('Препятствие при выходе '+[x,y,testBus.station.name])
 const timer=forecast(()=>0)
 if(timer.tick(44,0)!==0||timer.tick(1,0)!==1)throw Error('Не поменялась погода')
 timer.tick(30,1)
 timer.reset()
 if(timer.tick(20,1)!==1)throw Error('Ручной выбор погоды сброшен слишком рано')
 const late=forecast(()=>.999)
 if(late.tick(104,0)!==0||late.tick(1,0)!==2)throw Error('Не выбрана гроза')
 let strikes=0
 const storm=createWeather(new T.Scene(),testBus,()=>strikes++)
 storm.set(2)
 for(let i=0;i<200;i++)storm.update(.04,false)
 if(strikes!==1)throw Error('Нет грома после вспышки')
 storm.set(1)
 for(let i=0;i<750;i++)storm.update(.04,false)
 if(strikes!==1)throw Error('Гром при обычном дожде')
 storm.set(0)
 barriers.length=startVehicles
 animals=await createAnimals(new T.Scene())
 const {birds,cats}=animals
 const starts=cats.map(cat=>cat.body.position.clone())
 const catParts=cats.map(({body})=>body.getObjectByName('Object_7'))
 if(catParts.some(p=>!p?.isSkinnedMesh)||new Set(catParts.map(p=>p.skeleton)).size!==5||
    new Set(catParts.map(p=>p.material)).size!==2)throw Error('Не загружены скелеты или окрасы кошек')
 const pawHeight=(body,name)=>body.worldToLocal(body.getObjectByName(name).getWorldPosition(new T.Vector3())).y
 const paws=['cat_bip-L-Toe0_48','cat_bip-R-Toe0_53','cat_bip-L-Finger0_33','cat_bip-R-Finger0_41']
 for(const {body} of cats)for(const paw of paws){
   if(!(Math.abs(pawHeight(body,paw))<.018))throw Error('В стойке лапа не на земле')
 }
 let raised=false
 const pigeonParts=birds.map(({body})=>body.getObjectByName('Pigeon'))
 if(pigeonParts.some(p=>!p?.isSkinnedMesh)||new Set(pigeonParts.map(p=>p.skeleton)).size!==14)
   throw Error('У каждого из 14 голубей должен быть свой скелет')
 const wingHeight=()=>pawHeight(birds[0].body,'L_w_main_j6_028_22')
 if(wingHeight()>.14)throw Error('На земле голубь должен сложить крылья')
 const homes=birds.map(bird=>bird.body.position.clone())
 if(homes.filter(p=>p.x>26 && p.x<32 && p.z>drive49Y+4 && p.z<drive49Y+6 && p.y>2).length!==4)
   throw Error('Нет голубей на навесе над контейнерами дома 49')
 const first=homes[0]
 const {listen}=animals
 if(listen(0,-20,21))throw Error('Слышны далёкие животные')
 if(listen(1,16.53,7.87)!==cats[0] || listen(1.2,16.53,7.87))throw Error('Кошка должна мяукнуть один раз при встрече')
 if(!birds.includes(listen(2.2,16.53,7.87))||listen(2.3,16.53,7.87))throw Error('Голуби должны ворковать по одному с паузой')
 listen(3,-20,21)
 if(listen(4,16.53,7.87)!==cats[0])throw Error('Кошка не отреагировала на возвращение')
 for(const cat of cats.slice(1)){
   const p=cat.body.position
   if(listen(5,p.x,p.z)!==cat)throw Error('Кошка не мяукает')
 }
 for(let i=0;i<10;i++)animals.update(.04,-20,21)
 if(first.distanceTo(birds[0].body.position)<.07)throw Error('Голубь не ходит')
 for(let i=0;i<15;i++)animals.update(.04,first.x,first.z)
 if(!birds[0].flying || birds[0].body.position.y<1)throw Error('Голубь не взлетел при приближении')
 if(listen(10,first.x,first.z)?.flying)throw Error('Голубь воркует в полёте')
 let lowWing=Infinity,highWing=0,folded=false
 const landed=new Set()
 for(let i=0;i<500;i++){
   animals.update(.04,-20,21)
   if(i<40){
     lowWing=Math.min(lowWing,wingHeight())
     highWing=Math.max(highWing,wingHeight())
   }
   if(!birds[0].flying && wingHeight()<.14)folded=true
   if(i<100 && pawHeight(cats[0].body,paws[0])>.035)raised=true
   birds.forEach(({body},j)=>{
     const p=body.position
     if(p.y<.1 && p.distanceTo(homes[j])>5)landed.add(j)
   })
 }
 if(landed.size!==birds.length)throw Error('Не все голуби долетели до проезда')
 if(highWing-lowWing<.16||!folded)throw Error('Не видны взмахи крыльев в полёте или складывание при посадке')
 if(!raised)throw Error('При ходьбе кошка не поднимает лапу')
 if(cats.length!==5 || cats.some((cat,i)=>cat.body.position.distanceTo(starts[i])<1))throw Error('Кошки не гуляют по двору')
 x=-22.2;y=driveY-2.8
 // Проверяем ступени, дорожку вдоль парковки и подход к карусели.
 const porches=[19,29.78,41.4,57.8].flatMap(u=>[[u,8.35],[u,2.08],[u,8.35]])
 const route=[[-21,33],[-21.9,28.7],[-21.9,19.65],[-21.9,28.7],[12,28.7],[12,23],[21.3,29],[21.3,34.87],[33,33],[36,33],[39.5,35],[44,35],[39.5,35],[36,33],[33,33],[21.3,34.87],[21.3,29],[12,23],...[44.8125,62.4375,80.0625,97.6875].flatMap(v=>[[12,v],[7.46,v],[12,v]]),[12,8.35],[8.46,8.35],[8.46,.57],[8.46,8.35],[14.65,8.35],...porches,[44,8.35],
 [44,15.72],[17.88,15.72],[44,15.72],[44,25],[38.68,26.1],[38.68,23.1],[38.68,26.1],[44,25],[51,25],[44,25],[44,27.39],[31.6,27.39],[30,33],[33,33],[36,33],[39.5,35],[44,39],[61.9,39],[61.9,46.69],[61.9,39],[39.5,39],[39.5,35],[36,33],[33,33],[30,33],[30,27],[29.65,22],[17.88,21],[17.88,8.35],[78.06,8.35],[78.06,5.63],[78.06,9],
 [69.15,9],[69.15,-14],[79,-14],[79,-6.2],[74.44,-6.2],[83.56,-6.2],[79,-6.2],
 [79,-14],[88.85,-14],[88.85,-21.2],[69.15,-21.2],[67,-19.48],[67,-22.85],[48,-22.85],[32.75,-22.45],[-16,-22.45],
 [-2.74,-22.45],[-2.74,-20.94],[-2.74,-22.45],[1.47,-22.45],[1.47,-20.94],[1.47,-22.45],
 [32.75,-22.45],[48,-22.85],[67,-22.85],[69.15,-21.2],[88.85,-21.2],[88.85,9],[78,9],[78,45],[80.6,45],[78,45],[78,102],
 [86,102],[86,109],[86,114],[86,109],[86,102],
 [47,102],[20.3,111],[20.3,113.2],[27.5,113.2],[20.3,113.2],[20.3,120.62],[20.4,126.2],[20.3,120.62],[20.3,drive49Y],[9,drive49Y],[-25,drive49Y],[9,drive49Y],[9,155],[9,207],[6,212],[6,237],[6,212],[9,207],[37,207],[37,173],[47,158],[47,102],[78,102],[78,190],[85,190],[96,188],[116.2,188],[96,188],[88,188],[88,136],[119,136],[119,121],[119,136],[148,136],[148,153],[161,153],[148,153],[148,136],[88,136],[88,188],[85,190],[78,190],[78,102],[145,102],[210,102],[210,158],[220,173],[220,207],[244,207],[247,212],[247,237],[247,212],[244,207],[244,122],[228,116],[228,24],[228,102],[155,102],[78,102],[78,45],[80.6,45]]
 for(const [u,v] of route){
  let n=0
  while(Math.hypot(u-x,v-y)>.1&&n++<1000){
   yaw=Math.atan2(v-y,u-x)
   keys.add('KeyW');update(.04)
  }
  if(u===116.2&&schoolElevation(x,y)<1)throw Error("Недоступно крыльцо лицея")
  if(v===2.08 && porchElevation(x,y)<.36)throw Error('Нет подъёма на крыльцо дома 53 у '+u)
  if(u===7.46 && (entry51Elevation(x,y)>.1 || x>7.58))throw Error("Недоступен вход дома 51")
  if(v===-20.94&&shopElevation(x,y)<.32)throw Error('Не удалось подняться по ступеням у магазина')
  if(v===46.69&&courtyardElevation(x,y)<.4)throw Error('Не удалось подняться на крыльцо 51/1')
  if(v===5.63&&linkElevation(x,y)<.36)throw Error("Недоступен подъезд 53/1 со двора")
  if(v===-6.2&&linkElevation(x,y)<1.1)throw Error('Не удалось подняться на крыльцо 53/1')
  if(n>=1000)throw Error('Препятствие '+[x,y]+' на пути к '+[u,v])
 }
 if(visited.size!==5)throw Error('Не все точки доступны')
 for(let i=0;i<120;i++)move(.1,-.2)
 return {count:visited.size,barriers:barriers.length,stopped:x}
 })()
 `,
  },
  bundle: true,
  loader: { '.mp3': 'binary', '.glb': 'binary' },
  write: false,
})
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const page = await browser.newPage()
  page.on('pageerror', console.error)
  await page.setContent(
    (await readFile('src/index.html', 'utf8')).replace('<script src="game.js"></script>', ''),
  )
  await page.addScriptTag({ content: result.outputFiles[0].text })
  const check = await page.evaluate(() => window.check)
  assert.equal(check?.count, 5)
  assert.ok(check.stopped < 84 && check.stopped > 83, 'Игрок прошёл сквозь ограду')
  console.log(
    'Проверены гопники у остановки и подъездов, одежда покупателей, опора стоп при ходьбе, прогулка вдоль рынка Юрматы и переход шести покупателей к дому 53, подъезд и лоджии 20/2, двор 20/1, мансарда сада № 264, лужи, двор и лоджии 49/3, госномера, 206 машин на стоянках, 4 на выездах из дворов, 20 в потоке, вращение колёс Нивы, пассажир в футболке, пять остановок, водитель, анимация Cool Man, будки у лицея и дома 49, балконы и окна дома 49, круг на ЛиАЗе, посадка, выход, гроза, пристройки 53, 53/2 и 20/1, проходы от переулка, просвет до дома 51, прогулки кошек, взлёт и посадка голубей, постройка у 53/1 и проёмы домов 53 и 51 и глубина окон дальнего дома. Пройден пеший маршрут через дворы домов 49 и 24, крыльцо лицея, 32 новых подъезда, пять точек, крыльца дома 53, четыре входа дома 51, площадку, обе арки, крыльцо 53/1, тротуар и ступени магазинов. Препятствий в сцене',
    check.barriers,
  )
} finally {
  await browser.close()
}
