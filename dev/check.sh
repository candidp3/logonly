#!/bin/bash
# extract inline scripts and node --check each
f=$1; d=$(mktemp -d)
python3 - "$f" "$d" <<'P'
import re,sys
s=open(sys.argv[1],encoding='utf8').read()
for n,m in enumerate(re.finditer(r'<script(?![^>]*src)[^>]*>([\s\S]*?)</script>',s)):
    open(f"{sys.argv[2]}/s{n}.js",'w').write(m.group(1))
P
ok=1; for x in $d/*.js; do node --check $x 2>&1 | head -5 || ok=0; done; echo "checked $f"
