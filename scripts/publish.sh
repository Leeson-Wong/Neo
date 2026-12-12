#!/bin/bash
# neo 发布脚本
# 用法: bash scripts/publish.sh [patch|minor|major]
#
# 发布的是 neo/ 这个 HAR 模块（ohpm publish 要在 neo/ 里跑），
# 所以升的是 neo/oh-package.json5，不是仓库根目录那个示例工程的清单。

set -e

VERSION_TYPE=${1:-patch}
MANIFEST="neo/oh-package.json5"
CHANGELOG="neo/CHANGELOG.md"

echo "=== neo publish script ==="

# 1. 读取当前版本
CURRENT_VERSION=$(grep '"version"' "$MANIFEST" | sed 's/.*: "\(.*\)".*/\1/')
echo "Current version: $CURRENT_VERSION"

# 2. 版本号升级
IFS='.' read -r MAJOR MINOR PATCH <<< "$CURRENT_VERSION"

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
  sed -i '' "s/\"version\": \"$CURRENT_VERSION\"/\"version\": \"$NEW_VERSION\"/" "$MANIFEST"
else
  sed -i "s/\"version\": \"$CURRENT_VERSION\"/\"version\": \"$NEW_VERSION\"/" "$MANIFEST"
fi

# 4. 更新 CHANGELOG：新版本放在标题下面、旧条目上面
{
  read -r title < "$CHANGELOG"
  echo "$title"
  echo ""
  echo "## $NEW_VERSION"
  echo ""
  echo "- Version bump to $NEW_VERSION"
  echo ""
  tail -n +2 "$CHANGELOG"
} > "$CHANGELOG.tmp"
mv "$CHANGELOG.tmp" "$CHANGELOG"

# 5. Git commit + tag
git add "$MANIFEST" "$CHANGELOG"
git commit -m "chore: release v$NEW_VERSION"
git tag "v$NEW_VERSION"

echo ""
echo "=== Release v$NEW_VERSION prepared ==="
echo "To publish:"
echo "  1. git push origin main --tags"
echo "  2. cd neo && ohpm publish"
echo ""
echo "To rollback:"
echo "  git tag -d v$NEW_VERSION"
echo "  git reset --soft HEAD~1"
