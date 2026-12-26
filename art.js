const ink='#100e32',colors=[['#ff4d72','#b02565','#ffb6af'],['#368dff','#3541bd','#81f7ff'],['#ffde37','#eb7716','#fff9ab'],['#2ce3b2','#0b898e','#a4ffe2'],['#bc78ff','#6d41c4','#f9befd']]
const cube='<svg viewBox="0 0 38 40"><path fill="#ffef54" d="M19 0 37 9 19 18 1 9Z"/><path fill="#47fadd" d="M0 12l17 9v19L0 31Z"/><path fill="#ff619c" d="M38 12L21 21V40L38 31Z"/></svg>'
function skyline(){
 let seed=183,r=()=>((seed=seed*16807%2147483647)/2147483647)
 let out='<svg viewBox="0 0 1400 850" preserveAspectRatio="xMidYMax slice">'
 for(let i=0;i<144;i++)out+=`<circle cx="${r()*1400}" cy="${r()*600}" r="${r()*1.7}" fill="white" opacity="${r()}"/>`
 for(let i=0;i<27;i++)out+=`<path fill="#fd88ed" opacity=".15" d="M${r()*1400} ${350+r()*170}h${100+r()*220}l-34 4H0Z"/>`
 for(let k=0;k<3;k++){
 let tint=['#563487','#302368','#191844'][k]
 for(let x=-10;x<1400;){
 let w=25+~~(r()*73),y=470+~~(r()*145)+k*60,lit=['#a783ff','#ff5ca7','#53d8ff'][~~(r()*3)]
 out+=`<g fill="${tint}" transform="translate(${x} ${y})"><rect width="${w}" height="350"/><rect x="6" y="-11" width="${w/2}" height="16"/><path d="M8 -8v-${~~(r()*60)}" stroke="${tint}" stroke-width="4"/><rect width="${w}" height="3" fill="${lit}" opacity=".55"/>`
 for(let j=0;j<20;j++)out+=`<rect x="${6+~~(r()*(w-14)/10)*10}" y="${10+~~(r()*16)*10}" width="5" height="4" opacity=".46" fill="${lit}"/>`
 out+='</g>';x+=w+4
 }}
 return out+'</svg><div class="floor"></div>'
}
function crate(x,y,w,c,a=0){
 let [front,side,top]=colors[c]
 return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${w/100})" stroke="#171232" stroke-width="4" stroke-linejoin="round">
 <path fill="${top}" d="M0 0L39 -20H136L100 0Z"/><path fill="${side}" d="M100 0L136 -20V74L100 95Z"/>
 <rect fill="${front}" width="100" height="95" rx="6"/>
 <path d="M10 78V11H90" stroke="${top}" stroke-width="6" fill="none"/>
 <path d="M8 87H91V16" stroke="${side}" stroke-width="6" fill="none"/>
 <path d="M37 49h26m-13 -13v26" fill="none" opacity=".27" stroke-width="9"/></g>`
}
const hero=`<svg class="hero" viewBox="0 0 640 570" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-label="ヘッドホンをした積み木ロボット">
<defs>
<linearGradient id="shell" x2="0" y2="1"><stop stop-color="#fffb79"/><stop offset=".46" stop-color="#ffde21"/><stop offset="1" stop-color="#ff9d19"/></linearGradient>
<linearGradient id="visor" x2=".6" y2="1"><stop stop-color="#4943a4"/><stop offset=".38" stop-color="#201555"/><stop offset="1" stop-color="#0c1236"/></linearGradient>
<linearGradient id="band" x2=".6" y2="1"><stop stop-color="#b393ff"/><stop offset=".5" stop-color="#623ce3"/><stop offset="1" stop-color="#442399"/></linearGradient>
<pattern id="scan" width="3" height="6" patternUnits="userSpaceOnUse"><path stroke="#85a4ff" d="M0 0H5" opacity=".3"/></pattern>
</defs>
<g transform="translate(314 293) rotate(-20)" stroke="#63fbff"><ellipse rx="315" ry="128" stroke-width="2" stroke-dasharray="12 15" opacity=".6"/><ellipse rx="299" ry="109" opacity=".33"/></g>
<g class="bob2">${crate(46,178,63,3,-18)}${crate(521,70,65,0,21)}${crate(547,400,58,2,14)}</g>
<g transform="translate(4 -30) rotate(-4 320 400)">
${crate(150,453,110,1)}${crate(260,453,110,4)}${crate(370,453,110,0)}
${crate(260,349,110,3)}${crate(370,349,110,1)}</g>
<g class="bot"><g transform="rotate(-9 314 238)" stroke="#110e32" stroke-width="7">
<path d="M160 195C155 -15 482 -13 481 200" stroke-width="47"/>
<path d="M160 195C155 -15 482 -13 481 200" stroke="#8460ff" stroke-width="32"/>
<path d="M159 159C183 -4 445 -12 478 156" stroke="#d7a5ff" stroke-width="7"/>
<rect x="110" y="164" width="77" height="124" rx="29" fill="url(#band)"/>
<rect x="122" y="188" width="25" height="72" rx="12" fill="#34faff"/>
<path fill="#ff9726" d="M147 141Q149 116 174 106L229 83Q237 80 250 80H456Q493 80 493 117V291Q493 314 465 327L405 352Z"/>
<path fill="#fff49d" d="M154 125L219 87Q232 80 251 80H453Q476 80 484 97L412 138Z"/>
<rect x="145" y="110" width="293" height="248" rx="46" fill="url(#shell)"/>
<path d="M161 166Q161 125 203 125H346" stroke="#fffcc7" stroke-width="10"/>
<path d="M167 306Q169 338 200 338H388Q421 338 421 297" stroke="#ed6c20" stroke-width="9"/>
<rect x="170" y="153" width="241" height="152" rx="42" fill="url(#visor)"/>
<rect x="180" y="164" width="221" height="131" rx="34" fill="url(#scan)" stroke="#524aaa" stroke-width="4"/>
<path d="M195 201Q198 178 222 178H285" stroke="#9e88ff" stroke-width="5"/>
<g stroke="#54fff4" stroke-width="19" class="eyes"><path d="M235 216v29M345 216v29"/></g>
<path d="M273 245v8h9v6h16v-6h9v-8" stroke="#52ffef" stroke-width="7"/>
<path d="M204 255h17m139 0h17" stroke="#ff599d" stroke-width="9"/>
<path d="M382 131h11" stroke="#ff7337"/><path d="M200 317h25" stroke="#ffef83"/>
<path fill="#472492" d="M436 183l39 -18q40 -12 43 30v83q-1 21 -28 33l-39 9q-24 -3 -24 -31v-83Z"/>
<rect x="443" y="173" width="80" height="137" rx="34" fill="url(#band)"/>
<rect x="459" y="194" width="49" height="96" rx="23" fill="#251a68" stroke="#ae8dff" stroke-width="5"/>
<path d="M491 210l-22 36h15l-7 25 24 -38h-15Z" stroke="none" fill="#4bffed"/>
<g transform="translate(86 308) rotate(16)"><rect width="85" height="80" rx="24" fill="url(#shell)"/><path d="M12 33Q12 14 28 14H54" stroke="white"/><rect x="55" y="30" width="36" height="41" rx="13" fill="url(#shell)"/></g>
<g transform="translate(524 310) rotate(16)"><rect width="83" height="73" rx="20" fill="url(#shell)"/><path d="M13 34Q13 14 29 14H54" stroke="white"/><rect x="-8" y="32" width="35" height="39" rx="12" fill="url(#shell)"/></g>
</g></g>
${[[92,65,1],[552,203,.9],[88,400,.65],[192,525,.58],[506,498,1],[400,27,.62],[33,297,.45],[605,245,.43]].map(([x,y,s])=>`<path fill="#ffffa3" transform="translate(${x} ${y}) scale(${s})" d="M-6 -23h12v16h7v3h9v9H8v7H5v12H-5V9h-8V5h-9v-9h10v-3h6Z"/>`).join('')}</svg>`
function wordLogo(){
const letters={B:[78,'M0 0H64L76 12V40L66 50L78 61V88L66 100H0ZM25 20V40H51V20ZM25 60V80H52V60Z'],L:[65,'M0 0H26V76H65V100H0Z'],I:[26,'M0 0H26V100H0Z'],N:[80,'M0 0H25L56 51V0H80V100H55L24 49V100H0Z'],D:[80,'M0 0H63L80 17V83L63 100H0ZM26 23V77H54V23Z'],U:[79,'M0 0H26V76H53V0H79V85L64 100H15L0 85Z'],E:[68,'M0 0H68V22H26V39H62V60H26V78H68V100H0Z'],R:[80,'M0 0H65L78 13V53L66 65L82 100H53L38 68H26V100H0ZM26 22V46H52V22Z']}
function row(text,x,y,scale,fill,side){
 let path=[...text].map(k=>{let [w,d]=letters[k],p=`<path transform="translate(${x} 0)" d="${d}"/>`;x+=w+6;return p}).join('')
 return `<g transform="translate(0 ${y}) scale(${scale} 1) skewX(-11)" fill-rule="evenodd"><g stroke="#0c0b29" stroke-width="13" transform="translate(0 7)">${path}</g><g fill="${side}" stroke="${side}" stroke-width="2" transform="translate(0 6)">${path}</g><g fill="${fill}">${path}</g></g>`
}
return `<svg viewBox="0 0 548 242" role="img" aria-label="Blind Builder"><defs><linearGradient id="white" x2="0" y2="1"><stop stop-color="white"/><stop offset="1" stop-color="#bbf6ff"/></linearGradient><linearGradient id="gold" x2="0" y2="1"><stop stop-color="#ffff85"/><stop offset="1" stop-color="#ffca23"/></linearGradient></defs>${row('BLIND',35,9,1.11,'url(#white)','#6083ff')}${row('BUILDER',31,122,1,'url(#gold)','#ff632e')}<path fill="#55fff1" d="M444 109l19 -96h20l-19 96zm32 0 19-96h12l-19 96z"/></svg>`
}

const icons={play:'M7 4L20 12 7 20Z',users:'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2 M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M17 4q6 3 0 7m0 4q5 0 5 6',screen:'M2 4h20v13H2z M12 17v4m-5 0h10',book:'M12 6q-5-4-10-2v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15',eye:'M1 12Q12 -5 23 12Q12 29 1 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',undo:'M4 5v7h7M4 12q7-12 15-3 5 8-5 12',rotate:'M20 4v6h-6M20 10a8 8 0 1 0-1 7',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3l-1 2m0 3v.1',arrow:'M4 12h16m-6-6 6 6-6 6',close:'M5 5l14 14M19 5L5 19',down:'M12 3v17m-7-7 7 7 7-7',trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3'}
function icon(k){return '<svg class="ico" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="'+icons[k]+'"/></svg>'}
