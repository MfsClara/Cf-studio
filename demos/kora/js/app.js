'use strict';
// Estado e interface
const M = KoraModel,
S = KoraSync,
$ = (s, r = document) => r.querySelector(s),
$$ = (s, r = document) => Array.from(r.querySelectorAll(s)),
E = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const storagePrefix = S.publicDemo ? 'kora-portfolio-v1:': '';
const get = (k, f) => {
    try{
        return JSON.parse(localStorage.getItem(storagePrefix + k)) ?? f
    }catch{
        return f
    }
},
put = (k, v) => {
    try{
        localStorage.setItem(storagePrefix + k, JSON.stringify(v));
        return true
    }catch{
        return false
    }
};
let lang = get('kora-lang', 'pt') === 'en' ? 'en': 'pt',
theme = get('kora-theme', 'dark') === 'light' ? 'light': 'dark',
ctx = get('kora-context', 'all');
if (!['all', 'personal', 'work'].includes(ctx))ctx = 'all';
const T = (pt, en) => lang === 'en' ? en: pt,
L = a => a[lang === 'en' ? 1: 0],
A = (pt, en) => [pt, en],
norm = x => String(x ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const money = n => new Intl.NumberFormat(lang === 'en' ? 'en-US': 'pt-BR', {style: 'currency', currency: 'BRL'}).format(n || 0),
dateFmt = (x, short = false) => M.validDate(x) ? new Intl.DateTimeFormat(lang === 'en' ? 'en-GB': 'pt-BR', {
    day: 'numeric',
    month: short ? 'short': 'long',
    ...(short ? {}: {year: 'numeric'})
}).format(new Date(x + 'T12:00:00')): T('Sem data', 'No date');
const icons = {
    home: '<path d="m3 10 9-7 9 7v10h-7v-6h-4v6H3z"/>',
    finance: '<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 9h18M16 13h5v4h-5a2 2 0 0 1 0-4z"/>',
    agenda: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-14 4h2m4 0h2m-8 3h2"/>',
    people: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m1-14a3 3 0 0 1 0 6m2 2a5 5 0 0 1 3 5"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="m10 3 4 0 1 3 3 1 3 3-2 2 1 3-3 3-3-1-1 4h-3l-1-4-3 1-3-3 1-3-2-2 3-3 3-1z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    check: '<path d="m5 12 4 4 10-10"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    left: '<path d="m15 6-6 6 6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    edit: '<path d="m5 15 11-11 4 4L9 19l-5 1zm9-9 4 4"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7m4-7v7"/>',
    income: '<path d="M7 5v14m-4-4 4 4 4-4m5-10 5 5-5 5"/>',
    expense: '<path d="M17 19V5m-4 4 4-4 4 4M8 19l-5-5 5-5"/>',
    receivable: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    payable: '<path d="M3 5h18v14H3zM7 9h4m2 5h4M7 14h2"/>',
    shield: '<path d="m12 3 8 3v6c0 5-8 9-8 9S4 17 4 12V6z"/><path d="m8 12 3 3 5-6"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M4 17v4h16v-4"/>',
    cloud: '<path d="M7 19a5 5 0 1 1 .5-10A6 6 0 0 1 19 10a4.5 4.5 0 0 1-1 9z"/>',
    sync: '<path d="M4 9a8 8 0 0 1 14-3l3 3m0-5v5h-5M20 15a8 8 0 0 1-14 3l-3-3m0 5v-5h5"/>',
    logout: '<path d="M10 4H4v16h6m4-13 5 5-5 5m-5-5h10"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
    meeting: '<circle cx="8" cy="9" r="3"/><circle cx="17" cy="9" r="3"/><path d="M3 20v-2a5 5 0 0 1 10 0v2m2-5a4 4 0 0 1 6 3v2"/>',
    delivery: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9h16m-12 4h8m-8 3h5"/>',
    exam: '<path d="M6 3h8l4 4v14H6zM14 3v5h4m-9 6 2 2 4-4"/>',
    personal: '<path d="M20.5 8c0 4.5-8.5 10-8.5 10S3.5 12.5 3.5 8a4.5 4.5 0 0 1 8.5-2 4.5 4.5 0 0 1 8.5 2z"/>',
    group: '<path d="M4 5h16l-2 14H6zM8 5V3h8v2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>'
};
const I = n => '<span class="icon" aria-hidden="true"><svg viewBox="0 0 24 24">' + (icons[n] || icons.info) + '</svg></span>';
const pages = {
    home: A('Início', 'Home'),
    finance: A('Finanças', 'Finances'),
    agenda: A('Agenda', 'Agenda'),
    people: A('Pessoas', 'People'),
    settings: A('Ajustes', 'Settings')
},
contextNames = {
    all: A('Tudo', 'All'),
    personal: A('Pessoal', 'Personal'),
    work: A('Trabalho', 'Work')
},
txNames = {
    expense: A('Gasto', 'Expense'),
    income: A('Entrada', 'Income'),
    receivable: A('Me devem', 'Owed to me'),
    payable: A('Eu devo', 'I owe')
},
eventNames = {
    meeting: A('Reunião', 'Meeting'),
    delivery: A('Entrega', 'Deadline'),
    exam: A('Prova', 'Exam'),
    personal: A('Pessoal', 'Personal')
},
paymentNames = {
    '': A('Não informado', 'Not specified'),
    pix: A('Pix', 'Pix'),
    card: A('Cartão', 'Card'),
    cash: A('Dinheiro', 'Cash'),
    boleto: A('Boleto', 'Bank slip')
},
statusNames = {paid: A('Quitado', 'Paid'), pending: A('Pendente', 'Pending')};
const localKey = m => m === 'demo' ? 'kora-v2-demo': 'kora-v1-' + m,
mem = {};
let mode = S.publicDemo ? 'demo': get('kora-last-space', 'local') === 'demo' ? 'demo': 'local',
data = M.validate(get(localKey(mode), null)) || (mode === 'demo' ? M.demo(): M.blank()),
route = 'home',
txFilter = 'all',
eventFilter = 'all',
groupFilter = 'all',
search = '',
selectedDate = M.today(),
month = new Date(),
agendaTab = 'selected',
installPrompt = null;
let cloudBase = null,
cloudRevision = 0,
cloudBusy = false,
cloudDirty = false,
cloudConflict = null,
cloudState = 'idle',
cloudIssue = '',
cloudGeneration = 0,
storeOK = true;
const person = id => data.people.find(x => x.id === id),
group = id => data.groups.find(x => x.id === id),
labelPerson = id => person(id)?.title || '',
labelGroup = id => group(id)?.title || '';
const groupOf = x => labelGroup(person(x.personId)?.groupId || x.groupId);
const matching = x => ctx === 'all' || x.context === ctx;
const shown = list => M.filter(list, ctx);
const action = (a, opts = '') => 'data-action="' + E(a) + '" ' + opts;
const B = (label, a, cls = 'primary', icon = 'plus', extra = '') => '<button type="button" class="btn ' + cls + '" ' + action(a, extra) + '>' + I(icon) + E(label) + '</button>';
const iconBtn = (a, icon, label, extra = '') => '<button type="button" class="icon-btn" ' + action(a, extra) + ' aria-label="' + E(label) + '">' + I(icon) + '</button>';
const idAttr = (id, k = '') => 'data-id="' + E(id) + '" ' + (k ? 'data-kind="' + E(k) + '"': '');
const badge = (s, c = '') => '<span class="badge ' + c + '">' + E(s) + '</span>',
contextTag = x => '<span class="context-tag ' + E(x.context) + '">' + E(L(contextNames[x.context])) + '</span>';
const contextDefault = () => ctx === 'work' ? 'work': 'personal';
const pageHead = (title, desc, actions = '', eyebrow = '') => '<div class="page-head"><div>' + (eyebrow ? '<div class="eyebrow">' + E(eyebrow) + '</div>': '') + '<h1>' + E(title) + '</h1><p>' + E(desc) + '</p></div><div class="page-actions">' + actions + '</div></div>';
const panelHead = (title, desc = '', link = '') => '<div class="panel-head"><div><h2>' + E(title) + '</h2>' + (desc ? '<p>' + E(desc) + '</p>': '') + '</div>' + (link ? '<a href="#' + link + '">' + T('Ver tudo', 'View all') + ' →</a>': '') + '</div>';
function empty(title, desc, button = ''){
    return '<div class="empty">' + I('info') + '<strong>' + E(title) + '</strong>' + E(desc) + button + '</div>'
}
const plus = (k, label) => B(label, 'new', 'primary', 'plus', 'data-kind="' + k + '"');
const edit = (k, x) => iconBtn('edit', 'edit', T('Editar', 'Edit'), idAttr(x.id, k));
function toast(msg){
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => t.classList.remove('show'), 3200)
}
function localSave(){
    mem[mode] = M.clone(data);
    storeOK = put(localKey(mode), data);
    if (!storeOK)toast(T('Armazenamento indisponível. Exporte um backup.', 'Storage unavailable. Export a backup.'))
}
function syncLabel(){
    if (mode !== 'cloud')return mode === 'demo' ? T('Demonstração local', 'Local demo'): storeOK ? T('Neste dispositivo', 'On this device'): T('Apenas nesta sessão', 'This session only');
    return ({
        saving: T('Sincronizando…', 'Syncing…'),
        synced: T('Sincronizado', 'Synced'),
        offline: T('Sincronização pendente', 'Sync pending'),
        reconnect: T('Reconecte sua conta', 'Reconnect your account'),
        error: T('Sincronização interrompida', 'Sync interrupted'),
        conflict: T('Conflito de edição', 'Edit conflict'),
        idle: T('Conta online', 'Online account')
    })[cloudState] || T('Conta online', 'Online account')
}
function updateStatus(){
    const conn = $('#connection');
    if (conn)conn.textContent = syncLabel();
    const f = $('#footer');
    if (f)f.textContent = 'Kora · ' + syncLabel();
    const s = $('#sync-status');
    if (s)s.textContent = syncLabel()
}
function setCloudState(x){
    cloudState = x;
    updateStatus()
}
function changed(message){
    if (mode === 'cloud'){
        cloudDirty = true;
        flushCloud()
    }else localSave();
    render();
    if (message)toast(message)
}
function modeName(){
    return mode === 'demo' ? T('Demonstração', 'Demo'): mode === 'local' ? T('Pessoal local', 'Personal local'): T('Minha conta', 'My account')
}
function activateLocal(m){
    if (S.publicDemo)m = 'demo';
    cloudGeneration++;
    mode = m;
    put('kora-last-space', m);
    data = M.clone(mem[m] || M.validate(get(localKey(m), null)) || (m === 'demo' ? M.demo(): M.blank()));
    localSave();
    render()
}
async function requestMode(m){
    if (S.publicDemo && m !== 'demo'){
        toast(T('A demonstração não usa contas online.', 'The demo does not use online accounts.'));
        return
    }
    if (m === mode){
        closeDialog();
        return
    }
    if (mode === 'cloud' && cloudDirty){
        confirmBox(T('Alterações ainda não sincronizadas', 'Unsynced changes'), T('Exporte o backup ou sincronize antes de trocar de espaço.', 'Export a backup or sync before switching workspace.'), B(T('Exportar backup', 'Export backup'), 'export', 'primary', 'download') + B(T('Tentar sincronizar', 'Retry sync'), 'sync-now', 'ghost', 'sync') + B(T('Descartar e sair', 'Discard and exit'), 'force-signout', 'danger', 'logout'));
        return
    }
    closeDialog();
    if (m === 'cloud'){
        if (S.user())openCloud();
        else loginDialog()
    }else{
        if (mode === 'cloud'){
            cloudGeneration++;
            await S.signOut();
            cloudBase = null;
            cloudConflict = null;
            cloudIssue = '';
            cloudDirty = false;
            cloudBusy = false
        }
        activateLocal(m);
        toast(T('Espaço alterado', 'Workspace switched'))
    }
}
function navigate(r){
    if (!pages[r])return;
    if (location.hash === '#' + r){
        route = r;
        render()
    }else location.hash = r
}
function onRoute(){
    const r = location.hash.slice(1);
    route = pages[r] ? r: 'home';
    search = '';
    closeQuick();
    render();
    window.scrollTo({top: 0, behavior: 'instant'})
}
function stats(){
    const v = M.totals(data, ctx, M.today().slice(0, 7)),
    items = [[T('Entradas', 'Income'), v.income, 'income', 'in', T('Recebido neste mês', 'Received this month')], [T('Saídas', 'Expenses'), v.expense, 'expense', '', T('Pago neste mês', 'Paid this month')], [T('Saldo', 'Balance'), v.balance, 'finance', '', T('Saldo registrado do mês', 'Recorded monthly balance')], [T('Total a receber', 'To receive'), v.receivable, 'receivable', 'wait', T('Entradas pendentes · todas as datas', 'Pending income · all dates')]];
    return '<div class="stats">' + items.map(([l, n, i, c, desc]) => '<div class="stat"><div class="stat-top"><span>' + E(l) + '</span><span class="stat-icon ' + c + '">' + I(i) + '</span></div><div class="stat-value ' + (n < 0 ? 'negative': '') + '">' + E(money(n)) + '</div><small>' + E(desc) + '</small></div>').join('') + '</div>';
}
function txLabel(x){
    return [L(txNames[x.type]), labelPerson(x.personId) || groupOf(x), dateFmt(x.date, true)].filter(Boolean).join(' · ')
}
function paidButton(x){
    return x.status === 'pending' ? B(T('Marcar como pago', 'Mark as paid'), 'pay', 'sm ghost', 'check', idAttr(x.id)) : badge(T('Quitado', 'Paid'), 'good')
}
function txRow(x, full = false){
    const personLabel = labelPerson(x.personId),
    g = groupOf(x);
    return full ? '<div class="transaction"><div class="row-main"><div class="row-icon ' + x.type + '">' + I(x.type) + '</div><div class="transaction-details"><strong>' + E(x.title) + '</strong><small>' + E(txLabel(x)) + '</small><div class="meta">' + contextTag(x) + badge(L(statusNames[x.status]), x.status === 'paid' ? 'good': 'wait') + (x.method ? badge(L(paymentNames[x.method])): '') + (x.paidDate && x.paidDate !== x.date ? badge(T('Baixa ', 'Paid ') + dateFmt(x.paidDate, true)): '') + '</div></div></div><span class="money ' + (M.incoming(x) ? 'green': 'negative') + '">' + (M.incoming(x) ? '+': '−') + E(money(x.amount)) + '</span><div class="transaction-actions">' + (x.status === 'pending' ? paidButton(x): '') + edit('transactions', x) + '</div></div>': '<div class="row"><div class="row-icon ' + x.type + '">' + I(x.type) + '</div><div class="row-main"><button data-action="edit" ' + idAttr(x.id, 'transactions') + '>' + E(x.title) + '</button><small>' + E([L(txNames[x.type]), personLabel || g, dateFmt(x.date, true)].filter(Boolean).join(' · ')) + '</small><div class="meta">' + contextTag(x) + '</div></div><div class="row-right"><strong class="' + (M.incoming(x) ? 'green': 'negative') + ' money">' + E(money(x.amount)) + '</strong>' + paidButton(x) + '</div></div>'
}
function eventRow(x){
    const deadline = x.type === 'exam' ? M.dayDiff(x.date): null;
    const countdown = deadline === null ? '': deadline < 0 ? T('Concluída ou vencida', 'Past'): deadline === 0 ? T('Hoje', 'Today'): deadline === 1 ? T('Amanhã', 'Tomorrow'): deadline + ' ' + T('dias', 'days');
    return '<div class="row agenda-row"><div class="row-icon event">' + I(x.type) + '</div><div class="row-main"><button data-action="event-detail" ' + idAttr(x.id) + '>' + E(x.title) + '</button><small>' + E([dateFmt(x.date, true), x.time, labelPerson(x.personId)].filter(Boolean).join(' · ')) + '</small><div class="meta">' + badge(L(eventNames[x.type])) + contextTag(x) + (countdown ? badge(countdown, deadline <= 2 ? 'wait': ''): '') + (x.checklist.length ? badge(x.checklist.filter(c => c.done).length + '/' + x.checklist.length): '') + '</div></div>' + edit('events', x) + '</div>'
}
const upcoming = (n = 7) => shown(data.events).filter(x => M.dayDiff(x.date) >= 0 && M.dayDiff(x.date) < n).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
function modeNote(){
    return mode === 'demo' ? '<div class="mode-note">' + I('shield') + '<span><strong>' + T('Espaço demonstrativo', 'Demo workspace') + '</strong> · ' + (S.publicDemo ? T('Experimente com dados fictícios. Nenhuma informação é enviada ao GitHub.', 'Try with fictional data. Nothing is sent to GitHub.'): T('Espaço de teste independente da sua conta.', 'A test workspace separate from your account.')) + '</span>' + B(T('Trocar espaço', 'Switch workspace'), 'spaces', 'ghost sm', 'chevron') + '</div>': mode === 'cloud' && (cloudConflict || ['offline', 'error', 'reconnect'].includes(cloudState)) ? '<div class="mode-note">' + I('cloud') + '<span>' + E(cloudConflict ? T('Edição concorrente: salve um backup antes de resolver.', 'Concurrent edit: save a backup before resolving.'): T('Confira a conexão ou o estado da sincronização. Não feche esta aba com alterações pendentes.', 'Check the connection or sync status. Do not close this tab with pending changes.')) + '</span>' + B(T('Ver estado', 'View status'), 'sync-status', 'ghost sm', 'sync') + '</div>': ''
}
function homePage(){
    const events = upcoming(),
    pending = shown(data.transactions).filter(x => x.status === 'pending').sort((a, b) => a.date.localeCompare(b.date)),
    date = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB': 'pt-BR', {weekday: 'long', day: 'numeric', month: 'long'}).format(new Date());
    return modeNote() + pageHead(T('Tudo no seu lugar.', 'Everything in its place.'), T('Organize seu dinheiro, seus compromissos e suas pessoas.', 'Organise your money, commitments and people.'), plus('transactions', T('Novo lançamento', 'New transaction')), date) + stats() + '<div class="dashboard-grid"><section class="panel">' + panelHead(T('Próximos 7 dias', 'Next 7 days'), T('Compromissos e prazos', 'Events and deadlines'), 'agenda') + (events.length ? events.map(eventRow).join(''): empty(T('Agenda tranquila', 'Clear schedule'), T('Nenhum compromisso nos próximos dias.', 'No upcoming events.'), plus('events', T('Novo compromisso', 'New event')))) + '</section><section class="panel">' + panelHead(T('Acertos pendentes', 'Pending payments'), T('O que falta receber ou pagar', 'What is left to receive or pay'), 'finance') + (pending.length ? pending.map(x => txRow(x)).join(''): empty(T('Tudo acertado', 'All settled'), T('Nenhum lançamento pendente.', 'No pending transactions.')) ) + '</section></div>'
}
function chips(options, current, a){
    return '<div class="chips">' + Object.entries(options).map(([id, l]) => '<button class="chip" ' + action(a, 'data-value="' + E(id) + '"') + ' aria-pressed="' + (current === id) + '">' + E(L(l)) + '</button>').join('') + '</div>'
}
function searchBox(){
    return '<input id="search" class="input search" type="search" aria-label="' + T('Pesquisar', 'Search') + '" placeholder="' + T('Pesquisar registros…', 'Search records…') + '" value="' + E(search) + '">'
}
function financePage(){
    let rows = shown(data.transactions).filter(x => (txFilter === 'all' || x.type === txFilter) && (!search || norm([x.title, labelPerson(x.personId), groupOf(x), x.notes].join(' ')).includes(norm(search)))).sort((a, b) => b.date.localeCompare(a.date));
    return pageHead(T('Finanças', 'Finances'), T('Entradas, gastos e acertos em um único lugar.', 'Income, expenses and payments in one place.'), plus('transactions', T('Novo lançamento', 'New transaction'))) + stats() + '<div class="toolbar">' + chips({
        all: A('Todos', 'All'),
        income: A('Entradas', 'Income'),
        expense: A('Gastos', 'Expenses'),
        receivable: txNames.receivable,
        payable: txNames.payable
    }, txFilter, 'tx-filter') + searchBox() + '</div>' + (rows.length ? '<section class="panel transactions">' + rows.map(x => txRow(x, true)).join('') + '</section>': empty(T('Nenhum lançamento', 'No transactions'), T('Experimente outro filtro ou adicione um registro.', 'Try a different filter or add an item.'), plus('transactions', T('Novo lançamento', 'New transaction'))))
}
function calendarRows(){
    return shown(data.events).filter(e => (eventFilter === 'all' || e.type === eventFilter) && (!search || norm(e.title + ' ' + labelPerson(e.personId)).includes(norm(search))))
}
function agendaPage(){
    const rows = calendarRows(),
    year = month.getFullYear(),
    mo = month.getMonth(),
    first = new Date(year, mo, 1),
    start = new Date(year, mo, 1 - first.getDay()),
    monthName = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB': 'pt-BR', {month: 'long', year: 'numeric'}).format(month);
    let days = [];
    for (let i = 0;i < 42;i++){
        let day = new Date(start);
        day.setDate(start.getDate() + i);
        let ds = M.dateString(day),
        events = rows.filter(x => x.date === ds);
        days.push('<button class="day ' + (day.getMonth() !== mo ? 'other ': '') + (ds === M.today() ? 'current ': '') + (selectedDate === ds ? 'selected': '') + '" ' + action('select-day', 'data-value="' + ds + '"') + ' aria-label="' + E(dateFmt(ds) + ', ' + events.length + ' ' + T('compromissos', 'events')) + '"><strong>' + day.getDate() + '</strong>' + events.slice(0, 2).map(e => '<span class="event-mini ' + e.context + '">' + E(e.title) + '</span>').join('') + (events.length > 2 ? '<small>+' + (events.length - 2) + '</small>': '') + '</button>')
    }
    let list = agendaTab === 'selected' ? rows.filter(x => x.date === selectedDate): agendaTab === 'today' ? rows.filter(x => x.date === M.today()): rows.filter(x => M.dayDiff(x.date) >= 0 && M.dayDiff(x.date) < 30);
    list.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    return pageHead(T('Agenda', 'Agenda'), T('Veja o que vem pela frente e planeje seu tempo.', 'See what is ahead and plan your time.'), plus('events', T('Novo compromisso', 'New event'))) + '<div class="toolbar">' + chips({all: A('Todos', 'All'), ...eventNames}, eventFilter, 'event-filter') + searchBox() + '</div><div class="calendar-layout"><section class="panel calendar-panel"><div class="calendar-head"><h2>' + E(monthName) + '</h2><div class="month-controls">' + iconBtn('month', 'left', T('Mês anterior', 'Previous month'), 'data-value="-1"') + B(T('Hoje', 'Today'), 'go-today', 'ghost sm', 'calendar') + iconBtn('month', 'chevron', T('Próximo mês', 'Next month'), 'data-value="1"') + '</div></div><div class="calendar">' + T('Dom,Seg,Ter,Qua,Qui,Sex,Sáb', 'Sun,Mon,Tue,Wed,Thu,Fri,Sat').split(',').map(w => '<div class="weekday">' + w + '</div>').join('') + days.join('') + '</div></section><div class="agenda-list"><section class="panel">' + panelHead(T('Compromissos', 'Events')) + chips({
        selected: A('Data selecionada', 'Selected date'),
        today: A('Hoje', 'Today'),
        upcoming: A('Próximos dias', 'Upcoming days')
    }, agendaTab, 'agenda-tab') + '<div class="agenda-section"><h3>' + E(agendaTab === 'selected' ? dateFmt(selectedDate): agendaTab === 'today' ? dateFmt(M.today()): T('Próximos 30 dias', 'Next 30 days')) + '</h3>' + (list.length ? list.map(eventRow).join(''): empty(T('Sem compromissos', 'No events'), T('Adicione um evento ou selecione outra data.', 'Add an event or select another date.')) ) + '</div></section></div></div>'
}
function initials(title){
    return title.trim().split(/\s+/).slice(0, 2).map(s => s[0]?.toUpperCase() || '').join('')
}
function personAvatar(x){
    return '<span class="person-avatar" style="--person-color:' + E(x.color) + '">' + E(initials(x.title)) + '</span>'
}
function peoplePage(){
    let people = data.people.filter(x => groupFilter === 'all' || (groupFilter === 'none' ? !x.groupId: x.groupId === groupFilter)).filter(x => !search || norm(x.title + ' ' + labelGroup(x.groupId)).includes(norm(search)));
    return pageHead(T('Pessoas', 'People'), T('Organize relações e grupos do seu jeito.', 'Organise people and groups your way.'), B(T('Novo grupo', 'New group'), 'new', 'ghost', 'group', 'data-kind="groups"') + plus('people', T('Nova pessoa', 'New person'))) + '<section class="group-tabs"><div class="panel-head"><h2>' + T('Meus grupos', 'My groups') + '</h2></div><div class="group-list">' + Object.entries({all: A('Todos', 'All'), none: A('Sem grupo', 'No group')}).map(([id, l]) => '<button class="chip" ' + action('group-filter', 'data-value="' + id + '"') + ' aria-pressed="' + (groupFilter === id) + '">' + E(L(l)) + '</button>').join('') + data.groups.map(g => '<div class="group-card"><button class="chip" ' + action('group-filter', 'data-value="' + E(g.id) + '"') + ' aria-pressed="' + (groupFilter === g.id) + '">' + E(g.title) + '</button>' + edit('groups', g) + '</div>').join('') + '</div></section><div class="toolbar"><span class="muted">' + people.length + ' ' + T('pessoas', 'people') + '</span>' + searchBox() + '</div>' + (people.length ? '<div class="people-grid">' + people.map(p => {
        let s = M.personStats(data, p.id, ctx);
        return '<article class="person-card"><div class="person-head">' + personAvatar(p) + '<div class="person-main"><button ' + action('person-detail', idAttr(p.id)) + '>' + E(p.title) + '</button><small style="display:block">' + E(labelGroup(p.groupId) || T('Sem grupo', 'No group')) + '</small></div>' + edit('people', p) + '</div><div class="person-money"><div>' + T('Total gasto', 'Total spent') + '<strong>' + E(money(s.expense)) + '</strong></div><div>' + T('A receber', 'To receive') + '<strong>' + E(money(s.receivable)) + '</strong></div></div><div class="person-actions"><small>' + T('A pagar', 'To pay') + ' ' + E(money(s.payable)) + '</small>' + B(T('Detalhes', 'Details'), 'person-detail', 'ghost sm', 'chevron', idAttr(p.id)) + '</div></article>'
    }).join('') + '</div>': empty(T('Nenhuma pessoa', 'No people'), T('Crie grupos e pessoas do seu jeito.', 'Create groups and people your way.'), plus('people', T('Nova pessoa', 'New person'))))
}
function accountPanel(){
    const head = '<section class="panel setting"><h2>' + T('Conta e espaços', 'Account and spaces') + '</h2><div class="notice"><strong>' + E(modeName()) + (mode === 'cloud' && S.user() ? ' · ' + E(S.user().login): '') + '</strong><p id="sync-status">' + E(syncLabel()) + '</p></div>';
    if (S.publicDemo)return head + '<p>' + T('Versão pública do portfólio. Teste com informações fictícias, sem login ou envio de registros.', 'Public portfolio edition. Try using fictional information, without login or sending records.') + '</p></section>';
    return head + '<p>' + T('O espaço online usa um cofre criptografado em um repositório privado de cada usuário.', 'The online workspace uses an encrypted vault in each user’s private repository.') + '</p>' + B(T('Trocar espaço', 'Switch workspace'), 'spaces', 'ghost', 'chevron') + (mode === 'cloud' ? B(T('Sincronizar agora', 'Sync now'), 'sync-now', 'primary', 'sync') + B(T('Reconectar conta', 'Reconnect account'), 'reconnect', 'ghost', 'cloud') + B(T('Sair da conta', 'Sign out'), 'signout', 'ghost', 'logout') + '<p>' + T('Não feche a aba com alterações pendentes. O token e a senha do cofre não ficam gravados; reconecte ao reabrir.', 'Do not close the tab with pending changes. The token and vault passphrase are not stored; reconnect after reopening.') + '</p>': B(S.configured ? T('Conectar cofre privado', 'Connect private vault'): T('Sincronização indisponível', 'Sync unavailable'), 'cloud', 'ghost', 'cloud')) + '</section>'
}
function settingsPage(){
    return pageHead(T('Ajustes', 'Settings'), T('Personalize o Kora e cuide dos seus dados.', 'Personalise Kora and manage your data.')) + '<div class="settings-grid"><section class="panel setting"><h2>' + T('Aparência', 'Appearance') + '</h2><p>' + T('Escolha o tema que prefere.', 'Choose your preferred theme.') + '</p><div class="setting-select">' + chips({dark: A('Escuro', 'Dark'), light: A('Claro', 'Light')}, theme, 'theme') + '</div><h2 style="margin-top:8px">' + T('Idioma', 'Language') + '</h2>' + chips({pt: A('Português', 'Portuguese'), en: A('Inglês', 'English')}, lang, 'language') + '<p>' + T('O idioma muda a interface, não os textos que você escreveu.', 'Language changes the interface, not your own entries.') + '</p></section>' + accountPanel() + '<section class="panel setting"><h2>Backup</h2><p>' + T('Exporte ou importe seus registros em JSON. O backup exportado não tem criptografia. A importação substitui o espaço atual após confirmação.', 'Export or import records as JSON. Exported backups are not encrypted. Import replaces the current workspace after confirmation.') + '</p>' + B(T('Exportar backup', 'Export backup'), 'export', 'primary', 'download') + B(T('Importar backup', 'Import backup'), 'import', 'ghost', 'upload') + B(T('Restaurar este espaço', 'Reset this workspace'), 'reset-space', 'danger', 'trash') + '<p>' + T('Nunca publique o backup ou dados confidenciais.', 'Never publish backups or confidential information.') + '</p></section><section class="panel setting"><h2>' + T('Instalar o Kora', 'Install Kora') + '</h2><p>' + T('O aplicativo funciona pelo navegador no Chromebook, MacBook, Android e iPhone. A instalação exige HTTPS ou localhost. No Mac, Safari oferece Adicionar ao Dock; no iPhone, Adicionar à Tela de Início.', 'Kora works in browsers on Chromebook, MacBook, Android and iPhone. Installation requires HTTPS or localhost. On Mac, Safari offers Add to Dock; on iPhone, Add to Home Screen.') + '</p>' + (installPrompt ? B(T('Instalar aplicativo', 'Install app'), 'install', 'primary', 'download'): '<div class="notice">' + T('Use o menu do navegador para instalar, quando disponível.', 'Use the browser menu to install when available.') + '</div>') + '</section><section class="panel setting"><h2>' + T('Como usar o Kora', 'How to use Kora') + '</h2><p>' + T('Reveja o guia automático de seis etapas. Ele não cria nem modifica registros.', 'Revisit the automatic six-step guide. It does not create or modify records.') + '</p>' + B(T('Ver tutorial', 'Watch tutorial'), 'tutorial', 'primary', 'info') + '</section><section class="panel setting"><h2>' + T('Privacidade', 'Privacy') + '</h2><p>' + T('O espaço local não possui senha. A conexão experimental criptografa registros antes de enviar ao repositório privado. Não use dados bancários, informações de clientes ou dados reais antes da revisão e dos testes de segurança.', 'Local workspaces have no password. The experimental connection encrypts records before upload to the private repository. Do not use bank details, client information or real records before security review and testing.') + '</p></section></div>'
}
function render(){
    document.documentElement.lang = lang === 'en' ? 'en': 'pt-BR';
    if (S.publicDemo && $('#demo-banner'))$('#demo-banner').textContent = T('Demonstração do CF Studio · Use apenas dados fictícios.', 'CF Studio demo · Use fictional data only.');
    document.documentElement.dataset.theme = theme;
    document.title = L(pages[route]) + ' | Kora';
    $('#header-title').textContent = L(pages[route]);
    $('#contexts').innerHTML = Object.entries(contextNames).map(([k, l]) => '<button ' + action('context', 'data-value="' + k + '"') + ' aria-pressed="' + (ctx === k) + '">' + E(L(l)) + '</button>').join('');
    const nav = Object.entries(pages).map(([r, l]) => '<a class="nav-link" href="#' + r + '" ' + (route === r ? 'aria-current="page"': '') + '>' + I(r) + '<span>' + E(L(l)) + '</span></a>').join('');
    $('#side-nav').innerHTML = nav;
    $('#mobile-nav').innerHTML = nav;
    $('#workspace').innerHTML = '<span class="avatar">K</span><div><strong>' + T('Meu espaço', 'My workspace') + '</strong><small>' + E(modeName()) + '</small></div>' + iconBtn('spaces', 'down', T('Trocar espaço', 'Switch workspace'));
    $('#account').innerHTML = '<span class="avatar">K</span><span>' + E(modeName()) + '</span>' + I('down');
    $('#fab').innerHTML = I('plus');
    $('#quick-menu').innerHTML = [['transactions', 'finance', T('Novo gasto / dívida', 'New expense / debt')], ['events', 'agenda', T('Novo compromisso', 'New event')], ['people', 'people', T('Nova pessoa', 'New person')]].map(([k, i, l]) => '<button ' + action('new', 'data-kind="' + k + '"') + '>' + I(i) + E(l) + '</button>').join('');
    $('#main').innerHTML = ({
        home: homePage,
        finance: financePage,
        agenda: agendaPage,
        people: peoplePage,
        settings: settingsPage
    })[route]();
    updateStatus();
}
// Formulários e detalhes
const dialog = $('#dialog');
let lastFocus = null,
pendingImport = null;
function modal(title, body, sub = ''){
    if (!dialog.open)lastFocus = document.activeElement;
    $('#dialog-content').innerHTML = '<div class="dialog-head"><div><h2 id="dialog-title">' + E(title) + '</h2>' + (sub ? '<p>' + E(sub) + '</p>': '') + '</div>' + iconBtn('close', 'close', T('Fechar', 'Close')) + '</div>' + body;
    dialog.setAttribute('aria-labelledby', 'dialog-title');
    if (!dialog.open)dialog.showModal();
    setTimeout(() => dialog.querySelector('input:not([type=checkbox]),textarea,select')?.focus(), 30)
}
function closeDialog(){
    if (loginInFlight && dialog.querySelector('#login-form'))return;
    if (tutorialActive)finishTutorial();
    if (dialog.open)dialog.close()
}
dialog.addEventListener('close', () => {
    if (tutorialActive && !dialog.open)finishTutorial();
    if (lastFocus?.isConnected)lastFocus.focus()
});
dialog.addEventListener('click', e => {
    if (e.target === dialog)closeDialog()
});
dialog.addEventListener('cancel', e => {
    if (loginInFlight)e.preventDefault()
});
// Tutorial automático — apenas orientações, sem tocar nos registros.
const TUTORIAL_SEEN = 'kora-v2-tutorial-seen',
TUTORIAL_DELAY = 10000;
let tutorialActive = false,
tutorialIndex = 0,
tutorialPaused = false,
tutorialTimer;
function tutorialSteps(){
    return [
  {
        icon: 'home',
        title: T('Boas-vindas ao Kora', 'Welcome to Kora'),
        desc: T('Sua organização começa aqui, com tudo vazio e pronto para receber apenas o que você decidir cadastrar.', 'Your workspace starts empty, ready for whatever you choose to add.'),
        items: [[T('Tudo', 'All'), T('Pessoal', 'Personal'), T('Trabalho', 'Work')]],
        tip: T('Use o seletor no topo para alternar entre seus contextos.', 'Use the selector at the top to switch contexts.')
    },
  {
        icon: 'home',
        title: T('Início', 'Home'),
        desc: T('O painel reúne as movimentações do mês, compromissos dos próximos sete dias e pagamentos pendentes.', 'The dashboard combines this month’s transactions, the next seven days and pending payments.'),
        items: [[T('Entradas', 'Income'), T('Saídas', 'Expenses')], [T('Saldo', 'Balance'), T('A receber', 'To receive')]],
        tip: T('Você também pode dar baixa em um lançamento pendente pelo painel.', 'You can also mark a pending payment as paid from the dashboard.')
    },
  {
        icon: 'finance',
        title: T('Finanças', 'Finances'),
        desc: T('Toque no + e escolha o tipo de lançamento. Informe o valor, a data e o contexto; os outros detalhes podem ser opcionais.', 'Tap + and select a transaction type. Add its amount, date and context; other details can be optional.'),
        items: [[T('Gasto', 'Expense'), T('Entrada', 'Income')], [T('Me devem', 'Owed to me'), T('Eu devo', 'I owe')]],
        tip: T('Marque como pago quando o dinheiro realmente entrar ou sair.', 'Mark as paid when the money actually comes in or goes out.')
    },
  {
        icon: 'agenda',
        title: T('Agenda', 'Calendar'),
        desc: T('Escolha uma data no calendário e crie um compromisso. Você pode vincular uma pessoa, adicionar notas e uma checklist.', 'Choose a calendar date and create an event. You can link a person, add notes and a checklist.'),
        items: [[T('Reunião', 'Meeting'), T('Entrega', 'Deadline')], [T('Prova', 'Exam'), T('Pessoal', 'Personal')]],
        tip: T('As listas mostram hoje e os próximos dias. Provas têm contagem regressiva.', 'Lists show today and upcoming days. Exams show a countdown.')
    },
  {
        icon: 'people',
        title: T('Pessoas', 'People'),
        desc: T('Crie seus próprios grupos e cadastre pessoas. Ao abrir uma pessoa, você vê os valores e compromissos vinculados a ela.', 'Create your own groups and add people. Open a person to see their linked amounts and events.'),
        items: [[T('Novo grupo', 'New group'), T('Nova pessoa', 'New person')]],
        tip: T('O botão + fica sempre disponível para adicionar registros.', 'The + button is always available to add records.')
    },
  {
        icon: 'settings',
        title: S.publicDemo ? T('Ajustes', 'Settings'): T('Ajustes e sua conta', 'Settings and your account'),
        desc: S.publicDemo ? T('Altere o tema e o idioma, exporte um backup de teste ou reveja este tutorial.', 'Change theme and language, export a test backup or revisit this tutorial.'): T('Altere o idioma e o tema, instale o app ou exporte um backup. Na versão familiar, conecte seu cofre privado.', 'Change language or theme, install the app or export a backup. In the family edition, connect your private vault.'),
        items: [[T('Tema e idioma', 'Theme and language'), T('Backup', 'Backup')], [S.publicDemo ? T('Demonstração', 'Demo'): T('Conta online', 'Online account'), T('Instalar', 'Install')]],
        tip: T('Se quiser, reveja este guia em Ajustes. Nenhum dado foi cadastrado.', 'Revisit this guide in Settings anytime. No records have been created.')
    }
 ];
}
function scheduleTutorial(){
    clearTimeout(tutorialTimer);
    if (tutorialActive && !tutorialPaused && !document.hidden)tutorialTimer = setTimeout(() => moveTutorial(1), TUTORIAL_DELAY);
}
function paintTutorial(){
    if (!tutorialActive || !dialog.open)return;
    const steps = tutorialSteps(),
    s = steps[tutorialIndex];
    $('#tutorial-slide').innerHTML = '<div class="tutorial-hero">' + I(s.icon) + '<div><span class="tutorial-count">' + T('Etapa', 'Step') + ' ' + (tutorialIndex + 1) + ' / ' + steps.length + '</span><h3>' + E(s.title) + '</h3></div></div><p class="tutorial-description">' + E(s.desc) + '</p><div class="tutorial-preview" aria-hidden="true">' + s.items.map(row => '<div class="tutorial-preview-row">' + row.map(x => '<span>' + E(x) + '</span>').join('') + '</div>').join('') + '</div><p class="tutorial-tip">' + I('info') + E(s.tip) + '</p>';
    $('#tutorial-progress').innerHTML = steps.map((_, i) => '<span class="' + (i <= tutorialIndex ? 'filled': '') + '"></span>').join('');
    $('#tutorial-back').disabled = tutorialIndex === 0;
    $('#tutorial-toggle').textContent = tutorialPaused ? T('Reproduzir', 'Play'): T('Pausar', 'Pause');
    $('#tutorial-next').textContent = tutorialIndex === steps.length - 1 ? T('Concluir', 'Finish'): T('Próximo', 'Next');
    scheduleTutorial();
}
function startTutorial(){
    clearTimeout(tutorialTimer);
    tutorialActive = true;
    tutorialIndex = 0;
    tutorialPaused = !!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    modal(T('Conheça o Kora', 'Discover Kora'), '<div id="tutorial-progress" class="tutorial-progress" aria-hidden="true"></div><div id="tutorial-slide" aria-live="polite"></div><div class="tutorial-controls"><button class="btn ghost" data-action="tutorial-close">' + T('Pular', 'Skip') + '</button><button class="btn ghost" id="tutorial-toggle" data-action="tutorial-pause"></button><div class="tutorial-nav"><button class="btn ghost" id="tutorial-back" data-action="tutorial-back" aria-label="' + T('Voltar', 'Back') + '">' + I('left') + '</button><button class="btn primary" id="tutorial-next" data-action="tutorial-next"></button></div></div>', T('Um guia rápido que avança automaticamente.', 'A quick guide that advances automatically.'));
    paintTutorial();
}
function finishTutorial(){
    clearTimeout(tutorialTimer);
    tutorialActive = false;
    put(TUTORIAL_SEEN, true)
}
function moveTutorial(delta){
    if (!tutorialActive)return;
    const next = tutorialIndex + delta;
    if (next >= tutorialSteps().length){
        closeDialog();
        return
    }
    tutorialIndex = Math.max(0, next);
    paintTutorial();
}
document.addEventListener('visibilitychange', () => {
    if (tutorialActive)scheduleTutorial()
});
const fld = (label, input, full = false) => '<label class="field ' + (full ? 'full': '') + '">' + E(label) + input + '</label>';
const input = (key, value, type = 'text', extra = '') => '<input name="' + key + '" type="' + type + '" value="' + E(value ?? '') + '" ' + extra + '>';
const options = (key, value, choices) => '<select name="' + key + '">' + Object.entries(choices).map(([id, l]) => '<option value="' + E(id) + '"' + (id === String(value) ? ' selected': '') + '>' + E(Array.isArray(l) ? L(l): l) + '</option>').join('') + '</select>';
const area = (key, v, extra = '') => '<textarea name="' + key + '" maxlength="2000" ' + extra + '>' + E(v || '') + '</textarea>';
const personOptions = () => ({'': T('Nenhuma pessoa', 'No person'), ...Object.fromEntries(data.people.map(x => [x.id, x.title]))}),
groupOptions = () => ({'': T('Sem grupo', 'No group'), ...Object.fromEntries(data.groups.map(x => [x.id, x.title]))});
const required = 'required maxlength="200"';
function footerButtons(k, x){
    return '<div class="dialog-actions">' + (x?.id ? B(T('Excluir', 'Delete'), 'delete', 'danger', 'trash', idAttr(x.id, k)): '') + B(T('Cancelar', 'Cancel'), 'close', 'ghost', 'close') + '<button class="btn primary" type="submit">' + I('check') + T('Salvar', 'Save') + '</button></div>'
}
function editRecord(k, id){
    if (!M.keys.includes(k))return;
    const old = id ? data[k].find(x => x.id === id): null;
    if (id && !old)return;
    const x = old || {
        title: '',
        context: contextDefault(),
        date: k === 'events' && route === 'agenda' ? selectedDate: M.today(),
        type: k === 'events' ? (contextDefault() === 'work' ? 'meeting': 'personal'): 'expense',
        status: 'paid',
        groupId: '',
        personId: '',
        color: '#9F1239',
        checklist: []
    };
    let fields = [];
    const label = {
        transactions: A('lançamento', 'transaction'),
        events: A('compromisso', 'event'),
        people: A('pessoa', 'person'),
        groups: A('grupo', 'group')
    }[k];
    fields.push(fld(k === 'transactions' ? T('Descrição', 'Description'): T('Nome', 'Name'), input('title', x.title, 'text', required), true));
    if (k === 'transactions'){
        fields.push(fld(T('Valor (R$)', 'Amount (BRL)'), input('amount', x.amount ?? '', 'number', 'required min="0.01" max="999999999" step="0.01"')), fld(T('Data', 'Date'), input('date', x.date, 'date', 'required')), fld(T('Tipo', 'Type'), options('type', x.type, txNames)), fld(T('Contexto', 'Context'), options('context', x.context, {personal: contextNames.personal, work: contextNames.work})), fld(T('Pessoa (opcional)', 'Person (optional)'), options('personId', x.personId, personOptions())), fld(T('Grupo (opcional)', 'Group (optional)'), options('groupId', x.groupId, groupOptions())), fld(T('Forma de pagamento', 'Payment method'), options('method', x.method || '', paymentNames)), fld(T('Status', 'Status'), options('status', x.status, statusNames)), fld(T('Observações (opcional)', 'Notes (optional)'), area('notes', x.notes), true));
    }else if (k === 'events'){
        fields.push(fld(T('Data', 'Date'), input('date', x.date, 'date', 'required')), fld(T('Horário (opcional)', 'Time (optional)'), input('time', x.time, 'time')), fld(T('Tipo', 'Type'), options('type', x.type, eventNames)), fld(T('Contexto', 'Context'), options('context', x.context, {personal: contextNames.personal, work: contextNames.work})), fld(T('Pessoa (opcional)', 'Person (optional)'), options('personId', x.personId, personOptions()), true), fld(T('Checklist (uma tarefa por linha)', 'Checklist (one task per line)'), area('checklist', x.checklist.map(c => c.text).join('\n'), 'placeholder="' + E(T('Ex.: separar documentos', 'E.g. gather documents')) + '"'), true), fld(T('Observações (opcional)', 'Notes (optional)'), area('notes', x.notes), true))
    }else if (k === 'people'){
        fields.push(fld(T('Grupo', 'Group'), options('groupId', x.groupId, groupOptions())), fld(T('Cor de identificação', 'Identification colour'), input('color', x.color, 'color')))
    }
    modal(T(old ? 'Editar ': 'Novo registro — ', old ? 'Edit ': 'New item — ') + L(label), '<form id="record-form" data-kind="' + k + '" data-id="' + E(id || '') + '"><div class="form-grid">' + fields.join('') + '</div>' + footerButtons(k, old) + '</form>');
}
function confirmBox(title, desc, buttons){
    modal(title, '<p class="muted">' + E(desc) + '</p><div class="dialog-actions">' + B(T('Cancelar', 'Cancel'), 'close', 'ghost', 'close') + buttons + '</div>')
}
function personDetail(id){
    const p = person(id);
    if (!p)return;
    let st = M.personStats(data, p.id, ctx),
    events = shown(data.events).filter(e => e.personId === id && e.date >= M.today()).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)),
    tx = shown(data.transactions).filter(x => x.personId === id && x.status === 'pending').sort((a, b) => a.date.localeCompare(b.date));
    modal(p.title, '<div class="person-head">' + personAvatar(p) + '<div><strong>' + E(p.title) + '</strong><small style="display:block">' + E(labelGroup(p.groupId) || T('Sem grupo', 'No group')) + '</small></div>' + edit('people', p) + '</div><div class="person-detail-summary">' + [[T('Total gasto', 'Total spent'), st.expense], [T('Me devem', 'Owed to me'), st.receivable], [T('Eu devo', 'I owe'), st.payable]].map(([s, n]) => '<div><small>' + s + '</small><strong>' + E(money(n)) + '</strong></div>').join('') + '</div><h3 style="margin-bottom:12px">' + T('Acertos pendentes', 'Pending payments') + '</h3>' + (tx.length ? tx.map(x => txRow(x)).join(''): '<p class="muted">' + T('Nenhum acerto pendente.', 'No pending payments.') + '</p>') + '<h3 style="margin:18px 0 12px">' + T('Próximos compromissos', 'Upcoming events') + '</h3>' + (events.length ? events.map(eventRow).join(''): '<p class="muted">' + T('Nenhum compromisso futuro.', 'No upcoming events.') + '</p>'), T('Contexto: ', 'Context: ') + L(contextNames[ctx]))
}
function eventDetail(id){
    const x = data.events.find(e => e.id === id);
    if (!x)return;
    modal(x.title, '<div class="meta">' + badge(L(eventNames[x.type])) + contextTag(x) + '</div><p style="margin-top:10px">' + E([dateFmt(x.date), x.time, labelPerson(x.personId)].filter(Boolean).join(' · ')) + '</p>' + (x.notes ? '<p class="muted" style="margin-top:12px;white-space:pre-wrap">' + E(x.notes) + '</p>': '') + '<h3 style="margin-top:18px">Checklist</h3><div class="checklist">' + (x.checklist.length ? x.checklist.map(c => '<label class="check-item ' + (c.done ? 'done': '') + '"><input type="checkbox" data-check-event="' + E(x.id) + '" data-check-id="' + E(c.id) + '" ' + (c.done ? 'checked': '') + '><span>' + E(c.text) + '</span></label>').join(''): '<p class="muted">' + T('Nenhuma tarefa adicionada.', 'No checklist items.') + '</p>') + '</div><div class="dialog-actions">' + B(T('Editar compromisso', 'Edit event'), 'edit', 'primary', 'edit', idAttr(x.id, 'events')) + '</div>')
}
function spaces(){
    const choices = [['demo', 'shield', T('Demonstração', 'Demo'), T('Explore sem enviar informações.', 'Explore without sending information.')]];
    if (!S.publicDemo)choices.push(['local', 'home', T('Pessoal local', 'Personal local'), T('Registros no navegador, sem senha ou sincronização.', 'Records in this browser, without password or sync.')], ['cloud', 'cloud', T('Cofre privado', 'Private vault'), S.configured ? T('Conecte seu repositório privado — versão experimental.', 'Connect your private repository — experimental.'): T('Requer HTTPS ou localhost.', 'Requires HTTPS or localhost.')]);
    modal(T('Seus espaços', 'Your workspaces'), choices.map(([v, i, t, d]) => '<button class="space-choice" ' + action('mode', 'data-value="' + v + '"') + '>' + I(i) + '<div class="row-main"><strong>' + t + '</strong><small>' + d + '</small></div>' + (v === mode ? I('check'): I('chevron')) + '</button>').join('') + '<div class="notice">' + T('Use apenas registros de teste. Nunca compartilhe credenciais.', 'Use test records only. Never share credentials.') + '</div>')
}
function syncError(e){
    const m = {
        'fine-grained-token': T('Use um token de acesso refinado, exclusivo do repositório de teste.', 'Use a fine-grained token scoped only to the test repository.'),
        'passphrase-length': T('A senha do cofre deve ter de 16 a 256 caracteres.', 'The vault passphrase must be 16–256 characters.'),
        'repo-not-found': T('Não encontrei kora-private-data. Verifique se o repositório privado existe e se o token tem acesso.', 'Could not find kora-private-data. Check the private repository and token access.'),
        'repo-not-private': T('O repositório precisa ser privado, individual e pertencer à sua conta. Nada foi enviado.', 'Repository must be private, personal and owned by your account. Nothing was uploaded.'),
        'uninitialized-repo': T('Inicialize o repositório privado com um README e permita leitura e escrita de conteúdo.', 'Initialize the private repository with a README and allow content read/write.'),
        'wrong-account': T('Reconecte exatamente a mesma conta e repositório. Suas alterações locais foram preservadas.', 'Reconnect exactly the same account and repository. Local edits were preserved.'),
        'vault-unlock': T('Não foi possível abrir o cofre. Confira a senha de criptografia. Nenhum dado será sobrescrito.', 'Could not unlock the vault. Check its passphrase. No data will be overwritten.'),
        'vault-missing': T('O cofre deixou de estar disponível. Exporte backup; ele não será recriado automaticamente.', 'Vault is missing. Export a backup; it will not be recreated automatically.'),
        'branch-changed': T('A configuração do repositório mudou. Exporte backup e revise antes de continuar.', 'Repository configuration changed. Export a backup and review it.'),
        'storage-limit': T('Limite de 600 KiB de dados online atingido. Exporte backup e reduza o tamanho.', 'The 600 KiB online data limit was reached. Export a backup and reduce the size.'),
        'http-401': T('Token inválido ou vencido. Reconecte sua conta com segurança.', 'Invalid or expired token. Reconnect safely.'),
        'http-403': T('Acesso negado ou limite temporário da API. Confira o token e aguarde.', 'Access denied or temporary API limit. Check the token and wait.'),
        'http-429': T('Limite temporário da API. Aguarde antes de tentar novamente.', 'Temporary API limit. Wait before retrying.')
    };
    return m[e?.code] || T('Não foi possível sincronizar com segurança. Confira a conexão e exporte um backup se houver alterações pendentes.', 'Could not sync safely. Check your connection and export a backup if there are pending changes.')
}
let loginInFlight = false;
function loginDialog(reconnect = false){
    if (S.publicDemo){
        toast(T('A demonstração não coleta credenciais.', 'The demo does not collect credentials.'));
        return
    }
    if (!S.configured){
        modal(T('Conexão indisponível', 'Connection unavailable'), '<p class="notice">' + T('Abra a versão familiar em HTTPS confiável ou localhost. Não digite tokens em sites públicos de demonstração.', 'Open the family edition on trusted HTTPS or localhost. Never enter tokens in public demos.') + '</p>');
        return
    }
    const title = reconnect ? T('Reconectar cofre', 'Reconnect vault'): T('Conectar cofre privado', 'Connect private vault');
    modal(title, '<div class="notice warn">' + T('Versão experimental de uso individual. Use apenas o token refinado do seu próprio repositório privado kora-private-data. Não use seu login ou senha do GitHub, nem compartilhe o token com ninguém.', 'Experimental personal-use edition. Use only a fine-grained token for your own private kora-private-data repository. Do not use your GitHub password or share the token.') + '</div><form id="login-form" data-reconnect="' + (reconnect ? 'yes': 'no') + '"><div class="form-grid" style="margin-top:12px">' + fld(T('Token de acesso refinado', 'Fine-grained access token'), input('token', '', 'password', 'required autocomplete="off" spellcheck="false" maxlength="311"'), true) + fld(T('Senha do cofre (mínimo 16 caracteres)', 'Vault passphrase (16+ characters)'), input('passphrase', '', 'password', 'required minlength="16" maxlength="256" autocomplete="off"'), true) + '</div><p class="muted" style="margin-top:9px;font-size:12px">' + T('Use uma senha longa, exclusiva e igual em seus aparelhos. Sem ela, os dados criptografados não podem ser recuperados. Nada disso será salvo no navegador.', 'Use a long, unique passphrase, the same on your devices. Without it, encrypted data cannot be recovered. Neither credential is stored in the browser.') + '</p><label class="check-item" style="margin-top:12px"><input type="checkbox" required name="trusted"><span>' + T('Confira: este é o meu aplicativo familiar confiável, não um link de portfólio.', 'I checked: this is my trusted family app, not a portfolio link.') + '</span></label><p id="login-error" role="alert" class="negative" style="margin-top:8px"></p><div class="dialog-actions"><button type="submit" class="btn primary">' + I('cloud') + T('Conectar', 'Connect') + '</button></div></form>', T('Não é uma tela de login do GitHub.', 'This is not a GitHub sign-in page.'))
}
async function openCloud(){
    try{
        const r = await S.load();
        if (!S.user())return;
        mode = 'cloud';
        cloudGeneration++;
        cloudBase = M.clone(r.data);
        cloudRevision = r.revision;
        data = M.clone(r.data);
        cloudDirty = false;
        cloudConflict = null;
        cloudBusy = false;
        cloudIssue = '';
        cloudState = 'synced';
        closeDialog();
        render();
        toast(T('Cofre conectado e sincronizado', 'Vault connected and synced'))
    }
 catch (e){
        if ($('#login-error'))$('#login-error').textContent = syncError(e);
        else toast(syncError(e));
        await S.signOut()
    }
}
async function flushCloud(){
    if (mode !== 'cloud' || cloudBusy || cloudConflict || loginInFlight || !S.user())return;
    const generation = cloudGeneration;
    cloudBusy = true;
    try{
        cloudIssue = '';
        setCloudState(cloudDirty ? 'saving': 'idle');
        for (let attempts = 0;attempts < 4;attempts++){
            const local = M.clone(data),
            base = M.clone(cloudBase || M.blank()),
            rev = cloudRevision;
            if (!cloudDirty){
                const remote = await S.load();
                if (generation !== cloudGeneration)return;
                if (remote.revision !== rev){
                    if (cloudDirty)continue;
                    if (dialog.open){
                        setCloudState('idle');
                        return
                    }
                    cloudBase = M.clone(remote.data);
                    cloudRevision = remote.revision;
                    data = M.clone(remote.data);
                    if (!dialog.open)render()
                }
                setCloudState('synced');
                break
            }
            const saved = await S.save(rev, local);
            if (generation !== cloudGeneration)return;
            if (saved){
                cloudBase = M.clone(saved.data);
                cloudRevision = saved.revision;
                cloudDirty = !M.equal(data, local);
                if (!cloudDirty){
                    setCloudState('synced');
                    break
                }
                continue
            }
            const remote = await S.load();
            if (generation !== cloudGeneration)return;
            const merged = M.merge(base, data, remote.data);
            if (merged.conflicts.length){
                cloudConflict = {remote, conflicts: merged.conflicts};
                setCloudState('conflict');
                render();
                toast(T('Conflito: alterações locais preservadas.', 'Conflict: local changes preserved.'));
                break
            }
            cloudBase = M.clone(remote.data);
            cloudRevision = remote.revision;
            data = merged.data;
            cloudDirty = !M.equal(data, remote.data);
            if (!dialog.open)render();
            if (!cloudDirty){
                setCloudState('synced');
                break
            }
        }
        if (cloudDirty && !cloudConflict)setCloudState('offline');
    }catch (e){
        if (generation === cloudGeneration){
            cloudIssue = syncError(e);
            setCloudState(e?.status === 401 ? 'reconnect': e?.code ? 'error': 'offline')
        }
    }
 finally{
        if (generation === cloudGeneration)cloudBusy = false
    }
}
function cloudStatus(){
    modal(T('Estado da sincronização', 'Sync status'), '<p class="notice"><strong>' + E(syncLabel()) + '</strong></p>' + (cloudIssue ? '<p style="margin-top:10px" class="muted">' + E(cloudIssue) + '</p>': '') + (cloudConflict ? '<p class="muted" style="margin-top:12px">' + T('Os mesmos registros foram editados em outro dispositivo. A versão local foi preservada; nada será sobrescrito automaticamente.', 'The same records were changed on another device. Local edits were preserved; nothing is automatically overwritten.') + '</p><ul>' + cloudConflict.conflicts.slice(0, 10).map(x => '<li>' + E(x.title) + '</li>').join('') + '</ul><div class="dialog-actions">' + B(T('Exportar minhas alterações', 'Export my changes'), 'export', 'primary', 'download') + B(T('Usar versão online', 'Use online version'), 'discard-conflict', 'danger', 'sync') + '</div>': '<div class="dialog-actions">' + B(T('Reconectar conta', 'Reconnect account'), 'reconnect', 'ghost', 'cloud') + B(T('Sincronizar agora', 'Sync now'), 'sync-now', 'primary', 'sync') + '</div>'))
}
function download(){
    const content = JSON.stringify({app: 'kora', version: 1, mode, data}, null, 2),
    url = URL.createObjectURL(new Blob([content], {type: 'application/json'})),
    a = document.createElement('a');
    a.href = url;
    a.download = 'Kora-' + mode + '-' + M.today() + '.json';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast(T('Backup exportado', 'Backup exported'))
}
function closeQuick(){
    $('#quick-menu').hidden = true;
    $('#fab').setAttribute('aria-expanded', 'false')
}
function recordSaved(form){
    const k = form.dataset.kind,
    oldId = form.dataset.id,
    old = data[k].find(x => x.id === oldId),
    raw = Object.fromEntries(new FormData(form)),
    v = {...old, ...raw, id: oldId || M.id()};
    if (k === 'transactions'){
        if (v.status === 'paid')v.paidDate = old?.status === 'paid' ? (old.paidDate || v.date): old ? M.today(): v.date;
        else v.paidDate = '';
        if (v.personId)v.groupId = person(v.personId)?.groupId || ''
    }
    if (k === 'events'){
        const previous = old?.checklist || [],
        seen = new Set();
        v.checklist = String(raw.checklist || '').split('\n').map(s => s.trim()).filter(s => s && !seen.has(s) && seen.add(s)).slice(0, 30).map(text => previous.find(x => x.text === text) || {id: M.id(), text, done: false})
    }
    const r = M.normalize(k, v);
    if (!r){
        toast(T('Preencha os campos obrigatórios', 'Fill in the required fields'));
        return
    }
    if (old)data[k] = data[k].map(x => x.id === oldId ? r: x);
    else data[k].push(r);
    closeDialog();
    changed(k === 'transactions' ? r.type === 'expense' ? T('Gasto salvo', 'Expense saved'): T('Lançamento salvo', 'Transaction saved'): k === 'events' ? r.type === 'meeting' ? T('Reunião agendada', 'Meeting scheduled'): T('Compromisso salvo', 'Event saved'): k === 'people' ? T('Pessoa salva', 'Person saved'): T('Grupo salvo', 'Group saved'));
}
function deleteRecord(k, id){
    data[k] = data[k].filter(x => x.id !== id);
    if (k === 'people'){
        for (const a of [...data.events, ...data.transactions])if (a.personId === id)a.personId = ''
    }
    if (k === 'groups'){
        for (const p of data.people)if (p.groupId === id)p.groupId = '';
        for (const tx of data.transactions)if (tx.groupId === id)tx.groupId = '';
        if (groupFilter === id)groupFilter = 'all'
    }
    closeDialog();
    changed(T('Registro excluído', 'Item deleted'))
}
function buttonAction(b){
    let a = b.dataset.action,
    v = b.dataset.value,
    id = b.dataset.id,
    k = b.dataset.kind;
    switch (a){
 case 'context': if (contextNames[v]){
        ctx = v;
        put('kora-context', ctx);
        render()
    }
    break;
    case 'tx-filter': txFilter = v;
    render();
    break;
    case 'event-filter': eventFilter = v;
    render();
    break;
    case 'group-filter': groupFilter = v;
    render();
    break;
    case 'agenda-tab': agendaTab = v;
    render();
    break;
    case 'select-day': if (M.validDate(v)){
        selectedDate = v;
        month = new Date(v + 'T12:00:00');
        agendaTab = 'selected';
        render()
    }
    break;
    case 'month': month = new Date(month.getFullYear(), month.getMonth() + Number(v), 1);
    render();
    break;
    case 'go-today': month = new Date();
    selectedDate = M.today();
    agendaTab = 'today';
    render();
    break;
    case 'new': closeQuick();
    editRecord(k, '');
    break;
    case 'edit': editRecord(k, id);
    break;
    case 'person-detail': personDetail(id);
    break;
    case 'event-detail': eventDetail(id);
    break;
    case 'close': closeDialog();
    break;
    case 'tutorial': startTutorial();
    break;
    case 'tutorial-next': moveTutorial(1);
    break;
    case 'tutorial-back': moveTutorial( - 1);
    break;
    case 'tutorial-pause': if (tutorialActive){
        tutorialPaused = !tutorialPaused;
        paintTutorial()
    }
    break;
    case 'tutorial-close': closeDialog();
    break;
    case 'delete': confirmBox(T('Excluir registro?', 'Delete item?'), k === 'people' || k === 'groups' ? T('Os lançamentos e compromissos relacionados serão preservados, sem este vínculo.', 'Linked transactions and events will be preserved without this link.'): T('O registro será removido deste espaço.', 'The item will be removed from this workspace.'), B(T('Excluir', 'Delete'), 'confirm-delete', 'danger', 'trash', idAttr(id, k)));
    break;
    case 'confirm-delete': deleteRecord(k, id);
    break;
    case 'pay': {
        const x = data.transactions.find(t => t.id === id);
        if (x && x.status === 'pending'){
            x.status = 'paid';
            x.paidDate = M.today();
            closeDialog();
            changed(T('Marcado como pago', 'Marked as paid'))
        }
    }break;
    case 'spaces': spaces();
    break;
    case 'mode': requestMode(v);
    break;
    case 'cloud': requestMode('cloud');
    break;
    case 'reconnect': if (mode === 'cloud' && !cloudBusy)loginDialog(true);
    break;
    case 'quick': {
        const q = $('#quick-menu');
        q.hidden = !q.hidden;
        $('#fab').setAttribute('aria-expanded', String(!q.hidden))
    }break;
    case 'theme': theme = v === 'light' ? 'light': 'dark';
    put('kora-theme', theme);
    render();
    break;
    case 'language': lang = v === 'en' ? 'en': 'pt';
    put('kora-lang', lang);
    render();
    break;
    case 'export': download();
    break;
    case 'import': $('#import').click();
    break;
    case 'confirm-import': if (pendingImport && pendingImport.mode === mode){
        data = pendingImport.data;
        pendingImport = null;
        closeDialog();
        changed(T('Backup importado', 'Backup imported'))
    }
    break;
    case 'reset-space': confirmBox(T('Restaurar espaço?', 'Reset workspace?'), T('Todos os registros deste espaço serão substituídos. Exporte um backup primeiro.', 'All records in this workspace will be replaced. Export a backup first.'), B(T('Confirmar', 'Confirm'), 'confirm-reset', 'danger', 'trash'));
    break;
    case 'confirm-reset': data = mode === 'demo' ? M.demo(): M.blank();
    closeDialog();
    changed(T('Espaço restaurado', 'Workspace reset'));
    break;
    case 'sync-now': closeDialog();
    if (mode === 'cloud'){
        if (cloudConflict)cloudStatus();
        else flushCloud()
    }
    break;
    case 'sync-status': cloudStatus();
    break;
    case 'discard-conflict': if (cloudConflict)confirmBox(T('Descartar alterações locais?', 'Discard local edits?'), T('Exporte um backup para preservar as alterações locais antes de continuar.', 'Export a backup to preserve local edits before continuing.'), B(T('Confirmar', 'Confirm'), 'confirm-discard', 'danger', 'check'));
    break;
    case 'confirm-discard': if (cloudConflict){
        data = M.clone(cloudConflict.remote.data);
        cloudBase = M.clone(data);
        cloudRevision = cloudConflict.remote.revision;
        cloudConflict = null;
        cloudDirty = false;
        closeDialog();
        render();
        flushCloud()
    }
    break;
    case 'signout': requestMode('local');
    break;
    case 'force-signout': if (mode === 'cloud' && !cloudBusy)confirmBox(T('Descartar alterações pendentes?', 'Discard pending changes?'), T('Esta ação perde as alterações que ainda não foram enviadas. Exporte um backup antes de confirmar.', 'This loses changes not yet uploaded. Export a backup before confirming.'), B(T('Confirmar e sair', 'Confirm and exit'), 'confirm-force-signout', 'danger', 'logout'));
    break;
    case 'confirm-force-signout': if (mode === 'cloud' && !cloudBusy){
        cloudDirty = false;
        cloudConflict = null;
        requestMode('local')
    }
    break;
    case 'install': if (installPrompt){
        installPrompt.prompt();
        installPrompt = null;
        render()
    }
    break;
    }
}
document.addEventListener('click', e => {
    let b = e.target.closest('[data-action]');
    if (b)buttonAction(b);
    else if (!e.target.closest('#quick-wrap'))closeQuick()
});
document.addEventListener('change', e => {
    if (e.target.dataset.checkEvent){
        let x = data.events.find(x => x.id === e.target.dataset.checkEvent),
        c = x?.checklist.find(c => c.id === e.target.dataset.checkId);
        if (c){
            c.done = e.target.checked;
            changed(T('Checklist atualizada', 'Checklist updated'));
            eventDetail(x.id)
        }
    }
    if (e.target.name === 'type' && e.target.closest('#record-form')?.dataset.kind === 'transactions' && !e.target.closest('#record-form').dataset.id){
        const form = e.target.closest('form');
        form.querySelector('[name=status]').value = ['receivable', 'payable'].includes(e.target.value) ? 'pending': 'paid'
    }
    if (e.target.name === 'personId' && e.target.closest('#record-form')?.dataset.kind === 'transactions'){
        const form = e.target.closest('form'),
        g = form.querySelector('[name=groupId]');
        g.value = person(e.target.value)?.groupId || '';
        g.disabled = !!e.target.value
    }
});
document.addEventListener('submit', async e => {
    if (e.target.id === 'record-form'){
        e.preventDefault();
        recordSaved(e.target)
    }
 else if (e.target.id === 'login-form'){
        e.preventDefault();
        if (loginInFlight || S.publicDemo || !S.configured)return;
        const form = e.target,
        fd = new FormData(form),
        btn = form.querySelector('button[type=submit]'),
        reconnect = form.dataset.reconnect === 'yes',
        expected = reconnect ? S.user()?.id: null;
        if (reconnect && (!expected || cloudBusy))return;
        loginInFlight = true;
        btn.disabled = true;
        const token = String(fd.get('token') || ''),
        passphrase = String(fd.get('passphrase') || '');
        form.querySelector('[name=token]').value = '';
        form.querySelector('[name=passphrase]').value = '';
        try{
            await S.signIn(token, passphrase, expected);
            loginInFlight = false;
            if (reconnect){
                closeDialog();
                cloudIssue = '';
                await flushCloud()
            }
   else await openCloud();
        }catch (err){
            if (form.isConnected)$('#login-error').textContent = syncError(err);
            else toast(syncError(err))
        }
  finally{
            loginInFlight = false;
            btn.disabled = false
        }
    }
});
let searchTimer;
document.addEventListener('input', e => {
    if (e.target.id === 'search'){
        search = e.target.value;
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => {
            render();
            $('#search')?.focus()
        }, 130)
    }
});
$('#import').addEventListener('change', async e => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f)return;
    try{
        if (f.size > 4 * 1024 * 1024)throw Error('large');
        let r = JSON.parse(await f.text()),
        imported = null,
        legacy = false;
        if (r.app === 'kora' && r.version === 1)imported = M.validate(r.data);
        else if (r.app === 'cf-manager' && r.version === 1){
            imported = M.migrate(r.data);
            legacy = true
        }
        if (!imported)throw Error('invalid');
        if (S.publicDemo && (r.app !== 'kora' || r.mode !== 'demo') || r.mode === 'demo' && mode !== 'demo' || r.mode !== 'demo' && mode === 'demo'){
            toast(T('Abra o espaço correspondente antes de importar.', 'Open the matching workspace before importing.'));
            return
        }
        pendingImport = {mode, data: imported};
        confirmBox(T('Importar backup?', 'Import backup?'), legacy ? T('Lançamentos, contatos e prazos da versão anterior serão convertidos. Outros módulos não são importados; mantenha o backup original. O espaço atual será substituído.', 'Transactions, contacts and deadlines from the previous version will be converted. Other modules are not imported; keep the original backup. Current workspace will be replaced.'): T('Isto substitui os registros do espaço atual.', 'This replaces records in the current workspace.'), B(T('Importar', 'Import'), 'confirm-import', 'primary', 'upload'));
    }catch{
        toast(T('Backup inválido ou muito grande', 'Invalid or oversized backup'))
    }
});
window.addEventListener('hashchange', onRoute);
window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    installPrompt = e;
    if (route === 'settings')render()
});
window.addEventListener('online', () => {
    if (cloudState !== 'reconnect')flushCloud()
});
window.addEventListener('focus', () => {
    if (cloudState !== 'reconnect')flushCloud()
});
window.addEventListener('beforeunload', e => {
    if (mode === 'cloud' && cloudDirty){
        e.preventDefault();
        e.returnValue = ''
    }
});
document.addEventListener('keydown', e => {
    if (e.key === 'Escape')closeQuick()
});
setInterval(() => {
    if (document.visibilityState !== 'hidden' && mode === 'cloud' && cloudState !== 'reconnect')flushCloud()
}, 60000);
localSave();
onRoute();
const maybeTutorial = () => {
    if (!get(TUTORIAL_SEEN, false) && !dialog.open)startTutorial()
};
if (S.configured)S.restore().then(async u => {
    if (u)await openCloud()
}).finally(maybeTutorial);
else maybeTutorial();
if ('serviceWorker' in navigator && ['http:', 'https:'].includes(location.protocol))navigator.serviceWorker.register('./sw.js').catch (() => {});
