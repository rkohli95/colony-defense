// Text must stay inside its box on phones, with late-game content: long region and hero names, big numbers, large text.
// Every screen is opened at several phone sizes; the checks below reports anything clipped, spilling out or off screen.
// SHOTS=<dir> also saves a picture of each screen.
const { open, newRun, check } = require('./lib');
const fs = require('fs'), path = require('path');
const SHOTS = process.env.SHOTS;
// The game is set in Georgia, which phones have and CI does not. Gelasio (OFL) has the same letter widths, so it stands in,
// drawn 3% wider so that small differences between browsers' text rendering can't tip a tight fit over.
const FONTS = [['400', 'normal'], ['700', 'normal'], ['400', 'italic'], ['700', 'italic']].map(([weight, style]) =>
  ({ weight, style, data: fs.readFileSync(path.join(__dirname, 'fonts', `gelasio-latin-${weight}-${style}.woff2`)).toString('base64') }));
const loadFonts = fonts => Promise.all(fonts.map(f => { const face = new FontFace('Georgia', `url(data:font/woff2;base64,${f.data})`, { weight: f.weight, style: f.style, sizeAdjust: '103%' }); document.fonts.add(face); return face.load(); }));

const install = () => {
  window.T = { rec: null };
  for (const k of ['fillText', 'strokeText']) {   // log where canvas text lands, in CSS px of the canvas
    const orig = CanvasRenderingContext2D.prototype[k];
    CanvasRenderingContext2D.prototype[k] = function (s, x, y, max) {
      if (T.rec && this.canvas === cv && this.globalAlpha > 0) {
        const w = Math.min(this.measureText(s).width, max || 1e9), m = this.getTransform(), al = this.textAlign;
        const x0 = al === 'center' ? x - w / 2 : al === 'right' || al === 'end' ? x - w : x, px = v => (m.a * v + m.e) / view.dpr;
        T.rec.push({ s: String(s), l: px(x0), r: px(x0 + w), wl: x0, wr: x0 + w, y });
      }
      return orig.apply(this, arguments);
    };
  }
  T.canvas = () => { T.rec = []; draw(); const r = T.rec; T.rec = null; return r; };
  T.canvasBad = box => T.canvas().filter(t => t.l < 1 || t.r > view.w - 1 || (box && (t.wl < box[0] || t.wr > box[1]))).map(t => `canvas "${t.s}" ${Math.round(t.l)}..${Math.round(t.r)} of ${Math.round(view.w)}`);
  const vis = e => { const s = getComputedStyle(e); return e.getClientRects().length && s.visibility !== 'hidden' && +s.opacity > 0; };
  T.dom = root => {
    const bad = [], W0 = innerWidth;
    for (const e of document.querySelectorAll(root + ',' + root + ' *')) {
      if (e.closest('svg,.sr') || !vis(e) || !e.textContent.trim()) continue;
      const cs = getComputedStyle(e), name = `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}.${e.className} "${e.textContent.trim().replace(/\s+/g, ' ').slice(0, 50)}"`;
      if (cs.overflowX === 'hidden' && e.scrollWidth > e.clientWidth + 1) bad.push(`cut ${name} ${e.scrollWidth}>${e.clientWidth}`);
      if (cs.overflowX === 'auto' && e.scrollWidth > e.clientWidth + 1) bad.push(`scrolls sideways ${name}`);
      if (cs.overflowY === 'hidden' && e.tagName === 'BUTTON' && e.scrollHeight > e.clientHeight + 1) bad.push(`cut below ${name} ${e.scrollHeight}>${e.clientHeight}`);
      const own = [...e.childNodes].filter(n => n.nodeType === 3 && n.data.trim()); if (!own.length) continue;
      let box = e; while (box.parentElement && getComputedStyle(box).display === 'inline') box = box.parentElement;
      const b = box.getBoundingClientRect();
      for (const n of own) { const r = document.createRange(); r.selectNodeContents(n);
        for (const q of r.getClientRects()) if (q.left < Math.max(0, b.left) - 1.5 || q.right > Math.min(W0, b.right) + 1.5) { bad.push(`spills ${name} ${Math.round(q.left)}..${Math.round(q.right)} box ${Math.round(b.left)}..${Math.round(b.right)}`); break; } }
    }
    return [...new Set(bad)];
  };
  // a late-game run: phase 12, long names, five-class heroes, six-figure gold
  T.tally = () => { S.towers.forEach((t, i) => { const v = { dmg: [987654321, 99999, 9876543, 88888888, 999999][i % 5], hold: 599 / (i + 1), aid: 99999 / (i + 1), taken: 9876543 / (i + 1), heal: 987654 / (i + 1), lives: 8 - i, kills: 99999 }; t.tally = { w: v, r: v }; }); S.field.tally = { w: { dmg: 99999, hold: 599 }, r: { dmg: 99999, hold: 599 } }; };
  T.late = i => {
    G.phase = 12; G.mutator = 'regen'; G.sigils = 88; G.faction = 'undead'; loadRegion(i); S.gold = 99999; S.banner = 0; S.tip = null;
    const spots = [[100, 40], [380, 40], [100, 690], [380, 690], [240, 340], [180, 340]];
    S.towers = spots.map(([x, y], n) => { G.build = ['halfling', 'dwarf', 'elf', 'human'][n % 4]; S.towers = []; const t = mk(x, y); t.cls = n < 2 ? ['druid', 'sorcerer'] : n === 4 ? ['druid'] : n === 5 ? ['sorcerer'] : Object.keys(CLASSES);
      t.level = 21; t.rank = 4; t.renown = 123456; t.look.name = 'Wilhelmina Thorn'; return t; });
    for (const t of S.towers) P.roster[t.uid] = { name: t.look.name, sp: t.sp, cls: t.cls, look: t.look, renown: t.renown };
    S.selected = null; S.state = 'play'; updateUI(); };
  const mk = (x, y) => { const c = canStand; const t = { x, y, sp: G.build, target: 'first', cls: [], abil: [], level: 1, baseCost: 50, spent: 99999, cd: 0, shot: 0, look: newLook(G.build), uid: newUid(), renown: 0 }; readyHero(t); return t; };
};

const SIZES = [[390, 660, false], [375, 600, false], [430, 760, false], [360, 780, false], [320, 568, false], [400, 700, false], [351, 640, false], [390, 660, true]];

(async () => {
  console.log('overflow');
  const found = {};
  const one = async ([width, height, big]) => {
    const { browser, page, errors } = await open({ width, height });
    const tag = `${width}x${height}${big ? ' large text' : ''}`;
    try {
      await page.evaluate(install); await page.evaluate(loadFonts, FONTS);
      await page.addStyleTag({ content: ':root{--sceneTop:34px!important}' });   // as on an iPhone, where scene titles start lower
      await page.evaluate(b => { settings.bigText = b; settings.motion = 'reduce'; saveSettings(); }, big);
      await newRun(page);
      const look = async (name, setup, root, box) => {
        const bad = await page.evaluate(async ([src, root, box]) => {
          const b2 = (0, eval)('(' + src + ')')(); updateUI(); resize(); updateUI();
          return [...(root ? T.dom(root) : []), ...(box !== null ? T.canvasBad(b2 || box) : [])];
        }, [setup.toString(), root, box === undefined ? null : box]);
        for (const b of bad) (found[`${name}: ${b.replace(/ -?\d+(\.\.|>).*$/, '')}`] ||= []).push(tag + b.slice(b.search(/ -?\d+(\.\.|>)/)));
        if (SHOTS && !big && (width === 390 || width === 360)) { await page.waitForTimeout(60); await page.screenshot({ path: `${SHOTS}/${width}-${name.replace(/\W+/g, '_')}.png` }); }
      };
      const CTRL = '#hud,#panel,#bNext,#next';
      const n = await page.evaluate(() => REGIONS.length);
      for (let i = 0; i < n; i++) {
        await look(`region ${i} play`, `()=>{ T.late(${i}); }`, '#wrap', 0);
        await look(`region ${i} banner`, `()=>{ S.banner=3; P.stars[regionKey()]=3; P.laurels[regionKey()]=1; }`, '#hud', 0);
        await look(`region ${i} cleared`, `()=>{ S.banner=0; S.towers=[]; delete P.laurels[regionKey()]; S.state=${i === n - 1 ? "'world'" : "'cleared'"}; S.result={stars:3,shown:3,t:99,best:3,seal:${i === n - 1}}; return [W/2-142,W/2+142]; }`, '#wrap', 0);
        await look(`region ${i} map`, `()=>{ openWorldMap(); }`, '#modal');
        await page.evaluate(() => closeModal());
      }
      await look('heroic cleared', () => { T.late(3); S.towers = []; S.heroic = true; S.state = 'cleared'; S.result = { stars: 3, shown: 3, t: 99, heroic: true }; return [98, 382]; }, '#wrap', 0);
      await look('cleared with heroic on offer', () => { T.late(3); S.towers = []; P.stars[regionKey()] = 3; delete P.laurels[regionKey()]; S.state = 'cleared'; S.afterClear = {}; S.result = { stars: 3, shown: 3, t: 99, best: 3 }; if (!canHeroic()) throw new Error('heroic should be on offer'); return [98, 382]; }, '#wrap', 0);
      // the wave strip at its fullest: every role, every trait, two bosses; then the longest threat lines
      const full = `S.wave=7; S.nextQueue=Object.keys(faction().units).flatMap(role=>Array.from({length:role==='boss'?2:88},()=>({role,traits:Object.keys(TRAITS).filter(k=>TRAITS[k].roles.includes(role)),n:8})));`;
      for (const fac of await page.evaluate(() => Object.keys(FACTIONS))) {
        await look(`boss strip ${fac}`, `()=>{ T.late(6); G.faction='${fac}'; ${full} }`, '#wrap', 0);
        await look(`scout report ${fac}`, `()=>{ openScout(); }`, '#modal'); await page.evaluate(() => closeModal());
      }
      for (const k of await page.evaluate(() => Object.keys(THREAT_COUNTER))) await look(`strip ${k}`, `()=>{ T.late(6); S.wave=6; S.nextQueue=Array.from({length:88},(_,i)=>({role:'${k}'==='tank'?'tank':'${k}'==='rush'?'swarm':'${k}'==='boss'&&!i?'boss':'grunt',traits:TRAITS['${k}']?['${k}']:[]})); }`, '#next');
      await look('strip no threat', () => { T.late(0); G.faction = 'goblins'; S.nextQueue = [{ role: 'grunt', traits: [] }]; }, '#next');
      await look('final wave', () => { T.late(6); S.wave = 8; S.nextQueue = null; S.waveActive = true; S.enemies = []; S.queue = Array.from({ length: 88 }, (_, i) => ({ role: i ? 'grunt' : 'boss', traits: [], n: 8 })); S.sizes = { 8: 200 }; }, '#wrap', 0);
      await look('region lost', () => { T.late(3); S.state = 'lost'; }, '#wrap', 0);
      for (const [nm, set] of [['main', ''], ['more', 'S.more=true;'], ['dismiss', 'S.more=true;S.sellArm=S.selected;$("bSell").onclick&&msg("x");S.sellArm=S.selected;'], ['move', 'S.moveMode=true;'], ['in a wave', 'S.waveActive=true;'], ['partner ready', 'S.selected.level=S.towers[5].level=8;'], ['ascend ready', 'S.selected.level=18;S.selected.rank=3;G.phase=11;G.sigils=99;S.gold=99999;']])
        await look(`hero bar ${nm}`, `()=>{ T.late(3); S.selected=S.towers[4]; describe(S.selected); ${set} }`, '#wrap', 0);
      await look('hero bar ascend', () => { T.late(3); S.selected = S.towers[4]; S.selected.level = 18; S.selected.rank = 3; }, '#wrap', 0);
      await look('hero bar train', () => { T.late(3); S.selected = S.towers[4]; S.selected.level = 11; S.selected.rank = 3; }, '#wrap', 0);
      await look('hero bar heroic', () => { T.late(3); S.selected = S.towers[4]; S.state = 'cleared'; P.stars[regionKey()] = 3; }, '#wrap', 0);
      await look('fuse labels at the edges', () => { T.late(3); S.towers.forEach((t, i) => { t.x = 40 + i % 2 * 40; t.y = 100 + i * 20; t.cls = [i % 2 ? 'druid' : 'sorcerer']; }); const t = S.towers[0]; S.selected = t; S.drag = { t, kind: 'move', x: 60, y: 300, spot: [60, 300], over: null }; view.ox = 0; panTo(view.oy, 0); }, null, 0);
      await look('drag onto a partner', () => { T.late(3); const [t, o] = [S.towers[4], S.towers[5]]; o.x = 30; o.level = 1; S.selected = t; S.drag = { t, kind: 'move', x: 34, y: 338, spot: null, over: o }; view.ox = 0; panTo(view.oy, 0); }, null, 0);
      await page.evaluate(() => { S.drag = null; });
      await look('forts row', () => { T.late(9); G.fortRow = true; }, '#wrap', 0);
      await look('forts cancel', () => { S.fortPlacing = 'barricade'; }, '#wrap', 0);
      await look('call early', () => { G.fortRow = false; T.late(9); S.waveActive = true; S.wave = 7; S.queue = []; S.enemies = []; }, '#wrap', 0);
      await look("many traits", () => { T.late(9); S.nextQueue = ["scout", "grunt", "tank", "swarm"].flatMap(r => Array.from({ length: 40 }, () => ({ role: r, traits: Object.keys(TRAITS).filter(k => TRAITS[k].roles.includes(r)) }))); }, "#wrap", 0);
      await look('auto start', () => { T.late(9); S.autoT = 4; }, '#wrap', 0);
      await look('placing', () => { T.late(9); S.placing = true; G.build = 'halfling'; }, '#wrap', 0);
      await look('terrain hint', () => { T.late(0); S.towers = []; S.placing = true; S.hover = [442, 180]; }, null, 0);
      await look('floating words', () => { T.late(9); S.towers = []; for (const [k, sk] of Object.entries(SKILLS)) emit('skillReady', { t: { x: 24, y: 120 + 20 * Object.keys(SKILLS).indexOf(k), cls: [k] }, k });
        S.fx.push({ k: 'txt', x: 440, y: 300, s: `{book} New codex page! +${CODEX_REWARD}{coin}`, c: '#fff', t: 2, m: 2 }, { k: 'txt', x: 10, y: 330, s: '"The dragon takes wing!"', c: '#fff', t: 2, m: 2 }); }, null, 0);
      const tut = await page.evaluate(() => TUTORIAL.length), tips = await page.evaluate(() => Object.keys(TIPS));
      for (let i = 0; i < tut; i++) await look(`tutorial ${i}`, `()=>{ T.late(0); G.phase=1; S.towers=[]; P.tutorial=${i}; S.tip={k:'x',text:TUTORIAL[${i}].text,t:9}; P.tutorial=999; }`, null, 0);
      for (const k of tips) await look(`tip ${k}`, `()=>{ T.late(0); S.towers=[]; S.tip={k:'${k}',text:TIPS['${k}'].text,t:9}; }`, null, 0);
      for (const [k, i] of await page.evaluate(() => Object.keys(LESSONS).flatMap(k => LESSONS[k].steps.map((_, i) => [k, i])))) {   // the coach, with the longest names, on the map and over the sheet
        await look(`lesson ${k} ${i}`, `()=>{ T.late(3); G.side=null; startLesson('${k}','map'); for(const t of S.towers) t.look.name='Wilhelmina Thorn'; G.side.step=${i}; lessonEnter(); }`, '#wrap', 0);
        await look(`lesson ${k} ${i} sheet`, `()=>{ openSheet(S.towers[0],'asc'); const c=$('coach'); if($('coachText').getBoundingClientRect().bottom>c.getBoundingClientRect().bottom-2) throw new Error('the coach text is too tall: '+$('coachText').textContent); }`, '#coach');
        await page.evaluate(() => { closeModal(); G.side = null; document.body.classList.remove('lesson'); }); }
      for (const k of await page.evaluate(() => Object.keys(LESSONS))) { await look(`guide ${k}`, `()=>{ T.late(3); S.towers.forEach(t=>{ t.look.name='Wilhelmina Thorn'; t.level=1; t.rank=0; }); S.towers[4].level=6; openGuide('${k}'); }`, '#modal'); await page.evaluate(() => closeModal());
        await look(`lesson offer ${k}`, `()=>{ T.late(3); S.towers.forEach(t=>t.look.name='Wilhelmina Thorn'); P.lessons=Object.fromEntries(Object.keys(LESSONS).map(q=>[q,1])); delete P.lessons.${k}; const o=LESSONS.${k}.offer; LESSONS.${k}.offer=()=>true; emit('clear'); LESSONS.${k}.offer=o; if(!$('lsGo')) throw new Error('no offer'); }`, '#modal'); await page.evaluate(() => closeModal()); }
      const M = { camp: 'openCamp()', hall: 'openHall()', codex: '(Object.keys(CODEX_LORE).forEach(k=>P.codex[k]=1),openCodex())', settings: 'openSettings()', 'save code': 'openSaveCode()', stats: 'exportStats()',
        expedition: '(P.expedition.best=12345,P.expedition.runs=12345,P.expedition.wins=12345,openExpedition())', faction: '(G.needFaction=true,chooseFaction())', 'faction with a story': '(questLine=()=>"Joins Hobgoblin Warlords",chooseFaction())', decree: 'chooseMutator()', class: 'chooseClass(S.towers[4])', partners: '(S.gold=300,S.towers[5].level=1,openPartners(S.towers[4]))', 'partners ready': 'openPartners(S.towers[4])', 'merge card': 'openMergeCard(S.towers[4],S.towers[5])', 'merge card five': '(S.towers[2].cls=["cleric","fighter","wizard"],openMergeCard(S.towers[0],S.towers[2]))', 'merge card short': '(S.gold=1,S.towers[4].level=S.towers[5].level=1,openMergeCard(S.towers[4],S.towers[5]))', ability: '(S.towers[3].abil=[],chooseAbility(S.towers[3]))',
        'new game': 'confirmNewGame()', advice: '$("hHow").onclick()',
        report: '(S.towers.forEach(t=>t.look.name="Wilhelmina Thorn"),S.aar={leaks:Array.from({length:40},(_,i)=>({role:["grunt","tank","boss","scout"][i%4],traits:Object.keys(TRAITS).slice(0,3),fogged:i%2>0,lives:1}))},T.tally(),openReport())', 'battle stats': '(T.tally(),openBattle())' };
      for (const [k, code] of Object.entries(M)) { await look(`modal ${k}`, `()=>{ T.late(3); S.towers.forEach(t=>t.look.name='Wilhelmina Thorn'); ${code}; }`, '#modal'); await page.evaluate(() => closeModal()); }
      for (let i = 0; i < n; i++) { await look(`daily ${i}`, `()=>{ window._ds||=dailySpec; dailySpec=()=>({date:'2026-12-22',region:${i},faction:'dragonkin' in FACTIONS?'dragonkin':Object.keys(FACTIONS)[2],twist:Object.keys(DAILY.twists)[${i}%Object.keys(DAILY.twists).length],sp:'halfling',seed:1}); openDaily(); }`, '#modal'); await page.evaluate(() => closeModal()); }
      for (const k of ['stats', 'growth']) for (const sp of ['human', 'elf', 'dwarf', 'halfling']) await look(`sheet ${k}, every bloodline, ${sp} leads`, `()=>{ T.late(3); const t=S.towers[3]; t.sp='${sp}'; t.kin=Object.keys(SPECIES).filter(x=>x!==t.sp); t.pot=Object.fromEntries(Object.keys(POTENTIAL).map((r,i)=>[r,(i+Object.keys(SPECIES).indexOf('${sp}'))%5+1])); t.ins=99999; t.abil=abilityPool(t).filter(a=>ABILITIES[a].sp); sheetTab='${k}'; openSheet(t); }`, '#modal', null);
      for (const n of [3, 4]) await look(`sheet look, ${n} classes`, `()=>{ T.late(3); const t=S.towers[3]; t.cls=Object.keys(CLASSES).slice(0,${n}); sheetTab='look'; openSheet(t); }`, '#frame');
      for (const [k, h] of [['stats', 3], ['growth', 3], ['growth', 4], ['look', 3]]) { await look(`sheet ${k} ${h}`, `()=>{ T.late(3); T.tally(); const t=S.towers[${h}]; t.look.name='Wilhelmina Thorn'; t.ins=99999; if(${h}===4){ t.level=18; t.rank=3; } t.abil=abilityPool(t).slice(0,4); sheetTab='${k}'; openSheet(t); }`, '#modal'); await page.evaluate(() => closeModal()); }
      await page.evaluate(() => { closeModal(); });
      await look('merge scene', () => { T.late(3); const [a, b] = [S.towers[4], S.towers[5]]; const m = { ...a, cls: ['druid', 'sorcerer'] }; openMerge({ t: m, from: [a, b], before: 99999, after: 1234567, fresh: true }); merge.T = merge.hit + 5; mergeStep(0); }, '#merge');
      await look('merge scene five', () => { closeMerge(); const [a, b] = [S.towers[4], S.towers[5]]; const m = { ...a, cls: Object.keys(CLASSES) }; openMerge({ t: m, from: [S.towers[0], b], before: 99999, after: 1234567, fresh: true }); merge.T = merge.hit + 5; mergeStep(0); }, '#merge');
      await page.evaluate(() => closeMerge());
      await look('ascend scene', () => { T.late(3); const t = S.towers[4]; t.level = 18; t.rank = 3; t.look.name = 'Wilhelmina Thorn'; G.sigils = 99; S.gold = 99999; ascend(t); merge.T = merge.hit + 5; mergeStep(0); }, '#merge');
      await page.evaluate(() => closeMerge());
      for (const fac of await page.evaluate(() => Object.keys(FACTIONS))) for (const i of [3, 9]) {   // arrival scene: eight heroes, two bosses, every new trait, a long line
        await look(`arrival ${fac} ${i}`, `()=>{ T.late(${i}); G.faction='${fac}'; G.mutator='twin'; const t=S.towers[0]; S.towers.push({...t},{...t}); P.seen={}; for(const k in TRAITS){ TRAITS[k].was=TRAITS[k].from; TRAITS[k].from=${i}===3&&!['healer','split'].includes(k)?globalWave(1):0; } STORY['${fac}:${i}']=[{who:'hero',text:'We held the bridge at dawn and we will hold this road too, whatever comes down it.'},{who:'boss',text:'x'}]; openScene(); for(const k in TRAITS) TRAITS[k].from=TRAITS[k].was; }`, '#scene');
        const low = await page.evaluate(() => { const r = e => $(e).getBoundingClientRect(), ids = ['scFoes', 'scNew', 'scSay', 'scParty', 'scTap'].map(r).filter(b => b.height); return Math.min(...ids.slice(1).map((b, i) => b.top - ids[i].bottom), innerHeight - ids.at(-1).bottom, r('scBoss').top - Math.max(...[...$('scTitle').children].map(e => e.getBoundingClientRect().bottom))); });
        if (low < -0.5) (found[`arrival ${fac} ${i}: words overlap`] ||= []).push(`${tag} by ${Math.round(-low)} px`);
        await page.evaluate(() => { closeScene(); delete STORY[`${G.faction}:${S.regionIdx}`]; closeModal(); }); }
      // the muster: eight heroes with everything to show, each in front in turn; then a first class
      const mus = await page.evaluate(() => { settings.scenes = true; const bad = []; T.late(9); const t0 = S.towers[0]; S.towers.push(...[1, 2].map(n => ({ ...t0, uid: t0.uid + n })));
        S.towers.forEach((t, i) => { t.look = { ...t.look, name: 'Wilhelmina Thorn' }; t.rank = i % 5; t.level = 22; t.abil = abilityPool({ ...t, abil: [] }); t.pot = Object.fromEntries(Object.keys(POTENTIAL).map((r, k) => [r, 5 - k % 3])); t.was = { lv: 1, rank: 0, cls: 0, abil: i % 2 ? [...t.abil] : [], pot: {} }; t.deeds = [{ k: 'boss', r: 8, x: 'The Marquess of Damp and Other Things' }]; });
        openMuster(); for (const t of S.towers) { musterPick(t); musterDraw(); const R = ['muName', 'muNews', 'muSay', 'muRow', 'muTap'].map(k => $(k).getBoundingClientRect()), low = Math.min(...R.slice(1).map((b, j) => b.top - R[j].bottom), innerHeight - R.at(-1).bottom); if (low < -0.5) bad.push(`overlaps by ${Math.round(-low)} px`); bad.push(...T.dom('#muster')); }
        return [...new Set(bad)]; });
      for (const b of mus) (found[`muster: ${b.replace(/ -?\d+(\.\.|>).*$/, '')}`] ||= []).push(tag);
      if (SHOTS && !big && (width === 390 || width === 360)) { await page.waitForTimeout(200); await page.screenshot({ path: `${SHOTS}/${width}-muster.png` }); }
      await page.evaluate(() => { closeMuster(); closeModal(); settings.scenes = false; });
      for (const k of await page.evaluate(() => Object.keys(CLASSES))) { await look(`calling ${k}`, `()=>{ T.late(3); const t=S.towers[4]; t.look.name='Wilhelmina Thorn'; t.sp='elf'; t.cls=['${k}']; openCalling(t); merge.T=merge.hit+5; mergeStep(0); }`, '#merge'); await page.evaluate(() => closeMerge()); }
      // campaign stories: every arrival line and every campfire box, with eight long-named heroes
      const tale = await page.evaluate(() => { settings.scenes = true; const bad = {}, note = (k, w) => { (bad[k] ||= []).push(w); };
        for (const id of Object.keys(STORIES)) for (let i = 0; i < REGIONS.length; i++) {
          T.late(i); const t = S.towers[0]; S.towers.push(...[1, 2].map(n => ({ ...t, uid: t.uid + n }))); for (const h of S.towers) h.deeds = [{ k: 'boss', r: 9, x: 'Hobgoblin Warlord' }]; { const h = S.towers[i % 4]; G.mc = { uid: h.uid, sp: h.sp, look: h.look }; } G.faction = STORIES[id].foe; G.mutator = null; G.told = ''; for (const k in TRAITS) P.seen[k] = 1;
          G.story = { id, phase: G.phase, from: 0, c: {}, p: {}, fx: [] }; if (i > 3) G.story.pet = 'Wilhelmina';
          openScene(); for (let n = 0; n < 9 && scene; n++) { scene.T = 1e3; sceneStep(0); const R = ['scSay', 'scParty', 'scTap'].map(k => $(k).getBoundingClientRect()).filter(b => b.height), low = Math.min(...R.slice(1).map((b, j) => b.top - R[j].bottom), innerHeight - R.at(-1).bottom, $('scBoss').getBoundingClientRect().top - Math.max(...[...$('scTitle').children].map(e => e.getBoundingClientRect().bottom)));
            if (low < -0.5) note(`${id} ${i} arrival overlaps`, Math.round(-low) + ' px: ' + $('scSay').textContent); T.dom('#scene').forEach(b => note(`${id} ${i} arrival`, b)); scene.lines.length > n + 1 ? sceneTap() : closeScene(); } if (scene) closeScene();
          S.state = i === 9 ? 'world' : 'cleared'; openTalk(); for (let n = 0; talk && n < 80; n++) { const b = $('tkBox'); if (b.scrollHeight > b.clientHeight + 1 && $('tkPick').children.length < 6) note(`${id} ${i} campfire box scrolls`, `${b.scrollHeight}>${b.clientHeight} ${$('tkText').textContent}`);
            if (b.getBoundingClientRect().top < 0) note(`${id} ${i} campfire box`, 'off screen'); if ($('tkPick').children.length || !n) T.dom('#talk').forEach(q => note(`${id} ${i} campfire`, q)); talk.T += 1; const o = $('tkPick').querySelector('button'); o ? o.click() : talkTap(); } }
        for (const id of Object.keys(STORIES)) for (const sp in SPECIES) { T.late(0); G.phase = 1; S.towers = []; G.faction = STORIES[id].foe; G.mc = { uid: 'm', sp, look: { ...newLook(sp), name: 'Wilhelmina Thorn' } }; G.story = { id, phase: 1, from: 0, c: {}, p: {}, fx: [] };
          openIntro(() => {}); for (let n = 0; talk && n < 40; n++) { const b = $('tkBox'); if (b.scrollHeight > b.clientHeight + 1) note(`${id} ${sp} opening box scrolls`, $('tkText').textContent); T.dom('#talk').forEach(q => note(`${id} ${sp} opening`, q)); talk.T += 1; const o = $('tkPick').querySelector('button'); o ? o.click() : talkTap(); } }
        closeModal(); return bad; });
      for (const [k, v] of Object.entries(tale)) (found[k] ||= []).push(tag + ' ' + v.slice(0, 3).join(' / '));
      const camp = (id, i, pick) => `()=>{ if(talk){ talk.items=[]; talk.after=null; endTalk(); } T.late(${i}); G.told=''; G.faction=STORIES['${id}'].foe; G.story={id:'${id}',phase:G.phase,from:0,c:{},p:{},fx:[]}; S.state='cleared'; openTalk(); ${pick ? 'talkSkip();' : ''} talk.T+=1; talkDraw(); }`;
      for (const id of await page.evaluate(() => Object.keys(STORIES))) for (const [i, pick] of [[1, 0], [3, 1], [6, 1]]) await look(`campfire ${id} ${i}`, camp(id, i, pick), '#talk');
      await look('hero pick', () => { talk.items = []; talk.pick = null; endTalk(); T.late(0); chooseHero(() => {}, closeModal); }, '#card'); await page.evaluate(() => closeModal());
      for (const sp of ['human', 'dwarf']) await look(`opening ${sp}`, `()=>{ if(talk){ talk=null; } T.late(0); G.phase=1; S.towers=[]; G.faction='goblins'; G.mc={uid:'m',sp:'${sp}',look:{...newLook('${sp}'),name:'Wilhelmina Thorn'}}; G.story={id:'nib',phase:1,from:0,c:{},p:{},fx:[]}; openIntro(()=>{}); talk.T=1; talkTap(); }`, '#talk');
      await page.evaluate(() => { talk.pick = null; talk.items = []; endTalk(); G.mc = null; });
      await look('campfire words', () => { T.late(6); G.faction = 'dragonkin'; G.story = { id: 'hatchling', phase: G.phase, from: 0, c: {}, p: {}, fx: [] }; talk = null; openJournal(); }, '#modal');
      await page.evaluate(() => { closeModal(); settings.scenes = false; G.story = null; G.mc = null; });
      for (const mode of ['daily', 'expedition']) {
        await look(`${mode} play`, `()=>{ start${mode === 'daily' ? 'Daily' : 'Expedition'}(); if(G.side.order){ G.side.leg=1; G.side.order=[0,3,8,9]; G.side.waves=1234; loadRegion(3); } S.banner=3; }`, '#wrap', 0);
        await look(`${mode} cleared`, `()=>{ S.banner=0; S.state='done'; S.result=${mode === 'daily' ? '{stars:3,shown:3,t:99,best:3,daily:true,streak:1234}' : '{stars:0,shown:0,t:99,expedition:true,last:false}'}; return [98,382]; }`, '#wrap', 0);
        if (mode === 'expedition') { await look('boon', () => { G.side.picks = 3; offerBoon(); }, '#modal'); await page.evaluate(() => closeModal()); }
        await page.evaluate(() => { G.side = null; T.late(3); hideHomeForTest = 0; }).catch(() => {});
      }
      await look('home', () => { G.started = true; T.late(3); S.wave = 8; P.daily.best[today()] = 3; P.expedition.best = 12345; showHome(); }, '#home');
      if (errors.length) throw new Error(errors.join(' | '));
    } finally { await browser.close(); }
  };
  const todo = [...SIZES], worker = async () => { while (todo.length) await one(todo.shift()); };
  await Promise.all([worker(), worker(), worker()]);   // three phones at a time
  const list = Object.entries(found);
  if (list.length) console.log(list.map(([k, v]) => `  ${k}\n      ${v.join('; ')}`).join('\n'));
  check(!list.length, `no text is cut off or leaves its box (${list.length} problems)`);
})().catch(e => { console.error(e.message || e); process.exit(1); });
