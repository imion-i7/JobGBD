# APPN is the version people see. APPV is a hidden count that must go up by one every time.
# Packs a finished JobGBD page for GitHub. Usage: python3 release.py page.html folder "note" "note"
import sys,re,json,gzip,hashlib,base64
p,out,notes=sys.argv[1],sys.argv[2],sys.argv[3:]
h=open(p,'rb').read(); v=int(re.search(rb'APPV=(\d+)',h).group(1))
n=re.search(rb"APPN='([^']+)'",h).group(1).decode()
m={'app':'JobGBD','v':v,'name':n,'size':len(h),'sha256':hashlib.sha256(h).hexdigest(),'notes':notes}
z=gzip.compress(json.dumps(m).encode()+b'\n'+h,9,mtime=0)
open(out+'/version.json','w').write(json.dumps(m,indent=1)); open(out+'/jobgbd-update.gz','wb').write(z); open(out+'/jobgbd-update.txt','w').write(base64.b64encode(z).decode()); open(out+'/index.html','wb').write(h); print(n,'build',v,len(z))
