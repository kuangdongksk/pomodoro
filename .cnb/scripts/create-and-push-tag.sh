#!/bin/bash
# ============================================
# 创建并推送 Git Tag
# ============================================

set -e

TAG=$(echo "${TAG_NAME}" | tr -d ' ')
echo "Creating tag: $TAG"

# 配置 git 用户信息
git config user.name "CNB Bot"
git config user.email "cnb@cnb.cool"

# 创建带注释的 tag
git tag -a "$TAG" -m "Release $TAG"

# 推送 tag 到远程
git push origin "$TAG"

echo "Tag $TAG pushed successfully"
