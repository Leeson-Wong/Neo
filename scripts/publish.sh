#!/bin/bash
# ark-layer 发布脚本
# 用法: ./scripts/publish.sh [patch|minor|major]

set -e

VERSION_TYPE=${1:-patch}

echo "=== ark-layer publish script ==="

# 1. 读取当前版本
CURRENT_VERSION=$(grep '"version"' oh-package.json5 | sed 's/.*: "\(.*\)".*/\1/')
echo "Current version: $CURRENT_VERSION"

# 2. 版本号升级
if [[ "$OSTYPE" == "darwin"* ]]; then
  IFS='.' read -r MAJOR MINOR PATCH <<< "$CURRENT_VERSION"
else
  IFS='.' read -r MAJOR MINOR PATCH <<< "$CURRENT_VERSION"
fi

case $VERSION_TYPE in
  patch) PATCH=$((PATCH + 1)) ;;
  minor) MINOR=$((MINOR + 1)); PATCH=0 ;;
  major) MAJOR=$((MAJOR + 1)); MINOR=0; PATCH=0 ;;
  *) echo "Usage: $0 [patch|minor|major]"; exit 1 ;;
esac

NEW_VERSION="$MAJOR.$MINOR.$PATCH"
echo "New version: $NEW_VERSION"

# 3. 更新 oh-package.json5
if [[ "$OSTYPE" == "darwin"* ]]; then
  sed -i '' "s/\"version\": \"$CURRENT_VERSION\"/\"version\": \"$NEW_VERSION\"/" oh-package.json5
else
  sed -i "s/\"version\": \"$CURRENT_VERSION\"/\"version\": \"$NEW_VERSION\"/" oh-package.json5
fi

# 4. 更新 CHANGELOG
echo "## [$NEW_VERSION] — $(date +%Y-%m-%d)" >> CHANGELOG.md.tmp
echo "" >> CHANGELOG.md.tmp
echo "### Changed" >> CHANGELOG.md.tmp
echo "- Version bump to $NEW_VERSION" >> CHANGELOG.md.tmp
echo "" >> CHANGELOG.md.tmp
cat CHANGELOG.md >> CHANGELOG.md.tmp
mv CHANGELOG.md.tmp CHANGELOG.md

# 5. Git commit + tag
git add oh-package.json5 CHANGELOG.md
git commit -m "chore: release v$NEW_VERSION"
git tag "v$NEW_VERSION"

echo ""
echo "=== Release v$NEW_VERSION prepared ==="
echo "To publish:"
echo "  1. git push origin main --tags"
echo "  2. ohpm publish"
echo ""
echo "To rollback:"
echo "  git tag -d v$NEW_VERSION"
echo "  git reset --soft HEAD~1"
