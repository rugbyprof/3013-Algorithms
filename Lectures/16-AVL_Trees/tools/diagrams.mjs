// AVL diagrams. Edit the tree literals below and run node tools/diagrams.mjs.
// A tree is [key, left, right]. A single key stands for a leaf. null means empty.
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const wine='#79032b',ink='#16283a', gold='#ffc344', muted='#416078', gray='#e1ebf2';
const node=(v,l=null,r=null)=>[v,l,r];
const arr=x=>Array.isArray(x)?x:node(x);
const height=x=>x==null?0:1+Math.max(...arr(x).slice(1).map(height));
const bf=x=>height(arr(x)[2])-height(arr(x)[1]);
const inorder=x=>x==null?[]:[...inorder(arr(x)[1]),arr(x)[0],...inorder(arr(x)[2])];
function text(x,y,content,size,color=ink,weight=700){
 return `<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-size="${size}" font-weight="${weight}">${content}</text>`
}
function panel(label,tree,marked=[],accent=[],caption='',balanced=true){return {label,tree,marked,accent,caption,balanced}}
function fig(name,description,...panels){
 let w=1160,h=410,dx=w/panels.length;
 let body=[];
 panels.forEach(({label,tree,marked,accent,caption,balanced},index)=>{
  let nodes=[],keys=inorder(tree),cx=dx*(index+0.5);
  assert(keys.every((k,i)=>i===0||k>keys[i-1]),name+' ordering');
  const levels=height(tree),step=Math.min(103,234/Math.max(1,levels-1)),r=Math.min(32,step*.42);
  // Center nodes by depth and preserve strict left/right direction and order.
  let left=0,right=0;
  function visit(x,z,y,parent){
   if(x==null)return;
   let [v,l,rt]=arr(x), n={v,z,y,parent,factor:bf(x)};
   if(balanced)assert(Math.abs(n.factor)<=1,name+' '+v);
   nodes.push(n);
   left=Math.min(z,left);right=Math.max(z,right);
   let ls=1,rs=1;
   if(l!=null)ls+=inorder(arr(l)[2]).length;
   if(rt!=null)rs+=inorder(arr(rt)[1]).length;
   visit(l,z-ls,y+1,n);visit(rt,z+rs,y+1,n)
  }
  visit(tree,0,0,null);
  let sx=Math.min(94,(dx-98)/Math.max(1,right-left));
  if(index)body.push(`<path d="M${index*dx} 6v390" stroke="#d3dce3" stroke-width="2"/>`);
  body.push(text(cx,32,label,25,wine));
  for(let n of nodes){
   n.x=cx+(n.z-(left+right)/2)*sx;
   n.py=207+(n.y-(levels-1)/2)*step;
   if(n.parent)body.push(`<line x1="${n.x}" y1="${n.py}" x2="${n.parent.x}" y2="${n.parent.py}" stroke="#7892a6" stroke-width="4"/>`);
  }
  for(let n of nodes){
   let focus=marked.includes(n.v),hi=accent.includes(n.v);
   body.push(`<g><title>Key ${n.v}, balance factor ${n.factor}</title><circle cx="${n.x}" cy="${n.py}" r="${r}" fill="${hi?gold:focus?wine:gray}"/>`, text(n.x,n.py+9,n.v,Math.min(29,r),focus&&!hi?'white':ink),'</g>');
   for(let m of nodes)if(m!==n)assert(Math.hypot(n.x-m.x,n.py-m.py)>2*r+2,name+' overlap');
  }
  body.push(text(cx,394,caption,23,muted,600));
 });
 writeFileSync(new URL('../images/'+name+'.svg',import.meta.url),`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="title">
<title id="title">${description}</title>
<rect width="100%" height="100%" fill="white"/>
<g font-family="Arial, Liberation Sans, sans-serif">
${body.join('\n')}
</g></svg>\n`);
}
const p=panel, n=node, good=n(20,10,30), ll=n(30,n(20,10)), rr=n(10,null,n(20,null,30)), lr=n(30,n(10,null,20)), rl=n(10,null,n(30,20));
fig('shape','The same ordered keys produce a chain of five levels or a tree of three levels.',
 p('Ordinary BST',n(1,null,n(2,null,n(3,null,n(4,null,5)))),[1],[5],'Five comparisons to find 5',false),
 p('AVL tree',n(2,1,n(4,3,5)),[2],[5],'Three comparisons to find 5'));
fig('factors','The left tree is left heavy, the middle tree is balanced, and the right tree is right heavy.',
 p('Taller on the left',n(20,10),[20],[],'BF(20) = 0 − 1 = −1'),p('Equal heights',good,[20],[],'BF(20) = 1 − 1 = 0'),p('Taller on the right',n(20,null,30),[20],[],'BF(20) = 1 − 0 = +1'));
fig('hidden','The root is balanced in both trees. The first has an unbalanced node at 30.',
 p('Before repair',n(40,ll,n(50,null,60)),[30],[40],'BF(40) = −1, but BF(30) = −2',false),
 p('After a right rotation at 30',n(40,good,n(50,null,60)),[20],[40],'Every node now passes the check'));
for(const [id,tree,turn,root] of [['LL',ll,'right',30],['RR',rr,'left',10]]){
 fig(id,id+' case. The middle key 20 becomes the new root.',p('Before rotation',tree,[root],[20],'BF('+root+') = '+(id==='LL'?'−2':'+2'),false),p('Rotate '+turn+' at '+root,good,[root],[20],'20 becomes the subtree root'))
}
for(const [id,tree,mid,a,b,v] of [['LR',lr,ll,'Left at 10','Right at 30',30],['RL',rl,rr,'Right at 30','Left at 10',10]]){
 fig(id,id+' double rotation. '+a+' then '+b+'.',p('Inside case',tree,[v],[20],'The path changes direction',false),p(a,mid,[v],[20],'The path now runs straight',false),p(b,good,[v],[20],'All three factors are zero'));
}
const q=n('Q',n('M','A','N'),'Z'),m=n('M','A',n('Q','N','Z'));
fig('transfer','Rotating Q right promotes M. N moves to the left of Q.',p('Before',q,['Q'],['N'],'N is the right child of M'),p('After rotating right at Q',m,['Q'],['N'],'N is the left child of Q'));
const before=n('Q',n('M','A',n('N',null,'P')),'Z');
fig('letter-trap','After inserting P, one right rotation leaves M unbalanced.',
 p('Insert P',before,['Q'],['P'],'BF(Q) = −2 and BF(M) = +1',false),
 p('Try only a right rotation',n('M','A',n('Q',n('N',null,'P'),'Z')),['M'],['P'],'BF(M) becomes +2',false));
fig('letter-fix','Rotate left at M, then right at Q. The new root is N.',
 p('Start again',before,['Q'],['N'],'N is the inside grandchild',false),
 p('Left at M',n('Q',n('N',n('M','A'),'P'),'Z'),['Q'],['N'],'N moves above M',false),
 p('Right at Q',n('N',n('M','A'),n('Q','P','Z')),['Q'],['N'],'P moves to the left of Q'));
const a=n(2,1,3), b=n(2,1,n(4,3,5)),c=n(4,a,n(5,null,6)),d=n(4,a,n(6,5,7)),e=n(4,a,n(6,5,n(7,null,16))),f=n(4,a,n(6,5,n(15,7,16))),g=n(4,a,n(7,n(6,5),n(15,14,16)));
fig('first-five','Insert 3, 2, 1, 4 and 5, repairing at 3 twice.',p('Insert 3, 2, 1',a,[3],[2],'Right at 3'),p('Insert 4',n(2,1,n(3,null,4)),[],[4],'No rotation'),p('Insert 5',b,[3],[4],'Left at 3'));
fig('six-seven','After 6, rotate left at 2. After 7, rotate left at 5.',p('Insert 6',n(2,1,n(4,3,n(5,null,6))),[2],[6],'BF(2) = +2',false),p('Left at 2',c,[2],[4],'4 becomes the root'),p('Insert 7, then left at 5',d,[5],[6],'6 heads the right subtree'));
fig('predict','15 becomes the left child of 16. The first unbalanced ancestor is 7.',p('After inserting 16',e,[],[16],'The tree is still balanced'),p('After inserting 15',n(4,a,n(6,5,n(7,null,n(16,15)))),[],[15],'Where is the first imbalance?',false));
fig('fifteen','Repair the subtree rooted at 7 by rotating right at 16 and left at 7.',p('Start at 7',n(7,null,n(16,15)),[7],[15],'BF(7) = +2',false),p('Right at 16',n(7,null,n(15,null,16)),[7],[15],'Now rotate left at 7',false),p('Back in the full tree',f,[7],[15],'15 is the right child of 6'));
fig('fourteen','14 goes under 7. On the way up, node 6 is the first unbalanced ancestor.',p('Insert 14',n(4,a,n(6,5,n(15,n(7,null,14),16))),[6],[14],'BF(6) = +2 and BF(15) = −1',false),p('Right at 15, then left at 6',g,[6],[7],'7 now heads the right subtree'));
fig('lookup','A search for 14 compares 4, 7, 15 and 14. A search for 13 visits the same keys and then a null link.',p('Find 14',g,[4,7,15],[14],'Four comparisons'),p('Find 13',g,[4,7,15,14],[],'The left link at 14 is empty'));
const sub=n(6,5,7),del=n(4,a,n(14,sub,n(15,null,16))),del1=n(4,a,n(14,sub,16)),del2=n(4,a,n(16,sub)),end=n(4,a,n(6,5,n(16,7)));
fig('delete15','Independent example. Removing 15 promotes its only child, 16.',p('New starting tree',del,[15],[16],'15 has one child'),p('After removing 15',del1,[14],[16],'BF(14) = −1'));
fig('delete14','The successor 16 replaces 14. Its left child 6 has balance factor zero. A right rotation repairs the tree.',p('Remove 14',del1,[14],[16],'Choose successor 16'),p('After replacement',del2,[16],[6],'BF(16) = −2 and BF(6) = 0',false),p('Right at 16',end,[16],[6],'7 moves to the left of 16'));
fig('quiz','Find the first imbalance after inserting 25.',p('Start',n(50,n(20,10,30),70),[50],[],'Insert 25'),p('Before repair',n(50,n(20,10,n(30,25)),70),[],[25],'Which node needs repair?',false));
fig('solution','Left at 20 and right at 50 promote 30. Key 25 becomes the right child of 20.',p('Left at 20',n(50,n(30,n(20,10,25)),70),[50],[30],'25 moves to the right of 20',false),p('Right at 50',n(30,n(20,10,25),n(50,null,70)),[50],[30],'30 becomes the root'));
