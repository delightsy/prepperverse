import json,gzip,sys,subprocess,os
P=json.load(gzip.open('object-paths.json.gz'));B='https://huggingface.co/datasets/allenai/objaverse/resolve/main/'
ids=sys.argv[1:];full=[]
for i in ids:
    m=[k for k in P if k.startswith(i)]; assert m,i; full.append(m[0])
ps=[subprocess.Popen(['curl','-sL','-m','200','--retry','2',B+P[u],'-o',f'obj/{u[:8]}.glb']) for u in full if not os.path.exists(f'obj/{u[:8]}.glb')]
[p.wait() for p in ps]
