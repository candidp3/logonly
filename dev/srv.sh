#!/bin/bash
# 두 저장소를 로컬 서버로 띄움: 8771=logonly, 8772=routine-check (같은 상위 폴더에 클론되어 있다고 가정)
R=$(cd "$(dirname "$0")/../.." && pwd)
(cd "$R/logonly" && python3 -m http.server 8771 >/dev/null 2>&1 &)
(cd "$R/routine-check" && python3 -m http.server 8772 >/dev/null 2>&1 &)
sleep 1
