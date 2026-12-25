// The slides and handout both use the SVGs written by this script.
import {writeFileSync} from 'node:fs';
const ink='#182637',wine='#79032b',grey='#486071',pale='#e3ebf2',gold='#ffc039',teal='#007e70',blue='#195ac4',line='#c7d3dc';
let s='';
function text(x,y,v,sz=26,c=ink,w=600,a='middle'){
 s+='<text x="'+x+'" y="'+(y+sz*.345)+'" font-size="'+sz+'" fill="'+c+'" font-weight="'+w+'" text-anchor="'+a+'">'+v+'</text>\n';
}
function box(x,y,w,h,c){s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>\n'}
function path(x,y,X,Y,c=line,w=2){s+='<path d="M'+x+' '+y+' L'+X+' '+Y+'" stroke="'+c+'" stroke-width="'+w+'"/>\n'}
function finish(file,title,h=360){
 writeFileSync(new URL('../images/'+file+'.svg',import.meta.url),'<svg xmlns="http://www.w3.org/2000/svg" width="1160" height="'+h+'" viewBox="0 0 1160 '+h+'" role="img" aria-labelledby="desc"><title id="desc">'+title+'</title><rect width="100%" height="100%" fill="white"/><g font-family="Arial, Liberation Sans, sans-serif">'+s+'</g></svg>\n');s='';
}
const vals=[12,7,19,4,25,9,14,6];
function row(y,title,count,match=-1){
 text(12,y,title,25,ink,700,'start');
 vals.forEach((v,i)=>{let x=272+i*90;box(x-43,y-35,85,70,i===match?gold:i<count?wine:pale);text(x,y,v,30,i<count&&i!==match?'white':ink)});
 text(1147,y,count+(count===1?' visit':' visits'),24,grey,600,'end')
}
row(84,'First item',1);row(237,'All items',8);
text(584,324,'One array, two different amounts of work',24,grey);
finish('visits','One visit to the first element versus eight visits to the full array.');
row(58,'Find 12',1,0);row(175,'Find 25',5,4);row(292,'Find 10',8);
finish('cases','The first match takes one comparison, the middle match takes five and a missing key takes eight.');
for(let j=0;j<2;j++){
 let a=53+j*575; text(a+232,25,j?'Unique pairs':'Ordered pairs',28,wine,700);
 for(let i=0;i<4;i++)for(let k=0;k<4;k++){
  let x=a+42+k*127,y=96+i*67,active=!j||k>i;
  box(x-60,y-31,119,60,active?(i===k?gold:wine):pale);
  if(active)text(x,y,'('+['A','B','C','D'][i]+', '+['A','B','C','D'][k]+')',24,i===k?ink:'white')
 }
 text(a+230,362,j?'4 × 3 ÷ 2 = 6':'4 × 4 = 16',26,ink)
}
path(580,15,580,374);finish('pairs','Four inputs give 16 ordered pairs including self-pairs, or six pairs when each distinct pair is counted once.',386);
let points=[[579,48,5],[337,146,4],[832,146,3],[195,240,3],[460,240,2],[730,240,2],[973,240,1],[106,336,2],[270,336,1],[398,336,1],[520,336,0],[663,336,1],[795,336,0],[54,423,1],[166,423,0]];
for(let i=1;i<points.length;i++){
 let par=[0,0,0,1,1,2,2,3,3,4,4,5,5,7,7][i];
 path(points[i][0],points[i][1],points[par][0],points[par][1], '#8ca2b3',3);
}
for(let [x,y,v] of points){
 s+='<ellipse cx="'+x+'" cy="'+y+'" rx="49" ry="31" fill="'+(v===3?gold:v===2?wine:pale)+'"/>';
 text(x,y,'F('+v+')',23,v===2?'white':ink,700);
}
text(1083,345,'F(3) twice',24,ink);text(1083,388,'F(2) three times',22,wine);
finish('fib','Fibonacci of 5 makes fifteen calls. The subproblem F(3) occurs twice and F(2) three times.',464);
let bars=[32,16,8,4,2,1];
bars.forEach((v,i)=>{let y=31+58*i;text(136,y,'Step '+i,23,grey,600,'end');box(183,y-17,25*v,35,i===bars.length-1?gold:wine);text(196+25*v,y,v,24,ink,700,'start')});
finish('halve','Five halvings take a candidate range from 32 positions to one. The final position may still need a test.');
function chart(limit,cap,fn1,fn2,series1,series2,meet,extra,title,file){
 let x=v=>87+v/limit*670,y=v=>318-v/cap*270;
 for(let k=0;k<=5;k++){
  const v=cap*k/5;path(x(0),y(v),x(limit),y(v),line,1.5);
  text(72,y(v),v.toLocaleString('en-US'),19,grey,500,'end');
  text(x(k*limit/5),341,k*limit/5,20,grey,500)
 }
 text(86,18,'Work units',20,grey,600,'start');text(422,375,'Input size (n)',21,grey);
 for(let [f,c] of [[fn1,blue],[fn2,wine]]){
  let pts=[];for(let k=0;k<=200;k++){let v=limit*k/200;pts.push(x(v)+','+y(f(v)))}
  s+='<polyline points="'+pts.join(' ')+'" stroke="'+c+'" stroke-width="5" fill="none"/>';
 }
 let X=x(meet),Y=y(fn1(meet));
 s+='<line x1="'+X+'" y1="'+Y+'" x2="'+X+'" y2="318" stroke-dasharray="7 5" stroke-width="2" stroke="#495567"/><circle cx="'+X+'" cy="'+Y+'" fill="'+gold+'" stroke="'+ink+'" stroke-width="2" r="8"/>';
 for(let [i,label] of [series1,series2].entries()){
  let color=i?wine:blue;path(812,94+i*58,865,94+i*58,color,5);text(885,94+i*58,label,26,color,700,'start')
 }
 text(812,240,'Equal at n = '+meet,26,ink,700,'start');
 text(812,286,extra,22,grey,500,'start');
 finish(file,title,398)
}
chart(150,22500,n=>100*n,n=>n*n,'100n','n²',100,'Both cost 10,000 units.','A 100n model costs more than n squared for positive n below 100, then less for n above 100.','crossing');
chart(100,300,n=>2*n+50,n=>3*n,'2n + 50','3n',50,'Both cost 150 units.','From n equals 50 onward, three n bounds two n plus fifty from above.','bound');
let models=[['1','#56657a',()=>1],['log₂ n',teal,Math.log2],['n',blue,n=>n],['n log₂ n','#7536a6',n=>n*Math.log2(n)],['n²','#af5200',n=>n*n],['n³','#b51e59',n=>n**3],['2ⁿ','#007a9a',n=>2**n],['n!','#650c28',n=>{let a=1;for(let i=2;i<=n;i++)a*=i;return a}]];
let px=v=>90+(v-2)/8*650,py=v=>423-365*Math.log10(v)/7;
text(8,20,'Work units on a logarithmic scale',23,grey,600,'start');
for(let k=0;k<=7;k++){
 let pos=py(10**k);path(90,pos,740,pos,line,1.5);
 text(75,pos,k<4?(10**k).toString():'10'+['⁴','⁵','⁶','⁷'][k-4],21,grey,500,'end')
}
for(let k=2;k<=10;k++)text(px(k),448,k,21,grey);
text(415,485,'Input size (n)',22,grey);
text(813,28,'Function',22,grey,600,'start');text(1146,28,'n = 10',22,grey,600,'end');
for(let [i,[label,c,fn]] of models.entries()){
 let pts=[];for(let k=2;k<=10;k++)pts.push(px(k)+','+py(fn(k)));
 s+='<polyline points="'+pts.join(' ')+'" stroke="'+c+'" stroke-width="4" fill="none"/>';
 let pos=77+53*i;
 path(812,pos,848,pos,c,5);text(863,pos,label,24,ink,700,'start');text(1148,pos,fn(10).toLocaleString('en-US',{maximumFractionDigits:2}),23,ink,600,'end')
}
finish('growth','Eight growth functions on a log scale, with values shown at n equal to ten.',506);
