const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const nodes=new Map();
function node(id){if(!nodes.has(id))nodes.set(id,{textContent:'',innerHTML:'',style:{},classList:{add(){},remove(){}},addEventListener(){}});return nodes.get(id);}
const sandbox={console,structuredClone,Intl,Date,Number,Math,String,Array,Object,JSON,Set,setTimeout,clearTimeout,localStorage:{getItem(){return null},setItem(){}},document:{getElementById:node,querySelector:node,querySelectorAll(){return[]},addEventListener(){}}};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync('web/app.js','utf8'),sandbox);
function run(code){return vm.runInContext(code,sandbox);}
assert.equal(run('Math.round(state.profile.weight/(state.profile.height/100)**2*10)/10'),18.2);
assert.equal(run('days.length'),7);
assert.equal(run('new Set(days.map(dateKey)).size'),7);
assert.equal(run('monday.getDay()'),1);
assert.equal(run("Math.round(nutrition(meals.breakfast[0]).kcal*10)/10"),422.1);
assert.equal(run("Math.round(nutrition(meals.lunch[0]).kcal*10)/10"),543.2);
assert.equal(run("nutrition(meals.fruit[0]).fruit"),250);
run("dayState().choices.lunch=0; dayState().choices.dinner=0; state.profile.small=false;");
const full=run('total().kcal');
run('state.profile.small=true');
assert.ok(run('total().kcal')<full,'Small portions must reduce estimated energy');
assert.ok(run('total().veg')>=300,'Default small meal combination still supplies at least 300g vegetables');
run('state.profile.nuts=false');
assert.equal(run("getMeal('snack').items.some(x=>x.id==='nuts')"),false);
const withBreakfast=run('total().kcal');
run("state.profile.breakfast='outside'");
assert.equal(run("getMeal('breakfast')"),null);
assert.ok(Math.abs(withBreakfast-run('total().kcal')-422.1)<0.001,'Self arranged breakfast must be excluded');
const withLunch=run('total().kcal');
const lunch=run("nutrition(getMeal('lunch')).kcal");
run('dayState().omit.lunch=true');
assert.ok(Math.abs(withLunch-run('total().kcal')-lunch)<0.001,'Omitted meal must be excluded');
run("state.profile.breakfast='fixed';state.profile.fixed=1;");
assert.equal(run("effectiveIndex('breakfast',dateKey(days[0]))===effectiveIndex('breakfast',dateKey(days[6]))"),true);
for(const kind of ['breakfast','lunch','dinner','fruit','snack']){
 assert.ok(run(`meals.${kind}.every(m=>m.items.every(x=>foods[x.id]&&x.qty>0))`),`${kind}: valid food references and quantities`);
}
console.log('Passed: BMI, week boundaries, known nutrient sums, small portions, nuts exclusion, breakfast omission, meal omission, fixed breakfast and ingredient integrity.');
