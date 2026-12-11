import re,json,sys
rig=sys.argv[1]; who=int(sys.argv[2]) if len(sys.argv)>2 else 0
src=open('/home/user/GD/darkroom/game/src/ui/rigs.ts').read()
i=src.index(f'\n "{rig}": {{'); j=src.find('\n },\n "',i+5); blk=src[i:j if j>0 else len(src)]
whos=json.loads('['+blk[blk.index('"who": [')+8:blk.index('\n  ],')]+']'); h=whos[who]
cssname=re.search(r'"rig": "([^"]+)"',blk).group(1)
css=open('/home/user/GD/darkroom/game/src/ui/rigs.css').read()
piv={m.group(1):(float(m.group(2)),float(m.group(3))) for m in re.finditer(r'\.'+cssname+r' \.g-([\w-]+)\{transform-origin:([\d.-]+)px ([\d.-]+)px',css)}
stack=[];out=[];kids={}
for m in re.finditer(r'<div\b[^>]*>|</div>|<img\b[^>]*>',h):
    t=m.group(0)
    if t.startswith('</div'): stack.pop(); continue
    if t.startswith('<div'):
        g=re.search(r'class="g g-([\w-]+)',t); 
        if g:
            par=[s for s in stack if s]; 
            if par: kids.setdefault(par[-1],[]).append(g.group(1))
        stack.append(g.group(1) if g else None)
        c=re.search(r'class="(pc [^"]+)"',t)
        if c and 'background' in t:
            st=dict(re.findall(r'(left|top|width|height): ([\d.-]+)px',t)); out.append((c.group(1).split()[1],[s for s in stack if s][-2] if len([s for s in stack if s])>1 else None,st))
        continue
    c=re.search(r'class="(pc [^"]+)"',t)
    if c:
        st=dict(re.findall(r'(left|top|width|height): ([\d.-]+)px',t)); out.append((c.group(1).split()[1],[s for s in stack if s][-1],st))
for n,g,st in out:
    print(n, 'group',g, 'pivot',piv.get(g), 'kids',[(k,piv.get(k)) for k in kids.get(g,[])], 'rect',[st.get(k) for k in ('left','top','width','height')])
