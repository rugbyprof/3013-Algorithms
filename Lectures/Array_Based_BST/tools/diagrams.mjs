// Run "node tools/diagrams.mjs" to regenerate the BST diagrams.
// The Markdown refers to these names. Change the accompanying examples if you change the keys.
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const maroon='#79032b', ink='#182637',gray='#455968',edge='#92a6b4',paper='#ffffff',mist='#e6edf2',gold='#ffc039';
const positions={1:[296,49],2:[145,140],3:[447,140],4:[70,231],5:[220,231],6:[372,231],7:[522,231],9:[126,322]};
const t=(x,y,str,size,color=ink,bold=true)=>`<text x="${x}" y="${y+size*.35}" text-anchor="middle" font-weight="${bold?700:400}" font-size="${size}" fill="${color}">${str}</text>`;
const box=(x,y,w,h,color)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"/>`;
const line=(x,y,a,b,color,w=4)=>`<path fill="none" stroke="${color}" stroke-width="${w}" d="M${x} ${y} L${a} ${b}"/>`;
function save(name,w,h,title,body){
 const content=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="title">
<title id="title">${title}</title>
<g font-family="Arial, Liberation Sans, sans-serif">
${box(0,0,w,h,paper)}
${body.join('\n')}
</g></svg>\n`;
 writeFileSync(new URL('../images/'+name+'.svg',import.meta.url),content);
}
function table(values,path=[],active=0){
 const a=[box(0,0,1168,126,'#acbdca'),box(1,1,112,71,ink),box(1,73,112,52,ink),t(57,36,'Value',25,paper),t(57,99,'Index',23,paper)];
 for(let i=0;i<12;i++){
  let x=114+i*87.75,b=i&&i===active,p=path.includes(i);
  a.push(box(x,1,86.75,71,!i?'#dbe3e9':b?gold:p?maroon:paper),box(x,73,86.75,52,!i?'#dbe3e9':b?'#ffedbd':p?'#f6e2e8':'#f1f5f7'),
   t(x+43,36,i?values[i]??'':'X',32,!i?gray:p&&!b?paper:ink),t(x+43,99,i,24,b?ink:p?maroon:gray,Boolean(b||p)));
 }
 return a;
}
function tree(name,values,path=[],active=0,coords=positions,h=370){
 const nodes=[],links=[];
 for(const [index,key] of Object.entries(values)){
  let i=+index,[x,y]=coords[i],a=active===i,p=path.includes(i);
  if(i>1){let parent=i>>1;links.push(line(...coords[parent],x,y,p&&path.includes(parent)?maroon:edge,p?5:4))}
  nodes.push(`<circle cx="${x}" cy="${y}" r="36" fill="${a?gold:p?maroon:mist}"/>`,t(x,y,key,31,p&&!a?paper:ink));
 }
 save(name,592,h,'Tree with positions '+describe(values),[...links,...nodes]);
}
function describe(values){return Object.entries(values).map(([i,key])=>'index '+i+' holds '+key).join(', ')||'all keys absent'}
function find(values,key){
 const path=[];let i=1;
 while(values[i]!==undefined){
  assert.notEqual(values[i],key);path.push(i);i=2*i+(key>values[i]?1:0);
 }
 return [...path,i];
}
function snapshot(id,values,path=[],active=0){
 save('binary_tree_array_'+id,1168,126,'Reserved slot 0, '+describe(values),table(values,path,active));
 if(id!=='00')tree('tree_'+id,values,path,active);
}
const keys=[13,7,3,17,5,11,23],values={};
snapshot('00',values);
for(const [k,key] of keys.entries()){
 let path=find(values,key),i=path.at(-1);
 assert.equal(i,[1,2,4,3,9,5,7][k]);values[i]=key;
 snapshot('0'+(k+1),values,path,i);
 if(k===3) snapshot('predict',values);
}
snapshot('03a',{1:13,2:7,3:17},[1,3],3);
snapshot('04a',{1:13,2:7,3:17,4:3},[1,2,4],4);
snapshot('08',values);
assert.deepEqual(find(values,19),[1,3,7,14]);
snapshot('limit',values,[1,3,7]);
const levels={1:[296,53],2:[149,181],3:[443,181],4:[74,309],5:[224,309],6:[368,309],7:[518,309]};
tree('index_tree',{1:1,2:2,3:3,4:4,5:5,6:6,7:7},[1,3,7],0,levels);
tree('max_heap',{1:23,2:13,3:17,4:3,5:11,6:5,7:7},[],0,levels);
// Show the index relationships from the original traversal diagram.
const cx=i=>157+i*87.75;
const arrow=(i,j,y,k,label,color,offset=0)=>{
 const a=cx(i)+offset,b=cx(j),dir=y<200?1:-1;
 return [`<path d="M${a} ${y} V${k} H${b} V${y-dir*8}" fill="none" stroke="${color}" stroke-width="4"/>`,
 `<path d="M${b-9} ${y-16*dir} l9 ${16*dir} l9 ${-16*dir}Z" fill="${color}"/>`,
 t((a+b)/2,k-dir*25,label,25,color)];
};
save('binary_tree_array_traversing',1168,422,'The parent of index 7 is 3. The children of index 5 are 10 and 11.',[
 '<g transform="translate(0,120)">',...table({}),'</g>',
 ...arrow(7,3,120,60,'Parent of 7',maroon),
 ...arrow(5,10,246,292,'Left child of 5','#195f70',10),
 ...arrow(5,11,246,365,'Right child of 5','#905000',-10)
]);
