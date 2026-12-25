import re,json,subprocess,sys
t=subprocess.check_output(['pdftotext',sys.argv[1],'-']).decode()
t=re.sub(r'[\u200e\u200f\u202a-\u202e\x0c]','',t)
t=re.sub(r'ا([اأإآ])ل',r'ال\1',t)
t=re.sub(r'\(\s*،?\s*\)1',' (1)،',t)
m=list(re.finditer(r'\n(\d{1,2})\n\s*(20\d{7})\n',t));out=[]
for i,x in enumerate(m):
    b=t[x.end():m[i+1].start() if i+1<len(m) else len(t)].strip()
    name,rest=b.split('\n\n',1)
    rest=re.split(r'\n\s*(?:Page|قائمة الطلبة|#|\d of \d)',rest)[0]
    out.append({'id':x[2],'name':' '.join(name.split()),'courses':[c.strip() for c in ' '.join(rest.split()).split('،') if c.strip()]})
json.dump(out,open('src/roster.local.json','w'),ensure_ascii=False,indent=1)
print(len(out),[s for s in out if s['id'] in('202510385','202220373','202410759')])
