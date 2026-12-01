'use strict';
const icons={calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18m-13 4h2m4 0h2"/>',bag:'<path d="M5 7h14l2 14H3L5 7Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',user:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',edit:'<path d="m15 4 5 5M4 20l5-1L21 7a2 2 0 0 0-5-5L4 14v6Z"/>',leaf:'<path d="M20 3C8 2 2 8 5 16c8 6 17 0 15-13ZM5 20 16 8"/>',heart:'<path d="M20 5a5 5 0 0 0-8 1 5 5 0 0 0-8-1C-2 11 12 21 12 21S26 11 20 5Z"/>',sliders:'<path d="M3 6h8m4 0h6M3 12h3m4 0h11M3 18h11m4 0h3"/><circle cx="13" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="18" r="2"/>',refresh:'<path d="M20 7a9 9 0 0 0-15-2L2 8m0-5v5h5m-3 9a9 9 0 0 0 15 2l3-3m0 5v-5h-5"/>',check:'<path d="m5 12 4 4L19 6"/>',chart:'<path d="M4 20h17M7 16V9m6 7V4m6 12v-5"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>'};
function icon(name){return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name]||icons.leaf}</svg>`;}
function hydrateIcons(){document.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=icon(el.dataset.icon);});}
const $=id=>document.getElementById(id);
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Common food values per 100 g (milk per 100 mL). These are approximate, not laboratory measurements.
const foods={
 rice:{name:'米饭（熟）',unit:'g',kcal:116,protein:2.6},noodle:{name:'面条（干）',unit:'g',kcal:350,protein:11},oats:{name:'即食燕麦（干）',unit:'g',kcal:379,protein:13},bread:{name:'全麦面包',unit:'g',kcal:247,protein:10},bun:{name:'馒头',unit:'g',kcal:223,protein:7},milk:{name:'纯牛奶',unit:'mL',kcal:61,protein:3.2},yogurt:{name:'原味酸奶',unit:'g',kcal:72,protein:3.5},egg:{name:'鸡蛋（可食部）',unit:'g',kcal:144,protein:13},chicken:{name:'去皮鸡腿肉（生）',unit:'g',kcal:146,protein:20},pork:{name:'瘦猪肉（生）',unit:'g',kcal:143,protein:20},beef:{name:'瘦牛肉（生）',unit:'g',kcal:125,protein:20},fish:{name:'鲈鱼肉（生）',unit:'g',kcal:105,protein:19},tofu:{name:'北豆腐',unit:'g',kcal:98,protein:10},broccoli:{name:'西兰花（生）',unit:'g',kcal:34,protein:2.8,veg:1},carrot:{name:'胡萝卜（生）',unit:'g',kcal:41,protein:.9,veg:1},greens:{name:'小油菜（生）',unit:'g',kcal:23,protein:1.5,veg:1},tomato:{name:'番茄（生）',unit:'g',kcal:20,protein:.9,veg:1},potato:{name:'土豆（生）',unit:'g',kcal:77,protein:2},mushroom:{name:'鲜香菇（生）',unit:'g',kcal:26,protein:2.2,veg:1},apple:{name:'苹果（可食部）',unit:'g',kcal:53,protein:.3,fruit:1},grape:{name:'葡萄（可食部）',unit:'g',kcal:69,protein:.7,fruit:1},nuts:{name:'原味混合坚果',unit:'g',kcal:620,protein:18},oil:{name:'烹调油',unit:'g',kcal:900,protein:0},sesame:{name:'芝麻酱',unit:'g',kcal:595,protein:17}};
const I=(id,qty)=>({id,qty});
const meals={
 breakfast:[
 {name:'牛奶、鸡蛋配全麦面包',items:[I('milk',250),I('egg',50),I('bread',80)],minutes:3,note:'面包和牛奶直接买，鸡蛋可提前煮好冷藏，吃前充分加热。',steps:['全麦面包选配料简单的款式，约 2–3 片，以包装克重为准。','鸡蛋 1 个，搭配牛奶 1 盒；忙的时候也容易买齐。']},
 {name:'热牛奶燕麦碗',items:[I('milk',250),I('oats',60),I('egg',50)],minutes:5,note:'即食燕麦用热牛奶泡软，搭配一个鸡蛋。',steps:['用热牛奶冲泡即食燕麦，按包装说明静置。','鸡蛋可买全熟水煮蛋，赶时间时也方便。']},
 {name:'馒头配牛奶、鸡蛋',items:[I('bun',100),I('milk',250),I('egg',50)],minutes:3,note:'早餐店就能买齐，优先原味馒头和全熟鸡蛋。',steps:['买一个约 100g 的原味馒头和一个全熟鸡蛋。','搭配纯牛奶，不用额外准备复杂食材。']}
 ],
 lunch:[
 {name:'香菇鸡腿饭 · 清炒西兰花',items:[I('rice',220),I('chicken',80),I('mushroom',60),I('broccoli',140),I('oil',12)],minutes:20,note:'一小碗饭配一掌心肉，蔬菜熟吃。',steps:['鸡腿肉切块，与香菇一起焖熟，肉中心充分熟透。','西兰花洗净切小朵，焯水后清炒。','搭配约 1 小碗米饭，烹调油约 12g，少盐调味。']},
 {name:'番茄牛肉饭 · 清炒小油菜',items:[I('rice',220),I('beef',80),I('tomato',100),I('greens',100),I('oil',12)],minutes:20,note:'家常食材，番茄炖软后拌饭更好入口。',steps:['牛肉切薄片，与番茄一起炒至全熟。','小油菜清炒或焯熟，保留一份蔬菜。','搭配约 1 小碗米饭，少盐，烹调油合计约 12g。']},
 {name:'清蒸鲈鱼 · 胡萝卜米饭',items:[I('rice',220),I('fish',100),I('carrot',80),I('greens',120),I('oil',12)],minutes:20,note:'鱼肉去刺后吃，买鱼时可请摊主处理。',steps:['取约 100g 可食鱼肉，加姜蒸至完全熟透，仔细去刺。','胡萝卜切薄片，与小油菜分别炒熟。','搭配米饭，烹调油合计约 12g。']},
 {name:'土豆瘦肉饭 · 蒜蓉西兰花',items:[I('rice',180),I('pork',80),I('potato',100),I('broccoli',180),I('oil',12)],minutes:20,note:'有土豆时米饭稍少一点，避免主食叠太多。',steps:['土豆切小块焖软，瘦肉片炒至全熟。','西兰花焯水后加蒜末清炒。','米饭约小碗八分满，烹调油合计约 12g。']}
 ],
 dinner:[
 {name:'番茄豆腐煲 · 一小碗米饭',items:[I('rice',200),I('tofu',100),I('tomato',120),I('greens',80),I('oil',10),I('sesame',15)],minutes:15,note:'豆腐煮透，芝麻酱可拌青菜；汤不用喝太多。',steps:['番茄炒软，加入豆腐和少量水，小火煮透。','青菜焯熟，芝麻酱用少量温水调开后拌菜。','搭配一小碗饭。汤适量，避免提前喝饱。']},
 {name:'香菇鸡肉面 · 一份青菜',items:[I('noodle',85),I('chicken',60),I('mushroom',70),I('greens',130),I('oil',10)],minutes:15,note:'一人份小碗面，汤少一些，配料要吃到。',steps:['香菇与鸡肉炒熟，加适量水煮沸。','加入面条与青菜，煮至面条、鸡肉完全熟透。','少盐调味，盛小碗，吃不下可分次。']},
 {name:'家常肉末豆腐 · 青菜米饭',items:[I('rice',200),I('tofu',80),I('pork',40),I('greens',200),I('oil',10)],minutes:15,note:'不放辣椒也好吃，普通超市就能买齐。',steps:['肉末炒至变色，加豆腐和少量水焖至完全熟透。','青菜另起锅炒熟，少盐少辣。','搭配一小碗米饭，烹调油合计约 10g。']},
 {name:'芝麻鸡丝拌面 · 温热蔬菜',items:[I('noodle',85),I('chicken',60),I('carrot',60),I('greens',140),I('sesame',15),I('oil',5)],minutes:15,note:'面条和蔬菜保持温热，不用做成冷面。',steps:['鸡肉充分煮熟后撕丝，胡萝卜切丝与青菜煮熟。','面条煮熟捞出，芝麻酱用温水调开。','面条与鸡丝蔬菜拌匀，少盐调味，温热吃。']}
 ],
 fruit:[{name:'苹果 · 分两次慢慢吃',items:[I('apple',250)],minutes:1,note:'约 1 个中大苹果的可食部，分上午和下午吃。',steps:['洗净后切块，重量按去核后的可食部估算。','一半上午吃，一半下午吃；切开后及时食用或冷藏。']},{name:'葡萄 · 洗一小碗就好',items:[I('grape',250)],minutes:3,note:'约一小碗可食葡萄，可分两次吃。',steps:['按可食部约 250g 准备，充分清洗。','不必跟正餐一起吃，可在两餐之间分次吃。']}],
 snack:[{name:'原味坚果配一杯奶',items:[I('nuts',15),I('milk',150),I('bread',40)],minutes:1,note:'下午或晚间加餐，坚果约一小撮，面包约 1 片。',steps:['选无盐或低盐原味坚果，15g 即可，不需要大把吃。','牛奶 150mL 配 1 片面包；一次吃不下可分开。']},{name:'原味酸奶、坚果与燕麦',items:[I('yogurt',150),I('nuts',15),I('oats',30)],minutes:3,note:'分小份吃；乳制品按包装要求冷藏，不长时间放室温。',steps:['选原味酸奶，加入可即食燕麦，按包装食用。','坚果约 15g，嚼碎慢吃。','不喜欢冷食，可换回牛奶面包组合。']}]
};
const fruitOptions = [
  {id:'apple', name:'苹果', icon:'🍎'},
  {id:'grape', name:'葡萄', icon:'🍇'},
  {id:'mandarin', name:'橘子', icon:'🍊', kcal:50, protein:0.8, portion:'约 2 个中等橘子'},
  {id:'peach', name:'桃子', icon:'🍑', kcal:42, protein:0.9, portion:'约 1 个大桃'},
  {id:'jujube', name:'鲜枣', icon:'🧺', kcal:125, protein:1.1, portion:'约 1 小碗鲜枣'}
];
for (const fruit of fruitOptions.slice(2)) {
  foods[fruit.id] = {name:fruit.name+'（可食部）', unit:'g', kcal:fruit.kcal, protein:fruit.protein, fruit:1};
  meals.fruit.push({
    name:fruit.name, items:[I(fruit.id,200)], minutes:2,
    note:fruit.portion+'，大小不同，按实际食量取用。',
    steps:['洗净，去皮或去核后约 200 克。','可以分两次吃；买不到时点“换一换”选当季水果。']
  });
}
const kinds=['breakfast','lunch','dinner','fruit','snack'];
const labels={breakfast:['早餐','07:30','固定早餐'],lunch:['午餐','12:00','家常一人份'],dinner:['晚餐','18:30','适量好消化'],fruit:['水果','两餐之间','分次吃'],snack:['小食','15:30 / 20:00','少量加餐']};
const defaultState={profile:{height:174,weight:55,adult:true,breakfast:'fixed',fixed:0,fruit:'both',small:false,nuts:true},days:{},shopping:{}};
let state;try{state=JSON.parse(localStorage.getItem('shiyi-v1'));if(!state||!state.profile||!state.days)throw Error();state.profile={...defaultState.profile,...state.profile};state.shopping||={};}catch{state=structuredClone(defaultState);}
function save(){try{localStorage.setItem('shiyi-v1',JSON.stringify(state));}catch{toast('浏览器未允许保存，当前更改只在本次使用中保留。');}}
function dateKey(date){return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;}
// Dates follow the user's China timezone, independent of the host timezone.
const chinaParts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
const datePart=t=>chinaParts.find(x=>x.type===t).value;
const today=new Date(+datePart('year'),+datePart('month')-1,+datePart('day'),12);
const coverDate = document.getElementById('cover-date');
coverDate.dateTime = dateKey(today);
coverDate.textContent = new Intl.DateTimeFormat('zh-CN', {month:'long', day:'numeric', weekday:'long'}).format(today);
const monday=new Date(today);monday.setDate(today.getDate()-((today.getDay()+6)%7));
let selected=dateKey(today);const days=Array.from({length:7},(_,n)=>{let d=new Date(monday);d.setDate(d.getDate()+n);return d;});
function dayState(key = selected) {
  if (!state.days[key]) {
    const serial = Math.floor(Date.parse(key) / 86400000);
    const lunch = serial % meals.lunch.length;
    // Pair dishes that share chicken and mushrooms, tomatoes, greens, or pork.
    const pairedDinners = [1, 0, 3, 2];
    state.days[key] = {
      choices: {
        breakfast: serial % meals.breakfast.length,
        lunch,
        dinner: pairedDinners[lunch],
        fruit: serial % fruitOptions.length,
        snack: serial % meals.snack.length
      },
      done: {},
      omit: {}
    };
  }
  return state.days[key];
}
function effectiveIndex(kind,key=selected){let p=state.profile;if(kind==='breakfast'&&p.breakfast==='fixed')return +p.fixed;if(kind==='fruit'&&p.fruit!=='both')return Math.max(0,fruitOptions.findIndex(fruit=>fruit.id===p.fruit));return dayState(key).choices[kind];}
function getMeal(kind,key=selected){let p=state.profile;if(kind==='breakfast'&&p.breakfast==='outside')return null;let base=meals[kind][effectiveIndex(kind,key)];let items=base.items.map(x=>({...x}));if(p.small&&(kind==='lunch'||kind==='dinner'))items=items.map(x=>({...x,qty:Math.round(x.qty*.8)}));if(kind==='snack'&&!p.nuts)items=items.filter(x=>x.id!=='nuts');return {...base,note:kind==='snack'&&!p.nuts?'不含坚果；加餐可分次吃，乳制品按包装要求保存。':base.note,name:kind==='snack'&&!p.nuts?base.name.replace('原味坚果配一杯奶','牛奶配全麦面包').replace('原味酸奶、坚果与燕麦','原味酸奶与燕麦'):base.name,items};}
function nutrition(meal){return meal?meal.items.reduce((a,x)=>{let f=foods[x.id];a.kcal+=f.kcal*x.qty/100;a.protein+=f.protein*x.qty/100;a.veg+=f.veg?x.qty:0;a.fruit+=f.fruit?x.qty:0;return a;},{kcal:0,protein:0,veg:0,fruit:0}):{kcal:0,protein:0,veg:0,fruit:0};}
function total(key=selected){return kinds.reduce((a,k)=>{if(dayState(key).omit[k])return a;let n=nutrition(getMeal(k,key));for(let f in a)a[f]+=n[f];return a;},{kcal:0,protein:0,veg:0,fruit:0});}
function ingredientText(x){return `${foods[x.id].name.replace(/（.*?）/g,'')} ${x.qty}${foods[x.id].unit}`;}
function render(){
 let p=state.profile,bmi=p.weight/(p.height/100)**2;
 $('height-value').textContent=p.height;$('weight-value').textContent=p.weight;$('bmi-value').textContent=bmi.toFixed(1);
 $('bmi-status').textContent=!p.adult?'暂不判定':bmi<18.5?'偏瘦':bmi<24?'正常':bmi<28?'超重':'肥胖';
 $('bmi-marker').style.left=`${Math.min(98,Math.max(2,(bmi-16)/10*100))}%`;
 $('bmi-advice').textContent=!p.adult?'未满 18 岁不使用成人 BMI 分类，请由监护人与专业人员协助安排饮食。':bmi<18.5?'先把每一餐吃规律，适当加餐，慢慢增加营养摄入。':bmi<24?'保持规律三餐与食物多样，按饥饱感调整，不必追求更低体重。':'先保持均衡规律饮食，结合活动与身体状况评估，不单凭 BMI 限制进食。';
 $('breakfast-label').textContent=p.breakfast==='fixed'?'每天保持同款，减少早晨准备':p.breakfast==='rotate'?'简单早餐，每天轮换':'自行安排，营养统计暂不计入';
 $('month-label').textContent=`${monday.getFullYear()} 年 ${monday.getMonth()+1} 月 · 本周饮食计划`;
 $('week-days').innerHTML=days.map((d,i)=>`<button class="day ${dateKey(d)===selected?'selected':''} ${dateKey(d)===dateKey(today)?'today':''}" data-day="${dateKey(d)}" aria-label="${d.getMonth()+1}月${d.getDate()}日 星期${'一二三四五六日'[i]}" aria-pressed="${dateKey(d)===selected}"><span>周${'一二三四五六日'[i]}</span><strong>${d.getDate()}</strong></button>`).join('');
 let chosen=days.find(d=>dateKey(d)===selected);$('day-title').textContent=selected===dateKey(today)?'今天的餐单':`${chosen.getMonth()+1} 月 ${chosen.getDate()} 日的餐单`;
 $('meal-list').innerHTML=kinds.map(kind=>renderCard(kind)).join('');let n=total();
 for(let [id,k] of [['total-kcal','kcal'],['total-protein','protein'],['total-veg','veg'],['total-fruit','fruit']])$(id).textContent=Math.round(n[k]);
 document.querySelector('.daily-tip p').textContent=p.nuts?'坚果一小撮就好，选原味；水果分两次吃。吃饱就先停下，不必一次吃完。':'水果分两次吃，乳制品按包装要求保存。吃饱就先停下，不必一次吃完。';
 $('nutrition-note').textContent=`${p.breakfast==='outside'?'不含自行安排的早餐；':''}${p.small?'正餐已减少至约八成，若饿了可分次补足。':'分量是起点，可按饥饱感调整。'}年龄、性别和活动量未知，以上为餐单估算，不是个人每日需求。`;
 hydrateIcons();
}
function renderCard(kind){let m=getMeal(kind),d=dayState(),omitted=d.omit[kind];let [label,time,pill]=labels[kind];let done=d.done[kind];if(kind==='breakfast'&&state.profile.breakfast==='fixed')pill='保持固定';if(!m)return `<article class="meal-card"><div class="meal-visual breakfast"><span class="food-emoji" aria-hidden="true">☀️</span></div><div><div class="meal-category"><b>早餐</b><span>自行安排</span></div><h4 style="margin-top:10px">熟悉的早餐，照旧就好</h4><p class="food-list">未填写食材，营养与采购清单不计入。</p><button class="text-button" data-action="profile">设置我的固定早餐</button></div></article>`;
 let n=nutrition(m),emoji={breakfast:'🥛',fruit:fruitOptions[effectiveIndex('fruit')].icon,snack:state.profile.nuts?'🥜':'🥛'}[kind];
 return `<article class="meal-card ${done?'done':''}"${omitted?' style="opacity:.6"':''}><div class="meal-visual ${kind}">${emoji?`<span class="food-emoji" aria-hidden="true">${emoji}</span>`:`<img src="assets/plate.svg" alt="家常餐盘插画" style="transform:rotate(${kind==='dinner'?35:-15}deg)">`}</div><div><div class="meal-top"><div class="meal-category"><b>${label}</b><span>${time}</span><span class="pill">${pill}</span></div><div class="meal-controls"><button class="text-button swap" data-swap="${kind}" aria-label="替换${label}">${icon('refresh')}换一换</button><button class="check-button ${done?'checked':''}" data-check="${kind}" aria-label="${done?'取消':'标记'}${label}已完成" aria-pressed="${!!done}">${icon('check')}</button></div></div><h4>${omitted?'本次不安排':esc(m.name)}</h4><p class="food-list">${omitted?'已从餐单营养与采购清单中移除。':m.items.map(ingredientText).map(esc).join(' · ')}</p><div class="meal-bottom"><span class="energy">约 ${omitted?0:Math.round(n.kcal)} 千卡</span><span>${m.minutes} 分钟准备${state.profile.small&&(kind==='lunch'||kind==='dinner')?' · 小份':''}</span><button class="meal-detail" data-detail="${kind}">看食材和做法</button></div></div></article>`;
}
let toastTimer;function toast(message){$('toast').textContent=message;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),3200);}
const modal=$('modal');function openModal(title,html){$('modal-title').textContent=title;$('modal-content').innerHTML=html;hydrateIcons();if(!modal.open)modal.showModal();}
function profileModal(){let p=state.profile;openModal('我的偏好',`<form id="profile-form"><div class="form-grid"><label class="field">身高 / cm<input name="height" type="number" inputmode="decimal" min="100" max="230" step="0.1" value="${p.height}" required></label><label class="field">体重 / kg<input name="weight" type="number" inputmode="decimal" min="25" max="250" step="0.1" value="${p.weight}" required></label></div><label class="checkbox-line"><input name="adult" type="checkbox" ${p.adult?'checked':''}>我已满 18 岁（未满 18 岁不使用成人 BMI 分类）</label><label class="field">早餐怎么安排？<select name="breakfast"><option value="fixed" ${p.breakfast==='fixed'?'selected':''}>固定早餐 · 每天同款</option><option value="rotate" ${p.breakfast==='rotate'?'selected':''}>简单早餐 · 每天轮换</option><option value="outside" ${p.breakfast==='outside'?'selected':''}>我自行安排 · 不计入统计</option></select><small>固定早餐可从下方选择；实际吃的不同，选择自行安排更准确。</small></label><label class="field">我喜欢的固定早餐<select name="fixed">${meals.breakfast.map((m,i)=>`<option value="${i}" ${+p.fixed===i?'selected':''}>${esc(m.name)}</option>`).join('')}</select></label><label class="field">水果偏好<select name="fruit"><option value="both" ${p.fruit==='both'?'selected':''}>常见水果轮换</option>${fruitOptions.map(fruit=>`<option value="${fruit.id}" ${p.fruit===fruit.id?'selected':''}>只安排${fruit.name}</option>`).join('')}</select><small>按你偏好选择传统饮食中常视为平性的水果，不安排西瓜、梨等；寒热分类没有统一现代营养学标准。</small></label><label class="checkbox-line"><input name="small" type="checkbox" ${p.small?'checked':''}>我饭量小，正餐先安排八成分量</label><label class="checkbox-line"><input name="nuts" type="checkbox" ${p.nuts?'checked':''}>加餐可以安排原味坚果</label><div class="info-box">默认餐单含奶、蛋、麦、豆、鱼、芝麻或坚果。若有过敏或食物不耐受，请在每餐“看食材和做法”中替换或移除，并检查实际食品配料。</div><p id="form-error" class="error" role="alert"></p><button class="primary-button" type="submit">保存我的偏好</button></form>`);}
function sourceModal(){openModal('搭配有依据，吃饭有余地',`<div class="source-content"><h3>先照顾你的食欲</h3><p>当前 BMI = 体重 ÷ 身高²。174cm、55kg 对应约 18.2。按中国成人常用分类，18.5 以下为偏瘦、18.5–23.9 为正常、24–27.9 为超重、28 及以上为肥胖。BMI 是筛查工具，不能独自判断营养状态。</p><p>本页以普通健康成年人家常饮食为参考，偏瘦时提示规律吃饭、适量加餐，不做减重方案。若近期无意中持续掉体重或长期食欲差，请咨询医生或营养师。</p><h3>三餐搭配的起点</h3><p>参考《中国居民膳食指南（2022）》：每天蔬菜不少于 300g、水果 200–350g，奶及奶制品相当于液态奶 300mL 以上，常吃全谷、大豆，适量坚果。餐单优先家常、容易购买的食材；少量版或移除餐次后可能不足，应按实际情况分次补足。</p><h3>关于水果与“寒性”</h3><p>按你的饮食习惯，轮换苹果、葡萄、橘子、桃子和鲜枣，不安排常被归为寒凉的西瓜、梨等。传统寒热分类并没有统一的现代营养学标准，也不等同于食物温度；以个人耐受为准。乳制品按包装要求冷藏，不为吃“常温”而久放。</p><h3>分量和数值怎么看？</h3><p>米饭按熟重；面条和燕麦按干重；肉、蔬菜按生的可食部，水果去皮核后计重。鸡蛋 50g 约 1 个；不同食材、品牌、做法会造成偏差。能量与蛋白质根据常见食材值估算，不是精确营养分析。</p><p>你的年龄、性别、活动量与健康状况尚未完整提供，因此不会仅凭 BMI 推算每日热量处方。打卡记录的是完成餐次，不代表已经达到每日营养需求。</p><a href="https://www.cnsoc.org/bookpublica/0522202019.html" target="_blank" rel="noopener">中国营养学会 · 中国居民膳食指南（2022）</a><a href="https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html" target="_blank" rel="noopener">CDC · 成人 BMI 的用途与偏瘦阈值（20 岁及以上）</a><a href="https://www.nhc.gov.cn/ylyjs/zcwj/202412/75cb79c171c94def9e768193e65484f7/files/1736390749000_59785.pdf" target="_blank" rel="noopener">国家卫生健康委 · 体重管理指导原则（2024年版）</a><p class="muted">偏好、打卡与采购状态仅保存在当前设备、当前浏览器，不会自动同步。</p></div>`);}
function detailModal(kind){let m=getMeal(kind);if(!m)return profileModal();let d=dayState();let n=nutrition(m);openModal(labels[kind][0]+' · 刚刚好的一份',`<div class="source-content"><h3>${esc(m.name)}</h3><p>${esc(m.note)}</p><ul class="detail-list">${m.items.map(x=>`<li>${esc(ingredientText(x))}</li>`).join('')}</ul><h3>简单准备</h3><ol class="detail-list">${m.steps.map(s=>`<li>${esc(kind==='snack'&&!state.profile.nuts?s.replace('坚果约 15g，嚼碎慢吃。','不含坚果。').replace('选无盐或低盐原味坚果，15g 即可，不需要大把吃。','按上方清单准备，不含坚果。'):s)}</li>`).join('')}</ol><p class="detail-meta">${state.profile.small&&(kind==='lunch'||kind==='dinner')?'已应用八成分量，以本页上方食材克数为准。 ':''}能量约 ${Math.round(n.kcal)} 千卡 · 蛋白质约 ${Math.round(n.protein)}g。调味料按口味少量添加，食材值仅作估算。</p><div class="list-actions"><button class="outline-button" data-omit="${kind}">${d.omit[kind]?'恢复本次安排':'本次不安排'}</button><button class="primary-button" data-swap="${kind}">换一份搭配</button></div></div>`);}
function swapModal(kind){if(kind==='fruit'&&state.profile.fruit!=='both'){toast('目前只安排一种水果，可在我的偏好中更改。');return;}openModal('换一份'+labels[kind][0],meals[kind].map((m,i)=>`<div class="choice"><div><strong>${esc(m.name)}</strong><p>${m.items.filter(x=>kind!=='snack'||state.profile.nuts||x.id!=='nuts').map(ingredientText).map(esc).join(' · ')}</p></div><button class="outline-button" data-choose="${kind}:${i}" ${i===effectiveIndex(kind)&&!dayState().omit[kind]?'disabled':''}>${i===effectiveIndex(kind)&&!dayState().omit[kind]?'当前':'选这份'}</button></div>`).join('')+`<p class="detail-meta">${kind==='breakfast'&&state.profile.breakfast==='fixed'?'修改后将作为每天的固定早餐。':'更换食材后，本餐的完成打卡会重置。'}${kind==='snack'&&!state.profile.nuts?'所选搭配将移除坚果。':''}</p>`);}
const defaultPantry = ['rice', 'oil'];
const aisles = [
  ['蔬菜和水果', ['greens','broccoli','carrot','tomato','mushroom','potato', ...fruitOptions.map(fruit=>fruit.id)]],
  ['肉蛋和豆制品', ['chicken','beef','pork','fish','egg','tofu']],
  ['主食、奶和杂货', ['bread','bun','rice','noodle','oats','milk','yogurt','nuts','sesame','oil']]
];

function shoppingItems(key = selected) {
  const pantry = new Set(state.pantry ?? defaultPantry);
  const quantities = {};
  for (const kind of kinds) {
    if (dayState(key).omit[kind]) continue;
    for (const {id, qty} of getMeal(kind,key)?.items ?? []) {
      if (!pantry.has(id)) quantities[id] = (quantities[id] || 0) + qty;
    }
  }
  return quantities;
}

function shopName(id) {
  if (id === 'rice') return '大米';
  return foods[id].name.replace(/（.*?）/g,'');
}

function purchaseAmount(id, qty) {
  const count = (weight, unit) => '约 ' + Math.ceil(qty / weight) + ' ' + unit;
  switch (id) {
    case 'egg': return count(50,'个');
    case 'rice': return '生米约 ' + Math.round(qty / 2.7) + ' g';
    case 'milk': return count(250,'盒（250 mL 装）');
    case 'apple': return '1 个大苹果或 2 个小苹果';
    case 'peach': return '约 1 个大桃';
    case 'mandarin': return count(100,'个');
    case 'grape': case 'jujube': return '约 1 小碗（可食部分 ' + qty + ' g）';
    default: return qty + ' ' + foods[id].unit;
  }
}

function shoppingModal() {
  const options = days.map((day,index) => {
    const key = dateKey(day);
    const label = key === dateKey(today) ? '今天' : '周' + '一二三四五六日'[index];
    return `<option value="${key}" ${key===selected?'selected':''}>${day.getMonth()+1} 月 ${day.getDate()} 日 · ${label}</option>`;
  }).join('');
  const pantry = state.pantry ?? defaultPantry;
  const stockChoices = Object.keys(foods).map(id => `
    <label><input type="checkbox" data-stock="${id}" ${pantry.includes(id)?'checked':''}>${shopName(id)}</label>`).join('');
  openModal('买菜清单', `
    <label class="field">哪一天做饭<select id="shopping-date">${options}</select></label>
    <div id="shopping-fridge"></div><div id="shopping-items"></div>
    <details class="pantry"><summary>设置家里常备的食材</summary>
      <p>勾选后，每天的采购清单都会跳过。用完了就取消勾选。</p>
      <div class="stock-grid">${stockChoices}</div>
    </details>
    <div class="list-actions"><button class="outline-button" data-action="copy">复制当天清单</button><button class="outline-button" data-action="download">下载当天清单</button></div>`);
  drawShopping();
}

function drawShopping() {
  window.updateShoppingFridge?.();
  const quantities = shoppingItems();
  const groups = aisles.map(([title, ids]) => {
    const rows = ids.filter(id => quantities[id]).map(id => {
      const key = selected + ':day:' + id;
      return `<label class="buy-row"><input type="checkbox" data-buy="${key}" ${state.shopping[key]?'checked':''}>
        <span>${shopName(id)}</span><small>${purchaseAmount(id,quantities[id])}</small></label>`;
    }).join('');
    return rows ? `<section class="market-group"><h3>${title}</h3>${rows}</section>` : '';
  });
  $('shopping-items').innerHTML = groups.join('') || '<p>这一天的食材都已备好。</p>';
}

function shoppingText() {
  const quantities = shoppingItems();
  const lines = [selected + ' 买菜清单'];
  for (const [title, ids] of aisles) {
    const items = ids.filter(id => quantities[id]);
    if (!items.length) continue;
    lines.push('',title);
    for (const id of items) {
      const mark = state.shopping[selected + ':day:' + id] ? '☑' : '□';
      lines.push(mark + ' ' + shopName(id) + '  ' + purchaseAmount(id,quantities[id]));
    }
  }
  if (lines.length === 1) lines.push('这一天的食材都已备好。');
  return lines.join('\n');
}
document.addEventListener('click',async e=>{let el=e.target.closest('button');if(!el)return;
 if (el.dataset.action === 'today') {
   selected = dateKey(today);
   render();
   const plan = $('week-plan');
   plan.focus({preventScroll:true});
   plan.scrollIntoView({block:'start'});
   return;
 }
 if(el.dataset.day){selected=el.dataset.day;render();save();return;}
 if(el.dataset.check){let kind=el.dataset.check,d=dayState();d.done[kind]=!d.done[kind];d.omit[kind]=false;save();render();return;}
 if(el.dataset.detail){detailModal(el.dataset.detail);return;}
 if(el.dataset.swap){swapModal(el.dataset.swap);return;}
 if(el.dataset.choose){let [kind,n]=el.dataset.choose.split(':'),idx=+n,d=dayState();if(kind==='breakfast'&&state.profile.breakfast==='fixed'){state.profile.fixed=idx;for(let day of Object.values(state.days))day.done.breakfast=false;}else d.choices[kind]=idx;d.done[kind]=false;d.omit[kind]=false;save();render();modal.close();toast('已更换，采购清单也同步更新了。');return;}
 if(el.dataset.omit){let k=el.dataset.omit,d=dayState();d.omit[k]=!d.omit[k];d.done[k]=false;save();render();modal.close();return;}
 switch(el.dataset.action){case 'profile':profileModal();break;case 'shopping':shoppingModal();break;case 'sources':sourceModal();break;case 'close':modal.close();break;case 'home':if(modal.open)modal.close();window.scrollTo({top:0,behavior:'smooth'});break;case 'refresh':{let d=dayState();for(let k of kinds){if(k==='breakfast'&&state.profile.breakfast!=='rotate'||k==='fruit'&&state.profile.fruit!=='both')continue;d.choices[k]=(d.choices[k]+1)%meals[k].length;d.done[k]=false;d.omit[k]=false;}save();render();toast('已换好一套，固定早餐和水果偏好会保留。');break;}case 'copy':try{await navigator.clipboard.writeText(shoppingText());toast('采购清单已复制。');}catch{toast('当前浏览器不支持复制，请使用下载清单。');}break;case 'download':{let blob=new Blob([shoppingText()],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`饭点-采购清单-${selected}.txt`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('采购清单已下载。');break;}}
});
document.addEventListener('change',e=>{if (e.target.id === 'shopping-date') {
   selected = e.target.value;
   render();
   drawShopping();
 }
 if (e.target.dataset.stock) {
   const pantry = new Set(state.pantry ?? defaultPantry);
   if (e.target.checked) pantry.add(e.target.dataset.stock);
   else pantry.delete(e.target.dataset.stock);
   state.pantry = [...pantry];
   save();
   drawShopping();
 }
 if(e.target.dataset.buy){state.shopping[e.target.dataset.buy]=e.target.checked;save();}});
document.addEventListener('submit',e=>{if(e.target.id!=='profile-form')return;e.preventDefault();let data=new FormData(e.target),height=Number(data.get('height')),weight=Number(data.get('weight'));if(!Number.isFinite(height)||height<100||height>230||!Number.isFinite(weight)||weight<25||weight>250){$('form-error').textContent='请检查身高（100–230cm）与体重（25–250kg）。';return;}state.profile={height,weight,adult:data.has('adult'),breakfast:data.get('breakfast'),fixed:+data.get('fixed'),fruit:data.get('fruit'),small:data.has('small'),nuts:data.has('nuts')};for(let day of Object.values(state.days))day.done={};save();render();modal.close();toast('偏好已保存，餐单和营养估算已更新。');});
modal.addEventListener('click',e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();}});
render();save();
