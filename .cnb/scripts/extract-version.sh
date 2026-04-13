#!/bin/bash
# ============================================
# 从 package.json 提取版本号
# ============================================

VERSION=$(node -p "require('./package.json').version")
echo "Extracted version: $VERSION"
echo "TAG_NAME=v$VERSION" >> $CNB_ENV_EXPORT
