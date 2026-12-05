#!/bin/bash
# macOS: 더블클릭으로 실행
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js가 필요합니다. https://nodejs.org 에서 LTS 버전 설치 후 다시 실행하세요."
  open https://nodejs.org
  read -r
  exit 1
fi
[ -d node_modules ] || npm install
node manager/server.mjs
