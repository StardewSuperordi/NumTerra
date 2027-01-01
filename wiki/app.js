{
// Langue : T(français, anglais). Les textes longs viennent de TEXTES[L] (contenu.js et mecaniques.js, ou textes-en.js).
let L = 'fr', SOURCES, EFFETS, BIOMES, MOBS, BOSS, PNJ, ETAPES, TOUCHES, MECA, TYPES, CATS, ST, VEND, RUB, INDEX, donne;
const T = (fr, en) => L === 'en' ? en : fr;
const $ = s => document.querySelector(s), I = DATA.items, R = DATA.recipes;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Images : textures du jeu (textures.js) et vues prises dans le jeu (images/)
const png = b => 'data:image/png;base64,' + b;
const VIDE = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12"><rect x=".5" y=".5" width="11" height="11" rx="2" fill="none" stroke="#999" stroke-dasharray="2 1"/><text x="6" y="9" font-size="8" text-anchor="middle" fill="#999">?</text></svg>');
const ORDRE = Object.fromEntries(Object.keys(I).map((k, i) => [k, i])), imgObjet = id => 'obj:' + ORDRE[id];
// Objets supprimés du jeu : ils gardent leur case dans la planche, mais n'apparaissent nulle part
for (const i of ['WORMBAIT_GOLD', 'SWD_RADIANT', 'SCALE_GOLD', 'BOOTS_GOLD', 'GUST_GOLD', 'CROWN_GOLD']) delete I[i];
const ARMES = 'SWORD BOW BOOM YOYO FLAIL SPEAR MAGIC GUN'.split(' ');
// Range les armes de la moins à la plus puissante, sans déplacer le reste
const parDegats = (l, id = x => x) => { for (const g of [ARMES, ['AMMO']]) { const ok = x => g.includes(I[id(x)].t), a = l.filter(ok).sort((x, y) => I[id(x)].p - I[id(y)].p); l = l.map(x => ok(x) ? a.shift() : x); } return l; };
const tex = k => png(TEX[k]);
const vue = n => `images/${n}.webp`;
const lien = id => id.toLowerCase().replace(/_/g, '-'), idDe = r => r.toUpperCase().replace(/-/g, '_');
const plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/[’'\-]/g, ' ').toLowerCase();
const nb = n => String(n).replace(/\B(?=(\d{3})+$)/g, T('\u202f', ','));
const img = (src, c = 'ic') => { if (!src.startsWith('obj:')) return `<img class="${c}" src="${src}" alt="">`; const k = +src.slice(4) + 1; return `<span class="sp ${c}" aria-hidden="true" style="background-position:${+((k - 1) % 26 * 4).toFixed(3)}% ${+(Math.floor((k - 1) / 26) * 100 / 22).toFixed(3)}%"></span>`; };
const rec = n => n + T(n > 1 ? ' recettes' : ' recette', n === 1 ? ' recipe' : ' recipes');
const obj = (id, q) => `<a class="obj" href="#objet-${lien(id)}">${img(imgObjet(id), '')}${q ? nb(q) + ' × ' : ''}${esc(I[id].n)}</a>`;
const qte = q => L === 'en' ? q.replace(/ à /g, ' to ').replace(/ sur /g, ' in ').replace('sous la Corruption', 'under the Corruption').replace('en mode difficile', 'in Hardmode').replace('sous terre', 'underground').replace('après Plantera', 'after Plantera').replace('par segment', 'per segment') : q;
const tr = o => o && typeof o === 'object' && 'f' in o ? (L === 'en' ? o.e : o.f) : o;
const touche = k => { const c = TOUCHES_CALC[k]; return `<kbd class="tch${c.s.length > 2 ? ' long' : ''}"${/^[A-Za-z0-9,]+$/.test(c.s) ? '' : ` aria-label="${esc(tr(c.n) || c.s)}"`}>${c.s}</kbd>`; };
const md = t => String(tr(t)).replace(/« /g, '«\u00a0').replace(/ »/g, '\u00a0»').replace(/ ([:?!])/g, '\u00a0$1').replace(/\(\(([a-z0-9]+)\)\)/g, (_, k) => touche(k)).replace(/\[([^\[\]]+)\]\((https:[^)]+)\)/g, '<a href="$2">$1</a>').replace(/\[\[([A-Z0-9_]+)\]\]/g, (_, i) => obj(i)).replace(/\{\{([a-z0-9-]+)\|([^}]+)\}\}/g, '<a href="#$1">$2</a>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
const prix = c => { const p = [[10000, T('or', 'gold')], [100, T('argent', 'silver')], [1, T('cuivre', 'copper')]].map(([v, n]) => { const k = Math.floor(c / v); c %= v; return k ? nb(k) + ' ' + n : ''; }).filter(Boolean); return p.join(' ') || '0'; };
const deci = x => L === 'en' ? x.replace(/(\d),(\d)(?=\D|$)/g, '$1.$2') : x;
const table = (h, l) => `<div class="tab"><table><thead><tr>${h.map(x => `<th scope="col">${tr(x)}</th>`).join('')}</tr></thead><tbody>${l.map(r => `<tr>${r.map(c => `<td class="n">${deci(md(c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const tuile = (h, i, n, s) => `<a class="tuile" href="#${h}">${img(i)}<span><b>${esc(n)}</b>${s ? `<small>${esc(s)}</small>` : ''}</span></a>`;
const tObj = (id, s) => tuile('objet-' + lien(id), imgObjet(id), I[id].n, s === undefined ? resume(id) : s);
const grille = a => `<div class="grille">${a.join('')}</div>`;

// Ce que la personne garde d'une visite à l'autre : favoris, liste de craft, ingrédients récoltés, étapes faites
const VIERGE = () => ({ fav: {}, liste: {}, eu: {}, fait: {}, vus: [], lang: '' });
let S = VIERGE();
const propre = d => { const o = VIERGE(); for (const k of ['fav', 'liste', 'eu', 'fait']) if (d && d[k] && typeof d[k] === 'object') for (const [a, v] of Object.entries(d[k])) if (k === 'fait' || k === 'fav' || I[a]) { if (v) o[k][a] = k === 'liste' ? Math.min(999, Math.max(1, v | 0)) : true; } if (d && Array.isArray(d.vus)) o.vus = d.vus.filter(x => typeof x === 'string').slice(0, 8); if (d && /^(fr|en)$/.test(d.lang)) o.lang = d.lang; return o; };
try { S = propre(JSON.parse(localStorage.getItem('wiki-diglands'))); } catch (e) { /* stockage indisponible */ }
let fiche = null, pret = false, attente = [], ecriture = Promise.resolve(), prevu = 0, encours = 0;
function ecrire() {
  try { localStorage.setItem('wiki-diglands', JSON.stringify(S)); } catch (e) { /* stockage indisponible */ }
  if (!fiche || !pret || prevu) return;
  prevu = setTimeout(() => { prevu = 0; const copie = JSON.parse(JSON.stringify(S)); encours++; ecriture = ecriture.then(() => fiche.set(copie)).catch(() => {}).then(() => { encours--; }); }, 600);
}
function changer(f) { f(S); if (!pret) attente.push(f); ecrire(); maj(); }
async function relier() { // sauvegarde liée au compte, pour retrouver sa liste sur un autre appareil
  if (!globalThis.claude || !claude.use) return;
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    fiche = db.doc('data/users/' + id + '/wiki');
    fiche.onSnapshot(snap => {
      if (snap.metadata && snap.metadata.fromCache) return;
      if (pret) { // changement venu d'un autre appareil
        if (prevu || encours || !snap.exists) return; const d = propre(snap.data()); if (JSON.stringify(d) === JSON.stringify(S)) return;
        S = d; try { localStorage.setItem('wiki-diglands', JSON.stringify(S)); } catch (e) { /* stockage indisponible */ } reparler(); maj(true); return;
      }
      const local = S; pret = true;
      if (snap.exists) { S = propre(snap.data()); attente.forEach(f => f(S)); if (attente.length) ecrire(); }
      else if (JSON.stringify(local) !== JSON.stringify(VIERGE())) ecrire();
      attente = []; reparler(); maj(true);
    }, () => {});
  } catch (e) { /* la page marche sans */ }
}
function langue(l) { // remplit tout le vocabulaire dans la langue choisie
  L = l;
  for (const d of Object.values(I)) { d.f ||= d.n; d.n = T(d.f, d.e); }
  for (const b of DATA.best) { b.f ||= b.n; b.n = T(b.f, b.e); }
  const ch = x => x ? x.split(' ') : [], bu = x => x ? x.split(';').map(y => { const k = y.indexOf(' '); return [y.slice(0, k), qte(y.slice(k + 1))]; }) : [], deux = o => o.f + ' ' + o.e;
  EFFETS = { ...EFF_A, ...EFF }; SOURCES = { ...SRC_A, ...SRC };
  BIOMES = MONDE.BIOMES.map(b => ({ ...b, n: tr(b.n), nx: deux(b.n), lieu: tr(b.lieu), res: ch(b.res), mobs: ch(b.mobs), cof: ch(b.cof) }));
  MOBS = {}; for (const k in MOB) MOBS[k] = { t: MOB[k][1] || MOB_T[k], drop: bu(MOB[k][0]), tip: MOB[k][2] };
  BOSS = BOSSES.map(b => { const m = ch(b.m), n = b.n || _(B[m[0]].f, B[m[0]].e); return { ...b, m, n: tr(n), nx: deux(n), ou: tr(b.ou), drop: bu(b.drop) }; });
  PNJ = HAB.map(p => ({ ...p, n: tr(p.n), nx: deux(p.n) })); ETAPES = MONDE.ETAPES.map(e => [tr(e[2]), e[3], e[1]]);
  MECA = MONDE.MECA.map(m => ({ ...m, n: tr(m.n), nx: typeof m.n === 'string' ? m.n : deux(m.n), r: tr(m.r), g: tr(m.g) }));
  TYPES = T({ PICK: 'Pioche', AXE: 'Hache', HAMMER: 'Marteau', SWORD: 'Épée', BOW: 'Arc', AMMO: 'Munition', BLOCK: 'Bloc ou meuble', CONS: 'Consommable', MAT: 'Matériau', HEAD: 'Casque', BODY: 'Plastron', LEGS: 'Jambières', ACC: 'Accessoire', COIN: 'Pièce', BOOM: 'Boomerang', YOYO: 'Yo-yo', FLAIL: 'Fléau', SPEAR: 'Lance', MAGIC: 'Magie', GUN: 'Arme à feu' },
    { PICK: 'Pickaxe', AXE: 'Axe', HAMMER: 'Hammer', SWORD: 'Sword', BOW: 'Bow', AMMO: 'Ammo', BLOCK: 'Block or furniture', CONS: 'Consumable', MAT: 'Material', HEAD: 'Helmet', BODY: 'Chestplate', LEGS: 'Leggings', ACC: 'Accessory', COIN: 'Coin', BOOM: 'Boomerang', YOYO: 'Yoyo', FLAIL: 'Flail', SPEAR: 'Spear', MAGIC: 'Magic', GUN: 'Gun' });
  CATS = [['tout', T('Tout', 'All')], ['armes', T('Armes', 'Weapons'), 'SWORD BOW BOOM YOYO FLAIL SPEAR MAGIC GUN'], ['munitions', T('Munitions', 'Ammo'), 'AMMO'], ['outils', T('Outils', 'Tools'), 'PICK AXE HAMMER'], ['armures', T('Armures', 'Armor'), 'HEAD BODY LEGS'], ['accessoires', T('Accessoires', 'Accessories'), 'ACC'], ['consommables', T('Consommables', 'Consumables'), 'CONS'], ['blocs', T('Blocs et meubles', 'Blocks and furniture'), 'BLOCK'], ['materiaux', T('Matériaux', 'Materials'), 'MAT COIN']];
  ST = {
    HAND: [T('À la main', 'By hand'), 0, null, T('Partout, sans rien.', 'Anywhere, with nothing.')], BENCH: [T('Établi', 'Work Bench'), 0, 'BENCH', T('À poser au sol, à quelques blocs de toi.', 'Place it on the ground, a few blocks from you.')],
    FURNACE: [T('Four', 'Furnace'), 0, 'FURNACE', T('Fond les minerais en lingots.', 'Smelts ores into bars.')], ANVIL: [T('Enclume', 'Anvil'), 0, 'ANVIL', T('Transforme les lingots en outils, armes et armures.', 'Turns bars into tools, weapons and armor.')],
    HELLFORGE: [T('Forge infernale', 'Hellforge'), 0, 'HELLFORGE', T('Se récupère dans les ruines des {{biome-enfers|Enfers}}.', 'Picked up in the ruins of the {{biome-enfers|Underworld}}.')], TINKER: [T('Atelier de bricolage', 'Tinkerer’s Bench'), 0, 'TINKER', T('Vendu par le Gobelin bricoleur. Combine les accessoires.', 'Sold by the Goblin Tinkerer. Combines accessories.')],
    WATER: [T('Près de l’eau', 'Near water'), 0, null, T('Tiens-toi à 4 blocs ou moins d’une eau.', 'Stand within 4 blocks of water.')], ALCHEMY: [T('Alchimie', 'Alchemy'), 0, 'BOTTLE', T('Pose une [[BOTTLE]] sur une table, un établi ou une plateforme, à 6 blocs ou moins.', 'Place a [[BOTTLE]] on a table, a work bench or a platform, within 6 blocks.')],
    ALTAR: [T('Autel démoniaque', 'Demon Altar'), 0, null, T('Dans toutes les cavernes et dans les gouffres de la {{biome-corruption|Corruption}}. Reste à 6 blocs ou moins. Il ne se déplace pas.', 'All through the caverns and in the chasms of the {{biome-corruption|Corruption}}. Stay within 6 blocks. It cannot be moved.')],
    AUTOHAMMER: [T('Automarteau', 'Autohammer'), 0, 'AUTOHAMMER', T('Vendu par la Truffe. Sert à fabriquer les lingots de champinite.', 'Sold by the Truffle. Used to make shroomite bars.')],
    MANIP: [T('Manipulateur antique', 'Ancient Manipulator'), 0, 'ANCIENT_MANIP', T('Donné par l’{{boss-lunatic|Adepte lunatique}}. Sert aux équipements lunaires.', 'Dropped by the {{boss-lunatic|Lunatic Cultist}}. Used for lunar gear.')],
    MYTHRIL: [T('Enclume en mythril', 'Mythril Anvil'), 0, 'MYTHRIL_ANV', T('L’enclume du mode difficile.', 'The Hardmode anvil.')], ADAMFORGE: [T('Forge en adamantite', 'Adamantite Forge'), 0, 'ADAM_FORGE', T('Le four du mode difficile.', 'The Hardmode furnace.')] };
  for (const k in ST) if (ST[k][2] && !I[ST[k][2]]) ST[k][2] = null;
  VEND = T({ MERCHANT: 'Marchand', GOBLIN: 'Gobelin bricoleur', DEMOL: 'Démolisseur', ARMS: 'Marchand d’armes', TRAVEL: 'Marchand itinérant', DRYAD: 'Dryade', WIZARD: 'Magicien', TRUFFLE: 'Truffe', STEAMPUNK: 'Steampunker' }, { MERCHANT: 'Merchant', GOBLIN: 'Goblin Tinkerer', DEMOL: 'Demolitionist', ARMS: 'Arms Dealer', TRAVEL: 'Traveling Merchant', DRYAD: 'Dryad', WIZARD: 'Wizard', TRUFFLE: 'Truffle', STEAMPUNK: 'Steampunker' });
  donne = {}; // qui donne quoi
  for (const id in MOBS) for (const [i, q] of MOBS[id].drop) (donne[i] ||= []).push([hMob(id), B[id].n, q]);
  for (const b of BOSS) for (const [i, q] of b.drop) (donne[i] ||= []).push(['boss-' + b.id, b.n, q]);
  RUB = [['accueil', T('Accueil', 'Home'), imgObjet('HOUSE_KIT')], ['guide', T('Guide du débutant', 'Beginner’s guide'), imgObjet('TORCH')], ['aide', T('Je suis bloqué', 'I am stuck'), imgObjet('POTION')], ['progression', T('Progression', 'Progress'), imgObjet('PICK_COPPER')], ['objets', T('Objets', 'Items'), imgObjet('SWD_LUMEN')], ['crafts', T('Crafts', 'Crafting'), imgObjet('ANVIL')], ['ma-liste', T('Ma liste', 'My list'), imgObjet('CHEST')], ['biomes', 'Biomes', imgObjet('PYLON_FOREST')], ['ennemis', T('Ennemis', 'Enemies'), imgMob('SLIME_B')], ['boss', T('Boss', 'Bosses'), imgMob('EOC')], ['habitants', T('Habitants', 'Residents'), tex('n_guide')], ['mecaniques', T('Mécaniques', 'Mechanics'), imgObjet('WATER_BOLT')], ['reperes', T('Repères en images', 'Picture guide'), imgObjet('HEART')], ['glossaire', T('Petit dico', 'Glossary'), imgObjet('MIRROR')], ['signaler', T('Bug ou idée', 'Bug or idea'), imgObjet('GLOWSTICK')]];
  // Recherche : les noms des deux langues sont trouvés
  const X = d => T(d.e, d.f);
  INDEX = [
    ...BOSS.map((b, i) => ['boss-' + b.id, b.n, 'Boss', () => imgMob(b.m[0]), b.nx]), ...BIOMES.map((b, i) => ['biome-' + b.id, b.n, 'Biome', () => vue(b.art), b.nx]),
    ...Object.keys(MOBS).map(i => [hMob(i), B[i].n, T('Ennemi', 'Enemy'), () => imgMob(i), X(B[i])]), ...MECA.map((m, i) => [m.id, m.n, T('Mécanique', 'Mechanic'), () => imgMeca(m), m.nx + ' ' + m.r + ' ' + JSON.stringify(m.b)]),
    ...Object.keys(ST).map(k => ['station-' + k.toLowerCase(), ST[k][0], 'Station', () => imgSt(k), '']), ...PNJ.map((p, i) => ['habitants', p.n, T('Habitant', 'Resident'), () => tex(p.im), p.nx]),
    ...Object.keys(I).map(i => ['objet-' + lien(i), I[i].n, TYPES[I[i].t], () => imgObjet(i), X(I[i]) + ' ' + (tr(EFFETS[i]) || '') + ' ' + (tr(SOURCES[i]) || '')]), ...RUB.map(r => [r[0], r[1], T('Rubrique', 'Section'), () => r[2], '']),
    ...GUIDE.map((g, i) => ['guide-' + g.id, tr(g.n), T('Guide', 'Guide'), () => imgObjet('TORCH'), JSON.stringify(g)]), ...AIDE.map(a => ['aide-' + a[1], tr(a[2]), T('Problème', 'Problem'), () => imgObjet('POTION'), JSON.stringify(a)]),
    ...DICO.map(d => ['mot-' + d[0], tr(d[1]), T('Mot du jeu', 'Game word'), () => imgObjet('MIRROR'), JSON.stringify(d)]), ...REPERES.map(d => ['repere-' + d[1], tr(d[2]), T('Repère', 'Landmark'), () => `images/r-${d[1]}.webp`, JSON.stringify(d)]),
  ].map(e => [...e, plat(e[1]), plat(e[4] + ' ' + e[2])]);
  // Cadre de la page
  document.documentElement.lang = l;
  const G = [[T('Débuter', 'Start here'), 'accueil guide aide progression reperes glossaire'], [T('Encyclopédie', 'Encyclopedia'), 'objets crafts biomes ennemis boss habitants mecaniques'], [T('Pour toi', 'For you'), 'ma-liste signaler']];
  $('#menu').innerHTML = $('#tiroir div').innerHTML = G.map(([t, l]) => `<p>${t}</p>` + l.split(' ').map(h => lienRub(RUB.find(r => r[0] === h))).join('')).join('');
  $('#onglets').innerHTML = ['accueil', 'guide', 'objets', 'ma-liste'].map(h => { const x = RUB.find(r => r[0] === h); return lienRub(h === 'guide' ? [h, 'Guide', x[2]] : x); }).join('') + `<button id="plus" aria-haspopup="dialog">${img(imgObjet('MIRROR'))}<span>Menu</span></button>`;
  $('#plus').onclick = () => $('#tiroir').showModal();
  $('#saut').textContent = T('Aller au contenu', 'Skip to content'); $('#ferme').textContent = $('#tiroir > .act').textContent = $('#loupe > .act').textContent = T('Fermer', 'Close');
  $('#q').placeholder = matchMedia('(max-width: 600px)').matches ? T('Chercher', 'Search') : T('Objet, ennemi, biome…', 'Item, enemy, biome…'); $('#q').setAttribute('aria-label', T('Chercher dans le wiki', 'Search the wiki'));
  for (const [e, t] of [['#res', T('Résultats', 'Results')], ['#menu', T('Rubriques', 'Sections')], ['#onglets', T('Accès rapide', 'Quick access')], ['#tiroir', T('Toutes les rubriques', 'All sections')]]) $(e).setAttribute('aria-label', t);
  for (const b of document.querySelectorAll('[data-langue]')) { const on = b.dataset.langue === l; b.setAttribute('aria-pressed', on); }
}
const preferee = () => S.lang || 'en'; // anglais par défaut, FR/EN en haut de page
function reparler() { if (preferee() !== L) { langue(preferee()); redessiner(); } }
const catDe = t => CATS.find(c => c[2] && c[2].split(' ').includes(t)) || CATS[8];
const imgSt = k => k === 'ALTAR' ? tex('o_autel') : imgObjet(ST[k][2] || (k === 'WATER' ? 'BUCKET_WATER' : 'WOOD'));
const CREATIF = ['BLACKHOLE', 'MEGAHOLE', 'HOUSE_KIT', 'NUMWORKS'];
const fabrique = {}, sert = {};
for (const r of R) { (fabrique[r.o] ||= []).push(r); for (const [i] of r.i) (sert[i] ||= []).push(r); }
const B = Object.fromEntries(DATA.best.map(b => [b.id, b]));
function stat(id) { const d = I[id], t = d.t; if (ARMES.includes(t)) return d.p + T(' dégâts', ' damage'); if (t === 'AMMO') return '+' + d.p + T(' dégâts', ' damage'); if (['PICK', 'AXE', 'HAMMER'].includes(t)) return T('puissance ', 'power ') + d.p; if (['HEAD', 'BODY', 'LEGS'].includes(t)) return d.p + T(' de défense', ' defense'); if (t === 'ACC' && d.p) return d.p + T(' de défense', ' defense'); return ''; }
function resume(id) { const s = stat(id); return TYPES[I[id].t] + (s ? ', ' + s : ''); }

const imgMob = id => png(TEX[B[id].x]);
const scene = (b, g) => `<img class="${g ? 'banniere' : ''}" src="images/b-${b.art}.webp" alt=""${g ? '' : ' loading="lazy"'}>`;
const bossDe = id => BOSS.find(b => b.m.includes(id));
const NOMB = b => b.n;
const hMob = id => bossDe(id) ? 'boss-' + bossDe(id).id : 'ennemi-' + lien(id);
const tMob = id => tuile(hMob(id), imgMob(id), B[id].n, `${nb(B[id].hp)} ${T('PV', 'HP')}, ${B[id].d} ${T('dégâts', 'damage')}`);

const fil = a => `<nav class="fil" aria-label="${T('Fil d’Ariane', 'Breadcrumb')}"><a href="#accueil">${T('Accueil', 'Home')}</a>${a.map(([h, n]) => `<span aria-hidden="true">/</span>${h ? `<a href="#${h}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`}`).join('')}</nav>`;
const recette = r => `<div class="recette"><a href="#objet-${lien(r.o)}">${img(imgObjet(r.o), 'ic')}<b>${r.q > 1 ? r.q + ' × ' : ''}${esc(I[r.o].n)}</b></a><div class="ing">${r.i.map(([i, n]) => `<a href="#objet-${lien(i)}">${img(imgObjet(i))}${n} × ${esc(I[i].n)}</a>`).join('')}</div><a class="st" href="#station-${r.s.toLowerCase()}">${img(imgSt(r.s))}${esc(ST[r.s][0])}</a></div>`;
function arbre(id, q, vus) {
  const r = (fabrique[id] || []).find(r => !r.i.some(([i]) => vus.includes(i))), n = r ? Math.ceil(q / r.q) : 0;
  return `<li><a href="#objet-${lien(id)}">${img(imgObjet(id))}${nb(q)} × ${esc(I[id].n)}</a>${r ? `<small>${esc(ST[r.s][0])}</small><ul>${r.i.map(([i, k]) => vus.length > 6 ? '' : arbre(i, k * n, [...vus, id])).join('')}</ul>` : ''}</li>`;
}
function plan(voulu) { // [[id, quantité]] → ingrédients de base et étapes dans l'ordre
  const ordre = [], etatN = {}, choix = {};
  const visite = (id, vus) => {
    if (etatN[id]) return; etatN[id] = 1;
    const r = (fabrique[id] || []).find(r => !r.i.some(([i]) => vus.includes(i) || i === id));
    if (r) { choix[id] = r; for (const [i] of r.i) visite(i, [...vus, id]); }
    ordre.push(id);
  };
  for (const [id] of voulu) visite(id, []);
  const dem = {}, base = {}, etapes = [];
  for (const [id, n] of voulu) dem[id] = (dem[id] || 0) + n;
  for (const id of ordre.reverse()) { const n = dem[id], r = choix[id]; if (!n) continue; if (!r) { base[id] = n; continue; } const f = Math.ceil(n / r.q); etapes.unshift([id, f * r.q, r]); for (const [i, k] of r.i) dem[i] = (dem[i] || 0) + k * f; }
  return { base: Object.entries(base), etapes };
}
const pas = (id, n, quoi) => `<span class="pas" role="group" aria-label="${T('Quantité de', 'Quantity of')} ${esc(I[id].n)}"><button data-pas="${quoi}" data-id="${id}" data-d="-1" aria-label="${T('Moins', 'Less')}">−</button><output>${n}</output><button data-pas="${quoi}" data-id="${id}" data-d="1" aria-label="${T('Plus', 'More')}">+</button></span>`;
const btnFav = h => `<button class="act" data-fav="${h}" aria-pressed="${!!S.fav[h]}">${S.fav[h] ? T('Dans tes favoris', 'In your favorites') : T('Mettre en favori', 'Add to favorites')}</button>`;
const btnListe = id => `<button class="act plein" data-liste="${id}">${S.liste[id] ? T('Dans ta liste (', 'In your list (') + S.liste[id] + ')' : T('Ajouter à ma liste', 'Add to my list')}</button>`;
const entete = (h, src, titre, sous, plus = '') => `<div class="tete">${src ? img(src, 'vig') : ''}<div><h1>${esc(titre)}</h1><p class="intro">${sous}</p></div></div><div class="acts">${plus}${btnFav(h)}</div>`;
const besoins = (id, n) => { const p = plan([[id, n]]); return `<h3>${T('À récolter en tout', 'Everything to gather')}</h3><div class="puces">${p.base.map(([i, k]) => `<a href="#objet-${lien(i)}">${img(imgObjet(i))}${nb(k)} ${esc(I[i].n)}</a>`).join('')}</div><details><summary>${T('Voir les étapes de fabrication', 'Show the crafting steps')}</summary><ul class="arbre">${arbre(id, n, [])}</ul></details>`; };
const entree = h => INDEX.find(e => e[0] === h);
const parLiens = l => grille(l.map(entree).filter(Boolean).map(e => tuile(e[0], e[3](), e[1], e[2])));

const imgMeca = m => m.id === 'habitants' ? tex('n_guide') : B[m.ic] ? imgMob(m.ic) : imgObjet(m.ic);
const CLES = MONDE.ETAPES.map(e => e[0]);
let etat = {}; // filtres, conservés pendant la visite
const PALIERS = () => T(['Début', 'Grottes', 'Premiers boss', 'Donjon et jungle', 'Enfers', 'Mode difficile', 'Après les machines', 'Après Plantera', 'Fin lunaire'], ['Start', 'Caves', 'First bosses', 'Dungeon and jungle', 'Underworld', 'Hardmode', 'After the machines', 'After Plantera', 'Lunar endgame']);
const pal = n => n > 8 ? '' : `<span class="dur p${n > 4 ? 'd' : ''}">${PALIERS()[n]}</span>`;
const DURS = 'TORTOISE MOSS_HORNET FLYING_FOX DERPLING GHOUL ARM_SKEL MIMIC WYVERN CORRUPTOR COR_SLIME CURSED_HAMMER CLINGER WORLD_FEEDER PIXIE UNICORN GASTROPOD ILLUM_BAT ILLUM_SLIME PROBE LIHZAHRD FLYING_SNAKE HM_BONES PALADIN SNIPER DUN_MAGE DUN_SPIRIT CULTIST LUN_SOLAR LUN_VORTEX LUN_NEBULA LUN_STAR'.split(' ');
const TARD = { LIHZAHRD: 7, FLYING_SNAKE: 7, HM_BONES: 7, PALADIN: 7, SNIPER: 7, DUN_MAGE: 7, DUN_SPIRIT: 7, CULTIST: 8, LUN_SOLAR: 8, LUN_VORTEX: 8, LUN_NEBULA: 8, LUN_STAR: 8 };
const palMob = id => { if (TARD[id]) return TARD[id]; if (DURS.includes(id)) return 5; return ({ DEMON: 4, IMP: 4, HELLBAT: 4, LAVA_SLIME: 4, HUNGRY: 4, BEE: 3, DG_GUARD: 3, BONES: 3, SKULL: 3 })[id] ?? Math.min(9, ...MONDE.BIOMES.filter(b => b.mobs.split(' ').includes(id)).map(b => b.e)); };
const PAL = (() => { // à partir de quand on peut avoir chaque objet : la source la plus précoce
  const p = {}, met = (i, n) => { if (!(p[i] <= n)) p[i] = n; };
  for (const b of MONDE.BIOMES) for (const i of b.res.split(' ')) met(i, b.e);
  for (const c of COFFRES) { const e = c.id === 'ombre' ? 4 : c.id === 'temple' ? 7 : MONDE.BIOMES.find(b => b.id === c.b).e; for (const [i] of c.tj) met(i, e); if (c.un) for (const i of c.un.split(' ')) met(i, Math.max(e, 1)); }
  for (const k in MOB) for (const d of MOB[k][0].split(';')) if (d) met(d.split(' ')[0], /après Plantera/.test(d) ? 7 : /difficile/.test(d) ? 5 : palMob(k));
  for (const b of BOSSES) for (const d of b.drop.split(';')) met(d.split(' ')[0], b.e);
  const sh = { MERCHANT: 0, DEMOL: 1, TRAVEL: 1, ARMS: 2, DRYAD: 2, GOBLIN: 3, WIZARD: 5, STEAMPUNK: 6, TRUFFLE: 5 }; for (const k in DATA.shops) for (const [i] of DATA.shops[k]) met(i, sh[k]);
  const fixe = { COBALT_ORE: 5, MYTHRIL_ORE: 5, ADAM_ORE: 5, CHLORO_ORE: 6, HELL_ORE: 4, COPPER_ORE: 1, IRON_ORE: 1, SILVER_ORE: 1, GOLD_ORE: 1, DEMON_ORE: 2, BAR_DEMON: 2, VILE_POWD: 2, FALLEN_STAR: 0, TORCH: 0, SHROOM: 1, MOSS: 1, OBSIDIAN: 1, HIVE: 3, SPORE: 3, SOUL_NIGHT: 5, SOUL_LIGHT: 5, BUCKET_WATER: 1, BUCKET_LAVA: 1, BUCKET_SHIM: 1, VITAL_CRYSTAL: 1, HEART: 1, COIN_CU: 0, COIN_AG: 0, COIN_AU: 1, COIN_PT: 4, ARROW: 0, ROPE: 0, BAND_STAR: 2, LPET_ORB: 2, WATER_BOLT: 3, PICK_COPPER: 0, AXE_COPPER: 0, SWD_COPPER: 0, DART_TRAP: 1, BLACKHOLE: 9, MEGAHOLE: 9, HOUSE_KIT: 9 };
  Object.assign(p, fixe);
  for (const i of ['PYLON_FOREST', 'PYLON_DESERT', 'PYLON_SNOW', 'PYLON_OCEAN', 'PYLON_JUNGLE', 'PYLON_CAVERN', 'PYLON_MUSH']) p[i] = 1;
  const st = { FURNACE: 1, ANVIL: 0, ALCHEMY: 1, ALTAR: 2, TINKER: 3, HELLFORGE: 4, MYTHRIL: 5, ADAMFORGE: 5, MANIP: 8, AUTOHAMMER: 6 };
  for (let k = 0; k < 12; k++) for (const r of R) { const n = Math.max(st[r.s] || 0, ...r.i.map(([i]) => p[i] ?? 99)); if (n < 99 && !(r.o in fixe)) met(r.o, n); }
  return p;
})();
const suf = id => id.replace(/^[A-Z]+_/, '').replace(/^SHROOM_(HEAD|MASK|HELM)$/, 'SHROOM');
const setDe = id => { const m = id.match(/^(?:HELM|MAIL|GREAVES|LEGS|SHELL)_(.+)$/); return m && SETS.find(x => x[0].split(' ').includes(suf(id))); };
const PIOCHE = [[35, _('les blocs ordinaires, le cuivre, le fer, l’argent et l’or', 'ordinary blocks, copper, iron, silver and gold')], [45, _('la démonite', 'demonite')], [55, _('l’obsidienne', 'obsidian')], [65, _('la pierre infernale et les briques du Donjon', 'hellstone and Dungeon bricks')], [100, _('le cobalt', 'cobalt')], [110, _('le mythril', 'mythril')], [150, _('l’adamantite', 'adamantite')], [200, _('la chlorophylle', 'chlorophyte')], [210, _('les briques du Temple', 'Temple bricks')]];
function effet(id) { // toujours une phrase, même pour les objets simples
  if (EFFETS[id]) return md(EFFETS[id]); const d = I[id], t = d.t, p = d.p, n = (sert[id] || []).length;
  if (t === 'PICK') { const l = PIOCHE.filter(x => x[0] <= p); return T('Sert à miner. Puissance ', 'Used for mining. Power ') + p + T(' : casse jusqu’à ', ': breaks up to ') + tr(l[l.length - 1][1]) + '.'; }
  if (t === 'AXE') return T('Coupe les arbres et les cactus', 'Cuts trees and cacti') + (/HAXE/.test(id) ? T(', et casse les murs de fond', ', and breaks back walls') : '') + '.';
  if (t === 'HAMMER') return T('Casse les murs de fond, pour les récupérer.', 'Breaks back walls so you can take them.');
  if (t === 'SWORD') return `${T('Arme de mêlée :', 'Melee weapon:')} ${p} ${T('dégâts par coup.', 'damage per hit.')}`;
  if (t === 'BOW') return `${T('Arme à distance :', 'Ranged weapon:')} ${p} ${T('dégâts, plus ceux de la flèche. Garde des flèches dans ton sac.', 'damage, plus the arrow’s. Keep arrows in your bag.')}`;
  if (t === 'GUN') return `${T('Arme à feu :', 'Gun:')} ${p} ${T('dégâts, plus ceux de la balle. Garde des balles dans ton sac.', 'damage, plus the bullet’s. Keep bullets in your bag.')}`;
  if (t === 'AMMO') return T('Munition : s’utilise toute seule quand tu tires, et ajoute ', 'Ammo: used by itself when you shoot, and adds ') + p + T(' dégâts.', ' damage.');
  if (t === 'MAGIC') return `${T('Arme magique :', 'Magic weapon:')} ${p} ${T('dégâts', 'damage')}${d.m ? T(', ', ', ') + d.m + T(' de mana par tir', ' mana per shot') : ''}.`;
  if (t === 'BOOM') return `${T('Se lance et revient :', 'Throw it and it comes back:')} ${p} ${T('dégâts.', 'damage.')}`;
  if (t === 'SPEAR') return `${T('Frappe loin devant toi et traverse plusieurs ennemis :', 'Hits far in front of you and goes through several enemies:')} ${p} ${T('dégâts.', 'damage.')}`;
  if (['HEAD', 'BODY', 'LEGS'].includes(t)) return `${T('Se porte. Retire environ', 'Wear it. Removes about')} ${Math.max(1, Math.round(p / 2))} ${T(d.p > 3 ? 'dégâts à chaque coup reçu.' : 'dégât à chaque coup reçu.', 'damage from each hit you take.')}`;
  if (/^WALL_|_WALL$/.test(id)) return T('Mur de fond. Une maison en a besoin pour être valide.', 'Back wall. A house needs them to be valid.');
  if (/^DOOR/.test(id)) return T('Une porte de 3 blocs de haut. Elle s’ouvre toute seule pour toi et arrête les monstres.', 'A door 3 blocks high. It opens by itself for you and stops monsters.');
  if (/^TABLE/.test(id)) return T('Un meuble utile pour valider une maison, ou pour poser une bouteille d’alchimie.', 'Furniture that helps make a house valid, or holds an alchemy bottle.');
  if (/^CHAIR/.test(id)) return T('Un meuble obligatoire pour qu’une maison soit valide.', 'Furniture required for a house to be valid.');
  if (/^BENCH/.test(id)) return tr(EFF.BENCH);
  if (t === 'COIN') return T('La monnaie du jeu. 100 pièces en font une de la valeur au-dessus.', 'The game’s money. 100 coins make one of the next value.');
  if (t === 'BLOCK') return T('Se pose pour construire', 'Place it to build') + (n ? T(', et sert à fabriquer', ', and used to craft') + ` ${n} ${T(n > 1 ? 'objets' : 'objet', n > 1 ? 'items' : 'item')}` : '') + '.';
  if (n) return `${T('Matériau pour fabriquer', 'Material used to craft')} ${n} ${T(n > 1 ? 'objets' : 'objet', n > 1 ? 'items' : 'item')}.`;
  return esc(resume(id)) + '.';
}
const coffre = c => `<section class="pnj">${img(imgObjet(c.img), 'ic')}<div><h3>${esc(tr(c.n))}</h3><p>${c.nb ? T('Il y en a ', 'There are ') + c.nb + '. ' : ''}<a href="#biome-${c.b}">${esc(BIOMES.find(b => b.id === c.b).n)}</a>${c.cle ? T('. Il faut : ', '. You need: ') + obj(c.cle) : ''}</p><p><strong>${T('Toujours :', 'Always:')}</strong> ${c.tj.map(([i, q]) => obj(i) + (q === '1' ? '' : ' (' + qte(q) + ')')).join(', ')}</p>${c.un ? `<p><strong>${T('Un seul parmi :', 'One of:')}</strong> ${c.un.split(' ').map(i => obj(i)).join(', ')}</p>` : ''}${c.x ? `<p>${md(c.x)}</p>` : ''}</div></section>`;
const pages = {
  accueil() {
    const P = [['ocean', 62, 72], ['ether', 222, 292], ['neige', 610, 72], ['sacre', 610, 300], ['desert', 1100, 78], ['desert-souterrain', 1100, 184], ['iles', 1552, 38], ['foret', 1400, 74], ['cavernes', 1440, 292], ['champignons', 1662, 224], ['enfers', 1440, 362], ['corruption', 1945, 78], ['jungle', 2280, 72], ['jungle-souterraine', 2280, 192], ['donjon', 2640, 196]];
    const suiv = CLES.findIndex(c => !S.fait[c]), favs = Object.keys(S.fav), vus = S.vus.filter(h => !S.fav[h]).slice(0, 6);
    const gn = GUIDE.findIndex(g => !S.fait['g:' + g.id]), gc = GUIDE.some(g => S.fait['g:' + g.id]);
    return `<section class="heros"><img src="images/foret.webp" width="1920" height="780" alt=""><div><h1>${T('Le wiki de NumTerra', 'The NumTerra wiki')}</h1><p>${T('Un jeu d’aventure et de construction pour la calculatrice NumWorks. Creuse, fabrique, explore et bats des boss. Le jeu et le wiki sont en français et en anglais.', 'An adventure and building game for the NumWorks calculator. Dig, craft, explore and beat bosses. The game and the wiki are in English and French.')}</p><div class="acts"><a class="act plein" href="#guide${gc && gn > 0 ? '-' + GUIDE[gn].id : ''}">${gn < 0 ? T('Revoir le guide', 'Read the guide again') : gc ? T('Continuer le guide', 'Continue the guide') : T('Je débute, montre-moi', 'I am new, show me')}</a>${jouer()}</div><p class="epsilon">${T('La calculatrice doit avoir Epsilon 26 ou plus.', 'The calculator needs Epsilon 26 or later.')} <a href="https://www.numworks.com/support/handheld/update/">${T('La mettre à jour', 'Update it')}</a></p></div></section>
    <h2>${T('La bande-annonce', 'The trailer')}</h2><video class="annonce" controls playsinline preload="none" poster="video/trailer.jpg" width="1920" height="1080"><source src="video/trailer-en.mp4" type="video/mp4"></video><p class="note">${T('48 secondes, avec les textes en anglais. Le jeu se joue aussi en français.', '48 seconds. The game can be played in English and in French.')}</p>
    <h2>${T('Tu cherches quoi ?', 'What are you looking for?')}</h2>
    <div class="raccourcis">${([
      tuile('aide', imgObjet('POTION'), T('Je suis bloqué', 'I am stuck'), T('Ton problème, sa solution', 'Your problem, its solution')), tuile('progression', imgObjet('PICK_COPPER'), T('Quoi faire maintenant', 'What to do now'), T('Le chemin du début à la fin', 'The path from start to finish')), tuile('crafts', imgObjet('ANVIL'), T('Comment fabriquer un objet', 'How to craft an item'), Object.keys(ST).length + ' stations, ' + rec(R.length)), tuile('minage', imgObjet('GOLD_ORE'), T('Où trouver un minerai', 'Where to find an ore'), T('Profondeur et pioche requise', 'Depth and pickaxe needed')), tuile('boss', imgMob('EOC'), T('Comment battre un boss', 'How to beat a boss'), T('Appel, conseils, butin', 'Summoning, tips, loot')), tuile('maisons', imgObjet('DOOR'), T('Pourquoi ma maison est refusée', 'Why my house is refused'), T('La liste à cocher', 'The checklist')), tuile('guide-touches', imgObjet('STOPWATCH'), T('Les touches', 'The keys'), T('Le clavier expliqué', 'The keypad explained')), tuile('signaler', imgObjet('GLOWSTICK'), T('Bug ou idée', 'Bug or idea'), T('Signaler un bug ou demander un ajout', 'Report a bug or request a feature')), tuile('reperes', imgObjet('HEART'), T('C’est quoi, ce truc ?', 'What is this thing?'), T('Le décor en images', 'The scenery in pictures'))]).join('')}</div>
    <h2>${suiv < 0 ? T('Tu as tout terminé', 'You have finished everything') : T('Ta prochaine étape', 'Your next step')}</h2>${suiv < 0 ? `<p>${T('Toutes les étapes sont cochées.', 'Every step is ticked.')} <a href="#progression">${T('Revoir le parcours', 'Go over the path again')}</a></p>` : `<div class="etape"><h3>${ETAPES[suiv][0]}</h3><p>${md(ETAPES[suiv][1])}</p><div class="acts"><button class="act plein" data-fait="${suiv}">${T('C’est fait', 'Done')}</button><a class="act" href="#progression">${T('Voir tout le parcours', 'See the whole path')}</a></div></div>`}
    ${favs.length ? `<h2>${T('Tes favoris', 'Your favorites')}</h2>` + parLiens(favs) : ''}${vus.length ? `<h2>${T('Vus récemment', 'Recently viewed')}</h2>` + parLiens(vus) : ''}
    <h2>${T('Explorer le monde', 'Explore the world')}</h2><p class="intro">${T('Touche un lieu pour voir ses ressources et ses ennemis.', 'Tap a place to see its resources and enemies.')}</p><div class="coupe-nav"><button class="act" data-carte="-1">${T('Vers l’ouest', 'West')}</button><button class="act" data-carte="1">${T('Vers l’est', 'East')}</button></div><div class="coupe" tabindex="0" role="group" aria-label="${T('Carte du monde en coupe', 'Cross-section map of the world')}"><div><img src="images/carte.webp" width="2880" height="392" alt="${T('Carte complète d’un monde, du ciel aux Enfers', 'Full map of a world, from the sky to the Underworld')}">${P.map(([i, x, y]) => `<a href="#biome-${i}" style="left:${x}px;top:${y}px">${esc(BIOMES.find(b => b.id === i).n)}</a>`).join('')}</div></div><p class="note">${T('Un vrai monde du jeu, avant le mode difficile (graine 4242). Tu commences au milieu. Les côtés changent d’un monde à l’autre, et le Sacré n’apparaît qu’après le Mur de chair.', 'A real world from the game, before Hardmode (seed 4242). You start in the middle. The sides change from one world to the next, and the Hallow only appears after the Wall of Flesh.')}</p><p><a class="act" href="#biomes">${T('Voir les', 'See all')} ${BIOMES.length} biomes</a></p>`;
  },
  progression() { const n = CLES.filter(c => S.fait[c]).length, suiv = CLES.findIndex(c => !S.fait[c]);
    return fil([[0, T('Progression', 'Progress')]]) + `<h1>${T('Quoi faire, dans l’ordre', 'What to do, in order')}</h1><p class="intro">${T('Coche ce que tu as fini : l’accueil te montrera la suite.', 'Tick what you have finished: the home page will show you what comes next.')}</p><div class="jauge"><progress max="${ETAPES.length}" value="${n}" aria-label="${T('Étapes terminées', 'Steps finished')}"></progress><span>${n} ${T('sur', 'of')} ${ETAPES.length}</span></div><ol class="chemin">${ETAPES.map(([t, x], i) => `<li class="${S.fait[CLES[i]] ? 'ok' : i === suiv ? 'ici' : ''}"><label><input type="checkbox" data-fait="${i}"${S.fait[CLES[i]] ? ' checked' : ''}><h3>${t}</h3></label><p>${md(x)}</p></li>`).join('')}</ol>`; },
  'ma-liste'() {
    const l = Object.entries(S.liste), p = plan(l), reste = p.base.filter(([i]) => !S.eu[i]).length;
    if (!l.length) return fil([[0, T('Ma liste', 'My list')]]) + `<h1>${T('Ma liste', 'My list')}</h1><p class="intro">${T('Ajoute les objets que tu veux fabriquer. Le wiki additionne tout ce qu’il faut récolter et te donne l’ordre des crafts.', 'Add the items you want to craft. The wiki adds up everything you need to gather and tells you what to craft first.')}</p><p class="acts"><a class="act plein" href="#crafts">${T('Choisir un objet', 'Choose an item')}</a></p><h2>${T('Des idées pour commencer', 'Ideas to get started')}</h2>${grille(['PICK_IRON', 'BED', 'POT_HEAL', 'NIGHTS_EDGE'].map(i => tObj(i)))}`;
    return fil([[0, T('Ma liste', 'My list')]]) + `<h1>${T('Ma liste', 'My list')}</h1><div class="lignes">${l.map(([i, n]) => `<div class="ligne"><a href="#objet-${lien(i)}">${img(imgObjet(i))}<b>${esc(I[i].n)}</b></a>${pas(i, n, 'liste')}</div>`).join('')}</div><p class="acts"><button class="act" data-vider>${T('Vider la liste', 'Clear the list')}</button></p>
    <h2>${T('À récolter', 'To gather')}</h2><p class="compte">${reste ? reste + T(' sur ', ' of ') + p.base.length + T(' à trouver. Coche ce que tu as déjà.', ' left to find. Tick what you already have.') : T('Tu as tout. Il ne reste qu’à fabriquer.', 'You have everything. Time to craft.')}</p><div class="lignes">${p.base.map(([i, n]) => `<div class="ligne${S.eu[i] ? ' ok' : ''}"><label><input type="checkbox" data-eu="${i}"${S.eu[i] ? ' checked' : ''}>${img(imgObjet(i))}<span><b>${nb(n)} ${esc(I[i].n)}</b>${SOURCES[i] ? `<small>${md(SOURCES[i])}</small>` : ''}</span></label><a class="oeil" href="#objet-${lien(i)}">${T('Détails', 'Details')}</a></div>`).join('')}</div>
    ${p.etapes.length ? `<h2>${T('À fabriquer, dans cet ordre', 'To craft, in this order')}</h2><ol class="ordre">${p.etapes.map(([i, n, r]) => `<li>${obj(i, n)} <small>${esc(ST[r.s][0])}</small></li>`).join('')}</ol>` : ''}`; },
  objets: () => fil([[0, T('Objets', 'Items')]]) + `<h1>${T('Objets', 'Items')}</h1><div class="barre"><input class="champ" id="fo" type="search" placeholder="${T('Filtrer', 'Filter')}" aria-label="${T('Filtrer les objets', 'Filter the items')}" value="${esc(etat.qo || '')}"><label class="tri">${T('Trier', 'Sort')} <select id="tri">${[['jeu', T('Du plus faible au plus fort', 'Weakest first')], ['nom', T('Nom', 'Name')], ['fort', T('Du plus fort au plus faible', 'Strongest first')]].map(([v, n]) => `<option value="${v}"${etat.tri === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label><div class="filtres" role="group" aria-label="${T('Catégorie', 'Category')}">${CATS.map(c => `<button data-cat="${c[0]}" aria-pressed="${(etat.cat || 'tout') === c[0]}">${c[1]}</button>`).join('')}</div></div><div id="liste"></div>`,
  crafts: () => fil([[0, T('Crafts', 'Crafting')]]) + `<h1>${T('Crafts', 'Crafting')}</h1><div class="barre"><input class="champ" id="fr" type="search" placeholder="${T('Objet voulu ou ingrédient', 'Item or ingredient')}" aria-label="${T('Filtrer les recettes', 'Filter the recipes')}" value="${esc(etat.qr || '')}"><div class="filtres" role="group" aria-label="Station">${[['', T('Toutes', 'All')]].concat(Object.keys(ST).map(k => [k, ST[k][0]])).map(([k, n]) => `<button data-st="${k}" aria-pressed="${(etat.st || '') === k}">${k ? img(imgSt(k), 'mini') : ''}${n}</button>`).join('')}</div></div><div id="liste"></div>`,
  biomes: () => fil([[0, 'Biomes']]) + `<h1>Biomes</h1><p class="intro">${T('Du ciel aux Enfers.', 'From the sky to the Underworld.')}</p><div class="vues" style="margin-top:20px">${BIOMES.map(vb).join('')}</div>`,
  ennemis() { const l = DATA.best.filter(b => MOBS[b.id]), g = (t, f) => `<h2>${t}</h2>` + grille(l.filter(f).sort((a, b) => a.hp - b.hp).map(b => tMob(b.id))); return fil([[0, T('Ennemis', 'Enemies')]]) + `<h1>${T('Ennemis', 'Enemies')}</h1><p class="intro">${T('Classés selon le moment où tu les croises, puis du plus fragile au plus résistant.', 'Sorted by when you meet them, then from the weakest to the toughest.')}</p>` + [[0, 2, T('Au début : surface, grottes et Corruption', 'Early on: surface, caves and Corruption')], [3, 4, T('Donjon, jungle et Enfers', 'Dungeon, jungle and Underworld')], [5, 6, T('En mode difficile', 'In Hardmode')], [7, 8, T('Après Plantera', 'After Plantera')]].map(([a, z, t]) => g(t, b => palMob(b.id) >= a && palMob(b.id) <= z)).join('') + `<h2>${T('Voir aussi', 'See also')}</h2>` + grille([mt('apparitions'), mt('bestiaire'), tuile('boss', imgMob('EOC'), T('Boss', 'Bosses'), BOSS.length + T(' combats', ' fights'))]); },
  boss: () => fil([[0, T('Boss', 'Bosses')]]) + `<h1>${T('Boss', 'Bosses')}</h1><p class="intro">${T('Dans un ordre conseillé.', 'In a suggested order.')}</p>${[0, 1].map(d => `<h2>${d ? T('En mode difficile', 'In Hardmode') : T('Avant le mode difficile', 'Before Hardmode')}</h2><div class="vues">${BOSS.filter(b => b.e > 4 == !!d).map(b => `<a class="vuec" href="#boss-${b.id}">${scene(b)}<span><b>${esc(b.n)}</b><small>${b.id === 'pillars' ? '4 × 20' + T('\u202f', ',') + '000' : b.id === 'worm' ? nb(4800) : b.m.map(m => nb(B[m].hp)).join(' + ')} ${T('PV', 'HP')}. ${esc(b.ou)}</small>${pal(b.e)}</span></a>`).join('')}</div>`).join('')}<h2>${T('Voir aussi', 'See also')}</h2>${grille([mt('boss-regles'), mt('mode-difficile')])}`,
  mecaniques: () => fil([[0, T('Mécaniques', 'Mechanics')]]) + `<h1>${T('Mécaniques', 'Mechanics')}</h1><p class="intro">${T('Toutes les règles du jeu, avec les valeurs exactes du code.', 'Every rule of the game, with the exact values from the code.')}</p>${[...new Set(MECA.map(m => m.g))].map(g => `<h2>${g}</h2>${grille(MECA.filter(m => m.g === g).map(m => mt(m.id)))}`).join('')}`,
};
const mt = id => { const m = MECA.find(m => m.id === id); return tuile(id, imgMeca(m), m.n, m.r); };
const vb = b => `<a class="vuec" href="#biome-${b.id}"><img src="${vue(b.art)}" alt=""><span><b>${esc(b.n)}</b><small>${esc(b.lieu)}</small>${pal(b.e)}</span></a>`;
const carnet = (i, l) => `<aside class="carnet">${i ? `<img src="${i}" alt="">` : ''}<dl>${l.filter(Boolean).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></aside>`;
const suite = (a, i, h, n) => `<nav class="suite" aria-label="${T('Page voisine', 'Neighboring page')}">${i > 0 ? `<a href="#${h(a[i - 1])}">${T('Précédent :', 'Previous:')} ${esc(n(a[i - 1]))}</a>` : '<span></span>'}${i < a.length - 1 ? `<a href="#${h(a[i + 1])}">${T('Suivant :', 'Next:')} ${esc(n(a[i + 1]))}</a>` : ''}</nav>`;

function pageObjet(id) {
  const d = I[id], c = catDe(d.t), f = fabrique[id] || [], ventes = Object.entries(DATA.shops).flatMap(([k, l]) => l.filter(x => x[0] === id).map(x => [k, x[1], x[2]]));
  const sh = DATA.shimmer.filter(s => s[0] === id), sde = DATA.shimmer.filter(s => s[1] === id), ou = BIOMES.filter(b => b.res.includes(id));
  let h = fil([['objets', T('Objets', 'Items')], ['objets-' + c[0], c[1]], [0, d.n]]) + entete('objet-' + lien(id), imgObjet(id), d.n, effet(id) + ' ' + pal(PAL[id] ?? 9), f.length ? btnListe(id) : '') + `<div class="fiche"><div>`;
  if (f.length) { h += `<h2 style="margin-top:0">${T('Fabrication', 'Crafting')}</h2>${f.map(recette).join('')}`; if (f[0].i.some(([i]) => fabrique[i])) h += `<div class="calcul"><div class="ligne"><b>${T('Quantité voulue', 'Amount wanted')}</b>${pas(id, f[0].q, 'calcul')}</div><div id="besoins">${besoins(id, f[0].q)}</div></div>`; }
  const o = [];
  const se = setDe(id); if (se) h += `<h2${f.length ? '' : ' style="margin-top:0"'}>${T('L’armure complète', 'The full armor')}</h2><p>${T('Avec les trois pièces :', 'With all three pieces:')} ${md(se[2])}.</p>${grille(Object.keys(I).filter(i => setDe(i) && suf(i) === suf(id)).map(i => tObj(i)))}`;
  if (SOURCES[id]) o.push(md(SOURCES[id]));
  for (const c of COFFRES) if (c.tj.some(x => x[0] === id) || (c.un || '').split(' ').includes(id)) o.push(`<a href="#coffres">${esc(tr(c.n))}</a>`);
  for (const [r, n, q] of donne[id] || []) o.push(`<a href="#${r}">${esc(n)}</a>${T(' :', ':')} ${esc(q)}`);
  for (const [k, q, p] of ventes) o.push(`${T('Vendu ici :', 'Sold by:')} <a href="#habitants">${VEND[k]}</a>${T(' :', ':')} ${prix(p)}${q > 1 ? T(' les ', ' for ') + q : ''}`);
  for (const [a] of sde) o.push(`${obj(a)} ${T('plongé dans le', 'dropped into the')} <a href="#shimmer">Shimmer</a>`);
  if (ou.length) o.push(T('Biome : ', 'Biome: ') + ou.map(b => `<a href="#biome-${b.id}">${b.n}</a>`).join(', '));
  if (CREATIF.includes(id)) o.push(`${T('Seulement dans le', 'Only in the')} <a href="#pouvoirs">${T('menu créatif', 'creative menu')}</a>`);
  if (o.length) h += `<h2${f.length ? '' : ' style="margin-top:0"'}>${T('Où le trouver', 'Where to find it')}</h2><ul>${o.map(x => `<li>${x}</li>`).join('')}</ul>`;
  if (sert[id]) h += `<h2>${T('Sert à fabriquer', 'Used to craft')}</h2>${grille(sert[id].map(r => tObj(r.o, `${r.i.find(x => x[0] === id)[1]} ${T('pour', 'for')} ${r.q}, ${ST[r.s][0]}`)))}`;
  const st = Object.keys(ST).find(k => ST[k][2] === id); if (st) h += `<h2>${T('Station de craft', 'Crafting station')}</h2><p><a href="#station-${st.toLowerCase()}">${T('Voir ses recettes', 'See its recipes')} (${R.filter(r => r.s === st).length})</a></p>`;
  if (sh.length) h += `<h2>${T('Dans le Shimmer', 'In the Shimmer')}</h2><p>${T('Devient', 'Becomes')} ${obj(sh[0][1])}.</p>`; else if (f.length) h += `<h2>${T('Dans le Shimmer', 'In the Shimmer')}</h2><p>${T('Se démonte et rend ses ingrédients.', 'Comes apart and gives back its ingredients.')}</p>`;
  const arme = ARMES.includes(d.t);
  h += `</div>${carnet('', [['Type', TYPES[d.t]], PAL[id] < 9 && [T('Dès', 'From'), PALIERS()[PAL[id]]], arme && [T('Dégâts', 'Damage'), d.p], d.t === 'AMMO' && [T('Dégâts', 'Damage'), '+' + d.p], ['PICK', 'AXE', 'HAMMER'].includes(d.t) && [T('Puissance', 'Power'), d.p], (['HEAD', 'BODY', 'LEGS'].includes(d.t) || d.t === 'ACC' && d.p) && [T('Défense', 'Defense'), d.p], d.u && [T('Temps par coup', 'Time per hit'), (d.u / 60).toFixed(2).replace('.', T(',', '.')) + ' s'], d.m && [T('Coût en mana', 'Mana cost'), d.m], d.v !== undefined && [T('Vente', 'Sells for'), prix(d.v)]])}</div>`;
  return [h, d.n];
}
function pageBiome(b) {
  const i = BIOMES.indexOf(b), n = x => x.n, k = COFFRES.filter(c => c.b === b.id), g = b.mobs.filter(m => !DURS.includes(m)), du = b.mobs.filter(m => DURS.includes(m));
  return [fil([['biomes', 'Biomes'], [0, b.n]]) + `<img class="banniere" src="${vue(b.art)}" alt="">${entete('biome-' + b.id, '', b.n, esc(b.lieu) + '. ' + pal(b.e))}${b.t.map(t => `<p>${md(t)}</p>`).join('')}<aside class="astuce"><h3>${T('Avant d’y aller', 'Before you go')}</h3><p>${md(b.pret)}</p></aside><h2>${T('À récolter', 'To gather')}</h2>${grille(b.res.map(r => tObj(r)))}<h2>${T('Ennemis', 'Enemies')}</h2>${b.mobs.length ? grille(g.map(tMob)) : `<p>${T('Aucun ennemi.', 'No enemies.')}</p>`}${du.length ? `${g.length ? `<h3 style="margin:20px 0 10px">${T('Plus tard, en mode difficile', 'Later, in Hardmode')}</h3>` : ''}${grille(du.map(tMob))}` : ''}${k.length ? `<h2>${T('Coffres', 'Chests')}</h2>${k.map(coffre).join('')}` : ''}${suite(BIOMES, i, x => 'biome-' + x.id, n)}`, b.n];
}
const butin = l => l.length ? table([T('Objet', 'Item'), T('Quantité ou chance', 'Quantity or chance')], l.map(([i, q]) => [`[[${i}]]`, q])) : `<p>${T('Aucun objet.', 'No item.')}</p>`;
function pageEnnemi(id) {
  const b = B[id], m = MOBS[id], ou = BIOMES.filter(x => x.mobs.includes(id));
  return [fil([['ennemis', T('Ennemis', 'Enemies')], [0, b.n]]) + entete('ennemi-' + lien(id), imgMob(id), b.n, md(m.t)) + `<div class="fiche"><div>${m.tip ? `<aside class="astuce" style="margin-top:0"><h3>${T('Comment le battre', 'How to beat it')}</h3><p>${md(m.tip)}</p></aside>` : ''}<h2${m.tip ? '' : ' style="margin-top:0"'}>${T('Butin', 'Loot')}</h2>${butin(m.drop)}${b.c ? `<p>${T('Pièces : environ', 'Coins: about')} ${prix(b.c)}.</p>` : ''}${ou.length ? `<h2>${T('Où le croiser', 'Where to meet it')}</h2><div class="vues">${ou.map(vb).join('')}</div>` : ''}</div>${carnet('', [[T('Vie', 'Health'), nb(b.hp) + T(' PV', ' HP')], [T('Dégâts', 'Damage'), b.d], [T('Dès', 'From'), PALIERS()[palMob(id)]], b.h && [T('Bestiaire du jeu', 'In-game bestiary'), T('absent', 'not listed')]])}</div>`, b.n];
}
function pageBoss(b) {
  const PV = { ML_CORE: 145000, WORM: 4800 };
  return [fil([['boss', T('Boss', 'Bosses')], [0, b.n]]) + `${scene(b, 1)}${entete('boss-' + b.id, '', b.n, esc(b.ou) + '. ' + pal(b.e))}<div class="fiche"><div><h2 style="margin-top:0">${T('Es-tu prêt ?', 'Are you ready?')}</h2><ul class="pretl">${b.pret.map(x => `<li>${md(x)}</li>`).join('')}</ul><h2>${T('L’appeler', 'Summoning it')}</h2><p>${esc(b.ou)}.</p>${b.inv ? (fabrique[b.inv] ? fabrique[b.inv].map(recette).join('') : `<p>${T('Avec :', 'With:')} ${obj(b.inv)}</p>`) : ''}<h2>${T('Ses attaques', 'Its attacks')}</h2>${b.ph.map(([a, c]) => `<h3>${tr(a)}</h3><p>${md(c)}</p>`).join('')}<aside class="astuce"><h3>${T('La bonne méthode', 'What works')}</h3><p>${md(b.tip)}</p></aside><h2>${T('Butin', 'Loot')}</h2>${butin(b.drop)}${B[b.m[0]].c ? `<p>${T('Pièces :', 'Coins:')} ${prix(B[b.m[0]].c)}${b.m.length > 1 ? T(' chacun', ' each') : ''}.</p>` : ''}${b.apres ? `<h2>${T('Et après ?', 'What next?')}</h2><p>${md(b.apres)}</p>` : ''}</div>${carnet(imgMob(b.m[0]), [...b.m.flatMap(m => [[b.m.length > 1 ? esc(B[m].n) : T('Vie', 'Health'), nb(PV[m] || B[m].hp) + T(' PV', ' HP')]]), b.id !== 'moon-lord' && b.id !== 'pillars' && [T('Dégâts au contact', 'Contact damage'), B[b.m[0]].d], b.inv && [T('Objet d’appel', 'Summoning item'), obj(b.inv)]])}</div>${suite(BOSS, BOSS.indexOf(b), x => 'boss-' + x.id, NOMB)}`, b.n];
}
const pageStation = k => [fil([['crafts', T('Crafts', 'Crafting')], [0, ST[k][0]]]) + `<div class="titre">${img(imgSt(k), '')}<h1>${esc(ST[k][0])}</h1></div><p>${md(ST[k][3])}</p>${ST[k][2] && k !== 'ALCHEMY' ? `<p>${T('Page de l’objet :', 'Item page:')} ${obj(ST[k][2])}</p>` : ''}<h2>${rec(R.filter(r => r.s === k).length)}</h2>${R.filter(r => r.s === k).map(recette).join('')}`, ST[k][0]];

const AUTO = {
  touches: () => table([T('Touche', 'Key'), 'Action'], TOUCHES),
  outils: () => ['PICK', 'AXE', 'HAMMER'].map(t => `<h2>${T({ PICK: 'Pioches', AXE: 'Haches', HAMMER: 'Marteaux' }, { PICK: 'Pickaxes', AXE: 'Axes', HAMMER: 'Hammers' })[t]}</h2>` + grille(Object.keys(I).filter(i => I[i].t === t).sort((a, b) => I[a].p - I[b].p).map(i => tObj(i, T('Puissance ', 'Power ') + I[i].p)))).join(''),
  armures: () => { const g = {}; for (const i in I) if (['HEAD', 'BODY', 'LEGS'].includes(I[i].t)) { const k = i.replace(/^[A-Z]+_/, ''); (g[k] ||= {})[I[i].t] = i; } const l = Object.values(g).filter(x => x.HEAD && x.BODY && x.LEGS).map(x => [x.HEAD, x.BODY, x.LEGS]).sort((a, b) => a.reduce((s, i) => s + I[i].p, 0) - b.reduce((s, i) => s + I[i].p, 0)); return `<h2>${T('Armures comparées', 'Armor compared')}</h2>` + table(T(['Casque', 'Plastron', 'Jambières', 'Défense totale, sans bonus'], ['Helmet', 'Chestplate', 'Leggings', 'Total defense, without bonus']), l.map(a => [...a.map(i => `[[${i}]]`), a.reduce((s, i) => s + I[i].p, 0)])); },
  pnj: () => PNJ.map(p => `<section class="pnj">${img(tex(p.im), 'portrait')}<div><h3>${esc(p.n)}</h3><p><strong>${T('Pour l’avoir :', 'To get them:')}</strong> ${md(p.q)}<br>${md(p.r)}</p>${p.s ? `<details><summary>${T('Voir sa boutique', 'See the shop')}</summary>${boutique(p.s)}</details>` : ''}</div></section>`).join(''),
  coffres: () => COFFRES.map(coffre).join(''),
  sets: () => table([T('Armure', 'Armor'), 'Bonus'], SETS.map(x => [tr(x[1]).replace(/^./, c => c.toUpperCase()), x[2]])),
  boutiques: () => Object.keys(VEND).map(k => `<h2>${VEND[k]}</h2>${boutique(k)}`).join(''),
  prefixes: () => table(T(['Préfixe', 'Effets', 'Valeur'], ['Prefix', 'Effects', 'Value']), DATA.prefixes.map(([n, a, v, c, m, d, mp, val, e]) => [T(n, e), [[a, T('% de dégâts', '% damage')], [v, T('% de vitesse', '% speed')], [c, T('% de critique', '% critical chance')], [m, T('% de coût en mana', '% mana cost')], [d, T(' de défense', ' defense')], [mp, T(' de mana', ' mana')]].filter(x => x[0]).map(([x, t]) => (x > 0 ? '+' : '−') + Math.abs(x) + t.replace('%', T(' %', '%'))).join(', '), val + T(' %', '%')])),
  shimmer: () => table(T(['Tu plonges', 'Tu obtiens'], ['You drop in', 'You get']), DATA.shimmer.map(([a, b]) => [`[[${a}]]`, `[[${b}]]`])),
  creatif: () => grille(CREATIF.map(i => tObj(i))),
  boss: () => `<h2>${T('Tous les boss', 'All bosses')}</h2>` + grille(BOSS.map(b => tuile('boss-' + b.id, imgMob(b.m[0]), b.n, b.ou))),
};
const boutique = k => table(T(['Article', 'Quantité', 'Prix'], ['Item', 'Quantity', 'Price']), DATA.shops[k].map(([i, q, p]) => [`[[${i}]]`, q, `<span class="px">${prix(p)}</span>`]));
function pageMeca(m) {
const brutH = blocs(m.b); let k = 0; const titres = [];
  const bl = brutH.replace(/<h2>(.*?)<\/h2>/g, (_, t) => { titres.push(t); return `<h2 id="s${k++}" tabindex="-1">${t}</h2>`; }), saut = titres.length > 2 ? `<div class="sauts" role="group" aria-label="${T('Aller à une partie de la page', 'Jump to a part of the page')}">${titres.map((t, i) => `<button data-saut="s${i}">${t}</button>`).join('')}</div>` : '';
  return [fil([['mecaniques', T('Mécaniques', 'Mechanics')], [0, m.n]]) + `${entete(m.id, imgMeca(m), m.n, esc(m.r) + '.')}${saut}${bl}${suite(MECA, MECA.indexOf(m), x => x.id, x => x.n)}`, m.n];
}

// Guide du débutant
const JEU = '../jouer/index.html';
const jouer = () => `<a class="act" href="${JEU}" target="_blank" rel="noopener">${T('Jouer dans le navigateur', 'Play in the browser')}</a> <a class="act" href="../terraria.nwa" download>${T('Télécharger pour la calculatrice', 'Download for the calculator')}</a>`;
// Captures du jeu, toujours aux bonnes proportions. c = [x, y, largeur, hauteur] dans l’écran de 320 × 240
const cadre = (n, c) => { const [x, y, w, h] = c || [0, 0, 320, 240], p = v => +v.toFixed(3) + '%'; return `<span class="cadre${w < 120 ? ' gros' : ''}" style="aspect-ratio:${w}/${h}"><img src="images/${L}/${n}.webp" alt="" loading="lazy" style="width:${p(32000 / w)};left:${p(-x * 100 / w)};top:${p(-y * 100 / h)}"></span>`; };
const repere = d => `<a class="rep" href="#repere-${d[1]}"><img src="images/r-${d[1]}.webp" alt="" loading="lazy"><b>${esc(tr(d[2]))}</b></a>`;
function blocs(l) {
  let n = 0;
  return l.map(b => {
    if (!Array.isArray(b)) return `<p>${md(b)}</p>`;
    const [k, a, c, d, e] = b;
    if (k === 'h') return `<h2>${tr(a)}</h2>`;
    if (k === 'l') return `<ul>${a.map(x => `<li>${md(x)}</li>`).join('')}</ul>`;
    if (k === 'n') return `<ol class="num">${a.map(x => `<li><span>${md(x)}</span></li>`).join('')}</ol>`;
    if (k === 't') return table(a, c);
    if (k === 'a') return `<aside class="astuce"><h3>${tr(a)}</h3><p>${md(c)}</p></aside>`;
    if (k === 'e') return `<section class="pas-img"><button class="ecran" data-loupe="${a}" aria-label="${T('Agrandir l’image :', 'Enlarge the picture:')} ${esc(tr(d))}">${cadre(a, c)}</button><div><h3>${tr(d)}</h3><p>${md(e)}</p></div></section>`;
    if (k === 'o') return `<div style="margin:14px 0 16px">${grille(parDegats(a).map(i => tObj(i)))}</div>`;
    if (k === 'r') return `<div class="reps">${a.map(i => repere(REPERES.find(x => x[1] === i))).join('')}</div>`;
    if (k === 'g') return grille(a.map(([h, i, t, s]) => tuile(h, imgObjet(i), tr(t), tr(s))));
    if (k === 'auto') return AUTO[a]();
    if (k === 'j') return `<p class="acts">${jouer()}</p>`;
    return { clavier, ecran: hud, plan: planMaison, msg: () => table([T('Le jeu dit', 'The game says'), T('Ce qu’il faut faire', 'What to do')], MESSAGES.map(([m, s]) => [`<span class="dit">${esc(tr(m))}</span>`, s])) }[k]();
  }).join('');
}
const infoTouche = k => { const t = TOUCHES_CALC[k], d = t.d ? CHIFFRE : t; return `<div class="cl-t"><kbd class="tch long">${t.s}</kbd><b>${esc(d.n ? tr(d.n) : t.s)}</b></div>` + (d.j ? `<p>${md(d.j)}</p>${d.m ? `<p><strong>${T('Dans le sac et les menus :', 'In the bag and menus:')}</strong> ${md(d.m)}</p>` : ''}${t.pc ? `<p class="note">${T('Sur ordinateur : touche', 'On a computer:')} ${esc(tr(t.pc))}${L === 'en' ? ' key' : ''}.</p>` : ''}` : `<p>${T('Cette touche ne sert pas en jeu.', 'This key is not used in the game.')}</p>`); };
const toucheClav = k => { const t = TOUCHES_CALC[k], u = t.j || t.d; return `<button class="k${u ? ' utile' : ''}${t.d ? ' chiffre' : ''}" data-tch="${k}" aria-pressed="${k === 'ok'}" aria-label="${esc(tr(t.n) || t.s)}${t.c ? ' : ' + esc(tr(t.c)) : ''}"><span>${t.s}</span>${t.c ? `<small>${tr(t.c)}</small>` : ''}</button>`; };
const clavier = () => `<div class="clav-zone"><div class="cl-info" role="status">${infoTouche('ok')}</div><div class="clav"><div class="cl-haut"><div class="cl-pad">${['haut', 'gauche', 'droite', 'bas'].map(toucheClav).join('')}</div><div class="cl-mil">${['maison', 'marche'].map(toucheClav).join('')}</div><div class="cl-ok">${['ok', 'back'].map(toucheClav).join('')}</div></div>${CLAVIER.map(l => `<div class="cl-r" style="--n:${l.length}">${l.map(toucheClav).join('')}</div>`).join('')}</div></div>`;
const infoHud = i => `<h3>${i + 1}. ${tr(HUD[i][2])}</h3><p>${md(HUD[i][3])}</p>`;
const hud = () => `<div class="hud"><div class="hud-img">${cadre('debut')}${HUD.map((h, i) => `<button data-hud="${i}" aria-pressed="${!i}" aria-label="${i + 1} : ${esc(tr(h[2]))}" style="left:${(h[0] / 3.2).toFixed(2)}%;top:${(h[1] / 2.4).toFixed(2)}%"><span>${i + 1}</span></button>`).join('')}</div><div class="hud-info"><div role="status" id="hud-t">${infoHud(0)}</div><div class="acts"><button class="act" data-hudpas="-1">${T('Précédent', 'Previous')}</button><button class="act plein" data-hudpas="1">${T('Suivant', 'Next')}</button></div></div></div>`;
const planMaison = () => { const N = { B: ['WOOD', T('Bloc de bois', 'Wood block')], P: ['DOOR', T('Porte (3 cases de haut)', 'Door (3 tiles high)')], M: ['WOOD_WALL', T('Mur de fond', 'Back wall')], T: ['TORCH', T('Torche', 'Torch')], E: ['BENCH', T('Établi (2 cases)', 'Work bench (2 tiles)')], C: ['CHAIR', T('Chaise', 'Chair')] }; return `<div class="plan" role="img" aria-label="${T('Plan : un cadre de bois de 10 sur 6, une porte de chaque côté, un mur de fond partout à l’intérieur, un établi, une chaise et une torche', 'Plan: a 10 by 6 wooden frame, a door on each side, a back wall everywhere inside, a work bench, a chair and a torch')}">${PLAN.map((l, y) => [...l].map((c, x) => `<i class="pl-${c}">${'TC'.includes(c) || c === 'E' && l[x - 1] !== 'E' ? img(imgObjet(N[c][0]), '') : ''}</i>`).join('')).join('')}</div><ul class="legende">${Object.entries(N).map(([c, [i, n]]) => `<li><i class="pl-${c}">${'TCE'.includes(c) ? img(imgObjet(i), '') : ''}</i>${n}</li>`).join('')}</ul>`; };
function pageGuide(g) {
  const i = GUIDE.indexOf(g), av = GUIDE[i - 1], ap = GUIDE[i + 1];
  return [fil([['guide', T('Guide du débutant', 'Beginner’s guide')], [0, tr(g.n)]]) + `<div class="guide"><div class="jauge chap"><span>${T('Chapitre', 'Chapter')} ${i + 1} ${T('sur', 'of')} ${GUIDE.length}</span><progress max="${GUIDE.length}" value="${i + 1}" aria-hidden="true"></progress></div><h1>${tr(g.n)}</h1><p class="intro">${md(g.r)}</p>${blocs(g.b)}<div class="fin"><button class="act plein" data-lu="${g.id}">${ap ? `<span><small>${T('J’ai compris. Chapitre suivant', 'Got it. Next chapter')}</small>${tr(ap.n)}</span>` : `<span><small>${T('Guide terminé', 'Guide finished')}</small>${T('Voir la suite de l’aventure', 'See the rest of the adventure')}</span>`}</button><p>${av ? `<a href="#guide-${av.id}">${T('Revenir à', 'Back to')} « ${tr(av.n)} »</a>` : `<a href="#guide">${T('Tous les chapitres', 'All chapters')}</a>`} <a href="#aide">${T('Je suis bloqué', 'I am stuck')}</a></p></div></div>`, tr(g.n)];
}
pages.guide = () => { const lus = GUIDE.filter(g => S.fait['g:' + g.id]).length, k = GUIDE.findIndex(g => !S.fait['g:' + g.id]);
  return fil([[0, T('Guide du débutant', 'Beginner’s guide')]]) + `<h1>${T('Guide du débutant', 'Beginner’s guide')}</h1><p class="intro">${T('Tu n’as jamais joué ? Suis ces 12 petits chapitres dans l’ordre. Chacun se lit en une ou deux minutes.', 'Never played before? Follow these 12 short chapters in order. Each one takes a minute or two to read.')}</p>
  <div class="acts"><a class="act plein" href="#guide-${GUIDE[Math.max(0, k)].id}">${k < 0 ? T('Relire depuis le début', 'Read again from the start') : k ? T('Continuer au chapitre ', 'Continue at chapter ') + (k + 1) : T('Commencer', 'Start')}</a>${jouer()}</div>
  ${lus ? `<div class="jauge"><progress max="${GUIDE.length}" value="${lus}" aria-label="${T('Chapitres lus', 'Chapters read')}"></progress><span>${lus} ${T('sur', 'of')} ${GUIDE.length} ${T(lus > 1 ? 'lus' : 'lu', 'read')}</span></div>` : ''}
  <ol class="chapitres">${GUIDE.map((g, i) => `<li><a href="#guide-${g.id}"${S.fait['g:' + g.id] ? ' class="lu"' : ''}>${cadre(g.im, g.c)}<span><small>${T('Chapitre', 'Chapter')} ${i + 1}${S.fait['g:' + g.id] ? T(', lu', ', read') : ''}</small><b>${tr(g.n)}</b><span>${md(g.r)}</span></span></a></li>`).join('')}</ol>`; };
const motsDe = x => plat(JSON.stringify(x));
pages.aide = ici => { const q = plat(etat.qa || '').trim().split(' '), l = AIDE.filter(a => ici || q.every(m => motsDe(a).includes(m)));
  return fil([[0, T('Je suis bloqué', 'I am stuck')]]) + `<h1>${T('Je suis bloqué', 'I am stuck')}</h1><p class="intro">${T('Choisis ton problème, la solution s’ouvre juste en dessous.', 'Choose your problem, the solution opens right below.')}</p><input class="champ" id="fa" type="search" placeholder="${T('Écris ton problème : torche, maison, mort…', 'Type your problem: torch, house, death…')}" aria-label="${T('Filtrer les problèmes', 'Filter the problems')}" value="${ici ? '' : esc(etat.qa || '')}"><div id="faq">${faq(l, ici)}</div>`; };
const faq = (l, ici) => l.length ? Object.entries(GAIDE).map(([g, n]) => { const m = l.filter(a => a[0] === g); return m.length ? `<h2>${tr(n)}</h2><div class="faq">${m.map(a => `<details${a[1] === ici ? ' open data-ici' : ''}><summary>${tr(a[2])}</summary><div>${blocs(a[3])}</div></details>`).join('')}</div>` : ''; }).join('') : `<p style="margin-top:20px">${T('Rien ici. Essaie un mot plus simple, ou la recherche en haut de la page.', 'Nothing here. Try a simpler word, or the search at the top of the page.')}</p>`;
pages.glossaire = ici => fil([[0, T('Petit dico', 'Glossary')]]) + `<h1>${T('Petit dico', 'Glossary')}</h1><p class="intro">${T('Les mots du jeu, expliqués simplement.', 'The words of the game, simply explained.')}</p><dl class="dico">${[...DICO].sort((a, b) => tr(a[1]).localeCompare(tr(b[1]), L)).map(d => `<div${d[0] === ici ? ' data-ici' : ''}><dt>${tr(d[1])}</dt><dd>${md(d[2])}</dd></div>`).join('')}</dl>`;
pages.reperes = ici => fil([[0, T('Repères en images', 'Picture guide')]]) + `<h1>${T('C’est quoi, ce truc ?', 'What is this thing?')}</h1><p class="intro">${T('Les choses importantes du décor, telles qu’on les voit dans le jeu.', 'The important things in the scenery, as you see them in the game.')}</p>${Object.entries(GREP).map(([g, n]) => `<h2>${tr(n)}</h2><div class="grands-reps">${REPERES.filter(d => d[0] === g).map(d => `<figure${d[1] === ici ? ' data-ici' : ''}><img src="images/r-${d[1]}.webp" alt="" loading="lazy"><figcaption><b>${tr(d[2])}</b>${tr(d[3]) ? `<span>${md(d[3])}</span>` : ''}</figcaption></figure>`).join('')}</div>`).join('')}`;

function listes(r) {
  const Z = $('#liste'); if (!Z) return;
  if (r === 'objets') {
    const c = CATS.find(c => c[0] === (etat.cat || 'tout')), q = plat(etat.qo || '').trim();
    let ids = Object.keys(I).filter(i => (!c[2] || c[2].split(' ').includes(I[i].t)) && q.split(' ').every(m => plat(I[i].n + ' ' + TYPES[I[i].t]).includes(m)));
    const force = i => stat(i) ? I[i].p : -1;
    ids = parDegats(ids);
    if (etat.tri === 'nom') ids.sort((a, b) => I[a].n.localeCompare(I[b].n, L)); if (etat.tri === 'fort') ids.sort((a, b) => force(b) - force(a));
    Z.innerHTML = `<p class="compte" role="status">${ids.length} ${T('objet', 'item')}${ids.length === 1 || L === 'fr' && !ids.length ? '' : 's'}</p>` + (ids.length ? grille(ids.map(i => tObj(i))) : `<p>${T('Aucun objet ici.', 'No item here.')} <button class="act" data-cat="tout">${T('Chercher dans tous les objets', 'Search all items')}</button></p>`);
  } else if (r === 'crafts') {
    const q = plat(etat.qr || '').trim(); let l = R.filter(r => (!etat.st || r.s === etat.st) && q.split(' ').every(m => plat([r.o, ...r.i.map(x => x[0])].map(i => I[i].n).join(' ')).includes(m)));
    l = parDegats(l, r => r.o);
    if (q) l.sort((a, b) => plat(I[b.o].n).includes(q) - plat(I[a.o].n).includes(q));
    Z.innerHTML = (etat.st ? `<p class="note">${md(ST[etat.st][3])}</p>` : '') + `<p class="compte" role="status">${rec(l.length)}</p>` + (l.length ? l.map(recette).join('') : `<p>${T('Aucune recette. Essaie une autre station ou un mot plus court.', 'No recipe. Try another station or a shorter word.')}</p>`);
  }
}
const lienRub = ([h, n, f]) => `<a href="#${h}">${img(f)}<span>${n}</span></a>`;
$('#loupe').addEventListener('click', e => { if (!e.target.closest('img')) $('#loupe').close(); });
$('#tiroir').addEventListener('click', e => { if (e.target === $('#tiroir') || e.target.closest('a, button')) $('#tiroir').close(); });
$('#onglets').addEventListener('click', e => { const a = e.target.closest('a[aria-current]'); if (a && a.getAttribute('href') === location.hash) scrollTo(0, 0); });

// Signaler un bug ou demander un ajout : le formulaire prépare un message sur GitHub, où le joueur l'envoie lui-même
const DEPOT = 'https://github.com/StardewSuperordi/NumTerra/issues';
const SIG = etat.sig = { type: 'bug', titre: '', texte: '', ou: '', eps: '' };
const sigBug = () => SIG.type === 'bug';
const sigLien = () => {
  const corps = sigBug() ? `**What happens**\n${SIG.texte.trim()}\n\n**Played on:** ${SIG.ou || 'not given'}\n**Epsilon version:** ${SIG.eps.trim() || 'not given'}\n` : `**The idea**\n${SIG.texte.trim()}\n`;
  return DEPOT + '/new?title=' + encodeURIComponent((sigBug() ? '[Bug] ' : '[Idea] ') + SIG.titre.trim()) + '&body=' + encodeURIComponent(corps);
};
pages.signaler = () => {
  const b = sigBug(), ch = (id, n, c) => `<label for="sig-${id}">${n}</label>${c}`;
  return `<h1>${T('Signaler un bug ou demander un ajout', 'Report a bug or request a feature')}</h1><p class="intro">${T('Un problème dans NumTerra, ou une idée pour l’améliorer ? Remplis ce formulaire : il prépare ton message, et tu l’envoies sur GitHub.', 'A problem in NumTerra, or an idea to make it better? Fill in this form: it prepares your message, and you send it on GitHub.')}</p>
  <div class="filtres" role="group" aria-label="${T('Type de message', 'Kind of message')}"><button data-sig="bug" aria-pressed="${b}">${T('Signaler un bug', 'Report a bug')}</button><button data-sig="idee" aria-pressed="${!b}">${T('Demander un ajout', 'Request a feature')}</button></div>
  <div class="formul">
  ${ch('titre', b ? T('Le bug en quelques mots', 'The bug in a few words') : T('Ton idée en quelques mots', 'Your idea in a few words'), `<input id="sig-titre" maxlength="100" autocomplete="off" value="${esc(SIG.titre)}">`)}
  ${ch('texte', b ? T('Ce que tu faisais, et ce qui s’est passé', 'What you were doing, and what happened') : T('Explique ton idée', 'Explain your idea'), `<textarea id="sig-texte" rows="6" maxlength="1500">${esc(SIG.texte)}</textarea>`)}
  ${b ? ch('ou', T('Tu joues sur', 'You play on'), `<select id="sig-ou">${[['', T('Je ne sais pas', 'I do not know')], ['N0110', 'NumWorks N0110'], ['N0115', 'NumWorks N0115'], ['N0120', 'NumWorks N0120'], ['Browser', T('Le navigateur', 'The browser')]].map(([v, n]) => `<option value="${v}"${SIG.ou === v ? ' selected' : ''}>${n}</option>`).join('')}</select><p class="note">${T('Le modèle est écrit au dos de la calculatrice.', 'The model is written on the back of the calculator.')}</p>`) + ch('eps', T('Version d’Epsilon (si tu la connais)', 'Epsilon version (if you know it)'), `<input id="sig-eps" maxlength="20" autocomplete="off" value="${esc(SIG.eps)}"><p class="note">${T('Elle est dans Paramètres, puis À propos.', 'It is in Settings, then About.')}</p>`) : ''}
  <p class="manque" id="sig-manque" role="alert"></p>
  <div class="acts"><a class="act plein" id="sig-envoi" href="${esc(sigLien())}" target="_blank" rel="noopener">${T('Continuer sur GitHub', 'Continue on GitHub')}</a><a class="act" href="${DEPOT}" target="_blank" rel="noopener">${T('Voir les messages déjà envoyés', 'See messages already sent')}</a></div>
  <p class="note">${T('Il faut un compte GitHub, c’est gratuit. Ton message sera public : n’y mets rien de personnel. Rien n’est envoyé avant que tu valides sur GitHub.', 'You need a GitHub account, which is free. Your message will be public, so do not include anything personal. Nothing is sent until you confirm on GitHub.')}</p></div>
  ${b ? `<h2>${T('Avant d’envoyer', 'Before you send it')}</h2><p>${T('La solution est peut-être déjà dans', 'The answer may already be in')} <a href="#aide">${T('Je suis bloqué', 'I am stuck')}</a>. ${T('Si le jeu ne se lance pas, vérifie que la calculatrice a Epsilon 26 ou plus.', 'If the game does not start, check that the calculator has Epsilon 26 or later.')}</p>` : ''}`;
};
$('#contenu').addEventListener('input', e => { const k = (e.target.id || '').match(/^sig-(titre|texte|ou|eps)$/); if (k) { SIG[k[1]] = e.target.value; $('#sig-envoi').href = sigLien(); $('#sig-manque').textContent = ''; } });
$('#contenu').addEventListener('click', e => {
  const t = e.target.closest('[data-sig]');
  if (t) { SIG.type = t.dataset.sig; redessiner(); $(`[data-sig="${SIG.type}"]`).focus({ preventScroll: true }); return; }
  if (!e.target.closest('#sig-envoi')) return;
  const vide = ['titre', 'texte'].find(k => !SIG[k].trim());
  if (vide) { e.preventDefault(); $('#sig-manque').textContent = vide === 'titre' ? T('Écris d’abord quelques mots dans la première case.', 'Write a few words in the first box first.') : T('Ajoute une explication dans la deuxième case.', 'Add an explanation in the second box.'); $('#sig-' + vide).focus(); }
});

function route(h) {
  if (!h) h = 'accueil'; let x;
  if (pages[h]) return [pages[h](), RUB.find(r => r[0] === h)[1], h];
  if ((x = GUIDE.find(g => 'guide-' + g.id === h))) return [...pageGuide(x), 'guide'];
  if ((x = AIDE.find(a => 'aide-' + a[1] === h))) return [pages.aide(x[1]), tr(x[2]), 'aide'];
  if ((x = DICO.find(d => 'mot-' + d[0] === h))) return [pages.glossaire(x[0]), tr(x[1]), 'glossaire'];
  if ((x = REPERES.find(d => 'repere-' + d[1] === h))) return [pages.reperes(x[1]), tr(x[2]), 'reperes'];
  if ((x = h.match(/^objets-(.+)/)) && CATS.some(c => c[0] === x[1])) { etat.cat = x[1]; return [pages.objets(), T('Objets', 'Items'), 'objets']; }
  if ((x = h.match(/^objet-(.+)/)) && I[idDe(x[1])]) return [...pageObjet(idDe(x[1])), 'objets'];
  if ((x = h.match(/^station-(.+)/)) && ST[idDe(x[1])]) return [...pageStation(idDe(x[1])), 'crafts'];
  if ((x = BIOMES.find(b => 'biome-' + b.id === h))) return [...pageBiome(x), 'biomes'];
  if ((x = MECA.find(m => m.id === h))) return [...pageMeca(x), h === 'habitants' ? h : 'mecaniques'];
  if ((x = BOSS.find(b => 'boss-' + b.id === h))) return [...pageBoss(x), 'boss'];
  if ((x = h.match(/^ennemi-(.+)/)) && MOBS[idDe(x[1])]) return [...pageEnnemi(idDe(x[1])), 'ennemis'];
  return [`<h1>${T('Page introuvable', 'Page not found')}</h1><p>${T('Utilise la recherche en haut, ou reviens à l’', 'Use the search at the top, or go back to the ')}<a href="#accueil">${T('accueil', 'home page')}</a>.</p>`, 'Introuvable', ''];
}
// Redessine la page ouverte sans la faire bouger
function redessiner() {
  const y = scrollY, [html, , rub] = route(location.hash.slice(1));
  $('#contenu').innerHTML = html; listes(rub); marquer(rub); fermer(); scrollTo(0, y);
}
for (const b of document.querySelectorAll('[data-langue]')) b.onclick = () => { changer(s => { s.lang = b.dataset.langue; }); reparler(); maj(); };
function marquer(rub) {
  const c = $('.coupe'); if (c) { if (etat.carte === undefined) etat.carte = (2880 - c.clientWidth) / 2; c.scrollLeft = etat.carte; c.onscroll = () => { etat.carte = c.scrollLeft; }; }
  for (const a of document.querySelectorAll('#menu a, #onglets a, #tiroir a')) { const on = a.getAttribute('href') === '#' + rub; on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); }
  $('#plus').classList.toggle('ici', !document.querySelector('#onglets a[aria-current]'));
  const presse = $('.filtres [aria-pressed=true]'); if (presse) presse.parentNode.scrollLeft = presse.offsetLeft - 60;
}
const pos = {}; let courant = null;
function afficher(premier) {
  const h = location.hash.slice(1); if (h === 'contenu') return;
  if (courant !== null) pos[courant] = etatY;
  const [html, , rub] = route(h);
  $('#contenu').innerHTML = html; listes(rub);
  marquer(rub);
  if (/^(aide|mot|repere)-/.test(h)) { const c = $('[data-ici]'); if (c) { c.scrollIntoView({ block: 'center' }); premier = true; } }
  if (/^(objet|ennemi|boss|biome)-/.test(h) && entree(h)) { S.vus = [h, ...S.vus.filter(x => x !== h)].slice(0, 8); ecrire(); }
  if (!premier) { $('#contenu').focus({ preventScroll: true }); scrollTo(0, retour ? pos[h] || 0 : 0); }
  courant = h; retour = false; etatY = scrollY;
}
// Après un changement : la page en cours se met à jour sans bouger
function maj(distant) {
  const h = location.hash.slice(1) || 'accueil', n = Object.keys(S.liste).length;
  for (const b of document.querySelectorAll('[href="#ma-liste"] span')) b.dataset.n = n || '';
  if (h === 'ma-liste' || h === 'progression' || h === 'accueil') {
    const a = document.activeElement, cle = a && a.dataset && ['fait', 'eu', 'pas'].map(k => a.dataset[k] !== undefined && `[data-${k}="${a.dataset[k]}"]` + (k === 'pas' ? `[data-id="${a.dataset.id}"][data-d="${a.dataset.d}"]` : '')).find(Boolean), y = scrollY;
    $('#contenu').innerHTML = pages[h](); marquer(h); const c = cle && $('#contenu ' + cle); if (c) c.focus({ preventScroll: true }); if (!distant || y) scrollTo(0, y);
  } else for (const b of document.querySelectorAll('.act[data-fav], .act[data-liste]')) { const t = document.createElement('template'); t.innerHTML = b.dataset.fav ? btnFav(b.dataset.fav) : btnListe(b.dataset.liste); b.textContent = t.content.firstChild.textContent; if (b.dataset.fav) b.setAttribute('aria-pressed', !!S.fav[b.dataset.fav]); }
}
let minuteur = 0, annuler = null;
function bulle(txt, action, f) { const t = $('#bulle'); annuler = f; t.innerHTML = `<span>${esc(txt)}</span>${action ? `<button>${esc(action)}</button>` : ''}`; t.hidden = false; clearTimeout(minuteur); minuteur = setTimeout(() => { t.hidden = true; }, 5000); }
$('#bulle').addEventListener('click', e => { if (e.target.closest('button')) { $('#bulle').hidden = true; annuler && annuler(); } });
$('#contenu').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.fav) { const h = d.fav; changer(s => { s.fav[h] ? delete s.fav[h] : s.fav[h] = true; }); }
  else if (d.liste) { const id = d.liste; if (S.liste[id]) { location.hash = 'ma-liste'; return; } changer(s => { s.liste[id] = 1; }); bulle(I[id].n + T(' est dans ta liste.', ' is in your list.'), T('Voir', 'View'), () => { location.hash = 'ma-liste'; }); }
  else if (d.pas === 'liste') { const id = d.id, avant = S.liste[id], n = avant + +d.d; if (n > 999) return; changer(s => { if (n < 1) delete s.liste[id]; else s.liste[id] = n; }); if (n < 1) bulle(I[id].n + T(' retiré.', ' removed.'), T('Annuler', 'Undo'), () => changer(s => { s.liste[id] = 1; })); }
  else if (d.pas === 'calcul') { const q = fabrique[d.id][0].q, o = b.parentNode.querySelector('output'), n = Math.min(999 * q, Math.max(q, +o.textContent + d.d * q)), ouvert = $('#besoins details').open; o.textContent = n; $('#besoins').innerHTML = besoins(d.id, n); $('#besoins details').open = ouvert; }
  else if (d.vider !== undefined) { const l = { ...S.liste }, eu = { ...S.eu }; changer(s => { s.liste = {}; s.eu = {}; }); bulle(T('Liste vidée.', 'List cleared.'), T('Annuler', 'Undo'), () => changer(s => { s.liste = l; s.eu = eu; })); }
  else if (d.fait !== undefined) { const t = CLES[d.fait]; changer(s => { s.fait[t] = true; }); bulle(T('« ', '“') + ETAPES[d.fait][0] + T(' » est cochée.', '” is ticked.'), T('Annuler', 'Undo'), () => changer(s => { delete s.fait[t]; })); }
  else if (d.saut) { const c = $('#' + d.saut); c.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); c.focus({ preventScroll: true }); }
  else if (d.lu) { const i = GUIDE.findIndex(g => g.id === d.lu); changer(s => { s.fait['g:' + d.lu] = true; }); location.hash = GUIDE[i + 1] ? 'guide-' + GUIDE[i + 1].id : 'progression'; }
  else if (d.tch) { for (const x of document.querySelectorAll('[data-tch]')) x.setAttribute('aria-pressed', x === b); $('.cl-info').innerHTML = infoTouche(d.tch); }
  else if (d.hud || d.hudpas) { const m = [...document.querySelectorAll('[data-hud]')], n = d.hud ? +d.hud : (m.findIndex(x => x.getAttribute('aria-pressed') === 'true') + +d.hudpas + m.length) % m.length; m.forEach((x, i) => x.setAttribute('aria-pressed', i === n)); $('#hud-t').innerHTML = infoHud(n); }
  else if (d.carte) { const c = $('.coupe'); c.scrollBy({ left: d.carte * c.clientWidth * .8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  else if (d.loupe) { const l = $('#loupe'); l.querySelector('div').innerHTML = `<img src="images/${L}/${d.loupe}.webp" alt="${esc(b.getAttribute('aria-label').replace(/^[^:]*: ?/, ''))}">`; l.showModal(); const z = l.querySelector('div'); z.scrollLeft = (z.scrollWidth - z.clientWidth) / 2; }
  else if (d.st !== undefined) { etat.st = d.st; for (const x of b.parentNode.children) x.setAttribute('aria-pressed', x === b); listes('crafts'); }
  else if (d.cat) { etat.cat = d.cat; for (const x of document.querySelectorAll('.filtres button')) x.setAttribute('aria-pressed', x.dataset.cat === d.cat); listes('objets'); }
});
$('#contenu').addEventListener('change', e => { const d = e.target.dataset, on = e.target.checked;
  if (e.target.id === 'tri') { etat.tri = e.target.value; listes('objets'); }
  else if (d.eu) changer(s => { on ? s.eu[d.eu] = true : delete s.eu[d.eu]; });
  else if (d.fait !== undefined) { const t = CLES[d.fait]; changer(s => { on ? s.fait[t] = true : delete s.fait[t]; }); } });
let etatY = 0, retour = false;
addEventListener('scroll', () => { etatY = scrollY; }, { passive: true });
addEventListener('popstate', () => { retour = !clic; clic = false; });
let clic = false;
addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) { clic = true; setTimeout(() => { clic = false; }, 300); } }, true);
addEventListener('hashchange', () => afficher());
$('#saut').onclick = e => { e.preventDefault(); $('#contenu').focus(); };
$('#contenu').addEventListener('input', e => { if (e.target.id === 'fa') { etat.qa = e.target.value; const m = plat(etat.qa).trim().split(' '); $('#faq').innerHTML = faq(AIDE.filter(a => m.every(x => motsDe(a).includes(x)))); } if (e.target.id === 'fo') { etat.qo = e.target.value; listes('objets'); } if (e.target.id === 'fr') { etat.qr = e.target.value; listes('crafts'); } });

// Recherche
const q = $('#q'), res = $('#res'); let sel = 0;
const ecart = (a, b) => { // nombre de fautes entre deux mots
  if (Math.abs(a.length - b.length) > 2) return 9; let p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { const l = [i]; for (let j = 1; j <= b.length; j++) l[j] = Math.min(p[j] + 1, l[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = l; } return p[b.length]; };
const VIDES = new Set('le la les l un une des de du d au aux je j tu il on me m mon ma mes te ton ta tes est es suis sont c ce ca cette et ou a y en ne n pas plus comment faire fait fais quoi que qu qui quel quelle pourquoi pour dans sur avec sans the an of to in on is are am i my me you your it do does how what where why which can cannot for with and or get'.split(' '));
function chercher() {
  const brut = plat(q.value).split(/[^a-z0-9]+/).filter(Boolean), net = brut.filter(x => !VIDES.has(x)), m = net.length ? net : brut; let l, titre = '';
  if (!m.length) {
    l = S.vus.map(entree).filter(Boolean).slice(0, 6); titre = T('Vus récemment', 'Recently viewed');
    if (!l.length) { l = ['progression', 'crafts', 'minage', 'boss', 'maisons', 'graines'].map(entree).filter(Boolean); titre = T('Souvent utile', 'Often useful'); }
  } else {
    const tout = m.join(' ');
    l = INDEX.map(e => { if (!m.every(x => e[5].includes(x) || e[6].includes(x))) return null; return [e[5] === tout ? 0 : e[5].startsWith(tout) ? 1 : m.every(x => (' ' + e[5]).includes(' ' + x)) ? 2 : m.every(x => e[5].includes(x)) ? 3 : 4, e]; }).filter(Boolean).sort((a, b) => a[0] - b[0]).slice(0, 20).map(x => x[1]);
    if (!l.length) { l = INDEX.map(e => [m.reduce((t, x) => t + Math.min(...e[5].split(' ').map(y => ecart(x, y))), 0), e]).filter(x => x[0] <= m.length * (tout.length > 5 ? 2 : 1)).sort((a, b) => a[0] - b[0]).slice(0, 8).map(x => x[1]); titre = T('Tu voulais dire', 'Did you mean'); }
  }
  sel = 0; res.hidden = false; q.setAttribute('aria-expanded', 'true'); document.body.classList.add('cherche-ouverte'); res.scrollTop = 0;
  res.innerHTML = l.length ? (titre ? `<p class="note">${titre}</p>` : '') + l.map((e, i) => `<a role="option" id="r${i}" tabindex="-1" href="#${e[0]}" aria-selected="${i === 0}">${img(e[3]())}<span>${esc(e[1])}</span><small>${esc(e[2])}</small></a>`).join('') : `<p>${T('Rien trouvé. Essaie un mot plus court.', 'Nothing found. Try a shorter word.')}</p>`;
  l.length ? q.setAttribute('aria-activedescendant', 'r0') : q.removeAttribute('aria-activedescendant');
}
function fermer() { res.hidden = true; document.body.classList.remove('cherche-ouverte'); q.setAttribute('aria-expanded', 'false'); q.removeAttribute('aria-activedescendant'); }
q.addEventListener('input', chercher); q.addEventListener('focus', chercher);
q.addEventListener('keydown', e => {
  const o = res.querySelectorAll('a');
  if (e.key === 'Escape') { q.value = ''; fermer(); q.blur(); }
  else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && o.length) { e.preventDefault(); o[sel].setAttribute('aria-selected', 'false'); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + o.length) % o.length; o[sel].setAttribute('aria-selected', 'true'); o[sel].scrollIntoView({ block: 'nearest' }); q.setAttribute('aria-activedescendant', 'r' + sel); }
  else if (e.key === 'Enter' && !res.hidden && o[sel]) { e.preventDefault(); o[sel].click(); }
});
res.addEventListener('click', e => { if (e.target.closest('a')) { q.value = ''; fermer(); q.blur(); } });
addEventListener('pointerdown', e => { if (!e.target.closest('.cherche')) fermer(); });
addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); } });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
$('#ferme').onclick = () => { q.value = ''; fermer(); q.blur(); };
langue(preferee()); afficher(true); maj(true); relier();
globalThis.__wiki = { route, plan, langue, get INDEX() { return INDEX; } };
}
