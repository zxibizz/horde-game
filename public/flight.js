// The screens between the battles: the map with its fork and the dock. They read the flight (run.js) and call back;
// the battle, saving and what follows are the page's (client.js).
import { t } from './kit/i18n.js';
import { $ } from './kit/ui.js';
import { CARDS, TOP } from './cards.js';
import { MODS, HOPS, SLOTS, FIX, MEND, deckOf, price, buy, mendable, fix, restock, sell, worth, leave, depart } from './run.js';
import { cardArt, face, modArt, kingArt, nutArt, skullArt, planetArt, arenaArt } from './view.js';
import { tick, deal } from './sounds.js';

export const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter((k) => k !== null && k !== undefined && k !== false)); return e; };
export const svg = (id) => { const s = document.createElement('span'); s.className = 'i'; s.innerHTML = `<svg><use href="#i-${id}"/></svg>`; return s; };
export const ROME = ['', 'I', 'II', 'III'], kind = (id) => { const [of, p] = id.split('.'); return of === 'side' || of === 'way' ? p : of === 'gold' ? CARDS[id].side : of; };
// one of the cards taken, with its level
export const small = (deck, id, s = 40) => { const n = deck.lv(id), gold = CARDS[id].gold, e = el('span', `got ${kind(id)}${gold || n >= TOP ? ' gold' : ''}`, cardArt(id, s, s * 0.9, n), gold ? null : el('i', '', ROME[n])); e.title = t(`c.${id}`); return e; };
export const taken = (deck, s) => Object.keys(deck.own).map((id) => small(deck, id, s));
export const modRow = (id, s = 40) => el('li', '', modArt(id, s), el('span', '', el('b', '', t(`mod.${id}`)), el('small', '', t(`mod.${id}.d`))));
const coins = (n, s = 20) => el('span', 'coins num', nutArt(s), String(n));
export const kingCard = (run, s = 58) => [face('boss', s, s), el('span', '', el('small', '', t('map.king')), el('b', '', t(`king.${run.king}`)), el('small', '', t(`king.${run.king}.d`))), kingArt(run.king, s * 0.8)];
// the way: planets passed, the one ahead, the king at the end
export function track(run, here = run.hop) {
  return Array.from({ length: HOPS }, (_, i) => { const p = run.path[i], last = i === HOPS - 1, e = el('span', i < here ? 'past' : i === here ? 'now' : '', planetArt(i === here && run.stop ? 34 : 34, p?.arena || (i === here ? run.stop?.arena : null)), last ? svg('crown') : p?.won ? svg('tick') : null); return e; });
}
const bars = (run, id) => { $(`${id}Hp`).style.transform = `scaleX(${run.hull / 100})`; $(`${id}HpN`).textContent = run.hull; $(`${id}Scrap`).replaceChildren(nutArt(24), String(run.scrap)); $(`${id}Hull`).classList.toggle('low', run.hull < 30); };

export function map(run, go) {
  bars(run, 'map'); $('track').replaceChildren(...track(run)); $('king').hidden = run.hop === HOPS - 1; $('king').replaceChildren(...kingCard(run)); $('mapWord').textContent = t(run.hop === HOPS - 1 ? 'map.last' : 'map.pick');
  $('stops').className = `n${run.stops.length}`; $('stops').replaceChildren(...run.stops.map((s, i) => {
    const mod = MODS[s.gift], boss = s.threat === 'boss', b = el('button', `stop d${s.danger}`,
      el('span', 'view', arenaArt(s.arena, 104, 170), face(s.threat, 74, 72)),
      el('span', 'what', el('b', '', t(`foe.${s.threat}`)), el('span', 'where', t(`arena.${s.arena}`)), el('small', '', boss ? t(`king.${run.king}.d`) : t(`arena.${s.arena}.d`)),
        el('span', 'risk', ...Array.from({ length: 3 }, (_, j) => { const c = skullArt(20); if (j >= s.danger) c.className = 'no'; return c; }), s.scrap ? coins(`+${s.scrap * (run.mods.includes('greed') ? 2 : 1)}`) : null)),
      s.gift ? el('span', 'gift', mod ? modArt(s.gift, 36) : s.gift === 'card' ? svg('cards') : svg('wrench'), el('span', '', el('b', '', mod ? t(`mod.${s.gift}`) : t(`gift.${s.gift}`)), mod ? el('small', '', t(`mod.${s.gift}.d`)) : null)) : null);
    b.style.animationDelay = `${i * 80}ms`; b.onclick = () => { if (!depart(run, i)) return; tick(); go(); }; return b;
  }));
  const deck = deckOf(run); $('mapGot').replaceChildren(...run.mods.map((id) => { const e = el('span', 'got mod', modArt(id, 34)); e.title = t(`mod.${id}`); return e; }), ...taken(deck, 34));
}

let open = null;   // whose words are being read: one of his own modules
export function dock(run, keep, go) {
  const again = (k) => { if (k) deal(k); keep(); draw(); }, deck = () => deckOf(run);
  function draw() {
    bars(run, 'dock'); const s = run.shop, d = deck(), full = run.mods.length >= SLOTS, w = Math.min(470, $('dock').clientWidth - 24 || 366), art = Math.min(96, (w - 20) / 3 - 18);
    $('dockGot').textContent = `+${run.got || 0}`; $('dockN').textContent = `${run.hop + 1}/${HOPS}`;
    $('btnFix').hidden = !mendable(run); $('btnFix').disabled = run.scrap < s.fix; $('btnFix').replaceChildren(svg('wrench'), `+${MEND}`, coins(s.fix));
    const pay = (id, no) => { const p = price(run, id); return el('span', `pay${p > run.scrap || no ? ' no' : ''}`, no ? t('dock.full') : p ? coins(p) : t('dock.free')); }, can = (id) => price(run, id) <= run.scrap;
    $('dockCards').replaceChildren(...s.cards.map((id) => { const c = CARDS[id], n = c.gold ? 0 : d.lv(id) + 1, own = c.of === 'side' ? (n > 1 ? c.p : 'side') : c.of, b = el('button', `pick ${kind(id)}${c.gold ? ' gold' : n >= TOP ? ' top' : ''}`, el('em', '', c.gold ? t('golden') : t(`who.${own}`)), cardArt(id, art, art * 0.86, n), c.gold ? null : el('span', 'lv', ...ROME.slice(1).map((r, j) => el('i', j < n ? (j === n - 1 ? 'on now' : 'on') : '', r))), el('b', '', t(`c.${id}`)), el('small', '', t(`c.${id}.${c.gold ? 'd' : n}`)), pay(id)); b.disabled = !can(id); b.onclick = () => buy(run, id) && again('buy'); return b; }));
    $('dockMods').replaceChildren(...s.mods.map((id) => { const b = el('button', 'ware', modArt(id, 44), el('span', '', el('b', '', t(`mod.${id}`)), el('small', '', t(`mod.${id}.d`))), pay(id, full)); b.disabled = full || !can(id); b.onclick = () => buy(run, id) && again('buy'); return b; }));
    $('btnRoll').disabled = run.scrap < s.roll; $('rollCost').replaceChildren(nutArt(20), String(s.roll));
    if (!run.mods.includes(open)) open = null;
    $('slots').replaceChildren(...Array.from({ length: SLOTS }, (_, i) => { const id = run.mods[i], b = el('button', `slot${id && id === open ? ' on' : ''}`, id ? modArt(id, 40) : null); b.disabled = !id; if (id) { b.setAttribute('aria-label', t(`mod.${id}`)); b.onclick = () => { open = open === id ? null : id; tick(); draw(); }; } return b; }));
    $('slotWord').hidden = !open; if (open) { const id = open, b = el('button', 'sell', t('dock.sell'), coins(`+${worth(id)}`)); b.onclick = () => sell(run, id) && again('sell'); $('slotWord').replaceChildren(el('span', '', el('b', '', t(`mod.${id}`)), el('small', '', t(`mod.${id}.d`))), b); }
    $('dockHave').replaceChildren(...taken(d, 32));
  }
  open = null; $('btnFix').onclick = () => fix(run) && again('fix'); $('btnRoll').onclick = () => restock(run) && again('buy'); $('btnOn').onclick = () => { if (!leave(run)) return; tick(); keep(); go(); }; draw();
}
