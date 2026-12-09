/* AniWave — Anime Streaming App */
/* Live Jikan v4 API client lives in js/api.js (apiFetch, apiGetCached). */
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

/* ---------- Fallback data (if API rate-limited) ---------- */
const FALLBACK = [
  {mal_id:21, title:'ONE PIECE', title_japanese:'ワンピース', images:{jpg:{large_image_url:'https://cdn.myanimelist.net/images/anime/6/73245l.jpg'}}, score:8.72, scored_by:1200000, type:'TV', episodes:1100, status:'Currently Airing', synopsis:'Gol D. Roger, the man thought to be the King of the Pirates, is set to be executed... Monkey D. Luffy sets sail to find the One Piece.', genres:[{name:'Action'},{name:'Adventure'},{name:'Fantasy'}], season:'Spring', year:1999, duration:'24 min per ep', rating:'PG-13'},
  {mal_id:20, title:'NARUTO', title_japanese:'ナルト', images:{jpg:{large_image_url:'https://cdn.myanimelist.net/images/anime/9/76662l.jpg'}}, score:8.0, scored_by:2000000, type:'TV', episodes:220, status:'Finished Airing', synopsis:'Naruto Uzumaki, a hyperactive and knuckle-headed ninja, lives in Konohagakure...', genres:[{name:'Action'},{name:'Adventure'}], season:'Fall', year:2002, duration:'23 min per ep', rating:'PG-13'},
  {mal_id:1, title:'Cowboy Bebop', title_japanese:'カウボーイ・ビバップ', images:{jpg:{large_image_url:'https://cdn.myanimelist.net/images/anime/4/19644l.jpg'}}, score:8.9, scored_by:900000, type:'TV', episodes:26, status:'Finished Airing', synopsis:'In the year 2071, humanity has colonized several of the planets and moons of the solar system...', genres:[{name:'Action'},{name:'Sci-Fi'}], season:'Spring', year:1998, duration:'24 min per ep', rating:'R'},
  {mal_id:30, title:'Neon Genesis Evangelion', title_japanese:'新世紀エヴァンゲリオン', images:{jpg:{large_image_url:'https://cdn.myanimelist.net/images/anime/10/78745l.jpg'}}, score:8.35, scored_by:400000, type:'TV', episodes:26, status:'Finished Airing', synopsis:'Fifteen years after the Second Impact, Shinji Ikari is called to Tokyo-3...', genres:[{name:'Action'},{name:'Drama'},{name:'Sci-Fi'}], season:'Fall', year:1995, duration:'24 min per ep', rating:'PG-13'},
  {mal_id:1535, title:'Death Note', title_japanese:'デスノート', images:{jpg:{large_image_url:'https://cdn.myanimelist.net/images/anime/9/9453l.jpg'}}, score:8.62, scored_by:4000000, type:'TV', episodes:37, status:'Finished Airing', synopsis:'A high school student discovers a supernatural notebook that allows him to kill anyone by writing their name in it...', genres:[{name:'Supernatural'},{name:'Thriller'}], season:'Fall', year:2006, duration:'23 min per ep', rating:'R'},
  {mal_id:5114, title:'Fullmetal Alchemist: Brotherhood', title_japanese:'鋼の錬金術師', images:{jpg:{large_image_url:'https://cdn.myanimelist.net/images/anime/1208/94745l.jpg'}}, score:9.1, scored_by:3200000, type:'TV', episodes:64, status:'Finished Airing', synopsis:'Two brothers search for the Philosopher\'s Stone to restore their bodies after a failed alchemical ritual...', genres:[{name:'Action'},{name:'Adventure'},{name:'Drama'}], season:'Spring', year:2009, duration:'24 min per ep', rating:'R'},
  {mal_id:9253, title:'Steins;Gate', title_japanese:'シュタインズ・ゲート', images:{jpg:{large_image_url:'https://cdn.myanimelist.net/images/anime/5/73199l.jpg'}}, score:9.07, scored_by:2300000, type:'TV', episodes:24, status:'Finished Airing', synopsis:'A self-proclaimed mad scientist discovers a way to send messages to the past...', genres:[{name:'Sci-Fi'},{name:'Thriller'}], season:'Spring', year:2011, duration:'24 min per ep', rating:'PG-13'},
  {mal_id:16498, title:'Shingeki no Kyojin', title_japanese:'進撃の巨人', images:{jpg:{large_image_url:'https://cdn.myanimelist.net/images/anime/10/47347l.jpg'}}, score:9.05, scored_by:3800000, type:'TV', episodes:75, status:'Finished Airing', synopsis:'Humanity fights for survival against giant humanoid Titans...', genres:[{name:'Action'},{name:'Drama'},{name:'Fantasy'}], season:'Spring', year:2013, duration:'24 min per ep', rating:'R'},
  {mal_id:40748, title:'Jujutsu Kaisen', title_japanese:'呪術廻戦', images:{jpg:{large_image_url:'https://cdn.myanimelist.net/images/anime/1171/109222l.jpg'}}, score:8.6, scored_by:1800000, type:'TV', episodes:47, status:'Currently Airing', synopsis:'Yuji Itadori swallows a cursed talisman to save his friends and becomes host to a powerful curse...', genres:[{name:'Action'},{name:'Supernatural'}], season:'Fall', year:2020, duration:'24 min per ep', rating:'R'},
  {mal_id:38000, title:'Kimetsu no Yaiba', title_japanese:'鬼滅の刃', images:{jpg:{large_image_url:'https://cdn.myanimelist.net/images/anime/1286/99889l.jpg'}}, score:8.7, scored_by:1500000, type:'TV', episodes:55, status:'Currently Airing', synopsis:'Tanjiro Kamado becomes a demon slayer after his family is slaughtered and his sister turned into a demon...', genres:[{name:'Action'},{name:'Fantasy'}], season:'Spring', year:2019, duration:'24 min per ep', rating:'R'},
  {mal_id:52991, title:'Sousou no Frieren', title_japanese:'葬送のフリーレン', images:{jpg:{large_image_url:'https://cdn.myanimelist.net/images/anime/1015/138006l.jpg'}}, score:9.3, scored_by:900000, type:'TV', episodes:28, status:'Finished Airing', synopsis:'After the party of heroes defeats the Demon King, the elven mage Frieren reflects on the fleeting nature of life...', genres:[{name:'Adventure'},{name:'Drama'},{name:'Fantasy'}], season:'Fall', year:2023, duration:'24 min per ep', rating:'PG-13'},
];

function readStorage(key){
  try { const value = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(value) ? value : []; }
  catch { return []; }
}

/* ---------- State ---------- */
let state = {
  heroList: [], heroIndex: 0, heroTimer: null,
  browse: [], browsePage: 1, browseTotal: 0,
  genre: 'all', searchQuery: '',
  current: null, currentEps: [], currentEp: 1,
  myList: readStorage('aniwave_mylist'),
  continueWatching: readStorage('aniwave_continue'),
  playing: false, progress: 0, progressTimer: null, duration: 1440
};

/* ---------- Helpers ---------- */
const img = a => a?.images?.jpg?.large_image_url || a?.images?.jpg?.image_url || 'https://picsum.photos/seed/'+(a?.mal_id||1)+'/400/600';
const fmtNum = n => n ? (n>=1e6 ? (n/1e6).toFixed(1)+'M' : n>=1e3 ? (n/1e3).toFixed(1)+'K' : n) : '—';
const esc = s => String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function saveList(){ localStorage.setItem('aniwave_mylist', JSON.stringify(state.myList)); updateListBadge(); }
function saveContinue(){ localStorage.setItem('aniwave_continue', JSON.stringify(state.continueWatching)); }
function updateListBadge(){ $('#myListCount').textContent = state.myList.length; }
function inList(id){ return state.myList.some(x=>x.mal_id===id); }

const sleep = ms => new Promise(r=>setTimeout(r,ms));

/* ---------- Live API status indicator ---------- */
const API_STATUS_META = {
  'live':         { label: 'Live',   cls: 'is-live' },
  'rate-limited': { label: 'Throttled', cls: 'is-throttled' },
  'offline':      { label: 'Offline', cls: 'is-offline' }
};
function renderApiStatus(status){
  const el = $('#apiStatus');
  if(!el) return;
  const meta = API_STATUS_META[status] || API_STATUS_META['live'];
  el.className = 'api-status ' + meta.cls;
  el.innerHTML = `<i class="api-dot"></i>${meta.label}`;
  el.title = status === 'live'
    ? 'Connected to the live Jikan / MyAnimeList API'
    : status === 'rate-limited'
      ? 'Jikan rate limit reached — requests are being throttled'
      : 'Live API unreachable — showing the offline catalogue';
}
window.addEventListener('apistatus', e => renderApiStatus(e.detail));
renderApiStatus('live');

/* ---------- Load pacing (relaxed / much slower) ---------- */
const PACE = {
  stepDelay: 100,      // gap between loading each row (ms)
  stagger: 35,         // delay added per skeleton when rows reveal
  browseStagger: 20,    // delay added per card when browse grid reveals
  minSkeleton: 200     // every request stays in the skeleton state at least this long
};

/* Resolves after the API call settles OR the slow minimum passes —
   whichever comes LAST, so the UI visibly takes its time. */
async function paced(promise, min = PACE.minSkeleton){
  const started = Date.now();
  let result;
  try { result = await promise; }
  finally {
    const remaining = min - (Date.now() - started);
    if(remaining > 0) await sleep(remaining);
  }
  return result;
}

/* Inserts already-built HTML a few hundred ms apart with a fade-in,
   so rows and grids fill in progressively instead of snapping in. */
function revealStaggered(el, html, step){
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  const items = [...tmp.children];
  el.innerHTML = '';
  items.forEach((node, i) => {
    node.classList.add('reveal');
    node.style.animationDelay = (i * step) + 'ms';
    el.appendChild(node);
  });
}

/* ---------- Toast ---------- */
function showToast(msg, type='info'){
  const t = document.createElement('div');
  t.className = 'toast '+type; t.textContent = msg;
  $('#toasts').appendChild(t);
  setTimeout(()=>{ t.classList.add('out'); setTimeout(()=>t.remove(),300); }, 3200);
}

/* ---------- Header ---------- */
window.addEventListener('scroll', ()=>{
  $('#header').classList.toggle('scrolled', scrollY>30);
  const h = document.documentElement;
  $('#topProgress').style.width = (scrollY/(h.scrollHeight-innerHeight)*100)+'%';
});
function toggleMobileMenu(){ const m=$('#mobileMenu'); m.style.display = m.style.display==='none'?'flex':'none'; }
function setNav(name, e){
  if(e) e.preventDefault();
  $$('.nav-link').forEach(a=>a.classList.toggle('active', a.dataset.nav===name));
  $$('.bottom-nav a').forEach(a=>a.classList.remove('active'));
  $('#mobileMenu').style.display='none';
  if(name==='home') scrollTo({top:0,behavior:'smooth'});
  else document.getElementById(name)?.scrollIntoView({behavior:'smooth'});
}
function goHome(e){ e.preventDefault(); setNav('home',e); }
function focusSearch(e){ e.preventDefault(); $('#searchInput').focus(); $('#searchInput').scrollIntoView({behavior:'smooth',block:'center'}); }

/* ---------- Hero ---------- */
function renderHero(){
  const a = state.heroList[state.heroIndex];
  if(!a) return;
  const bg = $('#heroBg');
  bg.style.opacity = 0;
  const pre = new Image();
  pre.onload = ()=>{ bg.style.backgroundImage = `url(${img(a)})`; bg.style.opacity = 1; };
  pre.src = img(a);
  $('#heroPoster').src = img(a);
  $('#heroTitle').textContent = a.title;
  $('#heroDesc').textContent = a.synopsis || 'No synopsis available.';
  $('#heroBadges').innerHTML = `
    <span class="badge hot">${state.heroIndex===0?'Top rated':'Featured'}</span>
    <span class="badge score">★ ${a.score||'N/A'}</span>
    <span class="badge glass">${a.type||'TV'}</span>
    <span class="badge glass">${a.status||''}</span>`;
  $('#heroMeta').innerHTML = `
    <span class="star">★ ${a.score||'—'}</span>
    <span>${a.year||''}</span><span>•</span><span>${a.episodes||'?'} Episodes</span><span>•</span>
    <span>${(a.genres||[]).map(g=>g.name).slice(0,3).join(' · ')}</span>`;
  $('#heroStats').innerHTML = `
    <div><strong>${fmtNum(a.scored_by)}</strong>Members</div>
    <div><strong>${a.duration||'24 min'}</strong>Per Episode</div>
    <div><strong>${a.rating||'PG-13'}</strong>Rating</div>`;
  $('#heroDots').innerHTML = state.heroList.map((_,i)=>`<button class="${i===state.heroIndex?'active':''}" onclick="goHero(${i})" aria-label="slide ${i+1}"></button>`).join('');
  updateHeroListBtn();
}
function goHero(i){ state.heroIndex = i; renderHero(); restartHeroTimer(); }
function heroNav(d){ if (!state.heroList.length) return; state.heroIndex = (state.heroIndex + d + state.heroList.length) % state.heroList.length; renderHero(); restartHeroTimer(); }
function restartHeroTimer(){ clearInterval(state.heroTimer); if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) state.heroTimer = setInterval(()=>heroNav(1), 10000); }
function updateHeroListBtn(){
  const a = state.heroList[state.heroIndex];
  if(!a) return;
  const inL = inList(a.mal_id);
  $('#heroListIcon').textContent = inL ? '✓' : '＋';
  $('#heroListText').textContent = inL ? 'In My List' : 'My List';
  $('#heroListBtn').classList.toggle('in-list', inL);
}
function playHero(){ const a = state.heroList[state.heroIndex]; if(a) openDetail(a.mal_id); }
function toggleHeroList(){ const a = state.heroList[state.heroIndex]; if(a) toggleMyList(a); }

/* ---------- Cards ---------- */
function cardHTML(a, rank=null){
  const inL = inList(a.mal_id);
  const cw = state.continueWatching.find(x=>x.mal_id===a.mal_id);
  return `<article class="anime-card" tabindex="0" role="button" aria-label="View details for ${esc(a.title)}" onclick="openDetail(${a.mal_id})">
    <div class="poster-wrap">
      <img class="poster" src="${img(a)}" alt="${esc(a.title)}" loading="lazy" onerror="this.src='https://picsum.photos/seed/${a.mal_id}/400/600'">
      ${rank!==null ? `<span class="card-rank">#${rank}</span>` : (a.score?`<span class="card-score">★ ${a.score}</span>`:'')}
      ${a.type?`<span class="card-type">${a.type}</span>`:''}
      <div class="card-overlay">
        <span class="mini-play">▶</span>
        <div class="ov-meta">${a.year||''} · ${a.episodes||'?'} eps<br>${(a.genres||[]).map(g=>g.name).slice(0,2).join(', ')}</div>
      </div>
    </div>
    <h3 class="card-title">${esc(a.title)}</h3>
    <p class="card-sub">${a.year||''} · ${a.type||''} ${inL?'· ❤️':''}</p>
    ${cw?`<div class="card-progress"><i style="width:${cw.progress||30}%"></i></div><p class="card-sub">Ep ${cw.ep} · ${cw.progress||30}% watched</p>`:''}
  </article>`;
}
function skeletonRow(n=8){ return Array.from({length:n},()=>'<div class="skeleton" style="flex:0 0 180px"></div>').join(''); }
function renderRow(elId, list, withRank=false){
  const el = document.getElementById(elId);
  if(!list?.length){ el.innerHTML = '<p style="color:var(--muted);padding:20px">No anime found.</p>'; return; }
  el.innerHTML = list.map((a,i)=>cardHTML(a, withRank?i+1:null)).join('');
}
function scrollRow(id, dir){ document.getElementById(id).scrollBy({left: dir*600, behavior:'smooth'}); }

/* ---------- Loading data ---------- */
/* If the live API hasn't answered within this long, show the offline
 * catalogue right away (live data replaces it when it arrives). This
 * guarantees the page never sits on skeletons / "Loading..." forever. */
const FALLBACK_AFTER = 4000;

function renderRowData(id, list, ranked){
  const el = document.getElementById(id);
  if(!el) return;
  let html;
  if(!list?.length) html = '<p style="color:var(--muted);padding:20px">No anime found.</p>';
  else html = list.map((a,i)=>cardHTML(a, ranked?i+1:null)).join('');
  revealStaggered(el, html, PACE.stagger);
}

/* Renders a section as soon as its own request settles — sections no
 * longer wait for each other. If the request is slow, the fallback
 * catalogue is painted first and swapped for live data on arrival. */
function settleSection(promise, render){
  let painted = false;
  const safeRender = (res) => { try { render(res); } catch(e){ console.error('section render failed', e); } };
  const timer = setTimeout(() => { if(!painted){ painted = true; safeRender(null); } }, FALLBACK_AFTER);
  promise.then(res => {
    clearTimeout(timer);
    safeRender(res);   // re-render even if the fallback already showed
    painted = true;
  }).catch(() => { clearTimeout(timer); if(!painted){ painted = true; safeRender(null); } });
}

async function loadAll(){
  const rows = ['#trendingRow', '#seasonalRow', '#airingRow'];
  rows.forEach(r => $(r).innerHTML = skeletonRow());
  $('#browseGrid').innerHTML = Array.from({length:12},()=>'<div class="skeleton"></div>').join('');

  const now = new Date();
  const seasons = ['Winter','Spring','Summer','Fall'];
  $('#seasonLabel').textContent = seasons[Math.floor(now.getMonth()/3)%4] + ' ' + now.getFullYear();

  const topP = paced(apiFetch('/top/anime?limit=10'));
  const airP = paced(apiFetch('/top/anime?filter=airing&limit=10'));
  const seaP = paced(apiFetch('/seasons/now?limit=10'));

  settleSection(topP, top => {
    const topList = top?.data?.length ? top.data : FALLBACK;
    state.heroList = topList.slice(0,5);
    renderHero(); restartHeroTimer();
    renderRowData('trendingRow', topList, true);
    $('#statAnime').textContent = fmtNum(top?.pagination?.items?.total || 28000);
  });
  settleSection(airP, airing => {
    renderRowData('airingRow', airing?.data?.length ? airing.data : FALLBACK.slice(4), false);
  });
  settleSection(seaP, seasonal => {
    renderRowData('seasonalRow', seasonal?.data?.length ? seasonal.data : FALLBACK.slice(2,10), false);
  });

  await loadBrowse(true);
  renderContinue();
  updateListBadge();
}

async function loadBrowse(reset=false){
  if(browseBusy){                // slow loads can overlap — queue one re-run instead of stacking
    if(reset) browseQueuedReset = true;
    return;
  }
  browseBusy = true;
  if(reset){ state.browsePage = 1; state.browse = []; }
  const grid = $('#browseGrid');
  if(reset) grid.innerHTML = Array.from({length:12},()=>'<div class="skeleton"></div>').join('');
  $('#loadMoreBtn').disabled = true; $('#loadMoreBtn').textContent = 'Loading...';

  const sort = $('#sortSelect').value, type = $('#typeSelect').value;
  let path = `/anime?limit=24&page=${state.browsePage}&order_by=${sort}&sort=${sort === 'title' ? 'asc' : 'desc'}&sfw=true`;
  if(state.genre!=='all') path += `&genres=${state.genre}`;
  if(type) path += `&type=${type}`;
  if(state.searchQuery) path += `&q=${encodeURIComponent(state.searchQuery)}`;

  const fetchP = paced(apiFetch(path, false));
  const baseBrowse = state.browse.slice();   // paintBrowse always rebuilds from this base

  const paintBrowse = (j) => {
    let data = j?.data;
    if(!j){
      // fallback filtering
      let f = FALLBACK;
      if(state.searchQuery) f = f.filter(a=>a.title.toLowerCase().includes(state.searchQuery.toLowerCase()));
      if(state.genre!=='all'){
        const gmap = {'1':'Action','2':'Adventure','4':'Comedy','8':'Drama','10':'Fantasy','14':'Horror','22':'Romance','24':'Sci-Fi','30':'Sports','37':'Supernatural','41':'Thriller','46':'Award Winning'};
        f = f.filter(a=>(a.genres||[]).some(g=>g.name===gmap[state.genre]));
      }
      if(type) f = f.filter(a => (a.type || '').toLowerCase() === type.toLowerCase());
      data = state.browsePage === 1 ? f : [];
      state.browseTotal = f.length;
      state.browse = baseBrowse.concat(data);
    } else {
      state.browseTotal = j.pagination?.items?.total || data.length;
      state.browse = baseBrowse.concat(data);
    }
    const cardsHTML = state.browse.map(a=>cardHTML(a)).join('');
    revealStaggered(grid, cardsHTML || '<p style="grid-column:1/-1;color:var(--muted);text-align:center;padding:40px">No results. Try another search or genre.</p>', PACE.browseStagger);
    $('#gridInfo').textContent = `Showing ${state.browse.length} of ${fmtNum(state.browseTotal)} titles`;
    $('#loadMoreBtn').disabled = !j?.pagination?.has_next_page; $('#loadMoreBtn').textContent = j?.pagination?.has_next_page ? 'Load More Anime' : 'No more titles';
    $('#browseTitle').textContent = state.searchQuery ? `Results for "${state.searchQuery}"` : 'Browse Anime';
  };

  // Paint the offline catalogue if the API is slow, then swap in live
  // data when it arrives — the grid never stays on skeletons.
  let j = await Promise.race([fetchP, sleep(FALLBACK_AFTER).then(() => undefined)]);
  if (j === undefined) {
    paintBrowse(null);
    j = await fetchP;
    if (j) paintBrowse(j);
  } else {
    paintBrowse(j);
  }
  browseBusy = false;
  if(browseQueuedReset){ browseQueuedReset = false; loadBrowse(true); }
}
function loadMore(){ if(browseBusy) return; state.browsePage++; loadBrowse(); }
function applySort(){ loadBrowse(true); }
function filterGenre(g, el){
  state.genre = g;
  $$('.genre-chip').forEach(c=>c.classList.toggle('active', c===el));
  loadBrowse(true);
  document.getElementById('browse').scrollIntoView({behavior:'smooth'});
}

/* ---------- Search ---------- */
let searchTimer;
let searchRequest = 0;
let detailRequest = 0;
let browseBusy = false;
let browseQueuedReset = false;   // guards against out-of-order slow detail loads
$('#searchInput').addEventListener('input', e=>{
  const q = e.target.value.trim();
  const request = ++searchRequest;
  $('#searchClear').style.display = q ? 'block' : 'none';
  clearTimeout(searchTimer);
  if(!q){ $('#searchDropdown').style.display='none'; return; }
  searchTimer = setTimeout(async ()=>{
    const j = await paced(apiFetch(`/anime?q=${encodeURIComponent(q)}&limit=6&order_by=members&sort=desc&sfw=true`, false));
    if (request !== searchRequest || $('#searchInput').value.trim() !== q) return;
    let data = j?.data || FALLBACK.filter(a=>a.title.toLowerCase().includes(q.toLowerCase())).slice(0,6);
    const dd = $('#searchDropdown');
    dd.innerHTML = data.map(a=>`<div class="sd-item" onclick="openDetail(${a.mal_id});document.getElementById('searchDropdown').style.display='none'">
      <img src="${img(a)}" alt=""><div><b>${esc(a.title)}</b><span>★ ${a.score||'—'} · ${a.type||''} · ${a.year||''}</span></div></div>`).join('') || '<div style="padding:14px;color:var(--muted);font-size:13px">No results</div>';
    dd.style.display = 'block';
  }, 300);
});
$('#searchInput').addEventListener('keydown', e=>{
  if(e.key==='Enter'){
    ++searchRequest; clearTimeout(searchTimer);
    state.searchQuery = e.target.value.trim();
    $('#searchDropdown').style.display='none';
    loadBrowse(true);
    document.getElementById('browse').scrollIntoView({behavior:'smooth'});
  }
});
$('#searchClear').addEventListener('click', ()=>{
  ++searchRequest; clearTimeout(searchTimer); $('#searchInput').value=''; state.searchQuery=''; $('#searchClear').style.display='none'; $('#searchDropdown').style.display='none'; loadBrowse(true);
});
document.addEventListener('click', e=>{
  if(!e.target.closest('#searchBox')) { ++searchRequest; clearTimeout(searchTimer); $('#searchDropdown').style.display='none'; }
});

/* Jump the catalogue to a title from elsewhere (e.g. the quote widget). */
function searchFor(title){
  state.searchQuery = title;
  $('#searchInput').value = title;
  $('#searchClear').style.display = 'block';
  $('#searchDropdown').style.display = 'none';
  loadBrowse(true);
  document.getElementById('browse').scrollIntoView({behavior:'smooth'});
  showToast('🔎 Showing results for “'+title+'”','info');
}

/* ---------- Detail ---------- */
async function openDetail(id, autoplay=false){
  const modal = $('#detailModal');
  modal.style.display = 'block'; document.body.style.overflow='hidden';
  modal.scrollTop = 0;
  $('#modalTitle').textContent = 'Loading...';
  $('#modalSynopsis').textContent = 'Loading details...';
  $('#episodesList').innerHTML = '<div class="skeleton" style="height:44px"></div>'.repeat(4);

  const requestId = ++detailRequest;
  let a = apiGetCached('/anime/'+id)?.data;
  if(!a){
    const j = await paced(apiFetch('/anime/'+id));
    if(requestId !== detailRequest){ return; }   // user opened another title meanwhile
    a = j?.data || FALLBACK.find(x=>x.mal_id===id);
    if(!a){ closeDetail(); showToast('Details are unavailable. Please try again.', 'error'); return; }
  }
  if(requestId !== detailRequest){ return; }
  state.current = a;
  state.currentEps = [];

  $('#modalBackdrop').src = img(a);
  $('#modalPoster').src = img(a);
  $('#modalTitle').textContent = a.title;
  $('#modalJp').textContent = a.title_japanese || '';
  $('#modalSynopsis').textContent = a.synopsis || 'No synopsis available.';
  $('#modalBadges').innerHTML = `<span class="badge score">★ ${a.score||'N/A'}</span><span class="badge glass">${a.type||'TV'}</span><span class="badge glass">${a.status||''}</span>${a.season?`<span class="badge glass">${a.season} ${a.year||''}</span>`:''}`;
  $('#modalMeta').innerHTML = `<span>★ ${a.score||'—'} (${fmtNum(a.scored_by)})</span><span>•</span><span>${a.year||''}</span><span>•</span><span>${a.episodes||'?'} Episodes</span><span>•</span><span>${a.duration||'24 min'}</span><span>•</span><span>${a.rating||'PG-13'}</span>`;
  $('#modalInfoGrid').innerHTML = `
    <div><span>Score</span><strong>★ ${a.score||'—'}</strong></div>
    <div><span>Rank</span><strong>#${a.rank||'—'}</strong></div>
    <div><span>Popularity</span><strong>#${a.popularity||'—'}</strong></div>
    <div><span>Members</span><strong>${fmtNum(a.members||a.scored_by)}</strong></div>
    <div><span>Studio</span><strong>${(a.studios||[]).map(s=>s.name).join(', ')||'—'}</strong></div>
    <div><span>Source</span><strong>${a.source||'—'}</strong></div>`;
  $('#modalDetails').innerHTML = `
    <div class="detail-row"><span>Type</span><b>${a.type||'—'}</b></div>
    <div class="detail-row"><span>Status</span><b>${a.status||'—'}</b></div>
    <div class="detail-row"><span>Aired</span><b>${a.aired?.string||a.year||'—'}</b></div>
    <div class="detail-row"><span>Duration</span><b>${a.duration||'—'}</b></div>
    <div class="detail-row"><span>Rating</span><b>${a.rating||'—'}</b></div>
    <div class="detail-row"><span>Season</span><b>${a.season||'—'} ${a.year||''}</b></div>`;
  $('#modalGenres').innerHTML = (a.genres||[]).map(g=>`<span>${g.name}</span>`).join('') || '<span>—</span>';

  const inL = inList(a.mal_id);
  $('#modalListBtn').textContent = inL ? '✓ In My List' : '＋ My List';
  $('#modalListBtn').classList.toggle('in-list', inL);
  $('#modalListBtn').onclick = ()=>{ toggleMyList(a); $('#modalListBtn').textContent = inList(a.mal_id)?'✓ In My List':'＋ My List'; };
  $('#modalPlayBtn').onclick = ()=> openPlayer(a, 1);
  $('#modalTrailerBtn').onclick = ()=>{
    const yt = a.trailer?.youtube_id;
    if(yt) window.open('https://www.youtube.com/watch?v='+yt,'_blank');
    else showToast('🎬 No trailer available for this title','info');
  };

  // Episodes
  await sleep(100);
  const epsJ = await paced(apiFetch(`/anime/${id}/episodes?limit=100`), 200);
  if(requestId !== detailRequest){ return; }
  let eps = epsJ?.data;
  if(!eps?.length){
    const total = Math.min(a.episodes||12, 24);
    eps = Array.from({length:total},(_,i)=>({mal_id:i+1, episode:i+1, title:'Episode '+(i+1), aired:a.aired?.from||null}));
  }
  eps = eps.map(ep => ({...ep, episode: ep.episode || ep.mal_id}));
  state.currentEps = eps;
  $('#epCount').textContent = `(${eps.length} episodes)`;
  $('#episodesList').innerHTML = eps.map(ep=>`<button class="ep-btn" onclick="openPlayer(state.current, ${ep.episode})">
    <span class="ep-num">${ep.episode}</span><span><b>Ep ${ep.episode}</b><small>${esc(ep.title||'')}</small></span></button>`).join('');

  // Related
  await sleep(100);
  const recJ = await paced(apiFetch(`/anime/${id}/recommendations?limit=8`), 200);
  if(requestId !== detailRequest){ return; }
  let related = recJ?.data?.map(r=>r.entry) || FALLBACK.filter(x=>x.mal_id!==id).slice(0,8);
  $('#relatedRow').innerHTML = related.map(r=>cardHTML({mal_id:r.mal_id, title:r.title, images:{jpg:{large_image_url:r.images?.jpg?.image_url||''}}, score:r.score||'', type:'', year:'', genres:[]})).join('');

  // Memorable quotes for this title (Animechan) — best effort, non-blocking
  if (typeof loadDetailQuotes === 'function') loadDetailQuotes(a);

  if(autoplay) setTimeout(()=>openPlayer(a,1), 900);
}
function closeDetail(){ detailRequest++; $('#detailModal').style.display='none'; document.body.style.overflow=''; }

/* ---------- My List ---------- */
function toggleMyList(a){
  const i = state.myList.findIndex(x=>x.mal_id===a.mal_id);
  if(i>=0){ state.myList.splice(i,1); showToast('Removed from My List','info'); }
  else { state.myList.unshift({mal_id:a.mal_id, title:a.title, image:img(a), score:a.score, type:a.type, year:a.year}); showToast('❤️ Added to My List!','success'); }
  saveList(); updateHeroListBtn();
  // refresh visible cards lightly
  loadBrowse(true);
}
function openMyList(e){ if(e) e.preventDefault(); renderMyList(); $('#drawerOverlay').style.display='block'; document.body.style.overflow='hidden'; }
function closeMyList(){ $('#drawerOverlay').style.display='none'; document.body.style.overflow=''; }
function renderMyList(){
  const body = $('#myListBody');
  if(!state.myList.length){ body.innerHTML = '<div class="empty-state"><div class="big">🍿</div><p>Your list is empty.<br>Add anime with the + My List button!</p></div>'; return; }
  body.innerHTML = state.myList.map(item=>`<div class="my-item" onclick="closeMyList();openDetail(${item.mal_id})">
    <img src="${item.image}" alt=""><div><b>${esc(item.title)}</b><span>★ ${item.score||'—'} · ${item.type||''} · ${item.year||''}</span></div>
    <button class="my-remove" onclick="event.stopPropagation();removeFromList(${item.mal_id})">✕</button></div>`).join('');
}
function removeFromList(id){ state.myList = state.myList.filter(x=>x.mal_id!==id); saveList(); renderMyList(); showToast('Removed from My List','info'); }
function clearMyList(){ state.myList=[]; saveList(); renderMyList(); showToast('List cleared','info'); }

/* ---------- Continue Watching ---------- */
function renderContinue(){
  const sec = $('#continueSection');
  if(!state.continueWatching.length){ sec.style.display='none'; return; }
  sec.style.display='block';
  $('#continueRow').innerHTML = state.continueWatching.map(c=>`<article class="anime-card" tabindex="0" role="button" aria-label="View details for ${esc(c.title)}" onclick="openDetail(${c.mal_id})">
    <div class="poster-wrap"><img class="poster" src="${c.image}" alt="">
    <div class="card-overlay" style="opacity:1"><span class="mini-play">▶</span></div></div>
    <h3 class="card-title">${esc(c.title)}</h3><p class="card-sub">Ep ${c.ep} · ${c.progress}% watched</p>
    <div class="card-progress"><i style="width:${c.progress}%"></i></div></article>`).join('');
}
function clearContinue(){ state.continueWatching=[]; saveContinue(); renderContinue(); showToast('Continue watching cleared','info'); }
function saveProgress(){
  if(!state.current || !state.current.mal_id) return;
  const pct = Math.round(state.progress/state.duration*100);
  const existing = state.continueWatching.find(x=>x.mal_id===state.current.mal_id);
  const entry = {mal_id:state.current.mal_id, title:state.current.title, image:img(state.current), ep:state.currentEp, progress:Math.max(pct,5)};
  if(existing) Object.assign(existing, entry); else state.continueWatching.unshift(entry);
  state.continueWatching = state.continueWatching.slice(0,12);
  saveContinue(); renderContinue();
}

/* ---------- Player ----------
 * Playback uses the anime's official YouTube trailer (from the Jikan API's
 * trailer field) via the YouTube IFrame API — real video with working
 * play/pause, seek, skip and progress sync. Titles without a trailer fall
 * back to the simulated preview so the player always does something.
 */
let ytPlayer = null;                 // YouTube IFrame player instance
const ytReadyQueue = [];             // callbacks waiting for the IFrame API
let ytApiLoading = false;
let playerGen = 0;                   // increments per openPlayer — stale timers check it
let ytGotState = false;              // set on the first onStateChange of the current player

function loadYTApi(){
  if(window.YT && window.YT.Player) return;
  if(ytApiLoading) return;
  ytApiLoading = true;
  const s = document.createElement('script');
  s.id = 'ytApiScript';
  s.src = 'https://www.youtube.com/iframe_api';
  // If the script fails (offline / blocked), allow a later open to retry.
  s.onerror = () => { ytApiLoading = false; s.remove(); };
  document.head.appendChild(s);
}
window.onYouTubeIframeAPIReady = () => {
  const queue = ytReadyQueue.splice(0);
  queue.forEach(cb => { try { cb(); } catch(e){ console.warn('YT ready callback failed', e); } });
};
function ytReady(cb){
  if(window.YT && window.YT.Player) cb();
  else { loadYTApi(); ytReadyQueue.push(cb); }
}

function destroyVideo(){
  if(ytPlayer){ try { ytPlayer.destroy(); } catch(e){} ytPlayer = null; }
  const f = document.getElementById('ytVideo');
  if(f) f.remove();
}

/* Create the iframe + player for the title's trailer. Returns true when
 * real video playback was set up, false when the simulated preview is used. */
function setupPlayerVideo(a){
  const id = a?.trailer?.youtube_id;
  if(!id) return false;
  const gen = playerGen;
  const stage = $('#playerStage');
  destroyVideo();
  ytGotState = false;
  const frame = document.createElement('iframe');
  frame.id = 'ytVideo';
  frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen';
  frame.allowfullscreen = true;
  frame.referrerPolicy = 'no-referrer-when-downgrade';
  stage.appendChild(frame);
  $('#playerQuality').textContent = 'Trailer';
  $('#playerBackdrop').style.display = 'none';
  $('#playerCenter').style.pointerEvents = 'none';
  ytReady(() => {
    if(gen !== playerGen) return;   // user closed / switched title meanwhile
    ytPlayer = new window.YT.Player('ytVideo', {
      videoId: id,
      playerVars: { autoplay: 1, rel: 0, modestbranding: 1, enablejsapi: 1, playsinline: 1, start: 0 },
      events: { onReady: onVideoReady, onStateChange: onVideoState, onError: onVideoError, onProgress: onVideoProgress }
    });
  });
  // If the API never loads (offline / blocked), fall back to the preview.
  setTimeout(() => {
    if(gen === playerGen && !ytPlayer){ fallbackToSimulated('Video unavailable — playing preview'); }
  }, 4000);
  // If the player loads but never reports any state (stuck buffer,
  // blocked autoplay, dead embed), fall back instead of hanging.
  setTimeout(() => {
    if(gen === playerGen && ytPlayer && !ytGotState){ fallbackToSimulated('Trailer could not start — playing preview'); }
  }, 10000);
  return true;
}

function fallbackToSimulated(reason){
  destroyVideo();   // destroys any stuck player and removes the iframe
  $('#playerQuality').textContent = 'Preview only';
  $('#playerBackdrop').style.display = '';
  $('#playerBackdrop').src = img(state.current);
  $('#playerCenter').style.pointerEvents = '';
  $('#playerHint').textContent = reason || 'Preview only — no video available';
  // Auto-start the simulated preview so playback visibly runs without
  // requiring a second click.
  if($('#playerOverlay').style.display !== 'none') startSim();
}

function onVideoReady(){
  if(!ytPlayer) return;
  try {
    const dur = ytPlayer.getDuration();
    if(dur > 0) state.duration = dur;
    ytPlayer.playVideo();
  } catch(e){}
  updatePlayerUI();
}
function onVideoState(e){
  if(!ytPlayer) return;
  ytGotState = true;
  const st = e.data;
  if(st === window.YT.PlayerState.PLAYING){
    state.playing = true;
    $('#playerStage').classList.add('playing');
    $('#playerCenter').style.display = 'none';
    $('#bigPlayBtn').textContent = '❚❚'; $('#playPauseBtn').textContent = '❚❚';
    $('#playerHint').textContent = 'Playing official trailer';
  } else if(st === window.YT.PlayerState.PAUSED){
    state.playing = false;
    $('#playerStage').classList.remove('playing');
    $('#playerCenter').style.display = 'flex';
    $('#bigPlayBtn').textContent = '▶'; $('#playPauseBtn').textContent = '▶';
    $('#playerHint').textContent = 'Paused';
  } else if(st === window.YT.PlayerState.ENDED){
    state.playing = false;
    clearInterval(state.progressTimer);
    saveProgress();
    $('#playerCenter').style.display = 'flex';
    $('#bigPlayBtn').textContent = '▶'; $('#playPauseBtn').textContent = '▶';
    $('#playerHint').textContent = 'Trailer finished — tap play to replay';
    showToast('✅ Trailer finished!','success');
  }
  updatePlayerUI();
}
function onVideoError(e){
  // Any trailer error (100/101/150 unavailable or embedding-restricted,
  // 5 player error, …) falls back to the simulated preview so playback
  // always continues instead of hanging on a dead player.
  fallbackToSimulated('Trailer unavailable — playing preview');
}
function onVideoProgress(){
  if(!ytPlayer) return;
  try {
    const cur = ytPlayer.getCurrentTime() || 0;
    const dur = ytPlayer.getDuration() || state.duration;
    state.progress = cur;
    if(dur > 0) state.duration = dur;
    updatePlayerUI();
    if(Math.round(cur) % 15 === 0) saveProgress();
  } catch(e){}
}

function openPlayer(a, ep=1){
  playerGen++;   // invalidate timers from any previous player session
  state.current = a; state.currentEp = ep;
  state.progress = 0; state.playing = false;
  clearInterval(state.progressTimer);
  destroyVideo();
  $('#playerOverlay').style.display='flex'; document.body.style.overflow='hidden';
  $('#playerTitle').textContent = a.title;
  $('#playerEpLabel').textContent = 'Episode '+ep+' · '+(a.type||'TV');
  $('#playerStage').classList.remove('playing');
  $('#bigPlayBtn').textContent = '▶'; $('#playPauseBtn').textContent = '▶';

  const hasVideo = setupPlayerVideo(a);
  if(hasVideo){
    // Real trailer: autoplay is attempted; the center play button stays
    // visible as a fallback if autoplay is blocked, until playback starts.
    $('#playerCenter').style.display = 'flex';
    $('#playerHint').textContent = 'Loading trailer…';
  } else {
    $('#playerQuality').textContent = 'Preview only';
    $('#playerBackdrop').src = img(a);
    $('#playerCenter').style.display = 'none';
    $('#bigPlayBtn').textContent = '❚❚'; $('#playPauseBtn').textContent = '❚❚';
    $('#playerHint').textContent = 'Preview in progress';
    startSim();   // simulate playback so the preview visibly runs
  }
  renderPlayerEps();
  updatePlayerUI();
}

/* ---------- Simulated preview (fallback when no trailer) ---------- */
function startSim(){
  state.playing = true;
  $('#playerStage').classList.add('playing');
  $('#playerCenter').style.display = 'none';
  $('#bigPlayBtn').textContent = '❚❚'; $('#playPauseBtn').textContent = '❚❚';
  $('#playerHint').textContent = 'Preview in progress';
  clearInterval(state.progressTimer);
  state.progressTimer = setInterval(()=>{
    state.progress += 1;
    if(state.progress >= state.duration){ state.progress = state.duration; stopSim(); saveProgress(); showToast('✅ Preview finished!','success'); }
    updatePlayerUI();
    if(state.progress % 15 === 0) saveProgress();
  }, 1000);
}
function stopSim(){
  state.playing = false;
  clearInterval(state.progressTimer);
  $('#playerStage').classList.remove('playing');
  $('#playerCenter').style.display = 'flex';
  $('#bigPlayBtn').textContent = '▶'; $('#playPauseBtn').textContent = '▶';
  $('#playerHint').textContent = 'Paused';
  saveProgress();
}

function renderPlayerEps(){
  const eps = state.currentEps.length ? state.currentEps : Array.from({length:Math.min(state.current?.episodes||12,24)},(_,i)=>({episode:i+1,title:'Episode '+(i+1)}));
  $('#playerEps').innerHTML = eps.map(ep=>`<button class="ep-btn ${ep.episode===state.currentEp?'playing':''}" onclick="switchEp(${ep.episode})">
    <span class="ep-num">${ep.episode}</span><span><b>Ep ${ep.episode}</b><small>${esc(ep.title||'')}</small></span></button>`).join('');
}
function switchEp(ep){
  state.currentEp = ep; state.progress = 0;
  $('#playerEpLabel').textContent = 'Episode '+ep;
  renderPlayerEps(); updatePlayerUI();
  if(ytPlayer){ try { ytPlayer.seekTo(0, true); ytPlayer.playVideo(); } catch(e){} }
  else if(!state.playing) startSim();
  showToast('▶ Now playing Episode '+ep,'success');
}
function nextEp(){ const max = state.currentEps.length||state.current?.episodes||24; if(state.currentEp<max) switchEp(state.currentEp+1); else showToast('🎉 You finished all episodes!','success'); }
function prevEp(){ if(state.currentEp>1) switchEp(state.currentEp-1); }

function togglePlay(force){
  if(ytPlayer){
    const want = force === true ? true : !state.playing;
    try { want ? ytPlayer.playVideo() : ytPlayer.pauseVideo(); } catch(e){}
    return;
  }
  const want = force === true ? true : !state.playing;
  if(want) startSim(); else stopSim();
}
function updatePlayerUI(){
  const pct = state.progress/state.duration*100;
  $('#progressBar').style.width = pct+'%';
  $('#progressKnob').style.left = pct+'%';
  const f = s => String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0');
  $('#timeLabel').textContent = f(state.progress)+' / '+f(state.duration);
}
function seek(e){
  const r = e.currentTarget.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(1, (e.clientX - r.left)/r.width));
  const target = Math.floor(ratio*state.duration);
  if(ytPlayer){ try { ytPlayer.seekTo(target, true); } catch(err){} }
  state.progress = target;
  updatePlayerUI();
}
function skip(s){
  const target = Math.max(0, Math.min(state.duration, state.progress+s));
  if(ytPlayer){ try { ytPlayer.seekTo(target, true); } catch(e){} }
  state.progress = target;
  updatePlayerUI();
}
function toggleFullscreen(){
  const el = $('#playerStage');
  if(document.fullscreenElement) document.exitFullscreen();
  else el.requestFullscreen?.();
}
function closePlayer(){
  if(ytPlayer){
    try { ytPlayer.pauseVideo(); } catch(e){}
  } else if(state.playing) stopSim();
  destroyVideo();
  $('#playerOverlay').style.display='none'; document.body.style.overflow=$('#detailModal').style.display !== 'none' ? 'hidden' : '';
  saveProgress();
}

/* ---------- Keyboard ---------- */
document.addEventListener('keydown', e=>{
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.anime-card[role=button]')) { e.preventDefault(); e.target.click(); }
  if(e.key==='Escape'){ closeDetail(); closeMyList(); if($('#playerOverlay').style.display!=='none') closePlayer(); }
  if($('#playerOverlay').style.display!=='none'){
    if(e.key===' '){ e.preventDefault(); togglePlay(); }
    if(e.key==='ArrowRight') skip(10);
    if(e.key==='ArrowLeft') skip(-10);
  }
});

/* ---------- PWA ---------- */
let deferredPrompt;
window.addEventListener('beforeinstallprompt', e=>{ e.preventDefault(); deferredPrompt=e; $('#installBanner').style.display='flex'; });
function installApp(){ if(deferredPrompt){ deferredPrompt.prompt(); deferredPrompt.userChoice.then(()=>{ deferredPrompt=null; $('#installBanner').style.display='none'; }); } else showToast('📱 Use browser menu → Add to Home Screen','info'); }
try {
  if('serviceWorker' in navigator && navigator.serviceWorker?.register){
    navigator.serviceWorker.register('sw.js')
      .then(reg => { reg.update().catch(()=>{}); })  // force an update check so fixes reach returning users promptly
      .catch(()=>{});
  }
} catch(e){ /* service workers are optional — never block startup */ }

/* ---------- Init ---------- */
loadAll().catch(err => {
  // Last resort: if anything unexpected throws, still show the offline
  // catalogue so the page is never blank / stuck on "Loading...".
  console.error('loadAll failed, showing offline catalogue', err);
  try {
    state.heroList = FALLBACK.slice(0,5);
    renderHero(); restartHeroTimer();
    renderRowData('trendingRow', FALLBACK, true);
    renderRowData('seasonalRow', FALLBACK.slice(2,10), false);
    renderRowData('airingRow', FALLBACK.slice(4), false);
    renderContinue(); updateListBadge();
  } catch(e2){ console.error('fallback render failed', e2); }
});
// Data is refreshed on demand so an active browse session is not interrupted.
