// Illustrated examples use the game's own tiles and projection code, with independent controls.
function guideArt(){
 const target=R.puzzle(1,1).target
 const stack=target.slice(0,2)
 const wrong=R.settle([...stack,{...target[2],x:2}],1)
 const board=list=>scene(list,false,null,1,0,5)
 const sound='<svg class="voice" viewBox="0 0 42 50" aria-hidden="true"><path d="M3 22v6m9-14v22m9-31v40m9-31v22m9-14v6" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>'
 const phone=(name,pic,sub)=>`<div class="howPhone"><b>${name}</b>${pic}<small>${sub}</small></div>`
 const pair=(a,b,center=sound)=>'<div class="howPair">'+a+center+b+'</div>'
 const roles=pair(phone('Director',board(target),'指示役'),phone('Builder',board(target).replace('class="scene"','class="scene howDrop"'),'組み立て役'))
 const phrase=(en,ja)=>'<div class="howQuote">'+en+'<small>'+ja+'</small></div>'
 const team=(av,n)=>`<div class="howPlayer"><span>${av}</span>${n}<b>🐧 TEAM 01</b></div>`
 const meetup=pair(team('🐱','You'),team('🐻','Hana'),'<b class="howAmp">&amp;</b>')
 const puzzle3=R.puzzle(8,2).target
 const view=(angle=Math.PI/4,p=.55)=>model(puzzle3.map(piece=>[piece,1]),8,5,false,-1,[angle,p]).replace('scene orbit','scene howOrbit')
 const medal='<div class="howMedal">'+cup+'<div><b>CHAMPIONS</b>YOU × Hana<small>2,000 pt</small></div></div>'
 const qr='<svg viewBox="0 0 32 32" width="64" role="img" aria-label="QRコードの例" fill="currentColor"><path fill-rule="evenodd" d="M2 2h12v12H2z M5 5v6h6V5z M18 2h12v12H18z M21 5v6h6V5z M2 18h12v12H2z M5 21v6h6v-6z"/><path d="M7 7h2v2H7z M23 7h2v2h-2z M7 23h2v2H7z M18 18h5v5h-5z M26 18h4v9h-4z M18 26h4v4h-4z M23 28h7v2h-7z"/></svg>'
 const joinArt=pair('<div class="howScreen">'+qr+'<small>会場スクリーン</small></div>',phone('参加者','<span class="howFace">🐱</span>','ニックネーム'),icon('users'))
 const tryBuild='<div class="howTry"><div class="howGrid">'+board(stack)+['左','真ん中','右'].map((n,i)=>'<button type="button" data-col="'+i+'" aria-label="'+n+'の列に置く"></button>').join('')+'</div><div class="howTray"><button type="button" id="howRoof" aria-label="青い三角を選ぶ">'+mini(target[2])+'</button><b id="howTip" role="status">青い三角を選ぼう</b></div></div>'
 const tryPeek=pair(phone('お手本',board(target),'指示役'),phone('相手の作品','<div id="howHide">'+board(wrong)+'<div>'+icon('eye')+'</div></div>','組み立て役'),'<span class="howAmp">?</span>')+'<button type="button" id="howPeek">'+icon('eye')+'PEEK を試す</button>'
 return {roles,phrase,meetup,medal,view,tryBuild,tryPeek,joinArt,board,target,stack,phone,pair}
}

function help(section,page=0){
 if(!section)section=demo&&s.phase==='wait'?'demo':s?.host&&!demo?'host':'play'
 const g=guideArt()
 const pages={
 play:[
 ['英語で伝えて、同じ形を作ろう',g.roles+g.phrase('Put the blue triangle on the green square.','緑の四角の上に、青い三角を置いて。'),
 '<b>指示役</b>だけにお手本が見えます。<b>組み立て役</b>は英語を聞いて、積み木で再現しよう。','画面は見せず、身ぶりもお休み。困ったら「英語ヒント」を開こう。'],
 ['ペアの目印は、動物と番号',g.meetup+g.phrase('Hi! I’m Hana. What’s your name?','こんにちは、Hanaです。名前は？'),
 '会場のQRを読み取り、ニックネームなどを入れて「参加する」をタップ。チーム発表を待とう。','同じ動物と番号の人を見つけたら、英語で自己紹介。2人とも「準備OK！ READY」を押そう。'],
 ['青い三角を、緑の上に置こう',g.tryBuild,
 '下の三角をタップして、次に<b>真ん中の列</b>をタップ。指でそのまま運んでも置けます。','置いた後もドラッグで移動できます。下の積み木を抜くと、上の積み木も落ちます。'],
 ['5秒だけ、相手の作品を確認',g.tryPeek,
 '<b>指示役</b>は「PEEK」を押すと、相手がどこまで作ったかを見られます。青い三角の場所を確認してみよう。','本番では各ラウンドに1回だけ。3人組なら指示役2人で1回分を共有します。'],
 ['3Dの積み木を回してみよう','<div id="howTurn" tabindex="0" role="group" aria-label="なぞるか矢印キーで回転できる立体の例">'+g.view()+'</div><b class="howSwipe">左右・上下になぞってみよう</b>',
 '指をすべらせると、見る角度が変わります。積み木を動かすときは、<b>長押ししてからドラッグ</b>。','青い線の FRONT が正面。「真上」で床のマスを選べます。「全段」を押すと、上の積み木を隠して確認できます。'],
 ['ペアの合計点で優勝を目指そう',g.medal,
 '時間が来ると自動で採点。<b>位置・色・形・向き</b>が合うほど高得点。完全一致で1回1,000点です。','本番では毎回役割を交代します。練習を除いたチームの合計点で順位が決まり、同点のときは同じ順位です。']
 ],
 demo:[
 ['まずは見てみる？ 自分で遊ぶ？',g.roles,
 '「自動再生」は操作なし。約1分で、チーム発表から優勝発表まで流れます。','「手動プレイ」は各回60秒。相方のHanaと2回遊べます。QRは不要で、本番の得点には影響しません。'],
 ['Hanaと役割を交代しよう',g.pair(g.phone('1回目',g.board(g.target),'2Dで組み立て'),g.phone('2回目',g.view(),'3Dで指示')),
 '1回目はHanaの英語を読んで積みます。2回目はお手本を英語で説明してみよう。Hanaは音声を使わず自動で積みます。','「運営へ」で進行画面も確認できます。「今すぐ採点」なら時間を待たずに進めます。'],
 ['最後は会場と同じ優勝発表',g.medal,
 '手動プレイの最後に「ランキング発表スタート」を押そう。5位から順に発表されます。','演出だけ見たいときは、デモの最初の画面で「ランキング発表だけ見る」を選べます。']
 ],
 host:[
 ['会場には投影画面を映そう',g.joinArt,
 '「イベントを開催」で回数や時間を決め、「参加用QRを作成」を押します。','右上の「投影画面」を開いてスクリーンに映します。進行に使う運営タブは開いたままにしてください。'],
 ['全員そろったらペアを発表',g.meetup,
 '人数を確認し「自動ペア編成」を押します。必要なら組み合わせを直してから「チーム発表」を押します。','自己紹介の時間は60秒。READYの人数を確認し、「ゲーム開始」を押します。奇数の場合は1組が3人になります。'],
 ['各ラウンドを進めよう',g.roles,
 '全チームの進み具合を確認できます。必要に応じて一時停止や30秒延長ができます。','時間切れで自動採点。途中結果を見せたら「次へ」。練習の点数は総合点に含みません。'],
 ['司会の合図で順位を発表',g.medal,
 '最終回が終わったら「ランキング発表スタート」。下位から順に発表されます。途中で一時停止もできます。','優勝画面は撮影が終わるまで残せます。「成績・作品を見る」を押すと、結果をCSVで保存できます。']
 ]}
 const list=pages[section],last=page===list.length-1
 const [title,art,lead,tip]=list[page]
 const details=section!=='play'?'':page===2?`<details><summary>置き直しのボタンを見る</summary><div>${icon('rotate')} 向きを変えて「置く」で決定</div><div>${icon('down')} 選んだ積み木を手元に戻す</div><div>${icon('undo')} 直前の操作を取り消す</div><div>「交換」を押し、もう1つをタップすると入れ替わります。</div></details>`:page===5?'<details><summary>得点の内訳を見る</summary>積み木1個につき、位置400点、色200点、形200点、形と向きの一致100点、完全一致でさらに100点。合計をお手本の個数で割ります。未配置は0点です。PEEKやヒントで減点されることはありません。</details>':''
 const tabs=Object.entries({play:'参加者',demo:'デモ',host:'運営'}).map(([key,name])=>btn(name,'book-'+key,'','','aria-pressed="'+(section===key)+'"')).join('')
 const jump=i=>'book-'+section+':'+i
 const close=last&&section==='demo'&&!s?btn('デモを開く','demo','primary'):btn(last?'閉じる':'次へ',last?'close':jump(page+1),'primary')
 modal('図解ガイド',`<section class="howBook"><nav aria-label="ガイドの種類">${tabs}</nav>
 <div class="howPage"><div class="howTrack"><span style="width:${100*(page+1)/list.length}%"></span></div>${page+1} / ${list.length}</div>
 <h3 tabindex="-1">${title}</h3><div class="howArt">${art}</div>
 <p>${lead}</p><div class="howTip">${tip}</div>${details}
 ${s?.phase==='play'&&!s.pause?'<small class="howTime">説明を見ている間もゲームの時間は進みます。</small>':''}
 <div class="howNav">${btn('戻る',jump(page-1),'','',page?'':'disabled')}${close}</div></section>`)
 $('.howBook h3').focus({preventScroll:true})
 if($('#howRoof'))howBuild(g)
 if($('#howPeek'))howPeek()
 if($('#howTurn'))howTurn(g)
}

function howBuild(g){
 const roof=$('#howRoof'),grid=$('.howGrid'),label=$('#howTip')
 let chosen=false,dragging=null
 function chooseRoof(){
   chosen=true;roof.classList.add('active')
   label.textContent='緑の四角の列をタップ'
   grid.classList.add('choosing')
 }
 function placeRoof(i){
   if(!chosen){label.textContent='先に下の三角をタップ';return}
   const list=R.settle([...g.stack,{...g.target[2],x:i}],1)
   grid.querySelector('.scene').outerHTML=g.board(list)
   label.textContent=i===1?'正解！ 緑の上に置けたね':'もう一度、緑の列をタップ'
   label.classList.toggle('good',i===1)
   grid.classList.remove('choosing')
 }
 roof.onclick=e=>{if(e.detail===0)chooseRoof()}
 grid.onclick=e=>{if(e.target.hasAttribute('data-col'))placeRoof(+e.target.dataset.col)}
 roof.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   chooseRoof();roof.setPointerCapture(e.pointerId);dragging=[e.clientX,e.clientY]
 }
 const area=grid.parentElement
 area.onpointermove=e=>{
   if(!dragging||!e.isPrimary)return
   if(!e.buttons){dragging=null;roof.querySelector('svg').style.transform='';return}
   roof.querySelector('svg').style.transform='translate('+(e.clientX-dragging[0])+'px,'+(e.clientY-dragging[1])+'px)'
 }
 area.onpointerup=area.onpointercancel=e=>{
   if(!dragging||!e.isPrimary)return
   dragging=null;roof.querySelector('svg').style.transform=''
   const bounds=grid.getBoundingClientRect()
   const col=Math.floor(3*(e.clientX-bounds.left)/bounds.width)
   if(e.type==='pointerup'&&col>=0&&col<3&&e.clientY>=bounds.top&&e.clientY<=bounds.bottom)placeRoof(col)
 }
}
function howPeek(){
 const button=$('#howPeek'),box=$('#howHide')
 button.onclick=()=>{
   button.disabled=true;box.classList.add('shown')
   $('.howBook p').innerHTML='<b>One space to the left.</b><br>「左に1マス」と伝えて、青い三角を緑の上に移してもらおう。'
   const until=performance.now()+5000
   const count=()=>{
     if(!button.isConnected||!dialog.open)return
     const left=until-performance.now()
     if(left>0){button.textContent='残り '+(left/1000).toFixed(1)+' 秒';setTimeout(count,100)}
     else{box.classList.remove('shown');button.disabled=false;button.textContent='もう一度試す'}
   }
   count()
 }
}
function howTurn(g){
 const box=$('#howTurn')
 let x=Math.PI/4,y=.55,touch
 function spinGuide(xx,yy){
   x=xx;y=Math.max(.12,Math.min(1.52,yy))
   box.innerHTML=g.view(x,y)
 }
 box.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   box.setPointerCapture(e.pointerId);touch=[e.clientX,e.clientY,x,y]
 }
 box.onpointermove=e=>{
   if(touch&&e.isPrimary)spinGuide(touch[2]-(e.clientX-touch[0])*.022,touch[3]+(e.clientY-touch[1])*.012)
 }
 box.onlostpointercapture=()=>{touch=null}
 box.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
   e.preventDefault()
   spinGuide(x+(e.key==='ArrowLeft'?.25:e.key==='ArrowRight'?-.25:0),y+(e.key==='ArrowUp'?-.15:e.key==='ArrowDown'?.15:0))
 }
}
