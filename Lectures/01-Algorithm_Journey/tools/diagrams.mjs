import {writeFileSync} from 'node:fs';
const wine='#79032b', gold='#ffc039', gray='#465b70', ink='#17293b', pale='#e4ecf2', white='#ffffff',rule='#b6c6d3', blush='#f5e3e8';
let s='';
function txt(x,y,v,size=26,c=ink,w=600,anchor='middle'){
 s+='<text x="'+x+'" y="'+(y+size*.345)+'" fill="'+c+'" font-weight="'+w+'" font-size="'+size+'" text-anchor="'+anchor+'">'+v+'</text>\n'
}
function rect(x,y,w,h,col,border='none'){s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+col+'" stroke="'+border+'" stroke-width="2"/>\n'}
function line(x,y,X,Y,c=rule,w=3,head=false){
 s+='<path d="M'+x+' '+y+' L'+X+' '+Y+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"'+(head?' marker-end="url(#arrow)"':'')+'/>\n'
}
function circ(x,y,r,col){s+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'"/>\n'}
function fig(name,title){
 const start='<svg xmlns="http://www.w3.org/2000/svg" width="1160" height="386" viewBox="0 0 1160 386" role="img" aria-labelledby="desc"><title id="desc">'+title+'</title>\n<defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#79032b"/></marker></defs>\n<rect width="1160" height="386" fill="white"/><g font-family="Arial, Liberation Sans, sans-serif">\n';
 writeFileSync(new URL('../images/'+name+'.svg',import.meta.url),start+s+'</g></svg>\n');s='';
}
function cell(x,y,v,fill=pale,w=100,h=72,f=31){
 rect(x-w/2,y-h/2,w-2,h,fill,fill===white?rule:'none');
 txt(x,y,v,f,fill===wine?white:ink,700)
}
function label(x,y,v){txt(x,y,v,25,wine,700)}
function partition(...xs){xs.forEach(x=>line(x,22,x,363,rule,1.5))}
function tree(points,edges,marked=[],hot=[],r=32){
 for(let [a,b] of edges)line(...points[a],...points[b],gray,4);
 for(let [v,[x,y]] of Object.entries(points)){
 let active=marked.map(String).includes(v),tip=hot.map(String).includes(v);
 circ(x,y,r,tip?gold:active?wine:pale);txt(x,y,v,r*.87,active&&!tip?white:ink,700)
 }
}
function indexed(x,y,values,step,focus=[],key=[]){
 values.forEach((v,i)=>{cell(x+step*i,y,v,key.includes(i)?gold:focus.includes(i)?wine:v===''?white:pale,step,68,30);txt(x+step*i,y+56,i,22,gray,500)})
}
const jobs=[8,3,5];
jobs.forEach((n,i)=>{
 let mid=189+i*390;label(mid,38,['First job','Second job','Third job'][i]);
 for(let j=0;j<n;j++)rect(mid-62+(j-(n-1)/2)*7,100+((n-1)/2-j)*6,124,151,j===n-1?white:pale,gray);
 txt(mid+(n-1)*3.5,173-(n-1)*3,n,55,wine,700);txt(mid,315,n+' pages',29,ink);
});
partition(384,774);fig('arrival','The first job has 8 pages, the second 3 pages and the third 5 pages.');
['Rule','First','Second','Third'].forEach((t,i)=>txt(i?[0,611,810,1009][i]:56,32,t,24,gray,700,i?'middle':'start'));
const policies=[['Undo last submission',[...jobs].reverse()],['First come, first served',jobs],['Fewest pages first',[...jobs].sort((a,b)=>a-b)]];
policies.forEach(([v,a],j)=>{const y=111+98*j;txt(56,y,v,31,ink,700,'start');a.forEach((k,i)=>cell(611+i*199,y,k,i?pale:gold,165,76,35))});
fig('orders','Newest first gives 5, 3, 8. Oldest first gives 8, 3, 5. Fewest pages first gives 3, 5, 8.');
label(287,38,'Stack');label(869,38,'Queue');partition(580);
jobs.forEach((v,i)=>cell(233,287-i*85,v,i===2?gold:pale,146,80,34));
line(327,117,380,117,wine,3,true);txt(397,117,'Top',26,wine,700,'start');
jobs.forEach((v,i)=>cell(725+i*145,214,v,i===0?gold:pale,144,80,34));
label(725,136,'Front');label(1015,136,'Rear');
txt(287,362,'Remove the newest job',24,gray);txt(869,362,'Remove the oldest job',24,gray);
fig('ends','Stack top is 5. Queue front is 8 and rear is 5.');
txt(35,81,'Array',28,wine,700,'start');indexed(340,81,[3,5,8,12,17],156,[],[3]);
txt(35,264,'Linked list',28,wine,700,'start');
[3,5,8,12,17].forEach((v,i)=>{let x=303+i*186;cell(x,264,v,i===3?gold:pale,112,68);if(i!==4)line(x+58,264,x+124,264,wine,3,true)});
txt(644,352,'Following three links from the head reaches the fourth value.',25,gray);
fig('storage','Index 3 reaches 12 directly in an array. A linked list requires three hops from the head.');
label(135,78,'Before');label(135,271,'After');
indexed(350,78,[3,5,8,12,''],156,[2,3],[]);
indexed(350,271,[3,5,6,8,12],156,[3,4],[2]);
[2,3].forEach(i=>{line(350+156*i,152,350+156*(i+1),226,wine,4,true)});
txt(658,360,'Move 12 first, then 8. Write 6 into index 2.',25,gray);
fig('shift','To insert 6 at index 2, shift 12 and 8 one position right.');
label(110,85,'Before');label(110,273,'After');
for(let [y,values] of [[85,[3,5,8,12]],[273,[3,5,6,8,12]]]){
 let xs=values.length===4?[299,490,872,1063]:[299,490,681,872,1063];
 values.forEach((v,i)=>{let x=xs[i];cell(x,y,v,v===6?gold:v===5?wine:pale,110,76,31);if(i<xs.length-1)line(x+59,y,xs[i+1]-63,y,wine,3,true)});
}
txt(681,181,'Save the link to 8 before changing the link from 5.',24,gray);
fig('splice','With a pointer to node 5, link a new node 6 to node 8, then link 5 to 6.');
indexed(84,92,[1,3,5,6,8,11,12,17,20,29,33],99,[],[7]);
label(157,225,'Linear search');txt(355,225,'1, 3, 5, 6, 8, 11, 12, 17',29,ink,600,'start');txt(1114,225,'8 probes',27,wine,700,'end');
line(42,274,1115,274,rule,2);
label(157,326,'Binary search');txt(355,326,'11, 20, 12, 17',29,ink,600,'start');txt(1114,326,'4 probes',27,wine,700,'end');
fig('search','Search for 17 at index 7. Linear search takes eight probes. Binary search takes four.');
for(let [y,name,values,front,back] of [[63,'Start',[5,'','',8,3],3,1],[189,'Add 2',[5,2,'',8,3],3,2],[315,'Remove 8',[5,2,'','',3],4,2]]){
 txt(25,y,name,28,wine,700,'start'); indexed(295,y,values,113,[],[front]);txt(858,y-17,'Front index '+front,25,ink,600,'start');txt(858,y+19,'Next write '+back,23,gray,500,'start');
}
fig('wrap','Indices 3, 4 and 0 hold 8, 3 and 5. Enqueue 2 at index 1 and remove 8 from index 3. The front advances to index 4.');
partition(579);label(276,30,'Insert in increasing order');label(865,30,'Insert the median first');
let chain={};[1,2,3,4,5,6,7].forEach((k,i)=>chain[k]=[96+i*61,82+i*39]);
tree(chain,[[1,2],[2,3],[3,4],[4,5],[5,6],[6,7]],[1,2,3,4,5,6],[7],25);
tree({4:[868,92],2:[741,198],6:[995,198],1:[678,303],3:[804,303],5:[932,303],7:[1058,303]},[[4,2],[4,6],[2,1],[2,3],[6,5],[6,7]],[4,6],[7],31);
txt(280,366,'7 comparisons',25,gray);txt(865,366,'3 comparisons',25,gray);
fig('trees','Searching for 7 visits seven nodes in the chain and three nodes in the balanced BST.');
partition(386,774);
for(let [i,a,lbl,cap] of [[0,[3,8,5,2],'Append 2','2 is smaller than 8'],[1,[3,2,5,8],'Swap with 8','2 is smaller than 3'],[2,[2,3,5,8],'Swap with 3','2 is now the minimum']]){
 let x=193+i*387;label(x,24,lbl);
 let pos=[[x,85],[x-68,167],[x+68,167],[x-133,245]];
 tree(Object.fromEntries(a.map((k,j)=>[k,pos[j]])),[[a[0],a[1]],[a[0],a[2]],[a[1],a[3]]],[],[2],29);
 a.forEach((v,j)=>cell(x-96+64*j,308,v,v===2?gold:pale,64,46,24));txt(x,366,cap,21,gray);
}
fig('heap','Adding 2 to the min-heap 3, 8, 5 produces 2, 3, 5, 8 after two swaps.');
const graph={A:[103,192],B:[263,97],C:[263,287],D:[438,97],E:[438,287]};
const edges=[['A','B'],['A','C'],['B','D'],['C','D'],['C','E']];
function graphdraw(){tree(graph,edges,[],['C'],34)}
graphdraw();label(265,24,'Undirected graph');label(854,24,'Adjacency matrix');
const names=Object.keys(graph);const neighbors=u=>names.filter(v=>edges.some(e=>e.includes(u)&&e.includes(v)&&v!==u));
names.forEach((u,i)=>{
 let y=117+53*i;txt(691,y,u,24,u==='C'?wine:ink);txt(758+56*i,70,u,24,ink);
 names.forEach((v,j)=>{let on=neighbors(u).includes(v);cell(758+j*56,y,on?1:0,u==='C'?(on?gold:blush):on?wine:pale,56,50,23)});
});
fig('matrix','Graph with five vertices and five undirected edges. Row C has a one at A, D and E.');
graphdraw();label(265,24,'Undirected graph');label(851,24,'Adjacency lists');
names.forEach((u,i)=>{
 let y=92+62*i;txt(680,y,u,26,u==='C'?wine:ink);neighbors(u).forEach((v,j)=>cell(763+84*j,y,v,u==='C'?gold:pale,84,54,24));
});
fig('lists','The neighbors of C are A, D and E. The five lists contain ten neighbor entries.');
let visited=new Set(),dfs=[];
function visit(v){if(visited.has(v))return;visited.add(v);dfs.push(v);neighbors(v).forEach(visit)}
visit('A');let bfs=['A'];for(const v of bfs)for(const u of neighbors(v))if(!bfs.includes(u))bfs.push(u);
tree(graph,edges,['A'],[],34);label(265,24,'Start at A');
for(let [y,lbl,order] of [[132,'Breadth-first search',bfs],[296,'Depth-first search',dfs]]){
 label(848,y-66,lbl);order.forEach((v,i)=>cell(650+i*100,y,v,i===0?wine:i===2?gold:pale,94,79,31))
}
console.log({bfs,dfs});
fig('walks','Visiting neighbors alphabetically from A gives BFS order A B C D E and recursive DFS order A B D C E.');
