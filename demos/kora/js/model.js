'use strict';
// Dados e cálculos
const KoraModel = (() => {
    const keys = ['transactions', 'events', 'people', 'groups'],
    types = ['expense', 'income', 'receivable', 'payable'],
    eventTypes = ['meeting', 'delivery', 'exam', 'personal'],
    contexts = ['personal', 'work'],
    methods = ['', 'pix', 'card', 'cash', 'boleto'];
    const blank = () => ({transactions: [], events: [], people: [], groups: []}),
    clone = x => JSON.parse(JSON.stringify(x));
    const id = () => globalThis.crypto?.randomUUID?.() || 'k-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 11);
    const text = (x, n = 200) => String(x ?? '').trim().slice(0, n),
    validId = x => typeof x === 'string' && /^[a-zA-Z0-9_-]{1,100}$/.test(x),
    ref = x => validId(x) ? x: '';
    const validDate = x => {
        if (typeof x !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(x))return false;
        const d = new Date(x + 'T12:00:00Z');
        return Number.isFinite( + d) && d.toISOString().slice(0, 10) === x
    };
    const dateString = (d = new Date()) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
    const today = () => dateString(),
    addDays = (n, base = new Date()) => {
        let d = new Date(base);
        d.setDate(d.getDate() + n);
        return dateString(d)
    };
    const dayDiff = (a, b = today()) => validDate(a) && validDate(b) ? Math.round((Date.parse(a + 'T00:00:00Z') - Date.parse(b + 'T00:00:00Z')) / 86400000): null;
    const money = n => Number.isFinite(Number(n)) ? Math.min(999999999, Math.max(0, Math.round(Number(n) * 100) / 100)): 0;
    const pick = (x, arr, f) => arr.includes(x) ? x: f;
    function normalize(k, v){
        if (!v || typeof v !== 'object' || Array.isArray(v))return null;
        const title = text(v.title || v.name);
        if (!title)return null;
        let x = {id: validId(v.id) ? v.id: id(), title};
        if (k === 'groups')return x;
        if (k === 'people')return {
            ...x,
            groupId: ref(v.groupId),
            color: /^#[0-9a-f]{6}$/i.test(v.color || '') ? v.color: '#9F1239'
        };
        const context = pick(v.context, contexts, 'personal'),
        date = validDate(v.date) ? v.date: today();
        if (k === 'transactions'){
            const amount = money(v.amount);
            if (amount <= 0)return null;
            const type = pick(v.type, types, 'expense'),
            status = pick(v.status, ['pending', 'paid'], type === 'receivable' || type === 'payable' ? 'pending': 'paid');
            return {
                ...x,
                amount,
                date,
                type,
                context,
                personId: ref(v.personId),
                groupId: ref(v.groupId),
                method: pick(v.method, methods, ''),
                status,
                paidDate: status === 'paid' ? (validDate(v.paidDate) ? v.paidDate: date): '',
                notes: text(v.notes, 2000)
            };
        }
        if (k === 'events')return {
            ...x,
            date,
            time: /^([01]\d|2[0-3]):[0-5]\d$/.test(v.time || '') ? v.time: '',
            type: pick(v.type, eventTypes, 'personal'),
            context,
            personId: ref(v.personId),
            notes: text(v.notes, 2000),
            checklist: Array.isArray(v.checklist) ? v.checklist.slice(0, 30).map(c => ({id: validId(c?.id) ? c.id: id(), text: text(c?.text, 200), done: !!c?.done})).filter(c => c.text): []
        };
        return null;
    }
    function validate(raw){
        if (!raw || typeof raw !== 'object' || !keys.every(k => Array.isArray(raw[k])))return null;
        const d = blank();
        for (const k of keys){
            const seen = new Set();
            d[k] = raw[k].slice(0, 5000).map(x => normalize(k, x)).filter(x => {
                if (!x || seen.has(x.id))return false;
                seen.add(x.id);
                return true
            })
        }
        const people = new Set(d.people.map(x => x.id)),
        groups = new Set(d.groups.map(x => x.id));
        for (const x of d.people)if (!groups.has(x.groupId))x.groupId = '';
        for (const k of ['transactions', 'events'])for (const x of d[k]){
            if (!people.has(x.personId))x.personId = '';
            if (k === 'transactions' && !groups.has(x.groupId))x.groupId = ''
        }
        return d;
    }
    const filter = (list, ctx) => list.filter(x => ctx === 'all' || x.context === ctx);
    const incoming = x => x.type === 'income' || x.type === 'receivable';
    const sum = (list, f) => Math.round(list.reduce((a, x) => a + f(x), 0) * 100) / 100;
    function totals(d, ctx = 'all', month = ''){
        const rows = filter(d.transactions, ctx),
        paid = rows.filter(x => x.status === 'paid' && (!month || (x.paidDate || x.date).startsWith(month))),
        open = rows.filter(x => x.status === 'pending');
        const income = sum(paid.filter(incoming), x => x.amount),
        expense = sum(paid.filter(x => !incoming(x)), x => x.amount),
        receivable = sum(open.filter(incoming), x => x.amount),
        payable = sum(open.filter(x => !incoming(x)), x => x.amount);
        return {
            income,
            expense,
            balance: Math.round((income - expense) * 100) / 100,
            receivable,
            payable
        };
    }
    function personStats(d, p, ctx = 'all'){
        const subset = {...d, transactions: d.transactions.filter(x => x.personId === p)};
        return totals(subset, ctx)
    }
// Espaço demonstrativo sem registros iniciais.
const demo = () => blank();
// Importação da versão anterior: mantém os dados do aplicativo original intactos.
function migrate(old){
        if (!old || !Array.isArray(old.transactions) || !Array.isArray(old.events) || !Array.isArray(old.contacts) || !Array.isArray(old.tasks) || !Array.isArray(old.projects))return null;
        const d = blank(),
        add = (k, v) => {
            let r = normalize(k, v);
            if (r)d[k].push(r)
        };
        for (const x of old.transactions)add('transactions', {
            id: ref(x.id) || id(),
            title: x.title,
            amount: x.amount,
            date: x.date,
            status: 'paid',
            paidDate: x.date,
            type: x.type,
            context: x.category === 'work' || x.category === 'study' ? 'work': 'personal',
            notes: x.desc
        });
        for (const x of old.events)add('events', {
            id: ref(x.id) || id(),
            title: x.title,
            date: x.date,
            time: x.time,
            context: ['personal', 'other'].includes(x.category) ? 'personal': 'work',
            type: ['personal', 'other'].includes(x.category) ? 'personal': 'meeting',
            notes: x.desc
        });
        for (const x of [...old.projects, ...old.tasks])if (x.status !== 'done' && validDate(x.date))add('events', {
            id: id(),
            title: x.title,
            date: x.date,
            type: 'delivery',
            context: x.category === 'personal' ? 'personal': 'work',
            notes: x.desc
        });
        for (const x of old.contacts)add('people', {id: ref(x.id) || id(), title: x.title, color: '#9F1239'});
        return validate(d);
    }
// Mescla por registro; conflitos no mesmo registro exigem escolha explícita.
const stable = x => x === undefined ? '__undefined': Array.isArray(x) ? '[' + x.map(stable).join(',') + ']': x && typeof x === 'object' ? '{' + Object.keys(x).sort().map(k => JSON.stringify(k) + ':' + stable(x[k])).join(',') + '}': JSON.stringify(x);
    const equal = (a, b) => stable(a) === stable(b);
    function merge(base, local, remote){
        let merged = blank(),
        conflicts = [];
        for (const k of keys){
            const b = new Map(base[k].map(x => [x.id, x])),
            l = new Map(local[k].map(x => [x.id, x])),
            r = new Map(remote[k].map(x => [x.id, x]));
            for (const i of new Set([...b.keys(), ...l.keys(), ...r.keys()])){
                const bv = b.get(i),
                lv = l.get(i),
                rv = r.get(i),
                lc = !equal(bv, lv),
                rc = !equal(bv, rv);
                if (lc && rc && !equal(lv, rv)){
                    conflicts.push({collection: k, id: i, title: lv?.title || rv?.title || bv?.title || i});
                    continue
                }
                const value = lc ? lv: rv;
                if (value !== undefined)merged[k].push(clone(value));
            }
        }
        return {data: validate(merged), conflicts};
    }
    return {
        keys,
        types,
        eventTypes,
        contexts,
        methods,
        blank,
        clone,
        id,
        text,
        validDate,
        dateString,
        today,
        addDays,
        dayDiff,
        money,
        normalize,
        validate,
        filter,
        incoming,
        totals,
        personStats,
        demo,
        migrate,
        equal,
        merge
    };
})();
if (typeof module !== 'undefined')module.exports = KoraModel;
