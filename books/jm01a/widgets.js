// JM01 (A) • All diagrams are local to the reader's existing graphic drawer.
const ink="#173651", blue="#1167c0", red="#bd4237", teal="#007566", grey="#64788d", light="#cedeea", gold="#a0560d";
const style=document.createElement("style");
style.textContent=`
body[data-book="jm01a"] .ctl button:is([data-act=graphic],[data-act=guide]){
 position:absolute;left:calc(100% + 2px);top:25px
}
body[data-book="jm01a"] .ctl button[data-act=guide]{top:50px}
.j1{font:16px/1.4 "Segoe UI",Arial,sans-serif;color:#173651;max-width:740px;margin:auto;font-variant-numeric:tabular-nums}
.j1 .heading{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:4px 0 9px}
.j1 h2{margin:0;font:bold clamp(20px,2.2vw,26px)/1.2 "Segoe UI",Arial,sans-serif;color:#173651}
.j1 p{margin:6px 0 14px;color:#48627d;line-height:1.45}
.j1 svg{display:block;width:100%;height:auto;background:#f6fafd;border:1px solid #dae5ed;border-radius:14px;margin:12px 0;overflow:hidden}
.j1 svg text{font-family:"Segoe UI",Arial,sans-serif}
.j1 svg.drag{touch-action:none;cursor:ew-resize}
.j1 .row{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin:9px 0}
.j1 button,.j1 select{font:600 16px "Segoe UI",Arial,sans-serif;color:#194366;background:white;border:1px solid #bacbd8;border-radius:9px;cursor:pointer;padding:8px 12px;min-height:40px;width:auto}
.j1 button:hover,.j1 select:hover{border-color:#1167c0}
.j1 button[aria-pressed=true]{background:#174d80;color:white;border-color:#174d80}
.j1 input[type=range]{width:100%;accent-color:#1167c0;cursor:ew-resize;min-height:32px;margin:0}
.j1 output{display:block;font-size:clamp(18px,2vw,23px);font-weight:650;color:#00685c;line-height:1.45;overflow-wrap:anywhere}
.j1 .foot{border-top:1px solid #d8e2ea;padding-top:13px;margin-top:14px}
.j1 .reset{font-size:14px;padding:6px 10px;min-height:34px}
.j1 .row label{display:flex;align-items:center;gap:8px}
.j1 .muted{color:#48627d;font-size:15px}
`;
document.head.append(style);
const seq=n=>Array.from({length:n},(_,i)=>i);
const fmt=n=>String(+n.toFixed(3)).replace("-","−");
const signed=n=>(n>0?"+":"")+fmt(n);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const scale=(a,b,l=48,r=552)=>v=>l+(v-a)*(r-l)/(b-a);
const text=(x,y,s,c=ink,z=22,weight=600)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${z}" font-weight="${weight}">${s}</text>`;
const line=(x,y,u,v,c=light,w=2,dash="")=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash||'none'}" stroke-linecap="round"/>`;
const dot=(x,y,c=ink,r=8)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" />`;
const rect=(x,y,w,h,c,r=5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
function arrow(x,u,y,c,w=5){
  const d=Math.sign(u-x)*Math.min(14,Math.abs(u-x)*.55);
  return d?line(x,y,u-d*.63,y,c,w)+`<path fill="${c}" d="M${u} ${y}l${-d} -9v18Z"/>`:"";
}
function axis(x,y,lo,hi,step,d=1){
  return line(x(lo)-14,y,x(hi)+14,y,ink,2.5)+seq(Math.round((hi-lo)/step)+1).map(i=>{
    const n=lo+i*step;
    return line(x(n),y-7,x(n),y+7,ink)+text(x(n),y+32,fmt(n/d),n?grey:ink,18,n?500:750);
  }).join("");
}
const row=html=>'<div class="row">'+html+'</div>';
const buttons=(items,active,act="choose")=>row(items.map((s,i)=>`<button data-${act}="${i}" aria-pressed="${i===active}">${s}</button>`).join(""));
const range=(max,v,name)=>`<input aria-label="${name}" type="range" min="0" max="${max}" step="1" value="${v}">`;
const option=(items,n,key)=>`<select data-key="${key}">${items.map((s,i)=>`<option value="${i}" ${n===i?"selected":""}>${s}</option>`).join("")}</select>`;
const foot=(answer,extra="")=>`<output>${answer}</output><p>${extra}</p>`;
const tools={};

tools.q2=()=>{
  const sets=[
    [["−2","−1","0","1","2","3"],2,4,[1,3,5],"2 ÷ 2 = 1"],
    [["−10","−6","−2","2","6","10"],0,5,[1,3,4],"20 ÷ 5 = 4"],
    [["−2","−1.5","−1","−0.5","0","0.5"],0,1,[2,3,5],"0.5 ÷ 1 = 0.5"],
    [["−¾","−½","−¼","0","¼","½"],1,4,[0,2,5],"¾ ÷ 3 = ¼"]
  ];
  let k=0, pos=1, all=false;
  const x=scale(0,5,60,540);
  return {
    title:"Read the scale",hint:"Drag the blue marker along the line. Count the gaps between the two given numbers.",
    controls:()=>buttons(["(a)","(b)","(c)","(d)"],k)+row(`<button data-action="show">${all?"Hide other values":"Show all values"}</button>`),
    slider:()=>range(5,pos,"Tick"),slide:n=>pos=n,drag:u=>pos=clamp(Math.round((u-60)/96),0,5),
    choose:i=>{k=i;pos=sets[i][3][0]},show:()=>all=!all,
    draw(){
      const [v,a,b,abc,unit]=sets[k];
      let s=line(32,140,568,140,ink,3);
      for(let i=a;i<b;i++)s+=`<path d="M${x(i)} 91q48 -65 96 0" stroke="${gold}" stroke-width="3" fill="none"/>`+text(x(i)+48,45,i-a+1,gold,19);
      v.forEach((n,i)=>{
        const h=x(i),j=abc.indexOf(i);
        s+=line(h,131,h,149,ink,3);
        if(j>=0)s+=text(h,118,"ABC"[j],blue,26);
        if(all||i===pos||i===a||i===b)s+=text(h,187,n,i===pos?blue:ink,26);
      });
      s+=dot(x(pos),140,"#cfe5fb",15)+dot(x(pos),140,blue,9);
      return [220,s,foot("One gap = "+unit,`Move one tick right to add ${unit.split(" = ")[1]}. Move left to subtract it.`)];
    }
  }
};

tools.q8=()=>{
  const ns=[-4.5,-3,-2.5,2.5,3.5,5],names=["−4.5","−3","−5/2","+2.5","+7/2","+5"];
  let i=1,j=2;
  const x=scale(-5,5);
  return {
    title:"Value or magnitude?",hint:"Pick any two numbers. Compare their positions, then compare the lengths from zero.",
    controls:()=>row(`<label>A ${option(names,i,"a")}</label><label>B ${option(names,j,"b")}</label>`),
    select:(k,n)=>{if(k==="a")i=n;else j=n},
    draw(){
      let s=axis(x,169,-5,5,1)+line(300,27,300,161,light,2,"5 5");
      ns.forEach((n,k)=>s+=dot(x(n),169,k===i?blue:k===j?red:grey,7));
      [i,j].forEach((k,r)=>{
        const y=46+r*67,u=x(ns[k]),c=r?red:blue;
        s+=line(u,y,u,161,c,1.5,"4 6")+arrow(300,u,y,c)+text(clamp(u,62,538),y-15,"AB"[r]+"  "+names[k],c,21);
        s+=text(57,253+r*47,"AB"[r],c)+rect(93,238+r*47,Math.abs(ns[k])*77,16,c)+text(533,254+r*47,fmt(Math.abs(ns[k])),c);
      });
      const compare=(a,b)=>a>b?" &gt; ":a<b?" &lt; ":" = ";
      return [327,s,foot("Value  "+fmt(ns[i])+compare(ns[i],ns[j])+fmt(ns[j])+"<br>Magnitude  "+fmt(Math.abs(ns[i]))+compare(Math.abs(ns[i]),Math.abs(ns[j]))+fmt(Math.abs(ns[j])),"−5/2 = −2.5   ·   +7/2 = +3.5")];
    }
  }
};

tools.q9=()=>{
  let k=0,sign=1;
  const rows=[["Floor",1,"below ground","above ground"],["Lift",2,"m down","m up"],["Seats",4,"seats left","seats right"],["Apples",3,"apples sold","apples bought"]];
  return {
    title:"Opposite directions",hint:"Choose a situation. Reverse the sign and watch what changes.",
    controls:()=>buttons(rows.map(a=>a[0]),k)+buttons(["Negative (−)","Positive (+)"],sign>0?1:0,"sign"),
    choose:n=>{k=n;sign=[1,-1,1,-1][n]}, sign:n=>sign=n?1:-1,
    draw(){
      const [,n,negative,positive]=rows[k],v=n*sign,c=v>0?blue:red;
      let s="";
      if(k<2){
        for(let h=-2;h<=2;h++){
          const y=162-h*61;
          s+=rect(178,y-27,186,54,h===v?c:h?"#e2edf6":"#d3ece5",3)+text(271,y+8,h?signed(h)+(k?" m":""):k?"Start":"Ground",h===v?"white":ink,24);
        }
        s+=`<g transform="translate(412 162) rotate(-90)">${arrow(0,61*v,0,c,7)}</g>`;
      }else if(k===2){
        for(let i=-4;i<=4;i++){
          const x=300+i*59,col=i===v?c:i?light:teal;
          s+=rect(x-22,103,44,50,col)+rect(x-25,143,50,17,col)+line(x-17,160,x-17,177,col,5)+line(x+17,160,x+17,177,col,5)+text(x,211,signed(i),i===v?c:ink);
        }
        s+=arrow(300,300+59*v,70,c)+text(300,264,"Start",teal);
      }else{
        s+=rect(30,75,140,153,"#deecfa",15)+text(100,157,"Edward")+rect(430,75,140,153,"#f4e9d4",15)+text(500,157,"Market");
        for(const x of [236,300,364])s+=dot(x-7,132,red,19)+dot(x+7,132,red,19)+line(x,117,x+5,101,teal,5);
        s+=arrow(300+sign*106,300-sign*106,192,c,6)+text(300,280,sign>0?"Edward buys 3 apples":"Edward sells 3 apples",c,24);
      }
      return [324,s,foot(signed(v)+"   →   "+n+" "+(k===0?"floor ":"")+(v>0?positive:negative),"Opposite changes have the same size and opposite signs.")];
    }
  }
};
// Integer units keep the fractional jumps exact, including after a sign change.
const jumps={
  q21:["6/7","−","−1/3","+","1/2",42,36,-14,21,0,84,21],
  q27:["6.8","−","+3.3","+","−9.6",10,68,33,-96,-80,80,20],
  q33:["0.6","−","−4/5","+","−1.2",5,3,-4,-6,0,8,1],
  q35:["9.8","−","+2⅔","+","−7.5",30,294,80,-225,-60,300,60]
};
function gcd(a,b){return b?gcd(b,a%b):Math.abs(a)}
for(const [id,[first,op,b,plus,c,d,start,m,n,low,high,tick]] of Object.entries(jumps)){
  tools[id]=()=>{
    let sub=op==="−",end=n;
    const exact=v=>{
      if(d===10||d===5||v%d===0)return fmt(v/d);
      const g=gcd(v,d);
      return fmt(v/g)+"/"+d/g;
    };
    const mid=()=>start+(sub?-m:m);
    const limit=Math.abs(n);
    // Keep the scale stable while dragging the end point.
    const bounds=()=>[Math.min(low,Math.floor((mid()-limit)/tick)*tick),Math.max(high,Math.ceil((mid()+limit)/tick)*tick)];
    return {
      title:"Signed jumps",hint:"Switch the first operation or drag the second arrow. Reset restores the question.",
      controls:()=>buttons(["+ ("+b+")","− ("+b+")"],sub?1:0),
      choose:i=>sub=!!i,
      slider:()=>range(limit*2,end+limit,"Second jump"),
      slide:v=>end=v-limit,
      drag:u=>{const [a,z]=bounds();end=clamp(Math.round(a+(u-62)*(z-a)/476)-mid(),-limit,limit)},
      draw(){
        const [lo,hi]=bounds(),x=scale(lo,hi,62,538),p=mid(),r=p+end;
        let s=axis(x,218,lo,hi,tick,d)+line(x(0),60,x(0),208,light,2,"5 5");
        const eq=first+(sub?" − ":" + ")+"("+b+") "+plus+" ("+(end===n?c:exact(end))+")";
        s+=text(300,35,eq,ink,26);
        for(const [a,v,y] of [[start,p,159],[p,r,90]]){
          const color=v>a?blue:v===a?grey:red;
          s+=line(x(a),y,x(a),212,light,2,"4 4")+line(x(v),y,x(v),212,light,2,"4 4")+arrow(x(a),x(v),y,color)+dot(x(a),y,color,5);
          s+=text((x(a)+x(v))/2,y-15,(v>a?"+":"")+exact(v-a),color,21);
        }
        s+=dot(x(start),218,ink,7)+dot(x(p),218,grey,7)+dot(x(r),218,teal,9)+dot(x(r),90,teal,7);
        for(const [i,v] of [start,p,r].entries()){
          s+=text(100+i*200,292,["Start","First landing","End"][i],grey,18)+text(100+i*200,325,i===0?first:exact(v),i===2?teal:ink,25);
        }
        const units=v=>d===10?fmt(v/d):fmt(v)+"/"+d;
        return [346,s,foot(units(start)+(p>start?" + ":" − ")+units(Math.abs(m))+(end<0?" − ":" + ")+units(Math.abs(end))+" = "+exact(r),
          (p>start?"Move right":"Move left")+" by "+exact(Math.abs(m))+". "+(end?"Then move "+(end>0?"right":"left")+" by "+exact(Math.abs(end))+".":"The second jump is zero."))];
      }
    }
  }
}

tools.q38=()=>{
  const cities=["HKSAR","Melbourne","Chicago","Berlin","Zurich"],temp=[16,21,-14,-5,-8];
  let a=2,b=1;
  const x=scale(-15,25,195,556);
  return {
    title:"Compare temperatures",hint:"Choose two cities. The line between their temperatures shows the difference.",
    controls:()=>row(`<label>A ${option(cities,a,"a")}</label><label>B ${option(cities,b,"b")}</label>`),
    select:(k,n)=>{if(k==="a")a=n;else b=n},
    draw(){
      const l=Math.min(temp[a],temp[b]),h=Math.max(temp[a],temp[b]);
      let s=line(x(0),18,x(0),271,grey,2,"4 5")+axis(x,269,-15,25,5);
      temp.forEach((v,i)=>{
        const y=36+i*49,c=i===a||i===b?v<0?red:blue:"#9aafc4";
        s+=text(71,y+7,cities[i],i===a||i===b?ink:grey,20)+line(x(0),y,x(v),y,c,15)+text(x(v)+Math.sign(v)*35,y+7,fmt(v)+"°",ink,19);
      });
      s+=line(x(l),335,x(h),335,teal,5)+dot(x(l),335,teal)+dot(x(h),335,teal)+text((x(l)+x(h))/2,373,(h-l)+"°C",teal,24);
      return [392,s,foot(fmt(h)+" − ("+fmt(l)+") = "+(h-l)+"°C",l<0&&h>0?`From ${fmt(l)}°C to 0°C is ${-l}°. From 0°C to ${h}°C is another ${h}°.`:"Chicago is the coldest city at −14°C.")];
    }
  }
};

function snail(x,y,dir,color){
  return `<g transform="translate(${x} ${y}) scale(${dir} 1)">`+
    line(-20,11,22,11,color,7)+dot(-4,-2,color,16)+
    '<path d="M-4 -2c7 -7 9 8 -1 7S-17 -9 -6 -12" fill="none" stroke="white" stroke-width="2.6"/>'+
    line(15,10,21,-9,color,4)+dot(22,-11,color,4)+'</g>';
}
tools.q40=()=>{
  const x=scale(-25,15);
  let t=0;
  return {
    title:"Two snails and a tree",hint:"Drag the time slider. Both snails move along the same line, in opposite directions.",
    controls:()=>row('<button data-action="meet">Meeting point</button><button data-action="finish">After 5 h</button>'),
    slider:()=>range(300,Math.round(t*60),"Minutes elapsed"),
    slide:n=>t=n/60,meet:()=>t=24/11,finish:()=>t=5,
    draw(){
      const a=-15+5*t,b=9-6*t,d=Math.abs(a-b);
      const time=t===24/11?"24/11 h":Math.floor(t)+" h "+(Math.round(t*60)%60)+" min";
      let s=text(75,37,"← West",grey,18)+text(525,37,"East →",grey,18)+text(300,37,time,ink,25);
      s+=line(x(0),71,x(0),259,"#a3bcae",3,"5 6")+rect(x(0)-4,69,8,34,"#90562c")+dot(x(0),66,teal,22)+text(x(0),72,"0 m","white",16);
      s+=axis(x,184,-25,15,5);
      for(const [v,y,c,l,dir] of [[a,138,blue,"A",1],[b,261,red,"B",-1]]){
        s+=line(x(v),y>200?y-18:y+15,x(v),y>200?222:181,c,2)+dot(x(v),184,c,6)+snail(x(v),y,dir,c);
        const left=x(v)>433;
        s+=text(x(v)+(left?-70:70),y+7,l+"  "+signed(v),c,19);
      }
      s+=line(x(a),309,x(b),309,gold,4)+dot(x(a),309,gold,6)+dot(x(b),309,gold,6)+text(300,350,"Distance   "+fmt(d)+" m",gold,25);
      return [372,s,foot(t===24/11?"A = B = −45/11 m":"A = −15 + "+fmt(5*t)+(Math.abs(a*10-Math.round(a*10))>1e-7?" ≈ ":" = ")+fmt(a)+" m<br>B = 9 − "+fmt(6*t)+" = "+fmt(b)+" m",t===24/11?"They meet west of the tree, about 4.09 m from it.":`Distance = |A − B| = ${fmt(d)} m. Positions are in metres.`)];
    }
  }
};

tools.q41=()=>{
  const heights={S:0,A:80,B:-40,C:-70,D:20,E:100},routes=["SABCDES","SADEBCS"];
  let k=0,n=6;
  const y=h=>218-h*1.57;
  return {
    title:"Above and below sea level",hint:"Drag to any stop. Each vertical arrow adds distance, whether the robot rises or dives.",
    controls:()=>buttons(["(a)  A B C D E","(b)  A D E B C"],k),choose:i=>k=i,
    slider:()=>range(6,n,"Route stop"),slide:i=>n=i,drag:u=>n=clamp(Math.round((u-46)/83),0,6),
    draw(){
      let s=rect(0,218,600,156,"#def0fa",0)+line(0,218,600,218,blue)+text(68,247,"Sea level",blue,18);
      const route=routes[k],terms=[];
      for(let i=0;i<=6;i++){
        const x=46+i*83,h=heights[route[i]],v=y(h),prev=heights[route[i-1]],p=y(prev),c=i>n?light:h>prev?blue:red;
        s+=text(x,32,route[i]==="S"?"Sea":route[i]+" "+signed(h),i===n?teal:ink,18);
        if(i){
          s+=line(x-83,p,x,p,grey,1.6,"4 5")+`<g transform="translate(${x} 0) rotate(90)">${arrow(p,v,0,c,4)}</g>`;
          if(i<=n){
            terms.push(Math.abs(h-prev));
            s+=text(x-28,(p+v)/2+6,Math.abs(h-prev),c,18);
          }
        }
        if(i===n)s+=rect(x-17,v-15,34,28,teal,8)+dot(x-7,v-3,"white",3.5)+dot(x+7,v-3,"white",3.5)+line(x,v-16,x,v-24,teal,3)+dot(x,v-25,teal,4);
        else s+=dot(x,v,i<n?ink:grey,5);
      }
      const total=terms.reduce((a,v)=>a+v,0);
      return [373,s,foot("Distance travelled = "+total+" m", (n?terms.join(" + ")+" = "+total+" m<br>":"")+"Current height = "+signed(heights[route[n]])+" m"+(n===6?"<br>Route (a) 500 m   ·   Route (b) 460 m":""))];
    }
  }
};

export function hasGraphic(id) { return Object.hasOwn(tools,id); }

export function mountGraphic(id,root) {
  if(!hasGraphic(id))return;
  let tool=tools[id]();
  const panel=document.createElement("section");
  panel.className="j1";
  panel.innerHTML=`<div class="heading"><h2>${tool.title}</h2><button class="reset" data-action="reset">Reset</button></div>
    <p>${tool.hint}</p><div class="inputs"></div>
    <svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${tool.title}" class="${tool.drag?"drag":""}"></svg>
    <div class="slider"></div><div class="foot"></div>`;
  root.replaceChildren(panel);
  root.scrollTop=0;
  const get=s=>panel.querySelector(s),svg=get("svg");
  function paint(refresh=false){
    const [height,diagram,result]=tool.draw();
    svg.setAttribute("viewBox","0 0 600 "+height);
    svg.innerHTML=diagram;
    get(".foot").innerHTML=result;
    if(refresh)get(".inputs").innerHTML=tool.controls();
    if(tool.slider){
      const slider=get(".slider");
      if(!slider.firstChild)slider.innerHTML=tool.slider();
      else slider.firstChild.value=tool.slider().match(/value="(\d+)"/)[1];
    }
  }
  panel.onclick=e=>{
    const b=e.target.closest("button");
    if(!b)return;
    const {action,choose,sign}=b.dataset;
    if(action==="reset")tool=tools[id]();
    else if(action)tool[action]();
    else if(choose!=null)tool.choose(+choose);
    else if(sign!=null)tool.sign(+sign);
    paint(true);
  };
  panel.onchange=e=>{
    if(e.target.matches("select")){tool.select(e.target.dataset.key,+e.target.value);paint()}
  };
  panel.oninput=e=>{
    if(e.target.type==="range"){tool.slide(+e.target.value);paint()}
  };
  if(tool.drag){
    const drag=e=>{const r=svg.getBoundingClientRect();tool.drag(600*(e.clientX-r.left)/r.width);paint()};
    svg.onpointerdown=e=>{if(e.isPrimary){svg.setPointerCapture(e.pointerId);drag(e)}};
    svg.onpointermove=e=>{if(svg.hasPointerCapture(e.pointerId))drag(e)};
  }
  paint(true);
}

