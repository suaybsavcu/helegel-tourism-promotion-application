#!/usr/bin/env bash
# Helegel - Otomatik GitHub Push Yardımcısı

set -e

REPO_INPUT="$1"
TOKEN_INPUT="$2"

if [ -z "$REPO_INPUT" ]; then
  echo "=========================================================="
  echo "  Helegel GitHub Push Yardımcısı"
  echo "=========================================================="
  echo "Kullanım:"
  echo "  ./push_to_github.sh <repo_url_veya_kullanici/repo> [github_token]"
  echo ""
  echo "Örnek:"
  echo "  ./push_to_github.sh https://github.com/savcu21385/helegel-diyarbakir-rehberi.git ghp_xxxxx"
  echo "=========================================================="
  exit 1
fi

# URL düzenleme
if [[ "$REPO_INPUT" =~ ^https://github.com/([^/]+)/([^/]+)(\.git)?$ ]]; then
  USER="${BASH_REMATCH[1]}"
  REPO="${BASH_REMATCH[2]%.git}"
elif [[ "$REPO_INPUT" =~ ^([^/]+)/([^/]+)$ ]]; then
  USER="${BASH_REMATCH[1]}"
  REPO="${BASH_REMATCH[2]}"
else
  USER=""
  REPO=""
fi

if [ -n "$TOKEN_INPUT" ] && [ -n "$USER" ] && [ -n "$REPO" ]; then
  TARGET_URL="https://${USER}:${TOKEN_INPUT}@github.com/${USER}/${REPO}.git"
else
  TARGET_URL="$REPO_INPUT"
fi

git config --global --add safe.directory /app/applet || true
git remote remove origin 2>/dev/null || true
git remote add origin "$TARGET_URL"

echo "GitHub'a gönderiliyor: branch 'main'..."
git push -u origin main --force

echo ""
echo "Tebrikler! Proje başarıyla GitHub'a yüklendi!"
