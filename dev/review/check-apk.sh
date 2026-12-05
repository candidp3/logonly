#!/usr/bin/env bash
# 출시용 앱 폴더에 검수센터 파일·코드가 섞이지 않았는지 확인 (하나라도 있으면 빌드 실패)
# 사용: bash dev/review/check-apk.sh <앱 웹 폴더> [<앱 웹 폴더> ...]
set -u
bad=0
for d in "$@"; do
  [ -d "$d" ] || { echo "폴더 없음(건너뜀): $d"; continue; }
  hits=$(find "$d" \( -path '*/dev/*' -o -iname '*review*' -o -name 'seed.json' -o -name 'check-apk.sh' \) -print)
  if [ -n "$hits" ]; then echo "검수 전용 파일이 들어 있어요 ($d):"; echo "$hits"; bad=1; fi
  code=$(grep -rlE '__rvLs|__rvMap|lgReview_v1|LOGONLY 검수센터' "$d" 2>/dev/null)
  if [ -n "$code" ]; then echo "검수 전용 코드가 들어 있어요 ($d):"; echo "$code"; bad=1; fi
done
[ $bad -eq 0 ] && echo "확인 완료: 검수 전용 파일·코드 없음"
exit $bad
