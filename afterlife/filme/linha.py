# montagem: (cena, primeiro quadro, último, transição de entrada em quadros)
CENAS=[('velas',1,112,0),('abre',1,80,4),('pg_bruxa',3,34,0),('bruxa',1,44,6),('pg_vampiro',4,30,0),('vampira',1,46,6),('pg_lobo',4,30,0),('lobo',1,42,6),('rugido',1,30,0),('pg_dupla',4,30,0),('dupla',1,60,6),(None,1,10,0),('titulo',1,150,0)]
def linha():
    t=0;r=[]
    for c,a,b,x in CENAS:t-=x;r.append((c,a,b,x,t));t+=b-a+1
    return r,t
if __name__=='__main__':
    r,t=linha();[print(q,round(q[4]/24,2)) for q in r];print(t,t/24)
