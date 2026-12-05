#!/usr/bin/env bash
# 검수센터를 이 컴퓨터에서 열기: 저장소 맨 위 폴더를 전용 주소(8790)로 띄움
# 다른 주소와 저장소가 분리돼서 개인 데이터와 섞이지 않아요.
cd "$(dirname "$0")/../.." || exit 1
echo "검수센터: http://localhost:8790/dev/review/"
python3 -m http.server 8790
