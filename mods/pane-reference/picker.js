// Normalize the Desktop split tree into a unit rectangle, not a flat list.
export function boxes(node,x=0,y=0,w=1,h=1) {
  if(node.type==='block') return [{pane:node.id,terminal:node.content.terminal,x,y,w,h}];
  if(!['row','column'].includes(node.type)) throw Error('Unsupported layout');
  const weights=node.children.map(c=>c.size?.weight ?? 1);
  const total=weights.reduce((a,b)=>a+b,0);
  let start=0;
  return node.children.flatMap((c,i)=>{
    const span=weights[i]/total;
    const result=node.type==='row' ? boxes(c,x+w*start,y,w*span,h) : boxes(c,x,y+h*start,w,h*span);
    start+=span;
    return result;
  });
}
export function move(items,id,key) {
  const a=items.find(b=>b.pane===id);
  const [u,v,w,h]=['left','right'].includes(key)?['x','y','w','h']:['y','x','h','w'];
  let nearest=Infinity, best=Infinity, target=id;
  for(const b of items) {
    const gap=['right','down'].includes(key)?b[u]-a[u]-a[w]:a[u]-b[u]-b[w];
    const overlap=Math.min(a[v]+a[h],b[v]+b[h])-Math.max(a[v],b[v]);
    if(gap < -1e-7 || overlap<1e-7) continue;
    const score=Math.abs(a[v]+a[h]/2-b[v]-b[h]/2);
    if(gap<nearest-1e-7 || (Math.abs(gap-nearest)<=1e-7 && score<best)){
      nearest=gap;best=score;target=b.pane;
    }
  }
  return target;
}
export function format(pattern,b) {
  return pattern.replaceAll('{pane}',b.pane).replaceAll('{terminal}',b.terminal);
}
