// One browser tab, no room code, storage or network. All scores and reveals use the event engine.
function makeDemo(engine,now){
 const g=engine.create({title:'EToE DEMO',plan:[{l:1,t:60},{l:8,t:60}]},'DEMO',now)
 const host=g.host
 const run=(a,id,at,extra={})=>engine.handle(g,{a,id,round:g.round,...extra},at).data
 g.seed=0
 const players=['YOU','Hana','Ren','Mia','Yui','Leo','Sora','Mei','Kai','Emma'].map((nick,i)=>{
   const p=run('join',null,now,{nick,av:i%8})
   run('assign',host,now,{person:p.person,team:i%2?1+(i>>1):-1})
   return p.id
 })
 const me=players[0]
 let auto=false,asHost=false,entered=now
 function begin(at){
   run('intro',host,at)
   for(const id of players)if(id!==me||auto)run('ready',id,at)
   if(auto)g.end=at+4500
 }
 function start(at){
   run('start',host,at)
   if(auto){g.time=10;g.end=g.start+10000}
 }
 // Stagger the other pairs' moves. The same legal placements feed PEEK, replay and scoring.
 function build(at,complete=false){
   if(g.phase!=='play'||g.pause||at<g.start)return
   const caps=g.round===1?[3,3,2,1,1]:[3,2,2,2,1]
   g.teams.forEach((t,i)=>{
     if(!auto&&t.builder===1)return
     const pace=1750+i*230
     const n=Math.min(caps[i],complete?3:Math.floor((at-g.start+600)/pace))
     const id=players[t.builder-1]
     for(let count=t.board.length+1;count<=n;count++){
       run('build',id,at,{board:g.target.slice(0,count)})
     }
     if(!t.peek&&(i!==0||auto)&&at-g.start>=2600+i*400){
       run('peek',players[t.members.find(k=>k!==t.builder)-1],at)
     }
   })
 }
 function finish(at){
   if(g.phase!=='play')return
   if(g.pause)run('resume',host,at)
   build(Math.min(at,g.end-1),true)
   run('end',host,at)
 }
 function request(d,at){
   const phase=g.phase,round=g.round
   const a=d.a
   if(a==='demoAuto'||a==='demoManual'||a==='demoFinal'){
     auto=a!=='demoManual'
     begin(at)
     if(a==='demoFinal'){
       for(let i=0;i<2;i++){start(at-11000);finish(at)}
       run('announce',host,at)
     }
   }else if(a==='demoView'){
     asHost=!asHost
   }else if(a==='demoAgain'){
     g.phase='finale';g.ceremony={start:at,paused:null};g.reel=null
   }else if(a==='demoNext'||a==='end'||a==='start'){
     if(phase==='play')finish(at)
     else if(phase==='intro'||phase==='result'&&round<2)start(at)
   }else if(a==='ready'&&phase==='intro'){
     if(!g.people[0].ready)run('ready',me,at)
     start(at)
   }else if(a==='replay'){
     return structuredClone(run('replay',asHost?host:me,at,{reel:d.reel}))
   }else if(a==='peek'||a==='build'){
     if((!auto||a==='peek')&&g.phase==='play'&&d.round===g.round)run(a,me,at,a==='build'?{board:d.board}:{})
   }else if(['pause','resume','extend','announce','hold','continue','nextRank','standings','show'].includes(a)){
     run(a,host,at,{team:d.team})
   }
   if(g.phase==='play'&&!g.pause){
     build(Math.min(at,g.end-1))
     if(at>=g.end)finish(at)
   }
   if(auto&&a==='poll'){
     if(phase==='intro'&&at>=g.end)start(at)
     if(phase==='result'&&round===1&&at-entered>=5000)start(at)
     if(phase==='finale'&&g.ceremony.start===null&&at-entered>=2800)run('announce',host,at)
   }
   if(phase!==g.phase||round!==g.round){entered=at;asHost=false}
   const id=asHost||['wait','finale'].includes(g.phase)?host:me
   return structuredClone(run('poll',id,at))
 }
 return {request,get auto(){return auto}}
}
if(typeof module!=='undefined')module.exports=makeDemo
