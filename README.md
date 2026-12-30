# 星语塔罗 · Tarot

简约安静的中文在线塔罗抽牌网站（暗夜墨蓝 + 暖金极简风），基于 `React + Vite + TypeScript + Tailwind CSS` 构建，可免费部署到 GitHub Pages（`https://yingsun.github.io/tarot/`）。

## 当前功能

- **典型问题模板**：覆盖感情关系、事业学业、决策选择、自我成长、每日指引 5 大类，点击自动填入并推荐匹配牌阵；也支持自由输入。
- **4 种经典牌阵**：
  - 单张牌（1 张）
  - 三张牌阵（3 张，可切换 `过去/现在/未来`、`现状/阻碍/建议`、`想法/感受/行动`）
  - 二选一牌阵（5 张）
  - 关系牌阵（5 张）
- **完整 78 张韦特塔罗详尽中文牌义**：每张牌的正位与逆位均含关键词、核心解读、感情关系、事业学业、行动建议、画面意象与觉察提问；支持切换「完整 78 张 / 仅大牌 22 张」与「开启正逆位 / 仅正位」。
- **单排弧形抽牌 + 左右排版解牌**：一屏看全 78 张牌并点选抽取；翻牌后左侧固定展示牌阵，右侧展开解读并支持正逆位对照切换。
- **一键复制解牌 Prompt**：零后端成本，可将本次问题、牌阵、抽到的牌面一键复制为结构化中文提示词，粘贴给任意 AI 做深度解读。
- **学习与练习**：
  - **牌义图鉴**：78 张按牌组筛选与关键词搜索，点击弹出左右对照详情（支持键盘左右切牌）。
  - **闪卡记忆**：按牌组/正逆位/未掌握筛选，支持快捷键（空格翻看、`1` 待复习、`2` 已掌握），进度本地保存。
  - **模拟解牌**：随机生成典型问题与牌阵，先写自己的解读，再展开参考解读对照并可一键保存到日记。
  - **本地抽牌日记**：自动记录每次翻完的占卜，支持搜索筛选、补记当时直觉与事后验证复盘、复制 Prompt 或删除记录（全部存于 `localStorage`）。

## 本地开发

```bash
npm install
npm run dev
```

构建生产版本：

```bash
npm run build
```

## 部署到 GitHub Pages

1. 在 GitHub 上创建一个名为 `tarot` 的公开仓库。
2. 推送代码到 `main` 分支：
   ```bash
   git init
   git add .
   git commit -m "feat: initial tarot MVP"
   git branch -M main
   git remote add origin https://github.com/yingsun/tarot.git
   git push -u origin main
   ```
3. 在仓库 **Settings → Pages → Build and deployment → Source** 中选择 **GitHub Actions**。
4. 等待 `.github/workflows/deploy.yml` 执行完成后，即可访问 `https://yingsun.github.io/tarot/`。

## 牌面说明

经典 1909 年 Rider-Waite-Smith（韦特塔罗）原版画作属于公有领域（Public Domain）。
