// JM01A classroom tools. Uses the KaTeX bundle provided by reader.html.
const style = document.createElement("style");
style.textContent = [
 'body[data-book="jm01a"] .ctl button:is([data-act=graphic],[data-act=guide]){position:absolute;left:calc(100% + 2px);top:25px}',
 'body[data-book="jm01a"] .ctl:has([data-act=graphic]) [data-act=guide]{top:50px}',
 '.dn{font:16px/1.4 "Segoe UI",sans-serif;color:#193752;max-width:760px;margin:auto}',
 '.dn h2{font-size:23px;line-height:1.25;margin:6px 0 12px}',
 '.dn .row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:10px 0}',
 '.dn button,.dn select{min-height:40px;padding:6px 12px;border:1px solid #b7cadd;border-radius:8px;background:white;color:#193752;cursor:pointer;font-weight:600;font-family:inherit;font-size:16px}',
 '.dn button[aria-pressed=true]{background:#154f82;color:white}',
 '.dn input{width:100%;accent-color:#105fb1;min-height:34px;margin:0}',
 '.dn svg.chart{display:block;width:100%;border-radius:12px;background:#f5f9fd;margin:12px 0}',
 '.dn foreignObject div{height:100%;display:flex;justify-content:center;align-items:center;white-space:nowrap}',
 '.dn .katex{font-size:1.08em}',
 '.dn output{display:block;border-top:1px solid #cbd8e4;padding-top:10px;font-size:clamp(16px,2vw,21px);color:#006e64;line-height:1.9;overflow-x:auto}',
 '.dn .hint{font-size:15px;color:#45627d;margin-bottom:10px}',
 '.dn .compare{display:flex;gap:9px;align-items:center;flex-wrap:wrap;margin:9px 0}',
 '.dn .compare:before{content:"A";font-weight:bold;color:#105fb1}.dn .compare+.compare:before{content:"B";color:#b0392c}.dn .compare button{flex:1;padding:5px 7px;min-width:44px;min-height:65px}'
].join("\n");
document.head.append(style);

const ink="#193752", blue="#105fb1", red="#b0392c", green="#006e64", grey="#526e82", light="#c6d7e7";
const tex = s => window.katex.renderToString(String(s),{output:"htmlAndMathml",throwOnError:true});
const sequence = n => Array.from({length:n},(_,i)=>i);
const scale = (min,max) => v => 50+500*(v-min)/(max-min);
const line = (x,y,u,v,c=light,w=2) => '<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>';
const dot = (x,y,c,r=7) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const label = (x,y,s,c=ink,size=20) => '<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle" font-size="'+size+'" font-weight="600">'+s+'</text>';
const math = (x,y,s,c=ink,size=21,width=110) =>
  '<foreignObject x="'+(x-width/2)+'" y="'+(y-36)+'" width="'+width+'" height="72"><div xmlns="http://www.w3.org/1999/xhtml" style="color:'+c+';font-size:'+size+'px">'+tex(s)+'</div></foreignObject>';
function axis(x,y,min,max,step){
  let s=line(29,y,571,y,ink,2.5);
  for(let n=min;n<=max;n+=step){
    s+=line(x(n),y-7,x(n),y+7,ink)+math(x(n),y+27,n,grey,17,56);
  }
  return s;
}
function buttons(key,items,selected,cls="row"){
  return '<div class="'+cls+'">'+items.map((title,i)=>
    '<button type="button" data-field="'+key+'" data-value="'+i+'" aria-pressed="'+(selected===i)+'">'+title+'</button>'
  ).join("")+'</div>';
}
const slider = (max,value,name) => '<input type="range" aria-label="'+name+'" min="0" max="'+max+'" value="'+value+'">';

function scales({part=0,v=1,all=0}){
  const sets=[
    [["-2","-1","0","1","2","3"],2,4,[1,3,5],"2\\div2=1"],
    [["-10","-6","-2","2","6","10"],0,5,[1,3,4],"20\\div5=4"],
    [["-2","-1.5","-1","-0.5","0","0.5"],0,1,[2,3,5],"0.5\\div1=0.5"],
    [["-\\dfrac34","-\\dfrac12","-\\dfrac14","0","\\dfrac14","\\dfrac12"],1,4,[0,2,5],"\\dfrac34\\div3=\\dfrac14"]
  ];
  const [values,left,right,letters,gap]=sets[part];
  const x=scale(0,5);
  let s=line(22,147,578,147,ink,3);
  for(let i=left;i<right;i++){
    s+='<path d="M'+x(i)+' 91q50 -64 100 0" stroke="#995006" stroke-width="3" fill="none"/>';
    s+=math(x(i)+50,36,i-left+1,"#995006",19);
  }
  values.forEach((num,i)=>{
    s+=line(x(i),139,x(i),155,ink);
    if(letters.includes(i))s+=math(x(i),117,"ABC"[letters.indexOf(i)],blue,23);
    if(all||i===v||i===left||i===right)s+=math(x(i),204,num,i===v?blue:ink,22,94);
  });
  s+=dot(x(v),147,"#cfe4fa",14)+dot(x(v),147,blue,9);
  return {
    title:"Read the scale",hint:"Move the slider to read each tick.",
    controls:buttons("part",["(a)","(b)","(c)","(d)"],part)+buttons("all",["One tick","All values"],all),
    diagram:s,height:254,range:slider(5,v,"Tick position"),result:"One gap = "+tex(gap)
  };
}

function compare({a=1,b=2}){
  const nums=[-4.5,-3,-2.5,2.5,3.5,5];
  const names=["-4.5","-3","-\\dfrac52","+2.5","+\\dfrac72","+5"];
  const x=scale(-5,5);
  let s=axis(x,174,-5,5,1)+line(300,14,300,164,light);
  nums.forEach((n,i)=>s+=dot(x(n),174,i===a?blue:i===b?red:grey,6));
  [a,b].forEach((k,row)=>{
    const n=nums[k],u=x(n),y=64+row*73,c=row?red:blue;
    s+=line(300,y,u,y,c,6)+dot(u,y,c)+math((u+300)/2,y-28,n,c,22);
    s+=label(41,255+row*50,"AB"[row],c)+line(86,248+row*50,86+76*Math.abs(n),248+row*50,c,15);
    s+=math(536,248+row*50,Math.abs(n),c);
  });
  const rel=(u,v)=>u===v?"=":u<v?"<":">";
  const u=nums[a],v=nums[b];
  return {
    title:"Value and magnitude",hint:"Choose A and B. The bars show their distances from zero.",
    controls:buttons("a",names.map(tex),a,"compare")+buttons("b",names.map(tex),b,"compare"),
    diagram:s,height:336,result:"Value &nbsp;"+tex(u+rel(u,v)+v)+"<br>Magnitude &nbsp;"+tex(Math.abs(u)+rel(Math.abs(u),Math.abs(v))+Math.abs(v))
  };
}

function cities({a=2,b=1}){
  const names=["HKSAR","Melbourne","Chicago","Berlin","Zurich"],temps=[16,21,-14,-5,-8];
  const x=t=>309+8*t;
  const menu=(key,k)=>'<label>'+key.toUpperCase()+' <select data-field="'+key+'">'+names.map((s,i)=>
    '<option value="'+i+'" '+(i===k?"selected":"")+'>'+s+'</option>').join("")+'</select></label>';
  let s=line(x(0),36,x(0),292,grey)+math(x(0),19,"0^\\circ\\mathrm C",grey,17);
  temps.forEach((t,i)=>{
    const y=57+i*50,c=(i===a||i===b)?(t>0?blue:red):"#93aabd";
    s+=label(78,y+7,names[i],ink,19)+line(x(0),y,x(t),y,c,14);
    s+=math(542,y,t+"^\\circ\\mathrm C",i===a||i===b?ink:grey,19);
  });
  const l=Math.min(temps[a],temps[b]),h=Math.max(temps[a],temps[b]);
  s+=line(x(l),306,x(h),306,green,4)+dot(x(l),306,green)+dot(x(h),306,green);
  s+=math((x(l)+x(h))/2,345,(h-l)+"^\\circ\\mathrm C",green,21);
  return {
    title:"Compare temperatures",controls:'<div class="row">'+menu("a",a)+menu("b",b)+'</div>',
    diagram:s,height:379,result:"Difference &nbsp;"+tex(h+"-("+l+")="+(h-l)+"^\\circ\\mathrm C")
  };
}


function snail(x,y,c,dir){
  return '<g transform="translate('+x+' '+y+') scale('+dir+' 1)">'+
    line(-20,11,22,11,c,7)+dot(-4,-2,c,16)+
    '<path d="M-4 -2c7 -7 9 8 -1 7S-17 -9 -6 -12" fill="none" stroke="white" stroke-width="2.6"/>'+
    line(15,10,21,-9,c,4)+dot(22,-11,c,4)+'</g>';
}
function snails({v=0}){
  // 11 ticks per hour places the exact meeting time on the slider.
  const x=scale(-25,15),a=-15+5*v/11,b=9-6*v/11;
  const rounded=n=>Number(n.toFixed(2));
  const time=v%11===0?v/11:"\\dfrac{"+v+"}{11}";
  let s=label(72,44,"← West",grey,18)+label(526,44,"East →",grey,18);
  s+=math(255,45,"t="+time+"\\,\\mathrm h",ink,21,185);
  s+=line(x(0),82,x(0),271,light,3)+dot(x(0),76,green,23)+math(x(0),76,"0\\,\\mathrm m","white",15);
  s+=axis(x,182,-25,15,5);
  for(const [n,y,c,k,dir] of [[a,136,blue,"A",1],[b,263,red,"B",-1]]){
    s+=line(x(n),dir===1?151:244,x(n),dir===1?181:222,c,2)+dot(x(n),182,c,6);
    s+=snail(x(n),y,c,dir)+math(x(n)-dir*42,y,k,c,19);
  }
  s+=line(x(a),307,x(b),307,green,4)+dot(x(a),307,green)+dot(x(b),307,green);
  s+=math(300,350,"\\text{Distance}="+Math.abs(24-v)+"\\,\\mathrm m",green,23,400);
  const result=v===24?tex("A=B=-\\dfrac{45}{11}\\,\\mathrm m"):
    tex("A=-15+5t"+(v%11?"\\approx ":"=")+rounded(a)+"\\,\\mathrm m")+"<br>"+
    tex("B=9-6t"+(v%11?"\\approx ":"=")+rounded(b)+"\\,\\mathrm m");
  return {
    title:"Two snails and a tree",hint:"Move time forward or back to compare positions.",
    controls:'<div class="row"><button data-field="v" data-value="0">Start</button><button data-field="v" data-value="24">Meeting point</button><button data-field="v" data-value="55">After 5 h</button></div>',
    range:slider(55,v,"Elapsed time"),diagram:s,height:380,result
  };
}
function robot({route=0,v=6}){
  const path=["SABCDES","SADEBCS"][route],h={S:0,A:80,B:-40,C:-70,D:20,E:100};
  const y=n=>224-1.53*n,terms=[];
  let s='<rect x="0" y="224" width="600" height="158" fill="#def0fa"/>'+line(0,224,600,224,blue);
  s+=label(68,263,"Sea level",blue,17);
  let marker="";
  for(let i=0;i<=6;i++){
    const x=48+84*i,k=path[i],end=y(h[k]);
    s+=math(x,27,k==="S"?"\\text{Sea}":k+"\\,"+(h[k]>0?"+":"")+h[k],ink,16,84);
    if(i){
      const before=h[path[i-1]],start=y(before),d=Math.sign(end-start);
      const c=i>v?light:d<0?blue:red;
      s+=line(x-84,start,x,start,grey,1.5)+line(x,start,x,end-d*8,c,4);
      s+='<path d="M'+x+' '+end+'l-7 '+(-d*13)+'h14Z" fill="'+c+'"/>';
      if(i<=v){
        const distance=Math.abs(h[k]-before);
        terms.push(distance);
        s+=math(x-31,(start+end)/2,distance,c,18,58);
      }
    }
    if(i===v){
      marker='<rect x="'+(x-17)+'" y="'+(end-14)+'" width="34" height="28" rx="7" fill="'+green+'"/>'+
        dot(x-7,end-2,"white",3)+dot(x+7,end-2,"white",3)+line(x,end-16,x,end-22,green,3)+dot(x,end-24,green,4);
    }else s+=dot(x,end,grey,4);
  }
  const total=terms.reduce((a,b)=>a+b,0);
  return {
    title:"Height and distance",hint:"Move the slider to any stop on the route.",
    controls:buttons("route",["(a) A B C D E","(b) A D E B C"],route),
    diagram:s+marker,height:375,range:slider(6,v,"Route stop"),
    result:"Height &nbsp;"+tex(h[path[v]]+"\\,\\mathrm m")+"<br>Distance &nbsp;"+tex(total+"\\,\\mathrm m")+
      (v>1?"<br>"+tex(terms.join("+")+"="+total):"")
  };
}
const tools={q2:scales,q8:compare,q38:cities,q40:snails,q41:robot};
export function hasGraphic(id){return Object.hasOwn(tools,id)}
export function mountGraphic(id,root){
  if(!hasGraphic(id))return;
  const state={};
  const panel=document.createElement("section");
  panel.className="dn";
  panel.innerHTML='<h2></h2><div class="hint"></div><div class="controls"></div><svg class="chart" role="img"></svg><div class="range"></div><output></output>';
  root.replaceChildren(panel);
  root.scrollTop=0;
  const get=s=>panel.querySelector(s);
  function render(refresh){
    const view=tools[id](state);
    if(refresh){
      get("h2").textContent=view.title;
      get(".hint").textContent=view.hint||"";
      get(".controls").innerHTML=view.controls;
      get(".range").innerHTML=view.range||"";
    }
    const svg=get(".chart");
    svg.setAttribute("viewBox","0 0 600 "+view.height);
    svg.setAttribute("aria-label",view.title);
    svg.innerHTML=view.diagram;
    get("output").innerHTML=view.result;
  }
  panel.onclick=e=>{
    const b=e.target.closest("button[data-field]");
    if(!b)return;
    state[b.dataset.field]=Number(b.dataset.value);
    if(b.dataset.field==="part")state.v=[1,1,2,0][state.part];
    render(true);
  };
  panel.onchange=e=>{
    if(e.target.matches("select")){
      state[e.target.dataset.field]=Number(e.target.value);
      render(false);
    }
  };
  panel.oninput=e=>{
    if(e.target.type==="range"){state.v=Number(e.target.value);render(false)}
  };
  render(true);
}
