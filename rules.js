const Rules=(()=>{
const shapes={box:[[0,0]],roof:[[0,0]],ball:[[0,0]],bar:[[0,0],[1,0]],el:[[0,0],[1,0],[0,1]]}
const size=l=>[3,3,4,4,5,5,6,7,3,3,4,4][l],height=l=>[2,2,3,3,3,4,4,5,3,4,4,5][l]
function footprint(k,r){
 let a=shapes[k]
 for(let i=0;i<r;i++)a=a.map(([x,y])=>[y,-x])
 let u=Math.min(...a.map(p=>p[0])),v=Math.min(...a.map(p=>p[1]))
 return a.map(([x,y])=>[x-u,y-v])
}
const cells=(p,l)=>footprint(p.k,p.r).map(([a,b])=>[p.x+a,p.y+(l>=8?0:b),p.z+(l>=8?b:0)])
function drop(board,p,l){
 let top=0
 const base=cells({...p,y:0},l)
 for(let [x,y,z] of base){
 if(x<0||x>=size(l)||z<0||z>=(l>=8?size(l):1))return null
 for(let b of board)for(let [bx,by,bz] of cells(b,l))if(x===bx&&z===bz)top=Math.max(top,by+1-y)
 }
 if(base.some(a=>a[1]+top>=height(l)))return null
 return {...p,y:top}
}
function settle(list,l){
 let a=[]
 for(let p of list){let q=drop(a,p,l);if(!q)return null;a.push(q)}
 return a
}
const old=[
[
'bar00 bar20 box40 box10 bar20 roof10 roof30',
'box00 bar10 bar30 bar00 box20 box40 ball20',
'bar00 box20 bar30 box00 box40 bar10 roof00 roof40',
'box00 box10 bar20 box40 bar00 box30 roof30'
],[
'el00 bar20 el502 box40 bar10 box30 bar40 roof00 ball30 roof50',
'bar00 bar20 box40 bar50 el00 el302 bar50 box20 roof00 roof40 ball60',
'box00 el10 bar30 bar50 bar00 bar40 el201 box60 roof10 ball40 roof60',
'bar00 box20 el30 bar50 el00 box20 bar40 bar10 roof00 roof30 ball50'
],[
'el00 bar20 bar021 box12 el22 box00 bar20 box33 box12 box21 box00 box20 box00',
'bar00 el20 box01 bar11 bar021 bar13 box32 box20 bar00 box00 box13 box20 box32',
'el00 bar201 box30 bar02 el22 box11 bar001 box33 box20 box01 box01 box20',
'bar00 bar20 el01 bar211 box31 bar13 box00 box30 bar12 box21 box30 box30 box00'
]]
const layouts=[
 ['box10 roof10','box00 ball00','box20 roof20','box10 box10'],
 ['box00 box20 ball00','box00 box10 roof10','box10 box20 box10','box00 box20 roof20'],
 ['bar10 box10 box20 roof20','bar00 box20 ball10 box30','box00 bar10 roof00 box10','box00 box30 bar10 ball20'],
 ['bar00 bar20 box10 roof10 ball30','box00 bar10 box30 bar00 roof30','bar10 box00 box30 ball10 roof30','bar00 box20 box30 roof00 bar20'],
 ['box00 bar10 box30 bar301 roof00 ball10','bar001 box10 box20 bar30 ball00 roof40','bar00 bar201 bar30 box00 box40 roof20','bar101 bar20 box00 bar30 roof10 box00'],
 old[0].map(t=>t.split(' ').slice(0,7).join(' ')),
 ['el00 bar20 box40 box50 box10 bar30 roof00 ball50','bar00 el20 bar40 box00 bar10 box50 roof20 ball40','el001 box20 box30 bar40 bar10 roof00 ball20 box50','box00 bar10 el30 box50 box10 bar40 ball30 roof00'],
 old[1].map(t=>t.split(' ').slice(0,10).join(' ')),
 ['box00 box22 box22','box20 box02 box20','box11 box12 box11','box01 box21 box01'],
 ['bar00 box20 box12 box00 box20','box00 box20 bar12 box22 box00','bar02 box10 box20 box12 box10','box01 bar11 box02 box21 box01'],
 ['bar00 box30 bar021 box32 bar20 box00 box20 box03','bar201 bar02 box00 box33 box12 box20 box33 box00','bar00 box30 bar21 bar021 box11 box30 box02 box21','box00 bar10 bar02 box32 box33 box00 bar021 box32'],
 old[2].map(t=>t.split(' ').slice(0,12).join(' '))
]
function puzzle(l,seed){
 const a=layouts[l][seed%4].split(' ').map((s,i)=>{
 const [,k,x,z,r]=s.match(/^([a-z]+)(\d)(\d)(\d)?$/)
 return {k,c:(i*3+Math.floor(seed/4)+Math.floor(i/5))%5,x:+x,z:+z,r:+r||0}
 })
 const target=settle(a,l)
 // Touching pieces in depth should read as separate solids.
 if(l>=8)target.forEach((p,i)=>{
   const neighbours=target.slice(0,i).filter(q=>cells(q,l).some(b=>
     cells(p,l).some(v=>v.reduce((d,u,j)=>d+Math.abs(u-b[j]),0)===1)))
   for(let j=0;j<5;j++){
     const c=(p.c+j)%5
     if(!neighbours.some(n=>n.c===c)){a[i].c=p.c=c;break}
   }
 })
 const bag=a.map(({k,c})=>({k,c})).sort((p,q)=>p.c-q.c||p.k.localeCompare(q.k))
 return {bag,target}
}
function key(p,l){return [p.k,p.c,p.k==='roof'?p.r:0,...cells(p,l).map(a=>a.join('')).sort()].join('/')}
function score(target,b,l){
 let good=new Set(target.map(p=>key(p,l)))
 return Math.round(1000*b.filter(p=>good.has(key(p,l))).length/Math.max(target.length,b.length))
}
return {size,height,cells,drop,settle,puzzle,key,score,footprint}
})()
if(typeof module!=='undefined')module.exports=Rules

