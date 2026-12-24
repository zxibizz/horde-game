// The screens between the battles: the map with its fork and the dock. They read the flight (run.js) and call back;
// the battle, saving and what follows are the page's (client.js).
import { t } from './kit/i18n.js';
import { $ } from './kit/ui.js';
import { CARDS, OWN, TOP } from './cards.js';
import { TYPE, TYPES, SPARE, paid, FIX, lenOf, markOf, MEND, deckOf, price, rivals, buy, mendable, fix, restock, widen, sell, worth, leave, depart } from './run.js';
import { cardArt, mini, face, modArt, nestArt, kingArt, nutArt, skullArt, planetArt, arenaArt, kindArt } from './view.js';
import { tick, deal } from './sounds.js';

export const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter((k) => k !== null && k !== undefined && k !== false)); return e; };
export const svg = (id) => { const s = document.createElement('span'); s.className = 'i'; s.innerHTML = `<svg><use href="#i-${id}"/></svg>`; return s; };
export const ROME = ['', 'I', 'II', 'III'], kind = (id) => { const [of, p] = id.split('.'); return ['side', 'way', 'arm'].includes(of) || of === 'mix' && p !== 'pure' ? p : of === 'gold' ? CARDS[id].side : of === 'end' ? CARDS[id].way : of; };
// one of the cards taken, with its level
export const small = (deck, id, s = 40) => { const n = deck.lv(id), { gold, of } = CARDS[id], e = el('span', `got ${kind(id)}${gold || of === 'end' || n >= TOP ? ' gold' : ''}`, cardArt(id, s, s * 0.9, n), gold || ['arm', 'mix', 'end'].includes(of) ? null : el('i', '', ROME[n])); e.title = t(`c.${id}`); return e; };
export const taken = (deck, s) => [...Object.keys(deck.own).filter((id) => CARDS[id].of !== 'bay' && !(deck.end && id === `way.${deck.way}`)), ...deck.bays.filter(Boolean).map((p) => `side.${p}`)].map((id) => small(deck, id, s));
// what stands at a side is told in two lines from its second level on: how he does his own thing, and what he has learnt besides
export const words = (p, n) => (n < 2 ? [t(`c.side.${p}.1`)] : [t(`c.side.${p}.${n}`), t(`c.${p}.${OWN[p]}.${n < TOP ? 1 : 3}`)]);
const nameOf = (id) => t(TYPE[id] === 'side' ? `c.side.${id}` : `mod.${id}`), told = (id) => t(TYPE[id] === 'side' ? `c.side.${id}.1` : `mod.${id}.d`);
export const modRow = (id, s = 40) => el('li', '', modArt(id, s), el('span', '', el('b', '', t(`mod.${id}`)), el('small', '', t(`mod.${id}.d`))));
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
        el('span', 'risk', ...Array.from({ length: 3 }, (_, j) => { const c = skullArt(20); if (j >= s.danger) c.className = 'no'; return c; }), s.scrap ? coins(`+${[...new Set(paid(s))].map((n) => n * (run.mods.includes('greed') ? 2 : 1)).join('…')}`) : null)),
      s.sells || s.gift ? el('span', 'gift', s.sells ? nestArt(s.sells, 30) : null, s.sells ? el('span', '', el('small', '', t('dock.sells')), el('b', '', t(`type.${s.sells}`))) : null, s.gift ? el('em', 'num', svg('wrench'), `+${FIX}`) : null) : null);
    b.style.animationDelay = `${i * 80}ms`; b.onclick = () => { if (!depart(run, i)) return; tick(); go(); }; return b;
  }));
  const deck = deckOf(run); $('mapGot').replaceChildren(...run.mods.map((id) => { const e = el('span', 'got mod', modArt(id, 34)); e.title = t(`mod.${id}`); return e; }), ...taken(deck, 34));
}

let open = null, swap = null;   // whose words are being read: a nest; and whose buyer is asked whom to take away
export function dock(run, keep, go) {
  const again = (k) => { swap = null; if (k) deal(k); keep(); draw(); };
  function draw() {
    bars(run, 'dock'); const s = run.shop, d = deckOf(run);
    $('dockGot').textContent = `+${run.got || 0}`; $('dockMended').textContent = run.mended > 0 ? `+${run.mended}` : ''; $('dockN').textContent = `${run.hop + 1}/${lenOf(run)}`;
    $('btnFix').hidden = !mendable(run); $('btnFix').disabled = run.scrap < run.fix; $('btnFix').replaceChildren(svg('wrench'), `+${MEND}`, coins(run.fix));
    // what is for sale: its type, whom it would replace (what is given back for the old one is already off the price), and for a helper those he goes well with
    if (!s.mods.includes(swap)) swap = null;
    $('dockMods').replaceChildren(...s.mods.flatMap((id) => {
      const side = TYPE[id] === 'side', l = rivals(run, id), cost = (out) => price(run, id) - (out ? worth(out) : 0), least = l.length ? Math.min(...l.map(cost)) : cost(), kin = side ? d.suits(id, l.length === 1 ? l[0] : null) : [];
      const b = el('button', `ware t-${TYPE[id]}${id === swap ? ' on' : ''}`, modArt(id, 56), el('span', '', el('em', '', nestArt(TYPE[id], 18), t(`type.${TYPE[id]}`), l.length === 1 ? el('i', '', `${t('dock.for')}: ${nameOf(l[0])}`) : null), el('b', '', nameOf(id)), el('small', '', told(id)), kin.length ? el('span', 'pair', svg('star'), ...kin.slice(0, 3).map((k) => mini(k, 20))) : null), el('span', `pay${least > run.scrap ? ' no' : ''}`, coins(least)));
      b.disabled = least > run.scrap; b.onclick = () => { if (l.length > 1) { swap = swap === id ? null : id; tick(); draw(); } else if (buy(run, id)) again('buy'); };
      if (id !== swap) return [b];
      return [b, el('div', 'swap', el('b', '', t('dock.who')), ...l.map((out) => { const q = el('button', '', modArt(out, 40), el('span', '', nameOf(out), side ? el('i', '', ROME[d.lv(`side.${out}`)]) : null), coins(cost(out), 16)); q.disabled = cost(out) > run.scrap; q.onclick = () => buy(run, id, out) && again('buy'); return q; }), side ? el('small', '', t('dock.stays')) : null)];
    }));
    $('btnRoll').disabled = run.scrap < s.roll; $('rollCost').replaceChildren(nutArt(20), String(s.roll));
    // the nests: one for each type, two at the sides, and one more to be bought
    const of = (k) => run.mods.filter((m) => TYPE[m] === k), rest = TYPES.flatMap((k) => of(k).slice(1)), nests = [...TYPES.flatMap((k) => (k === 'side' ? run.bays.map((id, i) => [`side${i}`, k, id]) : [[k, k, of(k)[0]]])), ...(run.spare ? [['spare', 'spare', rest[0]]] : [])];
    if (open && !nests.some((q) => q[0] === open)) open = null;
    $('slots').replaceChildren(...nests.map(([key, k, id]) => { const b = el('button', `slot${id ? '' : ' bare'}${key === open ? ' on' : ''}`, id ? modArt(id, 36) : k === 'spare' ? el('b', '', '+') : nestArt(k, 30), k === 'side' && id ? el('i', '', ROME[d.lv(`side.${id}`)]) : null); b.setAttribute('aria-label', `${t(k === 'spare' ? 'dock.slot' : `type.${k}`)}${id ? `: ${nameOf(id)}` : ''}`); b.onclick = () => { open = open === key ? null : key; tick(); draw(); }; return b; }));
    if (!run.spare) { const b = el('button', 'more', el('b', '', '+'), coins(SPARE, 14)); b.disabled = SPARE > run.scrap; b.title = t('dock.slot'); b.setAttribute('aria-label', `${t('dock.slot')}: ${SPARE}`); b.onclick = () => widen(run) && again('buy'); $('slots').append(b); }
    $('slotWord').hidden = !open; if (open) {
      const [, k, id] = nests.find((q) => q[0] === open), b = id && k !== 'side' ? el('button', 'sell', t('dock.sell'), coins(`+${worth(id)}`)) : null; if (b) b.onclick = () => sell(run, id) && again('sell');
      $('slotWord').replaceChildren(el('span', '', el('b', '', id ? nameOf(id) : t(k === 'spare' ? 'dock.slot' : `type.${k}`)), ...(id && k === 'side' ? words(id, d.lv(`side.${id}`)) : [id ? told(id) : t(k === 'spare' ? 'dock.any' : `type.${k}.d`)]).map((w) => el('small', '', w))), b || '');
    }
    $('dockHave').replaceChildren(...taken(d, 32).slice(0, -run.bays.filter(Boolean).length || undefined));
  }
  open = swap = null; $('btnFix').onclick = () => fix(run) && again('fix'); $('btnRoll').onclick = () => restock(run) && again('buy'); $('btnOn').onclick = () => { if (!leave(run)) return; tick(); keep(); go(); }; draw();
}
