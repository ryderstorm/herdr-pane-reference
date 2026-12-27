import {View,div} from 'gpui-kit';
import {v_flex,h_flex} from 'gpui-base';
import {checking,focused,panes,home,readTextFile,theme,exec,notify,closeOverlay,props} from 'herdr';
import {boxes,move,format} from './picker.js';
import {template} from './config.js';

// Text is a positional argument, never shell source. Detach clipboard owner descriptors.
const copy=`if [ -n "$WAYLAND_DISPLAY" ]; then
  printf %s "$1" | wl-copy --type text/plain >/dev/null 2>&1
else
  printf %s "$1" | xclip -selection clipboard -in >/dev/null 2>&1
fi`;
export default class Picker extends View {
  init(_,cx) {
    this.handle=cx.focus_handle(); this.handle.focus();
    this.items=[]; this.queue=[]; this.message='Loading layout…';
    if(checking()) return;
    this.origin=focused(); this.selected=this.origin?.pane;
    cx.spawn(async cx=>{
      try {
        const doc=JSON.parse(await readTextFile(home()+'/.local/state/herdr-core/default/docs.json'));
        if(this.dismissed) return;
        const f=this.origin;
        const tab=doc['herdr-app'].value.spaces.find(s=>s.id===f.space).tabs.find(t=>t.id===f.tab);
        const live=panes().filter(b=>b.tab===f.tab);
        const zoom=live.find(b=>b.zoomed);
        const list=zoom?[{...zoom,x:0,y:0,w:1,h:1}]:boxes(tab.root);
        const items=list.filter(b=>b.terminal && live.some(l=>l.pane===b.pane && l.terminal===b.terminal));
        if(!zoom && live.some(l=>l.terminal && !items.some(b=>b.pane===l.pane && b.terminal===l.terminal))) throw Error();
        if(!items.some(b=>b.pane===this.selected)||items.length!==list.filter(b=>b.terminal).length) throw Error();
        this.items=items; this.message='';
        for(const e of this.queue) this.act(e,cx);
      } catch {this.message='Local layout unavailable or changed. Esc to close.';}
      cx.notify();
    });
  }
  act(e,cx) {
    const key=e.key.toLowerCase();
    if(this.dismissed) return;
    if(key==='escape'){this.dismissed=true;return closeOverlay(props().overlay);}
    if(this.busy) return;
    if(!this.items.length){if(this.queue.length<32)this.queue.push(e);return;}
    const dir=({i:'up',j:'left',k:'down',l:'right'})[key]||key;
    if(['up','down','left','right'].includes(dir)) {
      this.message='';
      this.selected=move(this.items,this.selected,dir);cx.notify();return;
    }
    if(!['enter','return'].includes(key)||e.is_held) return;
    const b=this.items.find(n=>n.pane===this.selected), f=focused();
    const live=panes().filter(n=>n.tab===this.origin.tab);
    if(f?.pane!==this.origin.pane || f.tab!==this.origin.tab || f.shown ||
       !live.some(n=>n.pane===b.pane && n.terminal===b.terminal) || live.some(n=>n.zoomed && n.pane!==b.pane)) {
      this.message='Pane changed. Esc to close and try again.';cx.notify();return;
    }
    const raw=e.modifiers.shift, text=raw?b.pane:format(template,b);
    this.busy=true;
    cx.spawn(async cx=>{
      try {
        const result=await exec('/bin/sh',['-c',copy,'pane-reference',text],{timeout:3000});
        if(result.code!==0) throw Error();
      } catch {
        if(this.dismissed) return;
        this.busy=false;this.message='Copy failed. Check wl-copy or xclip. Esc to cancel.';cx.notify();return;
      }
      if(this.dismissed) return;
      notify({level:'success',title:raw?'Pane ID copied':'Pane reference copied',body:b.terminal,timeout:1600});
      closeOverlay(props().overlay);
    });
  }
  render() {
    const t=theme(), selected=this.items.find(b=>b.pane===this.selected);
    let map=div().relative().w(540).h(154).flex_none();
    for(const b of this.items){
      const active=b===selected;
      map=map.child(h_flex().absolute().left(b.x*540+2).top(b.y*154+2)
        .w(Math.max(1,b.w*540-4)).h(Math.max(1,b.h*154-4)).overflow_hidden()
        .rounded(7).border(active?2:1).border_color(active?t.accent:t.border)
        .bg(active?t.hover:t.background).items_center().justify_center()
        .text_color(active?t.accent:t.muted).child((active?'✓  ':'')+b.terminal));
    }
    return v_flex().id('pane-reference').track_focus(this.handle)
      .on_key_down((e,cx)=>{cx.stop_propagation();this.act(e,cx);})
      .size_full().rounded(12).p(16).gap(9).bg(t.popover).text_color(t.foreground).text_size(14)
      .child(div().font_semibold().text_size(17).child('Copy pane reference'))
      .child(map).child(div().text_color(t.accent).child(this.message||selected?.pane||''))
      .child(div().text_size(13).child('← ↑ ↓ →  or  I J K L     ·     Enter  Copy     ·     Shift+Enter  ID only     ·     Esc  Cancel'));
  }
}
