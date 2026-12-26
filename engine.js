const DemoEngine=(()=>{
const R=typeof module==='undefined'?Rules:require('./rules')
const token=()=>crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')
const number=(n)=>crypto.getRandomValues(new Uint32Array(1))[0]%n
const check=(v,msg='操作できません')=>{if(!v)throw Error(msg)}
const nick=(s,n=16)=>String(s||'').trim().slice(0,n)
const badges=['🐧','🐯','🦊','🐸','🐬','🐼','🐨','🦁','🐳','🐰','🐥','🐙','🦄','🐻','🦉','🐶','🐱','🦋','🐢','🐝','🦀','🐠','🦜','🐿️','🦖','🦒','🦩','🐹','🦥','🐮']
function team(i,members){
 return {i,title:badges[(i-1)%badges.length]+' TEAM '+String(i).padStart(2,'0'),members,board:[],log:[]}
}
function create(d,code,now){
 let plan=d.plan
 check(Array.isArray(plan)&&plan.length&&plan.length<=10&&plan.some(r=>!r.practice),'本番を1回以上設定してください')
 plan=plan.map(({l,t,practice,bonus})=>{
 check(Number.isInteger(l)&&l>=0&&l<12&&Number.isInteger(t)&&t>=30&&t<=600,'レベルと時間を確認してください')
 return {l,t,practice:!!practice,bonus:!!bonus}
 })
 return {code,host:token(),screen:token(),title:nick(d.title,40)||'EToE English Night',date:nick(d.date,10),shuffle:!!d.shuffle,plan,people:[],teams:[],phase:'wait',round:0,scored:0,created:now,seed:number(20),history:[],avoid:[],cursor:0}
}
function auto(g){
 const pool=g.people.map(p=>({...p,rand:Math.random()})).sort((a,b)=>a.skill-b.skill||a.rand-b.rand)
 check(pool.length>=2,'2人以上で編成できます')
 let list=[]
 while(pool.length>1){
 let a=pool.shift(),k=pool.findLastIndex(b=>!g.avoid.includes([a.i,b.i].sort().join('-')))
 let b=pool.splice(k<0?pool.length-1:k,1)[0]
 let members=Math.random()<.5?[a.i,b.i]:[b.i,a.i]
 list.push(team(list.length+1,members))
 }
 if(pool.length)list[number(list.length)].members.push(pool[0].i)
 g.teams=list
}
function intro(g,now){
 check(g.teams.length&&g.teams.every(t=>t.members.length>=2&&t.members.length<=3)&&g.teams.flatMap(t=>t.members).length===g.people.length,'全員を2〜3人のチームに編成してください')
 g.phase='intro';g.start=now;g.end=now+60000;g.pause=0
 for(let p of g.people)p.ready=false
}
function start(g,now){
 const r=g.plan[g.round]
 check(r&&g.teams.length)
 g.level=r.l;g.time=r.t;g.round++;g.phase='play';g.start=now+3000;g.end=g.start+r.t*1000;g.pause=0
 const q=R.puzzle(r.l,g.seed+g.round)
 g.target=q.target;g.bag=q.bag
 for(let t of g.teams){
 const turn=r.bonus?(t.choice||t.members[0]):t.members[g.scored%t.members.length]
 Object.assign(t,{builder:turn,peek:0,board:[],log:[],points:0,choice:null})
 }
}
function points(target,board,l){
 // Find the best one-to-one pairing by dynamic programming over used pieces.
 let scores=new Map([[0,0]])
 for(let b of board){
 let next=new Map()
 target.forEach((p,i)=>{
 const pos=p.x===b.x&&p.y===b.y&&p.z===b.z
 const same=p.k===b.k,rotation=same&&(p.k==='roof'||p.k==='el'?p.r===b.r:p.k==='bar'?p.r%2===b.r%2:true)
 let value=(pos?400:0)+(p.c===b.c?200:0)+(same?200:0)+(rotation?100:0)+(pos&&rotation&&p.c===b.c?100:0)
 for(let [mask,total] of scores)if(!(mask&(1<<i))){
 let m=mask|1<<i
 if(!next.has(m)||next.get(m)<total+value)next.set(m,total+value)
 }
 })
 scores=next
 }
 return Math.round(Math.max(...scores.values())/target.length)
}
function total(g,t){
 return Math.round(t.members.reduce((a,i)=>a+g.people.find(p=>p.i===i).total,0)/t.members.length)
}
function finish(g,now){
 let r=g.plan[g.round-1];g.elapsed=Math.max(0,Math.min(g.time*1000,(g.pause||now)-g.start))
 g.phase='result';g.pause=0;g.reel=null
 if(!r.practice)g.scored++
 for(let t of g.teams){
 t.points=points(g.target,t.board,g.level)
 if(!r.practice)for(let i of t.members){
 let p=g.people.find(p=>p.i===i)
 p.total+=t.points
 for(let j of t.members)if(i!==j)g.avoid.push([i,j].sort().join('-'))
 }
 }
 g.history.push(g.teams.map(t=>({title:t.title,names:t.members.map(i=>g.people.find(p=>p.i===i).n),points:t.points,total:total(g,t)})))
 if(g.round===g.plan.length){
   g.phase='finale'
   g.ceremony={start:null,paused:null}
 }
}
// The projection and the controls share one clock. Never send a future ranking.
function ceremony(g,now,host,screen,action){
 const c=g.ceremony
 const ordered=g.history.at(-1).slice().sort((a,b)=>b.total-a.total)
 const winners=ordered.filter(t=>t.total===ordered[0].total)
 const ranks=[]
 for(let i=ordered.length-1;i>=winners.length;){
   const last=i
   while(i>0&&ordered[i-1].total===ordered[last].total)i--
   const tied=ordered.slice(i,last+1)
   for(let j=0;j<tied.length;j+=3)ranks.push({rank:i+1,rows:tied.slice(j,j+3)})
   i--
 }
 let time=2000
 for(const r of ranks){r.from=time;time+=r.rank<=3||r.rows.length>1?4200:2900;r.until=time}
 const reveal=time+3000
 if(host&&action==='announce'&&c.start===null)c.start=now
 const elapsed=()=>c.start===null?-1:(c.paused??now)-c.start
 if(host&&action==='hold'&&elapsed()>=0&&elapsed()<time&&c.paused===null)c.paused=now
 if(host&&action==='continue'&&c.paused!==null){c.start+=now-c.paused;c.paused=null}
 if(host&&action==='nextRank'&&elapsed()>=0&&elapsed()<time){
   const next=ranks.find(r=>r.from>elapsed())
   c.start=now-(next?next.from:time);c.paused=null
 }
 const ms=elapsed(),page=ranks.find(r=>r.from<=ms&&ms<r.until)
 if(host&&action==='standings'&&ms>=reveal){g.phase='result';return null}
 const stage=ms<0?'wait':ms<2000?'opening':ms<time?'rank':ms<reveal?'count':'champion'
 if(!host&&!screen&&ms<reveal+900)return {stage:'audience'}
 return {stage,paused:c.paused!==null,count:ordered.length,at:c.start===null?null:c.start+reveal,
   remaining:Math.max(0,reveal-Math.max(ms,0)),rank:page?.rank,
   rows:stage==='champion'?winners:page?.rows,
   seen:stage==='rank'?ranks.filter(r=>r.until<=ms).reverse().flatMap(r=>r.rows.map(t=>({rank:r.rank,...t}))).slice(0,3):[]}
}
function handle(g,d,now){
 let id=d.id,a=d.a,dirty=false
 if(a==='create')id=g.host
 const host=id===g.host,screen=id===g.screen
 let p=g.people.find(p=>p.id===id)
 if(a==='join'){
 check(g.phase!=='finale'&&!(g.phase==='result'&&g.round===g.plan.length),'このイベントは終了しました')
 check(g.people.length<60,'定員は60人です')
 const n=nick(d.nick)
 check(n&&!g.people.some(p=>p.n===n),'別のニックネームを入力してください')
 id=token();p={id,i:++g.cursor,n,av:number(6),skill:[0,1,2].includes(d.skill)?d.skill:0,ready:false,total:0}
 p.av=Number.isInteger(d.av)&&d.av>=0&&d.av<8?d.av:0
 g.people.push(p);dirty=true
 }
 check(p||host||screen,'再参加してください')
 if(g.phase==='play'&&!g.pause&&now>=g.end){finish(g,now);dirty=true}
 if(g.phase==='finale'){
   const show=ceremony(g,now,host,screen,a)
   if(host&&a!=='poll')dirty=true
   if(show)return {dirty,data:{id,code:g.code,now,host,screen,screenKey:host?g.screen:undefined,
     phase:'finale',round:g.round,title:g.title,show}}
 }
 let t=p&&g.teams.find(t=>t.members.includes(p.i))
 if(host&&a!=='poll'&&a!=='replay'){
 dirty=true
 if(g.phase==='wait'){
 if(a==='auto')auto(g)
 if(a==='kick'){
 g.people=g.people.filter(q=>q.i!==d.person);for(let b of g.teams)b.members=b.members.filter(i=>i!==d.person)
 g.teams=g.teams.filter(t=>t.members.length)
 }
 if(a==='assign'){
 check(g.people.some(q=>q.i===d.person))
 let b=g.teams.find(t=>t.i===d.team)
 if(!b&&d.team===-1){b=team(1+Math.max(0,...g.teams.map(t=>t.i)),[]);g.teams.push(b)}
 for(let u of g.teams)u.members=u.members.filter(i=>i!==d.person)
 if(b)b.members.push(d.person)
 g.teams=g.teams.filter(t=>t.members.length)
 }
 if(a==='intro')intro(g,now)
 }else if(g.phase==='intro'&&a==='start')start(g,now)
 else if(g.phase==='play'){
 if(a==='pause'&&!g.pause&&now>=g.start)g.pause=now
 if(a==='resume'&&g.pause){let delta=now-g.pause;g.start+=delta;g.end+=delta;g.pause=0}
 if(a==='extend'){g.end+=30000;g.time+=30}
 if(a==='end'){
   finish(g,now)
   if(g.phase==='finale')return {...handle(g,{id,a:'poll'},now),dirty:true}
 }
 }else if(g.phase==='result'){
 if(a==='start'&&g.round<g.plan.length){
 const extra=g.people.some(q=>!g.teams.some(u=>u.members.includes(q.i)))
 if(extra||g.shuffle&&g.scored>0&&g.scored%2===0&&!g.plan[g.round-1].practice){
 if(!g.shuffle){
 let wait=g.people.filter(q=>!g.teams.some(u=>u.members.includes(q.i)))
 while(wait.length>=2)g.teams.push(team(1+Math.max(...g.teams.map(u=>u.i)),[wait.shift().i,wait.shift().i]))
 if(wait.length){
 let b=g.teams.find(u=>u.members.length===2)
 if(b)b.members.push(wait[0].i)
 else {b=g.teams[0];g.teams.push(team(1+Math.max(...g.teams.map(u=>u.i)),[b.members.pop(),wait[0].i]))}
 }
 }else auto(g)
 intro(g,now)
 }else start(g,now)
 }
 if(a==='show')g.reel=d.team?{team:d.team,at:now}:null
 }
 }
 if(p&&t&&g.phase==='intro'&&a==='ready'){p.ready=!p.ready;dirty=true}
 if(p&&t&&g.phase==='wait'&&a==='leave'){t.members=t.members.filter(i=>i!==p.i);g.teams=g.teams.filter(b=>b.members.length)}
 if(p&&g.phase==='wait'&&a==='leave'){g.people=g.people.filter(q=>q.i!==p.i);return {dirty:true,data:{}}}
 if(p&&t&&['intro','result'].includes(g.phase)&&g.plan[g.round]?.bonus&&a==='choose'&&t.members.includes(d.person)){t.choice=d.person;dirty=true}
 const play=g.phase==='play',result=g.phase==='result',dir=!!t&&t.builder!==p.i
 if(t&&play&&!g.pause&&now>=g.start&&d.round===g.round){
 if(a==='peek'&&dir&&!t.peek){t.peek=now+5000;t.mark=now-g.start;dirty=true}
 if(a==='build'&&!dir){
 check(Array.isArray(d.board)&&d.board.length<=g.bag.length)
 let pool=g.bag.slice()
 const items=d.board.map(({x,z,r,c,k})=>{
 let i=pool.findIndex(b=>b.c===c&&b.k===k)
 check(i>=0&&[x,z,r].every(Number.isInteger)&&r>=0&&r<=3)
 pool.splice(i,1);return {x,z,r,k,c}
 })
 let b=R.settle(items,g.level);check(b,'ここには置けません')
 t.board=b;dirty=true
 const key=b.map(v=>[v.x,v.z,v.r,v.c,['box','roof','bar','el','ball'].indexOf(v.k)].join('')).join('')
 t.log.push([now-g.start,key])
 if(t.log.length>240)t.log=t.log.filter((e,i)=>i%2===0)
 }
 }
 const reveal=t&&play&&!g.pause&&now>=g.start,canSee=t&&result||reveal&&(!dir||t.peek>now)
 const teams=g.teams.map(u=>({i:u.i,title:u.title,members:u.members,names:u.members.map(i=>g.people.find(q=>q.i===i).n),total:total(g,u),choice:u.choice,...(play&&(host||screen)?{count:u.board.length,used:!!u.peek}:{}),...(result?{points:u.points,board:u.board}:{})})).sort((a,b)=>b.total-a.total)
 let reel=result&&(host||screen?g.teams.find(b=>b.i===d.reel):t)
 const log=reel&&a==='replay'?reel.log.map(([at,str])=>[at,R.settle((str.match(/.{5}/g)||[]).map(v=>({x:+v[0],z:+v[1],r:+v[2],c:+v[3],k:['box','roof','bar','el','ball'][v[4]]})),g.level)]):undefined
 return {dirty,data:{id,code:g.code,now,host,screen,screenKey:host?g.screen:undefined,title:g.title,date:g.date,shuffle:g.shuffle,plan:g.plan,phase:g.phase,round:g.round,scored:g.scored,level:g.level,time:g.time,start:g.start,end:g.end,pause:g.pause,elapsed:g.elapsed,teams,
 people:g.people.map(({i,n,av,ready})=>({i,n,av,ready})),me:t?.i,person:p?.i,dir,bag:play?g.bag:undefined,target:result||dir&&reveal?g.target:undefined,board:canSee||play&&t&&!dir?t.board:undefined,peek:t?.peek,log,mark:reel?.peek?reel.mark:null,history:host?g.history:undefined,reel:result&&screen?g.reel:undefined}}
}
return {create,handle,points,number}
})()
if(typeof module!=='undefined')module.exports=DemoEngine

