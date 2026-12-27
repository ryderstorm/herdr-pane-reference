import assert from 'node:assert/strict';
import {boxes, move, format} from './mods/pane-reference/picker.js';
const leaf=id=>({id,type:'block',content:{terminal:'t'+id}});
const col=(a,b)=>({type:'column',children:[leaf(a),leaf(b)]});
const grid=boxes({type:'row',children:[col('a','b'),col('c','d')]});
for(const [from,key,to] of [['b','right','d'],['d','up','c'],['c','left','a'],['a','down','b'],['b','left','b']]) assert.equal(move(grid,from,key),to);
const uneven=boxes({type:'row',children:[{...leaf('a'),size:{weight:.7}},{...col('b','c'),size:{weight:.3}}]});
assert.equal(uneven[0].w,.7);assert.equal(move(uneven,'c','left'),'a');
assert.equal(format('{pane} ({terminal})',grid[3]),'d (td)');
console.log('navigation, edge, split weights and template passed');
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as lib from './mods/pane-reference/picker.js';
const source=readFileSync(new URL('./mods/pane-reference/main.js',import.meta.url),'utf8').replace(/^import .*$/gm,'').replace('export default class','return class');
const root={type:'row',children:[leaf('a'),leaf('b')]};
async function fixture(extra=false){
  let closed=0,task;
  const live=boxes(root).map(b=>({...b,tab:'tab'}));
  if(extra) live.push({tab:'tab',pane:'c',terminal:'tc'});
  const env={...lib,View:class{},template:'{pane}',checking:()=>false,home:()=>'',focused:()=>({...live[0],space:'s'}),panes:()=>live,
    readTextFile:async()=>JSON.stringify({'herdr-app':{value:{spaces:[{id:'s',tabs:[{id:'tab',root}]}]}}}),
    exec:async()=>({code:1}),props:()=>({}),closeOverlay:()=>closed++};
  const Mod=new Function(...Object.keys(env),source)(...Object.values(env));
  const mod=new Mod(),cx={focus_handle:()=>({focus(){}}),notify(){},spawn(fn){task=fn(cx);}};
  mod.init(null,cx);await task;
  return {mod,closed:()=>closed,key(key){mod.act({key,modifiers:{}},cx);return task;}};
}
test('missing live pane invalidates saved map',async()=>assert.equal((await fixture(true)).mod.items.length,0));
test('navigation restores ID after clipboard error',async()=>{
  const f=await fixture();await f.key('enter');assert.match(f.mod.message,/failed/);
  await f.key('right');assert.equal(f.mod.selected,'b');assert.equal(f.mod.message,'');
});
test('escape dismisses even during clipboard work',async()=>{
  const f=await fixture();f.key('enter');f.key('escape');assert.equal(f.closed(),1);
});
test('adjacent pane wins over closer center beyond a thin split',()=>{
 const items=boxes({type:'row',children:[leaf('a'),{...col('b','c'),size:{weight:.002}},leaf('d')]});
 assert.equal(move(items,'a','right'),'b');
});
