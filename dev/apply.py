import sys
f,js,css=sys.argv[1],sys.argv[2],sys.argv[3] if len(sys.argv)>3 else None
s=open(f,encoding='utf8').read()
if js!='-':
    j=open(js,encoding='utf8').read()
    i=s.rfind('</script>'); s=s[:i]+j+'\n'+s[i:]
if css:
    c=open(css,encoding='utf8').read()
    i=s.rfind('</style>'); s=s[:i]+c+'\n'+s[i:]
open(f,'w',encoding='utf8').write(s)
