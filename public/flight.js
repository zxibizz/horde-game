// The screens between the battles: what to begin with, the map with its fork, the dock; and the ship, which is opened from anywhere, in battle
// too. They read the flight (run.js) and call back; the battle, saving and what follows are the page's (client.js).
import { t } from './kit/i18n.js';
import { $ } from './kit/ui.js';
import { TYPE, NESTS, BAG, KEYS, EMPTY, forkOf, BRANCH, typeOf, topOf, next, goldOf, GOLD, suits, wordsOf, nameOf, branchOf } from './ship.js';
import { paid, FIX, lenOf, markOf, MEND, choose, price, worth, places, buy, sell, sellable, movable, move, plusAt, minusAt, plusCost, canPlus, greedy, mendable, fix, restock, leave, depart } from './run.js';
import { mini, face, modArt, nestArt, kingArt, nutArt, skullArt, planetArt, arenaArt, kindArt } from './view.js';
import { tick, deal } from './sounds.js';

export const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter((k) => k !== null && k !== undefined && k !== false)); return e; };
export const svg = (id) => { const s = document.createElement('span'); s.className = 'i'; s.innerHTML = `<svg><use href="#i-${id}"/></svg>`; return s; };
export const ROME = ['', 'I', 'II', 'III', 'IV', 'V'];
// a module in words: its name with the branch taken, and what its level gives (two of a kind: the second only makes the first stronger)
export const titleOf = (m) => t(nameOf(m.k)) + (m.gold ? ` · ${t(`c.gold.${goldOf(m)}`)}` : m.to ? ` · ${t(branchOf(m.k, m.to))}` : '');
const told = (m, nest, ship, lv = m.lv, to = m.to) => (nest === 'arm2' && lv < 2 && ship?.arm?.k === m.k ? ['c.mix.pure.1'] : wordsOf(m, nest, lv, to)).map((w) => t(w)).join('. ');
const typeWord = (nest) => t(nest === 'arm2' ? 'who.mix' : `type.${typeOf(nest)}`), pips = (m) => el('span', 'lvs', ...Array.from({ length: topOf(m.k) }, (_, j) => el('i', `${j < m.lv ? 'on' : ''}${BRANCH[m.k] && j + 1 === forkOf(m.k) ? ' y' : ''}`)), m.gold ? svg('crown') : null);
// all that stands on a ship, in small: for the map, the pause and the end
export const strip = (ship, s = 36) => NESTS.filter((n) => ship[n]).map((n) => { const m = ship[n], e = el('span', `got ${m.k}${m.gold ? ' gold' : ''}`, modArt(m.k, s), topOf(m.k) > 1 ? el('i', '', ROME[m.lv]) : null); e.title = titleOf(m); return e; });
const coins = (n, s = 20) => el('span', 'coins num', nutArt(s), String(n));
export const kingCard = (run, s = 58) => [face('boss', s, s), el('span', '', el('small', '', t('map.king')), el('b', '', t(`king.${run.king}`)), el('small', '', t(`king.${run.king}.d`))), kingArt(run.king, s * 0.8)];
// the way: planets passed, the one ahead, the king at the end
export function track(run, here = run.hop) {
  const n = lenOf(run), s = n > 9 ? 21 : n > 6 ? 30 : 34; return Array.from({ length: n }, (_, i) => { const p = run.path[i], m = markOf(run, i), e = el('span', i < here ? 'past' : i === here ? 'now' : '', planetArt(s, p?.arena || (i === here ? run.stop?.arena : null)), m === 'king' ? svg('crown') : p?.won ? svg('tick') : m ? svg('star') : null); if (m && !(p?.won && m === 'lead')) e.classList.add('mark'); return e; });
}
const bars = (run, id) => { $(`${id}Hp`).style.transform = `scaleX(${run.hull / 100})`; $(`${id}HpN`).textContent = run.hull; $(`${id}Scrap`).replaceChildren(nutArt(24), String(run.scrap)); $(`${id}Hull`).classList.toggle('low', run.hull < 30); };

export function map(run, go) {
  bars(run, 'map'); $('track').replaceChildren(...track(run)); $('king').hidden = !!run.stops[0].king; $('king').replaceChildren(...kingCard(run)); $('mapWord').textContent = t(run.stops[0].king ? 'map.last' : 'map.pick');
  $('stops').className = `n${run.stops.length}`; $('stops').replaceChildren(...run.stops.map((s, i) => {
    const boss = s.threat === 'boss', who = s.lead || s.threat, b = el('button', `stop d${s.danger}${s.kind ? ' odd' : s.lead ? ' lead' : ''}`,
      el('span', 'view', arenaArt(s.arena, 104, 210), s.kind ? kindArt(s.kind, 88) : face(who, s.lead ? 92 : 74, s.lead ? 88 : 72)),
      el('span', 'what', el('b', '', t(s.kind ? `kind.${s.kind}` : `foe.${who}`)), el('span', 'where', s.kind || s.lead ? `${t(`foe.${s.threat}`)} · ${t(`arena.${s.arena}`)}` : t(`arena.${s.arena}`)), el('small', '', boss ? t(`king.${run.king}.d`) : t(s.kind ? `kind.${s.kind}.d` : s.lead ? `foe.${s.lead}.d` : `arena.${s.arena}.d`)),
        el('span', 'risk', ...Array.from({ length: 3 }, (_, j) => { const c = skullArt(20); if (j >= s.danger) c.className = 'no'; return c; }), s.scrap ? coins(`+${[...new Set(paid(s))].map((n) => n * (greedy(run) ? 2 : 1)).join('…')}`) : null)),
      s.sells || s.gift ? el('span', 'gift', s.sells ? nestArt(s.sells, 30) : null, s.sells ? el('span', '', el('small', '', t('dock.sells')), el('b', '', t(`type.${s.sells}`))) : null, s.gift ? el('em', 'num', svg('wrench'), `+${FIX}`) : null) : null);
    b.style.animationDelay = `${i * 80}ms`; b.onclick = () => { if (!depart(run, i)) return; tick(); go(); }; return b;
  }));
  $('mapGot').replaceChildren(...strip(run.ship, 34));
}

// what the flight begins with: one of three
export function kit(run, go) {
  $('kits').replaceChildren(...run.kits.map((o, i) => {
    const b = el('button', 'kit', ...Object.entries(o).sort((a, c) => (a[0] === 'gun') - (c[0] === 'gun')).map(([nest, m]) => el('span', `part ${m.k}${nest === 'gun' ? ' plain' : ''}`, el('span', 'pic', modArt(m.k, nest === 'arm' ? 62 : nest === 'gun' ? 30 : 46)), el('span', '', el('em', '', typeWord(nest)), el('b', '', titleOf(m)), nest === 'gun' ? null : el('small', '', told(m, nest))))));
    b.style.animationDelay = `${i * 80}ms`; b.onclick = () => { if (choose(run, i)) { tick(); go(); } }; return b;
  }));
}

// ---------- the ship: every module in a row, how far it has gone, and a plus. o: { ship, points(), cost(), can(), plus(nest, to), minus(nest), added(nest), run: in the dock and on the map things are sold and moved }
let wide = null;   // the row that is unfolded
export const unfold = (nest) => { wide = nest; };
export function yard(o) {
  const { ship, run } = o, n = o.points(), cost = o.cost(), again = (k) => { if (k) deal(k); else tick(); o.changed?.(); yard(o); };
  $('shipPoints').hidden = !n; $('shipPoints').replaceChildren(el('b', 'num', `+${n}`)); $('shipScrap').hidden = !run; if (run) $('shipScrap').replaceChildren(nutArt(24), String(run.scrap)); $('shipSay').textContent = t(n ? 'ship.say' : run?.at === 'dock' ? 'ship.buy' : 'ship.none');
  const put = (nest, to) => { if (o.plus(nest, to)) again('buy'); };
  $('shipRows').replaceChildren(...KEYS.filter((k) => ship[k] || run && !BAG.includes(k)).map((nest) => {
    const m = ship[nest], bag = BAG.includes(nest); if (!m) return el('li', 'bare', nestArt(typeOf(nest), 30), el('span', '', el('b', '', typeWord(nest)), el('small', '', t(`type.${nest === 'arm2' ? nest : typeOf(nest)}.d`))));
    const q = next(ship, nest), open = wide === nest, ready = q && !q.need && o.can(), dull = nest === 'arm2' && EMPTY[ship.arm.k]?.includes(m.k);
    const body = el('button', 'body', modArt(m.k, 44), el('span', '', el('em', '', bag ? t('ship.bag') : typeWord(nest), pips(m)), el('b', '', titleOf(m)), open ? null : el('small', '', q?.lv && !q.fork ? el('u', '', ROME[q.lv]) : null, q?.fork ? t('ship.fork') : q?.lv ? told(m, nest, ship, q.lv) : q?.gold ? t(`c.gold.${q.gold}.d`) : told(m, nest, ship))));
    body.onclick = () => { wide = open ? null : nest; tick(); yard(o); }; body.setAttribute('aria-expanded', String(open));
    const minus = el('button', 'pm', '−'); minus.setAttribute('aria-label', `− ${titleOf(m)}`); minus.hidden = !o.added(nest); minus.onclick = () => o.minus(nest) && again();
    const plus = el('button', `pm up${cost ? ' paid' : ''}`, '+', cost ? coins(cost, 14) : null); plus.setAttribute('aria-label', `+ ${titleOf(m)}`); plus.disabled = !ready; plus.hidden = !q || !!q.need || bag || run?.at === 'map' && !n; plus.onclick = () => { if (q.fork) { wide = nest; tick(); yard(o); } else put(nest); };
    const row = el('li', `mod t-${TYPE[m.k]}${open ? ' open' : ''}${bag ? ' bag' : ''}`, body, minus, plus); if (!open) return row;
    // unfolded: every level it has, what is behind and what is ahead; at a fork the branches are buttons
    const ahead = !m.to && BRANCH[m.k], more = el('div', 'more', ...Array.from({ length: topOf(m.k) }, (_, j) => j + 1).filter((lv) => !(ahead && lv > forkOf(m.k))).map((lv) => (q?.fork && lv === forkOf(m.k)
      ? el('div', 'fork', el('b', '', `${ROME[forkOf(m.k)]} · ${t('ship.fork')}`), ...q.fork.map((to) => { const b = el('button', '', el('b', '', t(branchOf(m.k, to))), el('small', '', told(m, nest, ship, forkOf(m.k), to))); b.disabled = !ready; b.onclick = () => put(nest, to); return b; }))
      : el('p', lv < m.lv ? 'was' : lv === m.lv ? 'now' : '', topOf(m.k) > 1 ? el('i', '', ROME[lv]) : null, el('span', '', ahead && lv === forkOf(m.k) ? `${t('ship.fork')}: ${ahead.map((to) => t(branchOf(m.k, to))).join(' / ')}` : told(m, nest, ship, lv))))));
    if (m.trait) more.prepend(el('p', 'trait', svg('star'), el('span', '', el('b', '', `${t(`mod.${m.trait}`)}. `), t(`mod.${m.trait}.d`)))); if (dull) more.prepend(el('p', 'dull', el('span', '', t('ship.dull'))));
    const g = goldOf(m); if (g && nest !== 'arm2' && !bag) more.append(el('p', m.gold ? 'gold now' : 'gold', svg('crown'), el('span', '', el('b', '', `${t(`c.gold.${g}`)}. `), t(`c.gold.${g}.d`), m.gold ? null : el('span', 'with', '+', face(GOLD[g].side, 20, 23), ' II'))));
    if (run) {
      const acts = el('div', 'acts2'), to = KEYS.filter((b) => movable(run, nest, b) && (ship[b] || BAG.includes(b) || bag)).filter((b, i, l) => ship[b] || l.findIndex((c) => !ship[c] && BAG.includes(c) === BAG.includes(b)) === i);
      for (const b of to) { const w = el('button', 'sell', ship[b] ? modArt(ship[b].k, 24) : null, t(BAG.includes(b) ? 'ship.tobag' : bag || !ship[b] ? 'ship.put' : 'ship.swap')); w.onclick = () => { if (move(run, nest, b)) { wide = null; again(); } }; acts.append(w); }
      if (run.at === 'dock' && sellable(run, nest)) { const b = el('button', 'sell', t('dock.sell'), coins(`+${worth(m)}`, 18)); b.onclick = () => { if (sell(run, nest)) { wide = null; again('sell'); } }; acts.append(b); } if (acts.children.length) more.append(acts);
    }
    row.append(more); return row;
  }));
}
// the same rows in the dock and on the map: pluses are for points, and when there are none, for scrap
export const yardOf = (run, changed) => ({ ship: run.ship, run, points: () => (run.at === 'dock' ? run.points : 0), cost: () => (run.at === 'dock' ? plusCost(run) : 0), can: () => canPlus(run), plus: (n, to) => plusAt(run, n, to), minus: (n) => minusAt(run, n), added: (n) => run.at === 'dock' && run.shop.added.includes(n), changed });

let open = -1;   // the ware that is unfolded
export function dock(run, keep, go, ship) {
  const again = (k) => { open = -1; if (k) deal(k); keep(); draw(); };
  function draw() {
    bars(run, 'dock'); const s = run.shop; $('dockGot').textContent = `+${run.got || 0}`; $('dockMended').textContent = run.mended > 0 ? `+${run.mended}` : ''; $('dockN').textContent = `${run.hop + 1}/${lenOf(run)}`;
    $('btnFix').hidden = !mendable(run); $('btnFix').disabled = run.scrap < run.fix; $('btnFix').replaceChildren(svg('wrench'), `+${MEND}`, coins(run.fix));
    // what is for sale; a touch unfolds it: all it does and where it could stand, each place with what is left to pay: the old module there is taken in part exchange
    $('dockMods').replaceChildren(...s.goods.map((m, i) => {
      const l = places(run, m), full = price(m), near = l.some((p) => p.pay <= run.scrap), type = TYPE[m.k], on = open === i, kin = suits(run.ship, m.k), lone = l[0]?.nest || type;
      const b = el('button', 'body', modArt(m.k, 50), el('span', '', el('em', '', t(`type.${type}`), pips(m), m.trait ? el('i', '', svg('star'), t(`mod.${m.trait}`)) : null), el('b', '', titleOf(m)), on ? null : el('small', '', told(m, lone, run.ship)), kin.length ? el('span', 'pair', svg('star'), ...kin.slice(0, 3).map((k) => mini(k, 18))) : null), el('span', `pay${near ? '' : ' no'}`, coins(full)));
      b.onclick = () => { open = on ? -1 : i; tick(); draw(); }; b.setAttribute('aria-expanded', String(on)); const row = el('div', `ware t-${type}${on ? ' on' : ''}`, b); if (!on) return row;
      row.append(el('div', 'more', m.trait ? el('p', 'trait', svg('star'), el('span', '', t(`mod.${m.trait}.d`))) : null, ...Array.from({ length: m.lv }, (_, j) => el('p', 'was', topOf(m.k) > 1 ? el('i', '', ROME[j + 1]) : null, el('span', '', told(m, lone, run.ship, j + 1)))),
        el('div', 'puts', ...l.map((p) => { const bag = BAG.includes(p.nest), dull = p.nest === 'arm2' && EMPTY[run.ship.arm.k]?.includes(m.k) || p.nest === 'arm' && EMPTY[m.k]?.includes(run.ship.arm2?.k), q = el('button', '', p.out ? modArt(p.out.k, 34) : nestArt(bag ? 'hold' : typeOf(p.nest), 28), el('span', '', bag ? t('ship.tobag') : p.out ? `${t('dock.for')}: ${t(nameOf(p.out.k))} ${topOf(p.out.k) > 1 ? ROME[p.out.lv] : ''}` : p.nest === 'arm2' ? typeWord('arm2') : t('ship.put'), dull ? el('small', '', t('ship.dull')) : null), coins(p.pay < 0 ? `+${-p.pay}` : p.pay, 16)); q.disabled = p.pay > run.scrap; q.onclick = () => buy(run, i, p.nest) && again('buy'); return q; })))); return row;
    }));
    $('btnRoll').disabled = run.scrap < s.roll; $('rollCost').replaceChildren(nutArt(20), String(s.roll));
    const up = canPlus(run) && NESTS.some((n) => { const q = next(run.ship, n); return q && !q.need; }); $('dockShip').replaceChildren(el('b', '', t('ship')), el('span', 'gots', ...strip(run.ship, 28)), up ? el('i', `up${run.points ? ' free' : ''}`, '+', run.points ? String(run.points) : coins(plusCost(run), 14)) : svg('right'));
  }
  open = -1; $('btnFix').onclick = () => fix(run) && again('fix'); $('btnRoll').onclick = () => restock(run) && again('buy'); $('btnOn').onclick = () => { if (!leave(run)) return; tick(); keep(); go(); }; $('dockShip').onclick = () => { tick(); ship(); }; draw();
}
