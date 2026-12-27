import random,itertools,sys
A="0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_";N=8;T=64
L=lambda j:open(j+'.js').read().split('`')[1].split()
def queen(s):
    g=s[:64];ach=[]
    for p in itertools.permutations(range(N)):
        if all(abs(p[i]-p[i+1])>1 for i in range(7)) and len({g[i*N+p[i]] for i in range(N)})==N:ach.append(p)
    return ach==[tuple(int(c) for c in s[64:])]
PERMS=[p for p in itertools.permutations(range(N)) if all(abs(p[i]-p[i+1])>1 for i in range(7))]
def queen(s):
    return [p for p in PERMS if len({s[i*N+p[i]] for i in range(N)})==N]==[tuple(int(c) for c in s[64:])]
def ladr(s):
    ps=[(A.index(q[0]),A.index(q[1]),A.index(q[2]),int(q[4])) for q in (s[i:i+5] for i in range(0,len(s),5))]
    cl={c:(f%4,None if f>3 else (b//N-a//N+1)*(b%N-a%N+1)) for a,b,c,f in ps};sols=[]
    def rec(cheio,feitos):
        if len(sols)>1:return
        k=next((i for i in range(T) if not cheio>>i&1),None)
        if k is None:sols.append(feitos);return
        y,x=divmod(k,N)
        for h in range(1,N-y+1):
            for w in range(1,N-x+1):
                if h*w<2:continue
                cs=[(y+j)*N+x+i for j in range(h) for i in range(w)]
                if any(cheio>>c&1 for c in cs):break
                d=[c for c in cs if c in cl]
                if len(d)>1:break
                if not d:continue
                f,n=cl[d[0]]
                if (n is None or n==h*w) and (not f or f==(1 if h==w else 2 if h>w else 3)):rec(cheio|sum(1<<c for c in cs),feitos+((k,cs[-1]),))
    rec(0,());return len(sols)==1 and set(sols[0])=={(a,b) for a,b,_,_ in ps}
def ling(s,lim=3000000):
    s,w=s.split('.');p=[A.index(s[0])]
    for c in s[1:64]:p.append(p[-1]+[1,N,-1,-N][int(c)])
    assert sorted(p)==list(range(64));m=[0]+[A.index(c) for c in s[64:]]+[63];assert m==sorted(m);num={p[i]:k for k,i in enumerate(m)};ult=len(m)-1
    par={(A.index(w[i]),A.index(w[i])+(1 if w[i+1]=='0' else N)) for i in range(0,len(w),2)}
    assert not any((min(a,b),max(a,b)) in par for a,b in zip(p,p[1:]))
    nb={i:[j for j in ([i-1] if i%N else [])+([i+1] if i%N<7 else [])+[i-N,i+N] if 0<=j<T and (min(i,j),max(i,j)) not in par] for i in range(T)}
    n=[0];ach=[]
    def rec(h,k,v,cam):
        n[0]+=1
        if len(ach)>1 or n[0]>lim:return
        if len(cam)==T:ach.append(cam[:]);return
        livre=[i for i in range(T) if i not in v];pil=[j for j in nb[h] if j not in v][:1];vis=set(pil)
        while pil:
            for j in nb[pil.pop()]:
                if j not in v and j not in vis:vis.add(j);pil.append(j)
        if len(vis)!=len(livre):return
        for i in livre:
            if i!=p[63] and sum(j not in v or j==h for j in nb[i])<2:return
        for j in nb[h]:
            if j in v or (j in num and num[j]!=k+1) or (num.get(j)==ult and len(cam)<63):continue
            v.add(j);cam.append(j);rec(j,num.get(j,k),v,cam);cam.pop();v.discard(j)
    rec(p[0],0,{p[0]},[p[0]]);return ach==[p] if n[0]<=lim else None
r=random.Random(1)
for j,f,q in(('queeeeen',queen,730),('ladrilho',ladr,730),('linguica',ling,730)):
    l=L(j);assert len(l)==730==len(set(l));a=[f(s) for s in (l if q==730 else r.sample(l,q))];print(j,len(a),'conferidos; unicas:',a.count(True),'erradas:',a.count(False),'sem resposta:',a.count(None),flush=True)
