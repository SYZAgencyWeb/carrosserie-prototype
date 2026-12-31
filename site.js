(() => {
const I = window.INFOS, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (t, a = {}, ...k) => { const e = document.createElement(t); for (const [c, v] of Object.entries(a)) c in e && c !== 'list' ? e[c] = v : e.setAttribute(c, v); e.append(...k); return e; };
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Infos du client ---------- */
$$('.logo').forEach(l => { l.append(el('b', {}, I.nom[0]), (I.nomColle ? '' : ' ') + I.nom[1]); l.style.setProperty('--l', Math.min(1, 15 / I.nom.join(' ').length)); });
$('h1').append(el('span', { className: 'a' }, I.nom[0]), el('span', { className: 'b' }, I.nom[1]));
$('h1').setAttribute('aria-label', I.nomComplet); $('h1').style.setProperty('--k', Math.min(1, 6.2 / Math.max(...I.nom.map(n => n.length))));
$$('[data-info]').forEach(e => e.textContent = I[e.dataset.info]);
const tel = 'tel:+33' + I.telephone.replace(/\D/g, '').slice(1);
$$('[data-tel]').forEach(a => { a.href = tel; a.textContent = a.hasAttribute('data-court') ? a.dataset.tel : [a.dataset.tel, I.telephone.replace(/ /g, '\u00a0')].filter(Boolean).join(' '); });
$('[data-mail]').href = 'mailto:' + I.email; $('[data-mail]').textContent = I.email;
I.adresse.forEach((l, i) => $('address').append(...(i ? [el('br')] : []), l));
if (I.itineraire) $('.ou .actions').append(el('a', { className: 'btn vide', href: I.itineraire, target: '_blank', rel: 'noopener' }, 'Itinéraire'));
if (I.whatsapp) $('.ou .actions').append(el('a', { className: 'btn vide', href: 'https://wa.me/' + I.whatsapp, target: '_blank', rel: 'noopener' }, 'WhatsApp'));
$('.proto').hidden = $('.exemple').hidden = !I.prototype;
$('.mention').textContent = I.prototype ? 'Prototype de démonstration. Le nom, les coordonnées, les horaires et les images sont des exemples.' : `© ${new Date().getFullYear()} ${I.nomComplet}`;
$('.avis p').textContent = I.avisGoogle ? 'Lisez ce que nos clients écrivent sur Google.' : 'Emplacement des vrais avis Google du garage. Aucun avis inventé ne sera affiché.';
if (I.avisGoogle) $('.avis .large').append(el('a', { className: 'btn vide', href: I.avisGoogle, target: '_blank', rel: 'noopener' }, 'Lire les avis'));
$('.cartes').append(...I.services.map(s => el('li', {}, el('img', { src: s.image, alt: '', loading: 'lazy' }), el('div', {}, el('h3', {}, s.titre), el('p', {}, s.texte)))));
$('.bande').append(...I.photos.map(p => el('li', {}, el('img', { src: p.image, alt: p.legende, loading: 'lazy' }), el('p', {}, p.legende))));
$('.liste').append(...I.faq.map(([q, r]) => el('details', {}, el('summary', {}, q), el('p', {}, r))));

/* ---------- Horaires, à l'heure de Paris ---------- */
const JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const hm = h => h.replace(/^0/, '').replace(':', 'h').replace(/h00$/, 'h'), min = h => +h.slice(0, 2) * 60 + +h.slice(3);
function horloge() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const j = new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay(), m = +p.hour * 60 + +p.minute;
  let texte = 'Fermé', oui = false;
  const pl = k => I.horaires[JOURS[k % 7]].map(x => x.split('-'));
  const la = pl(j).find(([a, b]) => m >= min(a) && m < min(b));
  if (la) { oui = true; texte = 'Ouvert jusqu’à ' + hm(la[1]); }
  else for (let d = 0; d < 8; d++) { const s = pl(j + d).find(([a]) => d || min(a) > m); if (s) { texte = `Fermé, ouvre ${d === 0 ? '' : d === 1 ? 'demain ' : JOURS[(j + d) % 7].toLowerCase() + ' '}à ${hm(s[0])}`; break; } }
  $$('.pastille.ouvert').forEach(e => { e.classList.toggle('oui', oui); $('span', e).textContent = texte; });
  $('.fiche tbody').replaceChildren(...Object.entries(I.horaires).map(([n, h]) => el('tr', { className: n === JOURS[j] ? 'jour' : '' }, el('th', { scope: 'row' }, n), el('td', {}, h.length ? h.map(x => x.split('-').map(hm).join(' à ')).join(', ') : 'Fermé'))));
}
horloge(); setInterval(horloge, 30000);

/* ---------- Teintes : la voiture et tout le site changent ensemble ---------- */
const TEINTES = {
  bleu:   { nom: 'Bleu électrique', auto: '#0a3cff', teinte: '#3d75ff', bouton: '#1f5eff', petit: '#9dbbff' },
  cuivre: { nom: 'Orange cuivré', auto: '#d8480a', teinte: '#f0762e', bouton: '#b84c12', petit: '#ffb184' },
  rouge:  { nom: 'Rouge profond', auto: '#c20812', teinte: '#ee3a35', bouton: '#cf2822', petit: '#ff9d96' },
  vert:   { nom: 'Vert émeraude', auto: '#046b3c', teinte: '#1fae74', bouton: '#0d7a4e', petit: '#7fe0b4' },
  jaune:  { nom: 'Jaune soleil', auto: '#f2a900', teinte: '#ffc21a', bouton: '#ffc21a', petit: '#ffd566', sur: '#19191d' },
  nacre:  { nom: 'Blanc nacré', auto: '#d9dce4', teinte: '#f2f2f2', bouton: '#ececf0', petit: '#ececf0', sur: '#19191d' }
};
let scene3d, choix = I.teinte;
function teinter(c) {
  choix = c; const t = TEINTES[c], r = document.documentElement.style;
  r.setProperty('--teinte', t.teinte); r.setProperty('--bouton', t.bouton); r.setProperty('--petit', t.petit); r.setProperty('--sur-bouton', t.sur || '#fff');
  $$('.rang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === c)); $('.teintes output').textContent = t.nom; scene3d?.teinter(t.auto);
}
$('.rang').append(...Object.entries(TEINTES).map(([k, t]) => { const b = el('button', { type: 'button', ariaLabel: t.nom, onclick: () => teinter(k) }); b.dataset.t = k; b.style.setProperty('--c', t.auto); return b; }));
teinter(choix);

/* ---------- Scène 3D, chargée après l'affichage de la page ---------- */
const script = s => new Promise((ok, ko) => document.head.append(el('script', { src: s, onload: ok, onerror: ko })));
function sans3d() { document.documentElement.classList.add('sans3d'); $('.scene').classList.remove('prete'); $$('[data-src]').forEach(i => i.src = i.dataset.src); }
async function charger() {
  try {
    if (!document.createElement('canvas').getContext('webgl2')) throw 0;
    await Promise.all([script('3d/voiture.js'), script('3d/scene.js')]);
    const toile = $('#toile'); toile.addEventListener('webglcontextlost', e => { e.preventDefault(); sans3d(); });
    scene3d = await Scene3D.demarrer({ toile, donnees: window.VOITURE, couleur: TEINTES[choix].auto, petit: innerWidth < 800, calme }); window.VOITURE = null;
    scene3d.teinter(TEINTES[choix].auto); $('.scene').classList.add('prete');
  } catch (e) { if (e) console.warn('3D indisponible', e); sans3d(); }
}
document.readyState === 'complete' ? charger() : addEventListener('load', charger);
let prise = null; const acc = $('.accueil');
acc.addEventListener('pointerdown', e => { if (!e.target.closest('a,button')) prise = e.clientX; });
addEventListener('pointermove', e => { if (prise !== null) { scene3d?.tourner((prise - e.clientX) * .006); prise = e.clientX; } });
for (const x of ['pointerup', 'pointercancel']) addEventListener(x, () => prise = null);

/* ---------- Mouvements liés au défilement ---------- */
const decoupe = n => { for (const c of [...n.childNodes]) c.nodeType === 3 ? c.replaceWith(...c.data.split(/(\s+)/).filter(Boolean).map(w => /\s/.test(w) ? w : el('span', { className: 'm' }, w))) : decoupe(c); };
decoupe($('.manifeste p')); const mots = $$('.manifeste .m');
let attend = false;
function defile() {
  attend = false; const h = document.documentElement;
  $('.progres').style.transform = `scaleX(${scrollY / Math.max(1, h.scrollHeight - innerHeight)})`;
  $('.tete').classList.toggle('colle', scrollY > 40); $('.scene').classList.toggle('repare', scrollY > innerHeight * 1.5);
  const r = $('.manifeste p').getBoundingClientRect(), k = (innerHeight * .85 - r.top) / (innerHeight * .5);
  mots.forEach((m, i) => m.classList.toggle('vu', calme || i / mots.length < k));
  const g = $('.resultats').getBoundingClientRect(); if (!calme && g.top < innerHeight && g.bottom > 0) $('.geant').style.transform = `translateX(${(g.top - innerHeight) * .35}px)`;
}
addEventListener('scroll', () => { if (!attend) { attend = true; requestAnimationFrame(defile); } }, { passive: true }); defile();
const phrases = ['comme avant le choc', 'à la bonne teinte', 'sans une trace'], tourne = $('.tourne'); let ph = 0;
if (!calme) setInterval(() => { if (document.hidden || scrollY > innerHeight) return; tourne.classList.add('hors'); setTimeout(() => { tourne.textContent = phrases[ph = (ph + 1) % phrases.length]; tourne.classList.remove('hors'); }, 300); }, 3600);

/* ---------- Menu ---------- */
const burger = $('.burger'), menu = $('#menu');
const ouvrir = o => { burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? 'Fermer le menu' : 'Ouvrir le menu'); menu.classList.toggle('la', o); $('.tete').classList.toggle('colle', o || scrollY > 40); };
burger.onclick = () => ouvrir(burger.getAttribute('aria-expanded') !== 'true'); menu.onclick = e => e.target.closest('a') && ouvrir(false);
addEventListener('keydown', e => { if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { ouvrir(false); burger.focus(); } });

/* ---------- Avant / après ---------- */
const comp = $('.compare'), cur = $('#curseur'); const place = () => comp.style.setProperty('--x', cur.value + '%'); cur.oninput = place; place();
function montrer(i) { const a = I.avantApres[i]; $('.av').src = a.avant; $('.ap').src = a.apres; $('.av').alt = a.titre + ' avant réparation'; $('.ap').alt = a.titre + ' après réparation'; $$('.onglets button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); }
$('.onglets').append(...I.avantApres.map((a, i) => el('button', { type: 'button', onclick: () => montrer(i) }, a.titre))); montrer(0);

/* ---------- Demande de devis ---------- */
const G = [ // côté gauche, recopié à droite
  ['Aile avant', 'M91 90 L101 76 L105 192 L98 212 L70 208 L68 122 Q72 98 91 90Z'], ['Portière avant', 'M70 214 L97 218 L117 262 L118 328 L70 328Z'],
  ['Portière arrière', 'M70 334 L118 334 L119 398 L104 436 L70 426Z'], ['Aile arrière', 'M70 432 L102 442 L108 462 L104 558 L86 566 Q69 550 68 520Z'],
  ['Jante avant', 'M50 118 h6 q8 0 8 8 v52 q0 8 -8 8 h-6 q-8 0 -8 -8 v-52 q0 -8 8 -8Z', 'roue'], ['Jante arrière', 'M50 466 h6 q8 0 8 8 v52 q0 8 -8 8 h-6 q-8 0 -8 -8 v-52 q0 -8 8 -8Z', 'roue'],
  ['Rétroviseur', 'M65 226 L65 244 L46 252 Q34 252 36 240 Q40 226 65 226Z']];
const C = [['Pare-chocs avant', 'M79 84 Q82 34 170 30 Q258 34 261 84 L246 78 Q240 58 170 56 Q100 58 94 78Z'], ['Capot', 'M107 74 Q170 62 233 74 L229 188 Q170 170 111 188Z'],
  ['Pare-brise', 'M108 198 Q170 178 232 198 L219 254 Q170 243 121 254Z', 'vitre'], ['Toit', 'M123 261 Q170 250 217 261 L215 398 Q170 406 125 398Z'],
  ['Lunette arrière', 'M126 405 Q170 413 214 405 L227 454 Q170 468 113 454Z', 'vitre'], ['Coffre', 'M114 463 Q170 477 226 463 L230 554 Q170 566 110 554Z'],
  ['Pare-chocs arrière', 'M83 573 L107 562 Q170 574 233 562 L257 573 Q252 606 170 609 Q88 606 83 573Z']];
const svg = $('.schema svg'), zones = new Set(), form = $('form'), doute = $('#f-doute');
const zone = (nom, d, cl = '', mir) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); p.setAttribute('class', 'zone ' + cl); if (mir) p.setAttribute('transform', 'translate(340 0) scale(-1 1)');
  for (const [k, v] of Object.entries({ role: 'checkbox', tabindex: 0, 'aria-checked': false, 'aria-label': nom })) p.setAttribute(k, v); p.dataset.z = nom;
  const t = document.createElementNS('http://www.w3.org/2000/svg', 'title'); t.textContent = nom; p.append(t); svg.append(p); };
C.forEach(([n, d, c]) => zone(n, d, c)); G.forEach(([n, d, c]) => { zone(n + ' gauche', d, c); zone(n + ' droite'.replace('droite', /Rétro/.test(n) ? 'droit' : 'droite'), d, c, true); });
function basculer(n) { zones.has(n) ? zones.delete(n) : zones.add(n); dessiner(); if (pas > 4) return; if (zones.size) dire(1, ''); }
function dessiner() {
  $$('.zone').forEach(p => p.setAttribute('aria-checked', zones.has(p.dataset.z)));
  $('.choisies').replaceChildren(...(zones.size ? [...zones].map(n => el('li', {}, el('button', { type: 'button', ariaLabel: 'Retirer ' + n, onclick: () => basculer(n) }, n))) : [el('li', { className: 'rien' }, 'Touchez la voiture : les zones choisies s’affichent ici.')]));
}
svg.addEventListener('click', e => { const z = e.target.closest('.zone'); if (z && pas < 5) basculer(z.dataset.z); });
svg.addEventListener('keydown', e => { const z = e.target.closest('.zone'); if (z && pas < 5 && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); basculer(z.dataset.z); } });

const puces = (id, nom, l) => $(id).append(...l.map((t, i) => el('label', {}, el('input', { type: 'radio', name: nom, value: t, id: `f-${nom}-${i}` }), t)));
puces('#g-type', 'type', ['Accident', 'Rayure', 'Petite bosse', 'Grêle', 'Vandalisme', 'Peinture abîmée', 'Autre']); puces('#g-assur', 'assur', ['Oui', 'Non', 'Je ne sais pas']);
$('#marques').append(...'Alfa Romeo,Audi,BMW,Citroën,Cupra,Dacia,DS,Fiat,Ford,Honda,Hyundai,Jaguar,Jeep,Kia,Land Rover,Lexus,Mazda,Mercedes,MG,Mini,Mitsubishi,Nissan,Opel,Peugeot,Porsche,Renault,Seat,Skoda,Smart,Suzuki,Tesla,Toyota,Volkswagen,Volvo'.split(',').map(value => el('option', { value })));

let photos = [];
const voirPhotos = () => $('.vues').replaceChildren(...photos.map(p => { const li = el('li', {}, p.f.name, el('img', { src: p.u, alt: p.f.name, onerror() { this.remove(); } }), el('button', { type: 'button', ariaLabel: 'Retirer ' + p.f.name, onclick: () => { URL.revokeObjectURL(p.u); photos = photos.filter(x => x !== p); voirPhotos(); } }, '×')); return li; }));
const champPhotos = $('#f-photos'), depot = $('.depot');
champPhotos.onchange = () => { let m = ''; for (const f of champPhotos.files) { if (!f.type.startsWith('image/') && !/\.hei[cf]$/i.test(f.name)) { m = `« ${f.name} » n’est pas une image.`; continue; } if (photos.some(p => p.f.name === f.name && p.f.size === f.size)) continue; if (photos.length >= 6) { m = '6 photos au maximum : les suivantes n’ont pas été ajoutées.'; break; } photos.push({ f, u: URL.createObjectURL(f) }); } champPhotos.value = ''; voirPhotos(); dire(2, m); };
for (const [e, o] of [['dragenter', 1], ['dragover', 1], ['dragleave', 0], ['drop', 0]]) depot.addEventListener(e, () => depot.classList.toggle('survol', !!o));

let pas = 1;
const bloc = n => $(`[data-pas="${n}"]`), dire = (n, t) => { $('.faute', bloc(n)).textContent = t; };
const val = n => (form.elements[n]?.value || '').trim();
function aller(n, bouger = true) {
  pas = n; for (let i = 1; i < 5; i++) bloc(i).hidden = i !== n; $('.fin').hidden = n !== 5; $('.pieds').hidden = n === 5; $('[data-retour]').hidden = n === 1;
  $('.pieds .plein').textContent = n === 4 ? 'Vérifier ma demande' : 'Continuer';
  $$('.fil li').forEach((l, i) => { l.className = i + 1 < n ? 'fait' : i + 1 === n ? 'ici' : ''; i + 1 === n ? l.setAttribute('aria-current', 'step') : l.removeAttribute('aria-current'); });
  if (!bouger) return; const cible = n === 5 ? $('.fin') : $('legend', bloc(n)); cible.tabIndex = -1; cible.style.outline = 'none'; cible.focus({ preventScroll: true });
  requestAnimationFrame(() => { const y = form.getBoundingClientRect().top; if (y < 80 || y > innerHeight * .6) scrollTo({ top: scrollY + y - 92, behavior: 'instant' }); });
}
function verifier(n) {
  const faux = (ch, t) => { dire(n, t); $$('[aria-invalid]', bloc(n)).forEach(x => x.removeAttribute('aria-invalid')); if (ch) { const c = $('#f-' + ch); c.setAttribute('aria-invalid', true); c.focus(); } return false; };
  if (n === 1 && !zones.size && !doute.checked) return faux('', 'Touchez au moins une zone, ou cochez la case.');
  if (n === 2 && !val('type')) return faux('', 'Choisissez ce qui ressemble le plus à votre cas.');
  if (n === 3) { if (!val('marque')) return faux('marque', 'Indiquez la marque de la voiture.'); if (!val('modele')) return faux('modele', 'Indiquez le modèle.');
    const a = val('annee'), max = new Date().getFullYear() + 1; if (a && !(/^\d{4}$/.test(a) && +a >= 1900 && +a <= max)) return faux('annee', `L’année s’écrit en quatre chiffres, entre 1900 et ${max}.`); }
  if (n === 4) { if (!val('nom')) return faux('nom', 'Indiquez votre nom.');
    if (!/^(?:(?:\+|00)33|0)[1-9]\d{8}$/.test(val('tel').replace(/[\s.\-()]/g, '').replace(/^((?:\+|00)33)0/, '$1'))) return faux('tel', 'Ce numéro semble incomplet. Exemple : 06 12 34 56 78.');
    if (val('mail') && !/^\S+@\S+\.\S{2,}$/.test(val('mail'))) return faux('mail', 'Cette adresse semble incomplète. Exemple : nom@exemple.fr.');
    if (!$('#f-accord').checked) return faux('accord', 'Cochez la case pour que le garage puisse vous répondre.'); }
  faux('', ''); return true;
}
form.onsubmit = e => { e.preventDefault(); if (pas > 4 || !verifier(pas)) return; if (pas === 4) recap(); aller(pas + 1); };
$('[data-retour]').onclick = () => aller(pas - 1);
$('#f-immat').oninput = e => { const b = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (/^[A-Z]{2}\d{3}[A-Z]{2}$/.test(b)) e.target.value = b.replace(/(..)(...)(..)/, '$1-$2-$3'); };
function recap() {
  const l = [['Zones', [...zones].join(', ') || 'À voir sur place'], ['Dégâts', val('type')], ['Photos', photos.length ? String(photos.length) : 'Aucune'], ['Assurance', val('assur') || 'Non précisé'],
    ['Voiture', [val('marque'), val('modele'), val('annee'), val('immat').toUpperCase()].filter(Boolean).join(', ')], ['Contact', [val('nom'), val('tel'), val('mail')].filter(Boolean).join(', ')], ['Détail', val('mot')]].filter(x => x[1]);
  $('.fin dl').replaceChildren(...l.flatMap(([a, b]) => [el('dt', {}, a), el('dd', {}, b)]));
  $('.fin .note').textContent = `Prototype : rien n’a été envoyé. Sur le vrai site, le garage recevra cette fiche et les photos par email. En attendant, un appel suffit : ${I.telephone}.`;
}
$('[data-refaire]').onclick = () => { form.reset(); zones.clear(); photos.forEach(p => URL.revokeObjectURL(p.u)); photos = []; voirPhotos(); dessiner(); aller(1); };
dessiner(); aller(1, false);
})();
