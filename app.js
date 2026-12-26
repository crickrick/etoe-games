const $=s=>document.querySelector(s), main=$('main'),head=$('header'),dialog=$('dialog'),R=Rules
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const userText=value=>'<span translate="no">'+esc(value)+'</span>'
const btn=(label,act,cl='',ic='',atts='')=>`<button class="${cl}" data-act="${act}" ${atts}>${ic?icon(ic):''}${label}</button>`
const levels=['はじめの一歩','となりに置こう','小さな家','ツインタワー','縦と横','空中の橋','L字に挑戦','街をつくろう','奥行き入門','立体の階段','スカイタワー','天空都市']
const en=levels.map((_,i)=>'Lv.'+String(i+1).padStart(2,'0')),dim=i=>i>=8?'3D':'2D'
const cn=['Red','Blue','Yellow','Green','Purple'],names={box:'Square',ball:'Circle',bar:'Bar',el:'L-shape',roof:'Triangle'}
let best={},limit=0,guide=false,redo=[],moving=-1,swap=false,lastSeed=0,overhead=false
try{best=JSON.parse(localStorage.getItem('etoebb2')||'{}')}catch{}
const stars=v=>Number(v>=500)+Number(v>=800)+Number(v===1000)
function badges(v){
 let n=stars(v)
 return `<span class="stars" aria-label="${n}つ星">${[0,1,2].map(i=>'<i class="'+(i<n?'lit':'')+'">★</i>').join('')}</span>`
}
const totalStars=()=>Object.values(best).reduce((n,v)=>n+stars(v),0)
const logo=`<div class="brandTools"><button class="logo" data-act="home">${cube}<strong>EToE <em>PLAY</em></strong></button>${languageControl}</div>`

const offline=location.protocol==='file:'
let s=null,solo=false,level=0,rounds=2,duration=180,offset=0,stamp='',addr=0,toastId,peekTimer,queue=Promise.resolve(),replaying=false
let l=0,board=[],historyList=[],pick=-1,r=0,x=0,z=0,cam=0,layer=5,drag=null,soloSeed=Math.floor(Math.random()*20)
$('#sky').innerHTML=skyline()
function toast(t){if(dialog.open)dialog.append($('#toast'));else document.body.append($('#toast'));$('#toast').textContent=t;clearTimeout(toastId);toastId=setTimeout(()=>$('#toast').textContent='',2900)}
function modal(title,body){
 if($('#toast'))document.body.append($('#toast'))
 dialog.innerHTML=`<div class="row"><h2>${title}</h2>${languageControl}${btn('','close','round','close','aria-label="閉じる"')}</div>${body}`
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}

const animals=['🐱','🐻','🦊','🐰','🐳','🐸','🐥','🐨']
const sessionKey='etoeParty3'
let plan=[],avatar=0,reelAt=null,localUrl='',delay=0
const myTeam=()=>s.teams.find(t=>t.i===s.me)
const venue=()=>s.host||s.screen
const roundName=(q,i)=>q.practice?'練習':q.bonus?'BONUS':'ROUND '+s.plan.slice(0,i+1).filter(x=>!x.practice).length
const instagramAccount='etoe_edu'
function participationURL(){
 const origin=new URL('./',location.href)
 return new URL('?room='+s.code,origin).href
}
async function copyInvitation(){
 if(!s?.host||demo||s.phase!=='wait')return
 const url=participationURL()
 try{await navigator.clipboard.writeText(url);toast('参加リンクをコピーしました')}
 catch{
   modal('参加リンク','<p>リンクを選択してコピーしてください。</p><input aria-label="参加リンク" id="invite" readonly value="'+esc(url)+'">')
   $('#invite').select()
 }
}
function instagramLink(kind){
 const account=instagramAccount
 if(!account)return ''
 const url='https://www.instagram.com/'+account+'/'
 const icon='<svg viewBox="0 0 28 28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.3"><rect x="3" y="3" width="22" height="22" rx="6"/><circle cx="14" cy="14" r="5.1"/><circle fill="currentColor" stroke="none" cx="20.6" cy="7.5" r="1.45"/></svg>'
 const label=kind==='home'||kind==='screen'?'EToE 公式Instagram':'EToEの活動をInstagramで見る'
 const qr=kind==='screen'?'<img alt="EToE公式InstagramのQRコード" src="'+qrImage(url)+'">':''
 return '<a class="igLink ig-'+kind+'" href="'+url+'" target="_blank" rel="noopener noreferrer" aria-label="EToE公式Instagram @'+account+' を新しいタブで開く">'+qr+'<span class="igIcon">'+icon+'</span><span>'+label+(kind==='home'?'':'<small>@'+account+'</small>')+'</span></a>'
}
function home(){
 document.body.className='landing'
 head.innerHTML=logo+btn('図で見る遊び方','help','small','book')
 main.innerHTML=`<section class="welcome"><article><div class="eyebrow"><i></i> EToE　/　ENGLISH ICEBREAKER</div><div class="title">${wordLogo()}</div>
 <p>英語で伝えて、ふたりでつくろう。</p><div class="menu">
 ${btn('イベントに参加'+icon('arrow'),'join','primary','users')}
 <div class="actions">${btn('イベントを開催','create','','screen') }${btn('操作の練習','practice','','play')}</div>
 ${btn('ひとりでデモ体験 <small>約1分</small>','demo','demoEntry','screen')}</div>
 </article><div class="stage">${hero}</div></section><footer><span><b></b>　PAIR CHALLENGE</span>${instagramLink('home')}</footer>`
}
let demo=null
function openDemo(){
 dialog.close();stopDrag();clearTimeout(peekTimer);$('.party')?.remove()
 demo=makeDemo(DemoEngine,Date.now())
 solo=false;stamp='';offset=0
 if(!offline)window.history.replaceState(null,'',location.pathname+'?demo=1')
 s=demo.request({a:'poll'},Date.now())
 render()
}
function demoHeader(){
 const canSwitch=['intro','play','result'].includes(s.phase)
 head.innerHTML=logo+'<div class="tools"><b class="demoLabel">DEMO</b>'+
 (canSwitch?btn(s.host?'参加者へ':'運営へ','demoView','small','',s.pause?'disabled':''):'')+
 (s.phase==='wait'?btn('遊び方','help','small','book'):'')+btn('終了','reset','small')+'</div>'
}
function demoLobby(){
 const diagrams=guideArt()
 main.innerHTML=`<div class="demoLobby">
 <section class="card demoStart"><div class="tag">SOLO DEMO　/　5 TEAMS</div>
 <h1>ひとりでリハーサル</h1>
 <p>相方はHana。架空の5組で、チーム発表から優勝発表まで体験できます。</p>
 <div class="demoRoute"><span>${diagrams.board(diagrams.target)}<b>1回目</b>英語を読んで積む</span><span>${diagrams.view()}<b>2回目</b>形を英語で伝える</span></div>
 ${btn('自動再生 <small>操作なし・約1分</small>','demoAuto','primary full','play')}
 ${btn('手動プレイ <small>自分で操作・各60秒</small>','demoManual','full','users')}
 ${btn('ランキング発表だけ見る','demoFinal','link')}
 </section>
 <section class="card demoPairs"><div class="row"><h2>参加ペア</h2><small>10 人</small></div>
 ${s.teams.map(t=>'<div class="demoPair '+(t.i===1?'myPair':'')+'"><span>'+t.title.split(' ')[0]+'</span><div><small>'+t.title.slice(3)+'</small><strong>'+t.names.join(' × ')+'</strong></div>'+(t.i===1?'<b>あなた</b>':'')+'</div>').join('')}
 </section></div><p class="demoNote">QRの読み取りは不要です。デモの結果は本番に残りません。</p>`
}
function demoControls(){
 if(s.phase==='wait')return
 const final=s.phase==='result'&&s.round===s.plan.length
 const labels={intro:'ゲーム開始',play:'今すぐ採点',result:'役割交代して次へ'}
 let message=final?'デモ完了':s.phase==='intro'?'チーム発表':s.phase==='play'?'ROUND '+s.round+' / 2':'中間結果'
 const skip=final?btn('発表をもう一度','demoAgain','small')+btn('最初から','demo','small primary'):
 btn(labels[s.phase],'demoNext','small primary')
 main.insertAdjacentHTML('afterbegin','<div class="demoBar"><div><b>'+(final?'FINISH':demo.auto?'AUTO':'MANUAL')+'</b>'+message+'</div><div class="tools">'+skip+'</div></div>')
 if(s.host||s.phase!=='play')return
 if(s.dir){
   $('.target p').textContent=demo.auto?'Hana が組み立てます。PEEK も自動で使います。':'Hana は自動で積みます。声に出して説明し、PEEK で確認しよう。音声認識はありません。'
 }else{
   if(demo.auto)$('#controls').inert=$('#tray').inert=true
   $('.build').insertAdjacentHTML('afterbegin','<div class="demoCue" aria-live="polite"></div>')
   demoCue()
 }
}
function demoCue(){
 const cue=$('.demoCue')
 if(!cue)return
 const tips=[
 ['Put the red square on the left.','左に赤い四角を置いてね。'],
 ['Put the green square in the middle.','真ん中に緑の四角を置いてね。'],
 ['Put the blue triangle on the green square.','緑の四角の上に青い三角を置いてね。'],
 ['That’s it!',demo.auto?'完成！ まもなく採点します。':'完成！ 採点してみよう。']]
 const target=R.puzzle(1,1).target
 let i=target.findIndex(p=>!board.some(b=>R.key(p,1)===R.key(b,1)))
 const [en,ja]=tips[i<0?3:i]
 cue.innerHTML='<b>🐻 Hana</b><div>'+en+'<small>'+ja+'</small></div>'
}
function setupEvent(){
 plan=[{l:0,t:60,practice:true},{l:1,t:90},{l:1,t:90},{l:4,t:120},{l:4,t:120}]
 const now=new Date()
 modal('イベントを開催',`<label>イベント名<input id="title" value="EToE English Night" maxlength="40"></label>
 <div class="settings actions"><label>開催日<input type="date" id="date" value="${new Date(+now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)}"></label><label>チーム編成<select id="mix"><option value="0">固定ペア</option><option value="1">2回ごとに交代</option></select></label></div>
 <div class="row"><b>ラウンド設定</b><small>練習は得点対象外</small></div><div id="plan"></div>
 <div class="tools">${btn('＋ 本番','add','small') }${btn('＋ 3Dボーナス','bonus','small')}</div>
 <p>本番は毎回役割交代。ボーナスも合計点に含みます。シャッフル時は各メンバーの累計点の平均でペアを順位付けします。</p>
 ${btn('参加用QRを作成','open','primary full','screen')}`)
 planUI()
}
function planUI(){
 $('#plan').innerHTML=plan.map((q,i)=>`<div class="planRow"><b>${q.practice?'練習':q.bonus?'追加':'R'+plan.slice(0,i+1).filter(u=>!u.practice).length}</b>
 <select data-l="${i}">${levels.map((v,k)=>`<option value="${k}" ${k===q.l?'selected':''}>${en[k]} · ${dim(k)}　${v}</option>`).join('')}</select>
 <select data-t="${i}">${[30,60,90,120,150,180,240,300].map(k=>`<option value="${k}" ${k===q.t?'selected':''}>${k}秒</option>`).join('')}</select>
 ${btn('','del:'+i,'round','close','aria-label="削除"')}</div>`).join('')
}

function join(code=''){
 modal('イベントに参加',`<label>ルームコード<input inputmode="numeric" id="code" maxlength="6" value="${esc(code)}" placeholder="6桁の数字"></label>
 <label>ニックネーム<input id="nick" maxlength="16" placeholder="例　Hana"></label><div class="animals">${animals.map((v,i)=>btn(v,'av:'+i,i===avatar?'active':'')).join('')}</div>
 <label>英語レベル（ほかの人には非公開）<select id="skill"><option value="0">まだ自信がない</option><option value="1">簡単な会話ができる</option><option value="2">自由に会話できる</option></select></label>
 <small>名前とアバターは会場に表示されます。</small>${btn('参加する','enter','primary full','arrow')}`)
}
function screenLink(){
 if(demo)return ''
 return '<a target="_blank" rel="noopener noreferrer" class="screenLink" href="?room='+s.code+'#screen='+s.screenKey+'">投影画面 ↗</a>'
}
function who(p){return animals[p.av]+' '+userText(p.n)}
function lobby(){
 if(demo)return demoLobby()
 let url=participationURL()
 if(!venue()){
 const p=s.people.find(q=>q.i===s.person)
 main.innerHTML=`<section class="card center single"><div class="tag">WELCOME　/　${s.code}</div><h2>${userText(s.title)}</h2><div class="giant">${animals[p.av]}</div><h2>${userText(p.n)} さん、参加完了！</h2><p>チーム発表までこのままお待ちください</p><b>参加者　${s.people.length} 人</b>${btn('図で見る遊び方','help','full','book')}<div>${btn('退出','leave','link')}</div></section>`
 return
 }
 let match=s.teams.length&&s.teams.every(t=>t.members.length>=2&&t.members.length<=3)&&s.teams.flatMap(t=>t.members).length===s.people.length
 main.innerHTML=`<div class="lobby"><section class="card center"><div class="tag">${esc(s.date)}　/　JOIN US</div><h2>${userText(s.title)}</h2><img class="qr" alt="イベント参加用QRコード" src="${qrImage(url)}"><p class="joinInstructions">QRを読み取るか、ルームコードを入力</p><h1 class="code">${s.code}</h1>${s.host?btn('参加リンクをコピー','copyInvite','small joinCopy'):''}${s.urls?.length?'<small>'+esc(url)+'</small>':''}${s.urls?.length>1?btn('接続先を切替','addr','link'):''}</section>
 <section class="card"><div class="row"><h2>参加者　${s.people.length} 人</h2><b>${s.teams.length} TEAMS</b></div>
 ${s.host?`<div class="tools">${btn(s.teams.length?'再抽選':'自動ペア編成','auto','small','users',s.people.length<2?'disabled':'')}${btn('チーム発表','intro','primary small','play',match?'':'disabled')}</div>
 <p>レベルを考慮して編成します。奇数なら1組は3人。下の選択欄で手動変更できます。</p>`:'<p>スマホでQRを読み取って参加しよう！</p>'}
 <div class="attendees">${s.people.map(p=>`<div class="team"><strong>${who(p)}</strong>${s.host?`<select data-user="${p.i}"><option value="0">未所属</option>${s.teams.map(t=>`<option value="${t.i}" ${t.members.includes(p.i)?'selected':''}>${t.title} (${t.members.length})</option>`).join('')}<option value="-1">＋ 新規</option></select>${btn('','kick:'+p.i,'round','close','aria-label="退出"')}`:''}</div>`).join('')}</div></section></div>`
}
function bonusChoice(t){
 if(!s.plan[s.round]?.bonus||!t)return ''
 return `<h3>追加ラウンドの組み立て役を選ぼう</h3>${t.names.map((n,j)=>btn(userText(n),'choose:'+t.members[j],(t.choice||t.members[0])===t.members[j]?'active small':'small')).join(' ')}`
}
function introUI(){
 const t=myTeam(),p=s.people.find(p=>p.i===s.person)
 main.innerHTML=`<div class="card center ${venue()?'':'single'}"><div class="tag">MEET YOUR TEAM</div><h1 class="clock"></h1>
 ${venue()?`<h2>相方を探して、英語で自己紹介しよう！</h2><b>READY　${s.people.filter(p=>p.ready).length} / ${s.teams.flatMap(t=>t.members).length}</b>
 ${s.host&&!demo?btn('ゲーム開始','start','primary full','play'):''}
 <div class="grid">${s.teams.map(u=>`<div><strong>${u.title}</strong>${u.members.map(i=>{let q=s.people.find(p=>p.i===i);return '<p>'+(q.ready?'✓ ':'')+who(q)+'</p>'}).join('')}</div>`).join('')}</div>`:
 `<div class="giant">${t.title.split(' ')[0]}</div><h1>${t.title.slice(3)}</h1>
 <h2>${t.members.filter(i=>i!==p.i).map(i=>who(s.people.find(q=>q.i===i))).join(' & ')} さんを探そう！</h2>
 <div class="phrase">What’s your name?<small>名前は？</small></div><div class="phrase">What do you like to do?<small>何をするのが好き？</small></div><div class="phrase">Why did you join EToE?<small>参加したきっかけは？</small></div>
 ${bonusChoice(t)}${demo?(demo.auto?'<p>まもなく自動で始まります</p>':btn('準備OK！ ゲーム開始','ready','primary full')):btn(p.ready?'✓ READY　相手を待っています':'準備OK！ READY','ready',p.ready?'active full':'primary full')}`}</div>`
}
function progressLive(){
 const el=$('#live');if(!el)return
 let html=s.teams.map(u=>`<div><strong>${u.title}</strong><div class="meter"><div style="width:${100*u.count/s.bag.length}%"></div></div><small>${u.count} / ${s.bag.length} 個　·　PEEK ${u.used?'使用済':'あり'}</small></div>`).join('')
 if(el.dataset.last!==html){el.dataset.last=html;el.innerHTML=html}
}
const cup=`<svg class="goldcup" viewBox="0 0 180 148" aria-label="優勝トロフィー">
<defs><linearGradient id="shine"><stop stop-color="#ff8429"/><stop offset=".25" stop-color="#fff997"/><stop offset=".5" stop-color="#ffcc35"/><stop offset=".84" stop-color="#fc9323"/><stop offset="1" stop-color="#ffec84"/></linearGradient></defs>
<g fill="url(#shine)" stroke="#5f250e" stroke-width="3" stroke-linejoin="round"><path d="M50 25H16Q11 70 65 78L65 64Q33 57 31 38H50ZM130 25H164Q169 70 115 78L115 64Q147 57 149 38H130Z"/>
<path d="M44 14H136Q135 84 99 94V108L118 117H62L81 108V94Q45 85 44 14Z"/><rect x="39" y="9" width="102" height="12" rx="5"/><path d="M90 30L97 45L114 47L102 59L105 75L90 67L75 75L78 59L66 47L83 45Z" fill="#fffadc" stroke="#ff9425"/>
<path d="M55 116H125L132 138H48Z" fill="#322460" stroke="#f3a332"/><path d="M69 125H111" stroke="#ffee8c" stroke-width="5"/></g>
<path fill="#fffccd" d="M18 1l4 9 10 3-10 3-4 9-4-9-10-3 10-3zM152 75l4 12 12 4-12 4-4 12-4-12-12-4 12-4z"/></svg>`
function podiumRow(t){
 return `<section class="podiumRow"><div class="pairID"><span>${t.title.split(' ')[0]}</span> ${t.title.slice(3)}</div><div class="names">${t.names.map(n=>'<b>'+userText(n)+'</b>').join('<i>×</i>')}</div><strong>${t.total.toLocaleString('en-US')} <small>PT</small></strong></section>`
}
function finaleFrame(){
 const f=s.show
 const now=Date.now()+offset
 const page=f.stage==='champion'&&f.rows.length>3?Math.floor(Math.max(0,now-f.at)/5000)%Math.ceil(f.rows.length/3):0
 const num=f.stage==='count'?Math.max(1,Math.min(3,Math.ceil((f.at-now)/1000))):0
 const key=JSON.stringify([s.phase,f.stage,f.rank,f.rows?.[0].title,page,num,f.paused])
 if(key===stamp)return
 if(!document.body.classList.contains('finale')){
   dialog.close();stopDrag();neutral();clearTimeout(peekTimer)
   window.scrollTo(0,0)
   document.body.className='finale'
   head.innerHTML=logo+'<div class="tools">'+(s.host?screenLink():'')+'<b>'+userText(s.title)+'</b></div>'
 }
 if(demo)demoHeader()
 stamp=key
 let action='',center='',tail=''
 const tag=t=>'<div class="ceremonyLabel">'+t+'</div>'
 if(f.stage==='audience'||f.stage==='wait'){
   center=tag('FINAL RESULTS')+cup+'<h1>結果発表</h1>'
   if(s.host){
     center+='<p>'+f.count+'組の集計が完了しました。'+(demo?'この画面で発表します。':'投影画面を会場に映してください。')+'</p>'
     action=btn('ランキング発表スタート','announce','primary','play')
   }else center+='<p>'+(s.screen?'まもなくランキングを発表します':'会場のスクリーンにご注目！')+'</p>'
 }else if(f.stage==='opening'){
   center=tag('EToE　/　BLIND BUILDER')+'<h1>FINAL<br>RANKING</h1>'
 }else if(f.stage==='rank'){
   center=tag('FINAL RANKING')+'<h1 class="rankNo"><span>第</span>'+f.rank+'<span>位</span></h1><div class="spotlight">'+f.rows.map(podiumRow).join('')+'</div>'
   tail='<aside class="previous">'+f.seen.map(t=>'<span>'+t.rank+'位　'+t.title+'　'+t.total+' pt</span>').join('')+'</aside>'
   if(s.host)action=btn(f.paused?'再開':'一時停止',f.paused?'continue':'hold','small')+btn('次の順位へ','nextRank','small','arrow')
 }else if(f.stage==='count'){
   center=tag('優勝チームは…')+'<div class="beat">'+num+'</div>'
 }else{
   const rows=f.rows.slice(page*3,page*3+3)
   center=cup+'<h1>CHAMPIONS</h1>'+tag(f.rows.length===1?'総合優勝':'同点優勝　全'+f.rows.length+'組')+'<div class="spotlight">'+rows.map(podiumRow).join('')+'</div>'
   if(s.host)action=btn('成績・作品を見る','standings','primary','arrow')+(demo?btn('もう一度','demoAgain','small'):'')
   if(!venue())tail=instagramLink('celebrate')
   if(f.rows.length>3)tail+='<small>'+(page+1)+' / '+Math.ceil(f.rows.length/3)+'</small>'
 }
 main.innerHTML=`<div class="reveal ${f.stage} ${f.rows?.length>1?'multi':''}"><div class="beams"></div><div class="revealBody" aria-live="polite">${center}</div>${tail}${action?'<div class="tools center">'+action+'</div>':''}</div>`
 if(f.stage==='champion'){
   celebrate()
   const confetti=$('.party')
   if(confetti)confetti.innerHTML+=confetti.innerHTML.replaceAll('left:','rotate:48deg;left:')
 }
}
function render(){
 if(s.phase==='finale'){finaleFrame();return}
 let key=JSON.stringify([s.phase,s.round,s.pause,s.phase==='play'?null:s.teams,s.people,s.host])
 if(key!==stamp){
 const changed=!stamp||JSON.parse(stamp)[0]!==s.phase||JSON.parse(stamp)[1]!==s.round
 if(changed){window.scrollTo(0,0);dialog.close();neutral();layer=5;overhead=false;reelAt=null}
 stamp=key;stopDrag();document.body.className=s.phase;l=s.level
 head.innerHTML=logo+`<div class="tools">${solo?(s.phase==='play'?btn('採点する','done','small blue','','id="finish"'):btn('ステージ選択','practice','small')):`${s.host?screenLink():''}<b>ROOM　${s.code}</b>`}${btn('','help','round','help','aria-label="遊び方"')}</div>`
 if(!venue()&&!solo&&!s.me&&s.phase!=='wait'){
 main.innerHTML='<div class="card center single"><h2>参加を受け付けました</h2><p>次のラウンド開始時にチームが決まります。</p></div>';return
 }
 if(s.phase==='wait')lobby()
 if(s.phase==='intro')introUI()
 if(s.phase==='play'){
 board=s.board||[];clearPick();x=z=0;historyList=[];redo=[];play()
 }
 if(s.phase==='result')results()
 if(demo){demoHeader();demoControls()}
 }
 if(s.phase==='play'){
 if(demo?.auto&&$('#board')&&s.board.length!==board.length){board=s.board;paint()}
 if(demo?.auto&&$('#board'))$('#hint').textContent=board.length===s.bag.length?'まもなく採点します':'自動で組み立てています'
 if(s.dir)showPeek()
 if(venue())progressLive()
 }
 if(s.screen&&s.phase==='result'&&s.reel&&s.reel.at!==reelAt){
 reelAt=s.reel.at;if(Math.abs(s.now-reelAt)<10000)send('replay',{reel:s.reel.team})
 }
 tick()
}

function phrases(){
 let list=[['At the bottom.','一番下に。'],['In the middle.','真ん中に。'],['Second from the right.','右から2番目。'],['Put the red one on top.','赤を上に置いて。'],['One space to the left.','左に1マス。'],['Turn it clockwise.','時計回りに回して。'],['In the back left corner.','左奥の角に。'],['One row closer to you.','1列手前に。'],['What does it look like now?','今どうなってる？'],['Could you say that again?','もう一度言ってくれる？'],['Which way is it facing?','どっち向き？'],['Like a bridge?','橋みたいな形？']]
 modal('English Helper',`<div class="swatches">${cn.map((n,i)=>'<b style="border-color:'+colors[i][0]+'">'+n+'</b>').join('')}</div>${list.map(([a,b])=>'<div class="phrase"><strong>'+a+'</strong><small>'+b+'</small></div>').join('')}`)
}
function setup(practice){
 if(!practice&&offline)return modal('会場で遊ぶには','同梱の START.cmd を開いてください。')
 modal(practice?'ステージ選択':'ルームを作成',`<div class="levelrack">${[0,4,8].map((j,n)=>`<div class="row group"><b>${['01　BASIC','02　ADVANCED','03　SPATIAL'][n]}</b><small>${['2D ・ 基本','2D ・ 回転と応用','3D ・ 奥行き'][n]}</small></div>
 <div class="choices">${levels.slice(j,j+4).map((nm,i)=>btn(`<strong>${en[j+i]}</strong>${practice?badges(best[j+i]):'<small>'+R.puzzle(j+i,0).bag.length+' 個</small>'}`,'level:'+(j+i),level===j+i?'active':'')).join('')}</div>`).join('')}</div>
 <div id="sample"></div>
 <div class="actions settings">
 ${practice?'':`<label>ラウンド<select id="rounds">${[1,2,4,6].map((n,i)=>`<option value="${n}" ${rounds===n?'selected':''}>${['1回','2回 ・ 役割交代','4回 ・ 2回ごとに昇級','6回 ・ 2回ごとに昇級'][i]}</option>`).join('')}</select></label>`}
 <label>制限時間<select id="${practice?'limit':'duration'}">${(practice?[0,60,120,180,240,300]:[60,120,180,240,300]).map(n=>`<option value="${n}" ${(practice?limit:duration)===n?'selected':''}>${n?n/60+'分':'なし ・ じっくり練習'}</option>`).join('')}</select></label></div>
 ${btn(practice?'プレイ開始':'ルームを開く',practice?'solo':'open','primary full','play')}`)
 sample()
}
function sample(){
 let puzzle=R.puzzle(level,0)
 $('#sample').innerHTML=`${scene(puzzle.target,false,null,level,0,5)}<div><strong>${levels[level]}</strong><small>${dim(level)}　/　${puzzle.bag.length} ピース　/　${R.size(level)}×${level>=8?R.size(level):R.height(level)}</small>${$('#limit')?'<small>自己ベスト　'+(best[level]??'—')+' pt</small>':'<small>開始レベル　'+en[level]+'</small>'}</div>`
}

async function request(d){
 if(demo)return demo.request(d,Date.now())
 const res=await fetch(ETOE_API+'/api',{credentials:'omit',referrerPolicy:'no-referrer',method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(d),signal:AbortSignal.timeout(5200)})
 let data=await res.json()
 if(data.error)throw Error(data.error)
 return data
}
function send(a,extra={}){
 let prev=s?.id
 queue=queue.then(async()=>{
 if(prev!==s?.id)return
 let sent=Date.now()
 let g=await request({id:s?.id,code:s?.code,round:s?.round,a,...extra})
 if(prev!==s?.id)return
 if(a==='leave')return reset()
 if(a==='replay')return replay(g,extra.reel)
 offset=g.now-Math.floor((Date.now()+sent)/2)
 if(!s){addr=0;sessionStorage.etoeGamesSession=JSON.stringify({id:g.id,code:g.code});dialog.close()}
 if(g.dir&&g.phase==='play'&&g.peek&&g.peek<=Date.now()+offset)g.board=undefined
 s=g
 render()
 }).catch(e=>{
 if(a==='poll'&&/見つかり|切れました/.test(e.message))reset()
 if(a==='build'&&s?.phase==='play'){board=s.board||[];historyList=[];clearPick();redo=[];paint()}
 toast(e.name==='Error'?e.message:'通信を確認してください')
 })
 return queue
}
function reset(){s=null;solo=false;offset=0;stamp='';dialog.close();clearTimeout(peekTimer);stopDrag();$('.party')?.remove();if(!offline){if(!demo)sessionStorage.removeItem("etoeGamesSession");window.history.replaceState(null,"",location.pathname)}demo=null;window.scrollTo(0,0);home()}
function soloGame(retry=false){
 if(!retry)lastSeed=soloSeed++
 solo=true;offset=0;stamp='';dialog.close()
 s={phase:'play',level,round:1,plan:[level],time:limit,start:Date.now(),end:limit?Date.now()+limit*1000:Infinity,log:[],...R.puzzle(level,lastSeed)}
 render()
}
function done(){
 s.elapsed=Date.now()-s.start;s.phase='result';s.board=board;s.teams=[{i:0,title:'Practice',points:R.score(s.target,board,l),board}];s.me=0;best[l]=Math.max(best[l]||0,s.teams[0].points);try{localStorage.setItem('etoebb2',JSON.stringify(best))}catch{}render()
}

function tile(p,X,Y,unit){
 let [c,b,h]=colors[p.c]
 const shape=p.k==='roof'?`<path d="M5 94L50 6L95 94Z" transform="rotate(${90*p.r} 50 50)"/>`:p.k==='ball'?'<circle cx="50" cy="50" r="46"/>':p.k==='box'?'<rect x="3" y="3" width="94" height="94" rx="12"/>':p.k==='bar'?`<rect x="3" y="3" width="${p.r%2?94:194}" height="${p.r%2?194:94}" rx="12"/>`:`<path transform="rotate(${p.r*90} 100 100)" d="M4 4H96V104H196V196H4Z"/>`
 return `<g transform="translate(${X} ${Y}) scale(${unit/100})" stroke="${ink}" stroke-width="5" stroke-linejoin="round"><g fill="${b}">${shape}</g><g fill="${c}" transform="scale(1 .95)">${shape}</g><g stroke="${h}" transform="translate(5 6) scale(.9 .84)" fill="none" stroke-width="3">${shape}</g></g>`
}
function mini(p){
 let w=p.k==='el'||p.k==='bar'?200:100
 return `<svg viewBox="-5 -5 ${w+10} ${p.k==='el'?210:110}">${tile({...p,r:0},0,0,100)}</svg>`
}
function spin(a,b,n=cam,w=R.size(l)){while(n-->0)[a,b]=[w-1-b,a];return [a,b]}
let yaw=Math.PI/4, pitch=.55, orbit=null,refresh=0
function neutral(){yaw=Math.PI/4;pitch=.55;cam=0;orbit=null}
function angle(){return (Math.round(yaw*180/Math.PI-45)%360+360)%360}
function camera(n,h,[az,tilt]=[yaw,pitch]){
 const a=Math.cos(az),b=Math.sin(az),c=Math.cos(tilt),d=Math.sin(tilt)
 const span=n*Math.SQRT2,depth=span*d+h*c,scale=466/Math.max(span,depth)
 function pos(x,y,z){
 x-=n/2;z-=n/2
 return [250+scale*(x*a-z*b),246+scale*((x*b+z*a)*d-(y-h/2)*c)]
 }
 function floor(u,v){
 let i=(u-250)/scale,j=((v-246)/scale-h*c/2)/d
 return [Math.floor(i*a+j*b+n/2),Math.floor(-i*b+j*a+n/2)]
 }
 return {a,b,c,d,pos,floor,scale}
}
function model(items,lv,clip,edit,ghostIndex,orientation){
 let n=R.size(lv),h=R.height(lv)
 let {a,b,c,d,pos,scale}=camera(n,h,orientation)
 const pts=q=>q.map(v=>pos(...v).map(t=>t.toFixed(1)).join(',')).join(' ')
 const face=(v,color,edge='#10112f',width=1.8)=>`<polygon points="${pts(v)}" fill="${color}" stroke="${edge}" stroke-width="${width}" stroke-linejoin="round"/>`
 const square=(x,y,z,w=1)=>[[x,y,z],[x+w,y,z],[x+w,y,z+w],[x,y,z+w]]
 let markup=''
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
 let focus=edit&&pick>=0&&x===i&&z===j
 markup+=face(square(i,0,j),focus?'#66f7e3':(i+j)%2?'#403d7d':'#303265','#8088c2',1.7)
 }
 let vertices=[]
 items.forEach(([p,opacity],i)=>R.cells(p,lv).forEach(([xx,yy,zz])=>{
 if(yy>=clip&&i!==ghostIndex)return
 const [front,side,top]=colors[p.c],u=xx+.012,v=yy+.012,w=zz+.012,t=.976
 const px=b>=0?u+t:u,pz=a>=0?w+t:w
 const edge=i===ghostIndex?'#95ffea':ink
 let geom=face([[px,v,w],[px,v+t,w],[px,v+t,w+t],[px,v,w+t]],b>=0?side:front,edge)
 geom+=face([[u,v,pz],[u+t,v,pz],[u+t,v+t,pz],[u,v+t,pz]],a>=0?front:side,edge)
 geom+=face(square(u,v+t,w,t),top,edge)
 geom+=face(square(u+.09,v+t,w+.09,t-.18),'none','#ffffff65',2)
 const attrs=edit&&i!==ghostIndex?'data-piece="'+i+'" data-cell="'+xx+','+zz+'"':''
 vertices.push({z:(xx*b+zz*a)*c+yy*d,html:`<g ${attrs} opacity="${opacity}" ${i===ghostIndex?'pointer-events="none"':''}>${geom}</g>`})
 }))
 markup+=vertices.sort((p,q)=>p.z-q.z).map(k=>k.html).join('')
 let [u,v]=pos(n/2,0,n)
 markup+=`<g pointer-events="none"><path d="M${pts([[n*.32,.015,n],[n*.68,.015,n]])}" stroke="#4dfff2" stroke-width="5"/><text x="${Math.max(41,Math.min(459,u-b*22))}" y="${Math.max(18,Math.min(492,v+a*23+7))}" font-size="21" text-anchor="middle" stroke-width="6" paint-order="stroke" fill="#67fff1" stroke="#0c1230">FRONT</text></g>`
 return `<svg viewBox="0 0 500 500" class="scene orbit" data-model='${JSON.stringify([items,lv,clip,edit,ghostIndex])}'>${markup}</svg>`
}
function redraw(){
 refresh=0
 document.querySelectorAll('.orbit').forEach(el=>{
 if(el.closest('#sample'))return
 el.outerHTML=model(...JSON.parse(el.dataset.model))
 })
 document.querySelectorAll('.readout').forEach(el=>el.textContent=angle()+'°')
}
function startView(e){
 if(!e.isPrimary||e.button!==0||!e.target.closest('.orbit')||e.target.closest('#sample')||drag)return
 const box=e.target.closest('.orbit').parentElement
 if(box.id==='board'&&(!live()||swap))return
 e.preventDefault()
 box.setPointerCapture(e.pointerId)
 orbit={box,id:e.pointerId,u:e.clientX,v:e.clientY,yaw,pitch,span:Math.min(box.clientWidth,box.clientHeight)}
 let piece=e.target.closest('#board [data-piece]')
 if(piece&&pick<0){
 const o=orbit
 o.delay=setTimeout(()=>{
 if(orbit!==o||o.turning||!live())return
 orbit=null
 if(drag){
 const index=drag.j
 choose(index);drag.grip=0;drag.j=-1
 paint()
 $('#hint').textContent='動かしたい位置で離す'
 }
 },300)
 }
}
document.addEventListener('pointerdown',startView,true)
document.addEventListener('pointermove',e=>{
 if(!orbit||orbit.id!==e.pointerId)return
 let dx=e.clientX-orbit.u,dy=e.clientY-orbit.v
 if(!orbit.turning&&Math.hypot(dx,dy)<5)return
 orbit.turning=true
 clearTimeout(orbit.delay)
 if(drag)stopDrag()
 yaw=orbit.yaw-dx*4/Math.max(120,orbit.span)
 pitch=Math.max(.12,Math.min(1.52,orbit.pitch+dy*2.3/Math.max(120,orbit.span)))
 cam=((Math.round((yaw-Math.PI/4)/(Math.PI/2))%4)+4)%4
 if(!refresh)refresh=requestAnimationFrame(redraw)
},true)
function endView(e){if(orbit&&(!e.pointerId||e.pointerId===orbit.id)){clearTimeout(orbit.delay);orbit=null}}
window.addEventListener('pointerup',endView,true)
window.addEventListener('pointercancel',endView,true)
window.addEventListener('blur',endView)


function scene(list,edit=false,other=null,lv=l,view=cam,limit=layer){
 let n=R.size(lv),h=R.height(lv),three=lv>=8
 let good=other&&new Set(other.map(p=>R.key(p,lv)))
 let ghost=edit&&pick>=0&&!swap?R.drop(list,{...s.bag[pick],x,z,r},lv):null
 let stuff=list.concat(ghost?[ghost]:[])
 function attrs(p,i){
 return `${edit&&p!==ghost?'data-piece="'+i+'"':''} opacity="${p===ghost?.68:good&&!good.has(R.key(p,lv))?.32:1}"`
 }
 let out=''
 if(three&&overhead&&!(dialog.open&&$('#sample'))){
   let visible=new Map()
   stuff.forEach((p,i)=>R.cells(p,lv).forEach(([xx,y,zz])=>{
     if(y>=limit&&p!==ghost)return
     let [u,v]=spin(xx,zz,view,n),id=u+v*n
     if(!visible.has(id)||visible.get(id).y<y)visible.set(id,{i,p,y})
   }))
   for(let j=0;j<n*n;j++){
     let u=j%n*100,v=Math.floor(j/n)*100,block=visible.get(j)
     out+='<rect x="'+(u+3)+'" y="'+(v+3)+'" width="94" height="94" rx="11" fill="#282958" stroke="#595a92" stroke-width="2"/>'
     if(!block)continue
     let {i,p,y}=block
     out+='<g '+attrs(p,i)+'>'+tile({...p,k:'box'},u,v,100)+'<text font-size="44" x="'+(u+50)+'" y="'+(v+64)+'" text-anchor="middle" fill="#111435">'+(y+1)+'</text></g>'
     if(p===ghost)out+='<rect x="'+(u+4)+'" y="'+(v+4)+'" width="92" height="92" rx="10" fill="none" stroke="#9cffff" stroke-width="6" stroke-dasharray="12 6"/>'
   }
   return '<svg class="scene" viewBox="0 0 '+n*100+' '+n*100+'">'+out+'</svg>'
 }
 if(!three){
 for(let i=0;i<n;i++)for(let j=0;j<h;j++)out+=`<rect x="${100*i+3}" y="${100*j+3}" width="94" height="94" rx="12" stroke="#444979" stroke-width="2" fill="${edit&&pick>=0&&i===x?'#454482':(i+j)%2?'#262952':'#222549'}"/>`
 stuff.forEach((p,i)=>{
 let up=Math.max(...R.cells(p,lv).map(a=>a[1]))
 out+=`<g ${attrs(p,i)}>${tile(p,p.x*100,(h-up-1)*100,100)}</g>`
 })
 if(ghost)out+='<g fill="none" stroke="#5effed" stroke-width="4" stroke-dasharray="10 6">'+R.cells(ghost,lv).map(([xx,yy])=>'<rect x="'+(xx*100+3)+'" y="'+((h-yy-1)*100+3)+'" width="94" height="94" rx="10"/>').join('')+'</g>'
 return `<svg class="scene" viewBox="0 0 ${100*n} ${100*h}">${out}</svg>`
 }
 return model(stuff.map(p=>[p,p===ghost?.68:good&&!good.has(R.key(p,lv))?.32:1]),lv,limit,edit,ghost?stuff.length-1:-1)
}
function viewTools(){return l>=8?`<div class="tools center">${btn(overhead?'立体':'真上','overhead',overhead?'active small':'small')}${btn('<span class="readout">'+angle()+'°</span>','cam','small','rotate','title="初期角度に戻す"')}${btn(layer===5?'全段':'下'+layer+'段','layer','small')}</div>`:''}
function play(){
 const builder=!venue()&&!s.dir
 main.innerHTML=`<div class="game"><div class="bar"><div><small>${solo?'PRACTICE':roundName(s.plan[s.round-1],s.round-1)}　·　${en[l]} ${l>=8?'3D':'2D'}</small><strong>${solo?levels[l]:venue()?'会場スクリーン':s.dir?'Director　指示役':'Builder　組み立て役'}</strong></div><b class="clock"></b>${s.host?(demo?'':btn('終了','stop','small')):s.screen?'':btn('英語ヒント','phrases','small','book')}</div>
 <div class="meter"><div></div></div><div id="count"></div>
 ${venue()?`<div class="hostplay">${s.host?'<div class="tools center">'+btn(s.pause?'再開':'一時停止',s.pause?'resume':'pause','small')+btn('＋30秒','extend','small')+'</div>':''}<h2>${s.pause?'一時停止中':'Talk, listen & build!'}</h2><div class="grid" id="live"></div></div>`:`<div class="boards ${solo?'solo':''}">
${s.dir||solo?`<div class="card center target"><div class="tag">TARGET　お手本</div><div id="goal"></div>${solo?'<div class="targetFoot"><b id="status"></b>'+btn('ヒント','hint','small','eye')+'</div>':''}
 ${s.dir?`<div id="view"></div><div id="peek"></div><p>英語で相手に形と位置を伝えよう！</p>`:''}</div>`:''}
 ${builder?`<div class="card center build"><div class="boardHead"><b>BUILD　<span id="total"></span></b><div id="view"></div></div><div id="board"></div>
 <div id="hint"></div><div id="tray"></div><div id="controls"></div></div>`:''}</div>`}
 </div>`
 if(!venue())paint();document.body.classList.toggle('spatial',l>=8)
}
function free(){
 let used=board.slice()
 return s.bag.map((p,i)=>{let k=used.findIndex(b=>b.c===p.c&&b.k===p.k);if(k<0)return i;used.splice(k,1);return -1})
}
function base(){
 return moving<0?board:R.settle(board.filter((_,i)=>i!==moving),l)
}
function choose(i){
 moving=i
 let p=board[i]
 pick=s.bag.findIndex(t=>t.c===p.c&&t.k===p.k)
 x=p.x;z=p.z;r=p.r
 layer=5;guide=swap=false
}
function clearPick(){pick=moving=-1;r=0;swap=guide=false}
function selectNew(i){
 clearPick();pick=i;layer=5
 x=Math.floor((R.size(l)-1)/2);z=l>=8?x:0
 adjust()
}
function hint(){
 if(guide){guide=false;clearPick();paint();return}
 let goal=s.target.find(q=>!board.some(b=>R.key(q,l)===R.key(b,l)))
 if(!goal)return toast('すべて一致しています！')
 const correct=p=>s.target.some(q=>R.key(q,l)===R.key(p,l))
 let u=board.findIndex(b=>b.c===goal.c&&b.k===goal.k&&!correct(b))
 if(u>=0)choose(u)
 else selectNew(free().find(i=>i>=0&&s.bag[i].k===goal.k&&s.bag[i].c===goal.c))
 x=goal.x;z=goal.z;r=goal.r
 let projected=R.drop(base(),{...goal},l)
 if(!projected||projected.y!==goal.y){
 choose(board.findIndex(b=>!correct(b)))
 guide='remove'
 }else guide='place'
 paint()
}
function paint(){
 if($('#goal'))$('#goal').innerHTML=scene(s.target||[])
 if($('#view'))$('#view').innerHTML=viewTools()
 if(!$('#board'))return
 if(demo)demoCue()
 let f=free(),p=s.bag[pick]
 drawBoard()
 $('#tray').innerHTML=s.bag.map((q,i)=>btn(mini(q),'pick:'+i,(pick===i&&moving<0?'active ':'')+(f[i]<0?'used':''),'',`aria-label="${cn[q.c]} ${names[q.k]}" ${f[i]<0?'disabled':''}`)).join('')
 $('#total').textContent=board.length+' / '+s.bag.length
 if(solo){
 const good=board.filter(b=>s.target.some(q=>R.key(q,l)===R.key(b,l))).length
 $('#status').textContent=good+' / '+s.bag.length+' 一致'
 $('#status').classList.toggle('win',good===s.bag.length)
 $('#finish').textContent=good===s.bag.length?'完成！':'採点する'
 }
 let control=(a,ic,t,off=false,cl='')=>btn('',a,'round '+cl,ic,'aria-label="'+t+'" title="'+t+'" '+(off?'disabled':''))
 $('#controls').innerHTML=`<div class="tools center edit">
 ${control('undo','undo','1手戻す',!historyList.length)}
 ${control('redo','undo','やり直す',!redo.length,'redo')}
 ${control('rotate','rotate','回転',!p||['box','ball'].includes(p.k))}
 ${moving>=0?control('removeOne','down','手元に戻す'):control('clear','trash','すべて戻す',!board.length)}
 ${moving>=0?btn('交換','swap',swap?'active small':'small','',board.length<2?'disabled':''):''}
 ${btn('置く','place','primary put','',p&&R.drop(base(),{...p,x,z,r},l)&&!swap?'':'disabled')}</div>
 ${p?`<div class="tools center arrows">${btn('←','left','round')}${l>=8?btn('↑','up','round')+btn('↓','down','round'):''}${btn('→','right','round')}${btn('解除','cancel','small','close')}</div>`:''}`
}
function drawBoard(){
 let p=s.bag[pick],b=base(),valid=p&&R.drop(b,{...p,x,z,r},l)
 $('#board').innerHTML=scene(swap?board:b,true)
 $('#board').classList.toggle('invalid',!!p&&!valid)
 $('#hint').textContent=guide==='remove'?'↓ で手元に戻してから、もう一度ヒントを押そう':guide?'「置く」でこの位置に置いてみよう':swap?'入れ替える積み木をタップ':p?(valid?cn[p.c]+' '+(l>=8&&p.k==='box'?'Cube':names[p.k])+'　·　'+(l>=8?'床をタップして置く':'列をタップして置く'):'ここには置けません'):l>=8&&!overhead?'スワイプで視点回転 · 長押しで移動':board.length?'移動はドラッグ · 編集はタップ':'下の積み木をドラッグ、またはタップ'
}
function adjust(){
 let p=s.bag[pick];if(!p)return
 let foot=R.footprint(p.k,r)
 x=Math.max(0,Math.min(x,R.size(l)-1-Math.max(...foot.map(a=>a[0]))))
 z=l>=8?Math.max(0,Math.min(z,R.size(l)-1-Math.max(...foot.map(a=>a[1])))):0
}
function commit(b,undo=false){
 if(!b)return toast('ここには置けません')
 if(!undo){historyList.push(board);redo=[]}
 board=b;clearPick();layer=5;paint()
 if(solo)s.log.push([Date.now()-s.start,b]);else send('build',{board:b})
 if(solo&&board.length===s.bag.length&&R.score(s.target,board,l)===1000&&!undo)celebrate()
}
function celebrate(){document.querySelector('.party')?.remove();
 let el=document.createElement('div')
 el.className='party'
 el.innerHTML=Array.from({length:45},(_,i)=>`<i style="left:${Math.random()*100}%;background:${colors[i%5][0]};animation-delay:${Math.random()*.4}s"></i>`).join('')
 document.body.append(el);setTimeout(()=>el.remove(),1900)
}
function place(){
 if(pick<0||swap)return
 let b=base(),p=R.drop(b,{...s.bag[pick],r,x,z},l)
 if(p)commit([...b,p]);else toast('ここには置けません')
}
function exchange(i){
 let a=board[moving],b=board[i]
 if(!b||moving===i)return
 let next=board.map((p,j)=>j===moving?{...b,x:a.x,z:a.z}:j===i?{...a,x:b.x,z:b.z}:p)
 let fresh=R.settle(next,l)
 if(fresh)commit(fresh);else toast('この2つは交換できません')
}
function coords(e){
 return new DOMPoint(e.clientX,e.clientY).matrixTransform($('#board svg').getScreenCTM().inverse())
}
function point(e){
 const pos=coords(e),n=R.size(l)
 if(l>=8&&overhead){
 let a=Math.floor(pos.x/100),b=Math.floor(pos.y/100)
 if(a<0||b<0||a>=n||b>=n)return false
 ;[x,z]=spin(a,b,4-cam)
 }else if(l>=8){
 const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('#board [data-cell]')
 let [u,v]=hit?hit.dataset.cell.split(',').map(Number):camera(n,R.height(l)).floor(pos.x,pos.y)
 if(u<0||v<0||u>=n||v>=n)return false
 x=u;z=v
 }else{
 if(pos.x<0||pos.x>=n*100||pos.y<0||pos.y>R.height(l)*100)return false
 x=Math.floor(pos.x/100)-(drag?.grip||0)
 }
 guide=false;adjust();return true
}
function live(){return !demo?.auto&&s?.phase==='play'&&!s.pause&&$('#board')&&!dialog.open&&Date.now()+offset>=s.start&&Date.now()+offset<s.end}
document.addEventListener('pointerdown',e=>{
 if(!live()||!e.isPrimary||e.button!==0)return
 let el=e.target.closest('#tray button:not(:disabled)'),piece=e.target.closest('#board [data-piece]')
 if(!el&&!e.target.closest('#board'))return
 let i=el?+el.dataset.act.split(':')[1]:-1,j=piece?+piece.dataset.piece:-1
 let grip=j>=0&&l<8?Math.max(0,Math.floor(coords(e).x/100)-board[j].x):0
 drag={i,j,grip,u:e.clientX,v:e.clientY,id:e.pointerId}
 if(el||piece||pick>=0){
 e.preventDefault()
 $('#board').setPointerCapture(e.pointerId)
 }
})
document.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId||!live()||swap)return
 if(!drag.on&&Math.hypot(e.clientX-drag.u,e.clientY-drag.v)>6){
 if(drag.i>=0){if(pick!==drag.i||moving>=0)selectNew(drag.i)}
 else if(drag.j>=0&&pick<0)choose(drag.j)
 else if(pick<0)return
 else drag.grip=0
 drag.on=true
 let el=document.createElement('div');el.id='carry';el.innerHTML=mini(s.bag[pick]);document.body.append(el)
 document.body.classList.add('carrying')
 }
 if(drag.on){
 $('#carry').style.transform=`translate(${e.clientX-32}px,${e.clientY-(e.pointerType==='touch'?88:57)}px) rotate(${r*90}deg)`
 let ok=point(e)
 if(ok)drawBoard()
 else if(moving>=0)$('#hint').textContent='手元に戻すには下のトレーにドロップ'
 }
})
function stopDrag(){
 drag=null;$('#carry')?.remove();document.body.classList.remove('carrying')
}
document.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return
 let {on,i,j}=drag
 let active=live(),valid=active&&(on||i<0&&pick>=0&&!swap)&&point(e)
 stopDrag()
 if(!active)return
 if(on){
 if(valid&&R.drop(base(),{...s.bag[pick],r,x,z},l))place()
 else if(moving>=0&&document.elementFromPoint(e.clientX,e.clientY)?.closest('#tray'))commit(base())
 else{clearPick();paint()}
 }else if(i>=0){
 if(pick===i&&moving<0)clearPick();else selectNew(i)
 paint()
 }else if(swap)exchange(j)
 else if(pick>=0){if(valid)place();else paint()}
 else if(j>=0){choose(j);paint()}
})
function cancelDrag(){
 if(drag){stopDrag();clearPick();if(live())paint()}
}
window.addEventListener('pointercancel',cancelDrag)
window.addEventListener('blur',cancelDrag)
document.addEventListener('keydown',e=>{
 if(!live())return
 if(e.target.closest('button')&&e.key===' ')return;let act=({ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',r:'rotate',z:'undo',y:'redo',Escape:'cancel',Delete:'removeOne',' ':'place'})[e.key]
 if(act){e.preventDefault();document.querySelector('[data-act="'+act+'"]')?.click()}
})

function showPeek(){
 let el=$('#peek');if(!el)return
 if(!s.pause&&s.peek>Date.now()+offset&&s.board&&!document.hidden){
 el.innerHTML=`<h3>PEEK　<span id="left"></span></h3>${scene(s.board)}`
 $('.boards').classList.add('split')
 el.querySelector('.scene').style.animation='expire '+Math.max(1,s.peek-Date.now()-offset)+'ms step-end forwards'
 clearTimeout(peekTimer);peekTimer=setTimeout(()=>{if($('#peek')===el){el.innerHTML='';$('.boards').classList.remove('split');if(s.dir){s.board=undefined;showPeek()}}},s.peek-Date.now()-offset)
 }else if(!el.querySelector('button')){
 $('.boards').classList.remove('split')
 el.innerHTML=btn(s.peek?'使用済み':'PEEK　5秒だけ見る','peek','yellow full','eye',s.peek?'disabled':'')
 }
}
function hidePeek(){
 if(!s?.dir||s.phase!=='play')return
 let box=$('#peek')
 if(box&&s.peek){s.board=undefined;box.innerHTML='';showPeek()}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hidePeek();else if(s&&!solo)send('poll')})
function tick(){
 if(s?.phase==='finale'){finaleFrame();return}
 if(s?.phase==='intro'&&$('.clock')){$('.clock').textContent=Math.max(0,Math.ceil((s.end-Date.now()-offset)/1000))+' s';return}
 if(!s||s.phase!=='play'||!$('.clock'))return
 let now=s.pause||Date.now()+offset,ms=Math.max(0,s.end-now),sec=Math.ceil(ms/1000)
 $('.clock').textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')
 $('.clock').classList.toggle('red',sec<=15)
 $('.meter div').style.width=Math.min(100,ms/s.time/10)+'%'
 $('#count').textContent=s.pause&&!venue()?'PAUSE':now<s.start?Math.ceil((s.start-now)/1000):ms?'':'TIME!'
 if($('#left')&&s.peek<=Date.now()+offset)hidePeek()
 if($('#left'))$('#left').textContent=(Math.max(0,s.peek-now)/1000).toFixed(1)+'s'
 if(solo&&!s.time){$('.clock').textContent='∞';$('.meter div').style.width='100%'}
 else if(solo&&!ms)done()
 if(s.dir&&s.target&&$('#goal')&&!$('#goal').dataset.ready){$('#goal').innerHTML=scene(s.target);$('#goal').dataset.ready=1}
}


function scoreboard(){
 let final=s.round===s.plan.length
 return `<div class="card rank"><div class="row"><h2>${final?'最終':'総合'}ランキング</h2><small>${s.scored*1000} pt 満点</small></div>
 ${s.teams.filter((t,i)=>s.host||i<5||t.i===s.me||t.total===s.teams[0].total&&final).map(t=>`<div class="team ${s.me===t.i?'mine':''}"><b class="num">${1+s.teams.findIndex(o=>o.total===t.total)}</b><div><strong>${t.title}</strong><small>${userText(t.names.join(' & '))}</small></div><div><strong>${t.total} pt</strong><small>今回 ${t.points}</small></div>${s.host?btn('','project:'+t.i,'round','play',demo?'title="リプレイを見る"':'title="会場にリプレイを投影"'):''}</div>`).join('')}
 ${s.shuffle?'<small>ペアの累計点はメンバーの累計点の平均です。</small>':''}</div>`
}
function results(){
 if(solo)return practiceResult()
 let t=myTeam(),final=s.round===s.plan.length,round=s.plan[s.round-1]
 main.innerHTML=`${final?`<section class="champ card center"><div class="tag">EToE　/　CHAMPIONS</div><h1>🏆 総合優勝</h1>${s.teams.filter(q=>q.total===s.teams[0].total).map(q=>'<h2>'+q.title+'　'+userText(q.names.join(' & '))+'　'+q.total+'&nbsp;pt</h2>').join('')}</section>${instagramLink(s.screen?'screen':'result')}`:''}
 <div class="results"><div class="card center">
 <div class="tag">${roundName(round,s.round-1)}　${en[l]}</div>
 ${t?`<h1 class="score">${t.points} pt</h1><b>${t.title}　総合 ${1+s.teams.findIndex(u=>u.total===t.total)} 位</b>
 <div class="compare"><div>お手本${scene(s.target)}</div><div>自分たちの作品${scene(t.board,false,s.target)}</div></div><small>完全一致しない積み木は半透明です。</small>
 ${btn('10秒リプレイ','replay:'+t.i,'full','play')}${bonusChoice(t)}
 <p>${final?'Give your partner a high five!':'What was the hardest part?'}</p>`:
 `<h2>お手本</h2>${scene(s.target)}`}
 ${viewTools()}
 ${round.practice?'<p>練習の得点は合計に入りません。</p>':''}
 ${s.host?(!final&&!demo?btn('次へ　'+en[s.plan[s.round].l],'advance','primary full','play'):'')+btn('結果をCSV保存','csv','full'):''}
 ${final?btn('ホームへ','reset','link'):''}</div>
 ${scoreboard()}</div>
 <section class="card gallery"><h2>みんなの作品</h2><div class="grid">${s.teams.map(q=>`<div><strong>${q.title}</strong>${scene(q.board)}<small>${q.points} pt</small></div>`).join('')}</div></section>`
}
function csv(){
 const rows=[['イベント','開催日','回','レベル','チーム','メンバー','今回','総合'].map(locale.text)]
 s.history.forEach((list,i)=>list.forEach(t=>rows.push([s.title,s.date,locale.text(roundName(s.plan[i],i)),s.plan[i].l+1,t.title,t.names.join(' / '),t.points,t.total])))
 let data=rows.map(r=>r.map(v=>'"'+String(v).replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+data],{type:'text/csv;charset=utf-8'}));a.download='EToE-'+s.code+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}

function practiceResult(){
 let me=s.teams.find(t=>t.i===s.me),last=s.round===s.plan.length
 let gain=Math.max(...s.teams.map(t=>t.gain||0)),votes=Math.max(...s.teams.map(t=>t.votes||0))
 main.innerHTML=`<div class="results">
 <div class="card center">
 <div class="tag">${solo?'PRACTICE':`ROUND ${s.round} / ${s.plan.length}　·　${en[l]}`}</div>
 ${me?`<div class="medal">${badges(me.points)}</div><h1 class="score">${me.points/10}% MATCH</h1><b>${me.points} / 1000 pt　${solo?'':'総合 '+(1+s.teams.findIndex(t=>t.total===me.total))+' 位'}</b>`:`<h1>${last?'Best Builders':'Round Results'}</h1><h2>${esc(s.teams.filter(a=>a.total===s.teams[0].total).map(a=>a.title).join(' & '))}</h2>`}
 <div class="compare"><div>お手本${scene(s.target)}</div><div>${me?'ふたりの作品'.replace('ふたりの',solo?'あなたの':'ふたりの'):'今回の最高点'}${scene((me||[...s.teams].sort((a,b)=>b.points-a.points)[0]).board,false,s.target)}</div></div><small>一致しなかった積み木は半透明で表示</small>
 ${viewTools()}
 ${solo?((l<11?btn('次のステージ　'+en[l+1],'next','primary full','arrow'):'')+btn('同じお題で再挑戦','retry','full','rotate')):s.host&&!last?btn('役割交代 ・ 次へ','start','blue full','play'):''}
 ${me?btn('10秒リプレイ','replay:'+me.i,'full','play'):''}
 ${last&&!solo?btn('ホームへ','home','link'):''}</div>
 </div>`
}
function replay(g,i){
 let t=g.teams.find(t=>t.i===i)
 if(!t||!g.log)return
 modal('Replay ・ '+esc(t.title),'<div id="movie"></div><div class="meter"><div id="progress"></div></div><h3 id="caption"></h3>')
 let start=performance.now(),m=$('#movie')
 function frame(){
 if(!dialog.open||m!==$('#movie'))return
 let f=Math.min(1,(performance.now()-start)/10000),ms=f*(g.elapsed||g.time*1000)
 let b=f===1?t.board:g.log.filter(a=>a[0]<=ms).at(-1)?.[1]||null
 if(m.previous!==b){m.innerHTML=scene(b||[],false,null,g.level,cam,5);m.previous=b}
 $('#progress').style.width=100*f+'%'
 $('#caption').textContent=f===1?t.points+' pt':g.mark!=null&&ms>=Math.min(g.mark,.91*g.elapsed)&&ms<g.mark+Math.max(5000,g.elapsed*.085)?'👁 PEEK！':Math.floor(ms/1000)+' s'
 if(f<1)requestAnimationFrame(frame)
 }
 frame()
}
function confirmBox(t,a){modal(t,btn('はい',a,'blue full')+btn('キャンセル','close','full'))}
document.addEventListener('change',e=>{
 let ds=e.target.dataset
 if(ds.l!=null)plan[+ds.l].l=+e.target.value
 if(ds.t!=null)plan[+ds.t].t=+e.target.value
 if(ds.user!=null)send('assign',{person:+ds.user,team:+e.target.value})
 if(e.target.id==='rounds')rounds=+e.target.value; if(e.target.id==='limit')limit=+e.target.value
 if(e.target.id==='duration')duration=+e.target.value
})
document.addEventListener('click',async e=>{
 try{
 let el=e.target.closest('[data-act]')
 if(!el)return
 let [a,v]=el.dataset.act.split(':'),i=+v
 if(a.startsWith('book-')){help(a.slice(5),i||0);return}
 switch(a){
 case 'demo':openDemo();break
 case 'demoAuto':case 'demoManual':case 'demoFinal':case 'demoNext':case 'demoView':case 'demoAgain':
   if(demo){el.disabled=true;await send(a);el.disabled=false}break
 case 'announce':case 'hold':case 'continue':case 'nextRank':case 'standings':
   el.disabled=true;await send(a);el.disabled=false;break
 case 'close':dialog.close();break
 case 'home':if(!s)home();else if(solo&&s.phase==='result')reset();else confirmBox('ホームに戻りますか？','reset');break
 case 'reset':if(s.phase==='wait'&&!venue())send('leave');else reset();break
 case 'language':locale.toggle();break
 case 'help':help();break
 case 'phrases':phrases();break
 case 'practice':setup(true);break
 case 'create':setupEvent();break
 case 'enter':send('join',{code:$('#code').value.trim(),nick:$('#nick').value,av:avatar,skill:+$('#skill').value});break
 case 'av':avatar=i;$('.animals .active').classList.remove('active');el.classList.add('active');break
 case 'del':plan.splice(i,1);planUI();break
 case 'add':case 'bonus':if(plan.length<10){plan.push(a==='bonus'?{l:8,t:180,bonus:true}:{l:1,t:90});planUI()}break
 case 'csv':csv();break
 case 'project':send('show',{team:i});send('replay',{reel:i});break
 case 'choose':send('choose',{person:i});break
 case 'advance':send('start');break
 case 'ready':case 'auto':case 'intro':case 'pause':case 'resume':case 'extend':send(a);break
 case 'level':level=i;$('.choices .active').classList.remove('active');el.classList.add('active');sample();break
 case 'first':level=0;soloGame();break
 case 'retry':soloGame(true);break
 case 'next':level++;soloGame();break
 case 'hint':hint();break
 case 'swap':swap=!swap;paint();break
 case 'cancel':clearPick();paint();break
 case 'removeOne':if(moving>=0)commit(base());break
 case 'redo':if(redo.length){historyList.push(board);commit(redo.pop(),true)}break
 case 'solo':soloGame();break
 case 'open':send('create',{plan,title:$('#title').value,date:$('#date').value,shuffle:$('#mix').value==='1'});break
 case 'join':join();break

 case 'copyInvite':await copyInvitation();break
 case 'addr':addr=(addr+1)%s.urls.length;lobby();break
 case 'kick':confirmBox('この参加者を退出させますか？','remove:'+i);break
 case 'remove':dialog.close();send('kick',{person:i});break
 case 'vote':send('vote',{team:i});break
 case 'leave':case 'start':case 'end':case 'peek':send(a);break
 case 'stop':confirmBox('今すぐ採点しますか？','end');break
 case 'done':done();break
 case 'replay':if(solo)replay(s,0);else send('replay',{reel:i});break
 case 'cam':case 'layer':case 'overhead':
 if(a==='overhead'){overhead=!overhead;if(overhead)toast('数字は床からの高さです')}
 else if(a==='cam')neutral();else layer=layer===1?5:layer===5?R.height(l)-1:layer-1
 if(s.phase==='result'){results();if(demo)demoControls()}else{paint();if(s.dir)showPeek()}
 break
 case 'pick':if(e.detail===0){selectNew(i);paint()}break
 case 'rotate':guide=swap=false;r=(r+1)%4;adjust();paint();break
 case 'place':place();break
 case 'undo':if(historyList.length){redo.push(board);commit(historyList.pop(),true)}break
 case 'clear':if(board.length)commit([]);break
 case 'left':case 'right':case 'up':case 'down':{
 guide=swap=false;let [u,w]=spin(x,z)
 u+=Number(a==='right')-Number(a==='left');w+=Number(a==='down')-Number(a==='up')
 ;[x,z]=spin(u,w,4-cam);adjust();paint();break
 }
 }
 }catch(err){toast(err.message)}
})
async function poll(){
 if(s&&!solo&&(demo||!document.hidden)&&!(s.phase==='result'&&s.round===s.plan?.length&&!demo&&!s.screen))await send('poll')
 const fast=s?.phase==='finale'&&venue()&&['wait','opening','rank','count'].includes(s.show.stage)
 setTimeout(poll,demo?150:fast?400:s?.phase==='play'?(s.dir&&s.peek>Date.now()+offset?320:1250):s?.phase==='wait'?2500:1800)
}
setInterval(tick,100)
home()
let room=new URLSearchParams(location.search).get('room')
const guideLink=new URLSearchParams(location.search).get('guide')
if(!room&&['play','demo','host'].includes(guideLink)){help(guideLink);dialog.addEventListener('close',()=>{if(!offline&&location.search.includes('guide='))window.history.replaceState(null,'',location.pathname)},{once:true});poll()}
else if(!room&&new URLSearchParams(location.search).get('demo')==='1'){openDemo();poll()}
else if(!offline){
 const key=new URLSearchParams(location.hash.slice(1)).get('screen')
 const saved=key?{code:room,id:key}:JSON.parse(sessionStorage.etoeGamesSession||'null')
 if(saved&&(!room||room===saved.code)){s=saved;poll()}
 else{if(room)join(room);poll()}
}else poll()
