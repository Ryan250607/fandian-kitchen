// Stock is kept separately from menus so changing a meal never consumes food.
(() => {
  const storageKey = 'shiyi-fridge-v1';
  const calendar = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Shanghai', year:'numeric', month:'2-digit', day:'2-digit'});
  let screen = '';

  let items = [];
  let ready = false;
  let busy = false;
  let loading = null;
  let syncMessage = '正在读取库存…';

  function stock() {
    return [...items].sort((a,b) => a.until.localeCompare(b.until));
  }

  async function request(path, body) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch('/api/fridge' + path, {
        method: body ? 'POST' : 'GET',
        headers: {'Content-Type':'application/json'},
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
        cache: 'no-store'
      });
      const result = await response.json();
      if (!response.ok) {
        const error = new Error(result.error || '库存同步失败');
        error.items = result.items;
        throw error;
      }
      return result.items;
    } finally { clearTimeout(timeout); }
  }

  async function sync() {
    if (busy) return;
    if (loading) return loading;
    loading = (async () => {
      try {
        let legacy = [];
        let legacyReadable = true;
        try { legacy = JSON.parse(localStorage.getItem(storageKey) || '[]'); }
        catch { legacyReadable = false; }
        if (!Array.isArray(legacy)) { legacy = []; legacyReadable = false; }
        items = await request(legacy.length ? '/import' : '', legacy.length ? {items:legacy} : undefined);
        ready = true;
        syncMessage = legacyReadable ? '已同步到我的厨房' : '已同步，旧记录读取失败，请保留浏览器数据';
        if (legacyReadable) {
          try { localStorage.removeItem(storageKey); } catch { /* Server import is idempotent. */ }
        }
      } catch {
        syncMessage = '连接失败，请检查网络后重试';
      } finally {
        loading = null;
        refresh();
      }
    })();
    return loading;
  }

  async function persist(path, item) {
    if (busy) return false;
    if (loading) await loading;
    busy = true;
    try {
      items = await request(path, item);
      syncMessage = '已同步到我的厨房';
      refresh();
      return true;
    } catch (error) {
      if (error.items) items = error.items;
      syncMessage = '保存未完成，请重试';
      refresh();
      alert(error.items ? error.message : '无法确认保存成功，请检查网络后重试。');
      return false;
    } finally { busy = false; }
  }

  function daysLeft(item) {
    return (Date.parse(item.until) - Date.parse(calendar.format(new Date()))) / 86400000;
  }

  function estimate(name, storedOn) {
    let label = '类型不确定，今天检查';
    let days = 0;
    if (/米饭|炒饭|盖饭|饭团|寿司|剩饭/.test(name)) {
      label = '熟米饭';
      days = 1;
    } else if (/剩菜|熟食|番茄.*蛋|炒|炖|红烧|清蒸|凉拌|熟肉|汤/.test(name)) {
      label = '熟菜或剩菜';
      days = 2;
    } else if (/豆腐|鸡肉|鸡腿|鸡翅|鱼|虾|蟹|海鲜|猪肉|牛肉|羊肉|肉末|排骨/.test(name)) {
      label = '生鲜易腐食材';
      days = 1;
    } else if (/牛奶|酸奶|鲜奶|乳制品|包装|罐头/.test(name)) {
      label = '包装食品，今天核对标签';
    } else if (/青菜|白菜|生菜|菠菜|番茄|黄瓜|西兰花|胡萝卜|苹果|葡萄|橘子|鲜枣/.test(name)) {
      label = '蔬果，提醒检查新鲜度';
      days = 2;
    }
    const until = new Date(Date.parse(storedOn) + days * 86400000).toISOString().slice(0,10);
    return {label, until};
  }

  function badge(item) {
    const days = daysLeft(item);
    if (item.storedOn) {
      if (days < 0) return '已过提醒日 ' + Math.abs(days) + ' 天';
      if (days === 0) return '今天检查';
      if (days === 1) return '明天提醒';
      return item.until + ' 提醒';
    }
    if (days < 0) return '已过期 ' + Math.abs(days) + ' 天';
    if (days === 0) return '今天到期';
    if (days === 1) return '明天到期';
    return days <= 3 ? days + ' 天后到期' : item.until + ' 到期';
  }

  function updateSummary() {
    const items = stock();
    const overdue = items.filter(item => daysLeft(item) < 0).length;
    const soon = items.filter(item => daysLeft(item) >= 0 && daysLeft(item) <= 3).length;
    const warnings = [];
    if (overdue) warnings.push(overdue + ' 项已过提醒日');
    if (soon) warnings.push(soon + ' 项近期需检查');
    const summary = $('fridge-summary');
    summary.textContent = !ready ? syncMessage : warnings.join(' · ') || (items.length ? items.length + ' 项库存' : '登记剩菜和食材');
    summary.classList.toggle('stock-warning', !!warnings.length);
  }

  window.updateShoppingFridge = () => {
    const panel = $('shopping-fridge');
    if (!panel) return;
    const items = stock().filter(item => daysLeft(item) >= 0 && item.until >= selected);
    panel.innerHTML = items.length ? '<details class="pantry"><summary>买菜前看一眼冰箱（' + items.length + ' 项）</summary>' +
      items.map(item => '<p>' + esc(item.name) + ' · ' + esc(item.amount) + '</p>').join('') + '</details>' : '';
  };

  function view() {
    screen = 'list';
    const items = stock();
    const rows = items.map(item => `<article class="stock-row">
      <div><strong>${esc(item.name)}</strong><p>${esc(item.amount)}</p></div>
      <span class="stock-date ${daysLeft(item)<0?'late':daysLeft(item)<=3?'soon':''}">${badge(item)}</span>
      <div class="stock-actions"><button data-edit-stock="${esc(item.id)}">编辑</button>
      <button data-finish-stock="${esc(item.id)}">${daysLeft(item)<0?'已清理':'已用完'}</button></div></article>`).join('');
    openModal('我的冰箱', `<p class="detail-meta" role="status">${esc(syncMessage)} <button class="text-button" data-fridge="sync">刷新</button></p><button class="primary-button" data-fridge="add" ${!ready?'disabled':''}>＋ 登记食材或剩菜</button>
      <section id="fridge-list" aria-label="冰箱库存">
        ${rows || (ready ? '<p class="detail-meta">这里还没有记录。</p>' : '')}
      </section>`);
  }

  function form(item) {
    screen = 'form';
    const today = calendar.format(new Date());
    const current = item || {name:'',amount:'1'};
    const storedOn = current.storedOn || today;
    openModal(item?'编辑库存':'登记食材或剩菜', `<form id="stock-form" data-id="${esc(item?.id || '')}" data-version="${item?.version || 0}">
      <label class="field">食材或菜名<input name="name" required maxlength="60" placeholder="例如：番茄炒蛋" value="${esc(current.name)}"></label>
      <label class="field">还剩多少<input name="amount" required maxlength="40" placeholder="半盒、1 小碗、200 克…" value="${esc(current.amount)}"></label>
      <p class="detail-meta" id="stock-estimate" aria-live="polite"></p>
      <label class="field">入冰箱日期（默认今天）<input name="storedOn" type="date" required max="${today}" value="${storedOn}"></label>
      <p class="detail-meta">提醒按冷藏估算。包装日期和储存说明优先。</p>
      <div class="list-actions"><button type="button" class="outline-button" data-fridge="back">返回</button><button class="primary-button">保存</button></div></form>`);
    const fields = $('stock-form').elements;
    function preview() {
      const date = fields.storedOn.value;
      const name = fields.name.value.trim();
      if (item && !item.storedOn && date === storedOn) {
        $('stock-estimate').textContent = '原提醒日 ' + item.until + '。修改入冰箱日期后自动重算。';
        return;
      }
      const result = date && name ? estimate(name,date) : null;
      $('stock-estimate').textContent = result ? result.label + ' · ' + result.until + ' 提醒' : '按菜名自动估算提醒日期';
    }
    fields.name.addEventListener('input', preview);
    fields.storedOn.addEventListener('input', preview);
    preview();
  }

  document.addEventListener('click', async event => {
    const button = event.target.closest('button');
    if (!button) return;
    const {fridge,editStock,finishStock} = button.dataset;
    if (fridge==='open') { view(); sync(); }
    if (fridge==='sync') await sync();
    if (fridge==='back') view();
    if (fridge==='add' && ready) form();
    if (editStock) form(stock().find(item => item.id===editStock));
    if (finishStock) {
      const items = stock();
      const item = items.find(entry => entry.id===finishStock);
      if (item && confirm('从冰箱移除「' + item.name + '」？') && await persist('/delete', {id:item.id, version:item.version})) view();
    }
  });

  document.addEventListener('submit', async event => {
    const form = event.target;
    if (form.id !== 'stock-form') return;
    event.preventDefault();
    const data = new FormData(form);
    const id = form.dataset.id || (Date.now().toString(36) + Math.random().toString(36).slice(2));
    form.dataset.id = id;
    const name = data.get('name').trim();
    const amount = data.get('amount').trim();
    const storedOn = data.get('storedOn');
    if (!name || !amount) {alert('请填写菜名和剩余数量。'); return;}
    const items = stock();
    const previous = items.find(entry => entry.id === id);
    const keepLegacy = previous && !previous.storedOn && storedOn === calendar.format(new Date());
    const dates = keepLegacy ? {until:previous.until} : {storedOn, until:estimate(name,storedOn).until};
    const item = {id, name, amount, ...dates};
    const submit = form.querySelector('button.primary-button');
    submit.disabled = true;
    const saved = await persist('/save', {...item, version:Number(form.dataset.version)});
    submit.disabled = false;
    if (saved && $('stock-form') === form) view();
  });

  function refresh() {
    updateSummary();
    if ($('modal').open && screen==='list' && $('fridge-list')) view();
    window.updateShoppingFridge();
  }
  $('modal').addEventListener('close', () => {screen='';});
  window.addEventListener('online', sync);
  window.addEventListener('focus', sync);
  document.addEventListener('visibilitychange', () => {if (!document.hidden) sync();});
  setInterval(() => {if (!document.hidden) sync();}, 15000);
  updateSummary();
  sync();
})();
