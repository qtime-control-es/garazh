"""Минимальный кодировщик EXT_meshopt_compression (v0): вершины — ATTRIBUTES, индексы — INDICES."""
import numpy as np
def vertices(a):                      # a: uint8 [n, stride], stride кратен 4
  n,st=a.shape;bs=min((8192//st)&~15,256);out=bytearray([0xA0]);last=a[0].copy()
  for s in range(0,n,bs):
    b=a[s:s+bs];m=len(b);d=(b.astype(np.int16)-np.vstack([last,b[:-1]]).astype(np.int16)).astype(np.int8)
    z=((d.astype(np.int16)<<1)^(d.astype(np.int16)>>7)).astype(np.uint8);last=b[-1].copy();G=(m+15)//16
    for c in range(st):
      col=np.zeros(G*16,np.uint8);col[:m]=z[:,c];hdr=bytearray((G+3)//4);body=bytearray()
      for g in range(G):
        v=col[g*16:g*16+16].tolist();best=(16,3,None)
        if not any(v):best=(0,0,b'')
        else:
          for mode,bits in ((1,2),(2,4)):
            mx=(1<<bits)-1;esc=[x for x in v if x>=mx];sz=2*bits+len(esc)
            if sz<best[0]:
              o=bytearray()
              for i in range(0,16,8//bits):
                y=0
                for x in v[i:i+8//bits]:y=(y<<bits)|min(x,mx)
                o.append(y)
              best=(sz,mode,bytes(o)+bytes(esc))
        hdr[g//4]|=best[1]<<((g%4)*2);body+=bytes(v) if best[1]==3 else best[2]
      out+=hdr+body
  out+=bytes(max(0,32-st))+a[0].tobytes()
  return bytes(out)
def indices(ix):
  out=bytearray([0xD1]);last=[0,0];cur=0
  for i in ix.tolist():
    if abs(i-last[cur])>=30 and abs(i-last[cur^1])<abs(i-last[cur]):cur^=1
    d=i-last[cur];v=(((d<<1)^(d>>31))&0xffffffff)<<1|cur;last[cur]=i
    while v>127:out.append(v&127|128);v>>=7
    out.append(v)
  return bytes(out)+bytes(4)
