# GitHub上传指南

将视频打卡网站项目上传到GitHub的详细步骤。

## 📋 准备工作

1. **安装Git**（如果还没有）
   - 下载：https://git-scm.com/download/win
   - 安装时选择默认选项即可

2. **注册GitHub账号**（如果还没有）
   - 访问：https://github.com
   - 点击 "Sign up" 注册

3. **验证Git安装**
   ```bash
   git --version
   ```

---

## 🚀 方法一：使用命令行（推荐）

### 步骤1：初始化Git仓库

在项目目录中运行：

```bash
# 初始化git仓库
git init

# 添加所有文件
git add .

# 创建第一次提交
git commit -m "Initial commit: 视频打卡网站"
```

### 步骤2：在GitHub创建仓库

1. **登录GitHub**
   - 访问：https://github.com
   - 登录你的账号

2. **创建新仓库**
   - 点击右上角 "+" → "New repository"
   - 填写仓库信息：
     - **Repository name**: `video-checkin-website`（或你喜欢的名字）
     - **Description**: `视频打卡网站 - 显示视频并统计观看人数`
     - **Visibility**: 选择 Public（公开）或 Private（私有）
     - ⚠️ **不要**勾选 "Initialize this repository with a README"（我们已经有了）
   - 点击 "Create repository"

3. **复制仓库地址**
   - 创建后会显示仓库地址，类似：
   - `https://github.com/你的用户名/video-checkin-website.git`

### 步骤3：连接并推送代码

在项目目录中运行：

```bash
# 添加远程仓库（替换为你的仓库地址）
git remote add origin https://github.com/你的用户名/仓库名.git

# 推送代码到GitHub
git branch -M main
git push -u origin main
```

**注意**：首次推送可能需要登录GitHub，会弹出浏览器窗口要求授权。

### 步骤4：验证

- 刷新GitHub页面，应该能看到所有文件
- 完成！✅

---

## 🖱️ 方法二：使用GitHub Desktop（图形界面）

### 步骤1：下载GitHub Desktop

- 访问：https://desktop.github.com
- 下载并安装

### 步骤2：登录GitHub

- 打开GitHub Desktop
- 使用GitHub账号登录

### 步骤3：创建仓库

1. 点击 "File" → "New Repository"
2. 填写信息：
   - **Name**: `video-checkin-website`
   - **Local Path**: 选择项目目录
   - **Description**: `视频打卡网站`
   - **Initialize this repository with a README**: ❌ 不勾选
3. 点击 "Create Repository"

### 步骤4：提交并推送

1. 在GitHub Desktop中会看到所有文件
2. 在左下角填写提交信息：`Initial commit: 视频打卡网站`
3. 点击 "Commit to main"
4. 点击 "Publish repository"
5. 选择是否公开，点击 "Publish Repository"

### 步骤5：完成

- 代码已上传到GitHub
- 可以在GitHub网站上查看

---

## 🔧 方法三：使用VS Code（如果你用VS Code）

### 步骤1：打开项目

- 在VS Code中打开项目文件夹

### 步骤2：初始化Git

1. 点击左侧源代码管理图标（或按 `Ctrl+Shift+G`）
2. 点击 "Initialize Repository"
3. 所有文件会显示为未跟踪状态

### 步骤3：提交代码

1. 点击 "+" 添加所有文件（或点击 "Stage All Changes"）
2. 在消息框输入：`Initial commit: 视频打卡网站`
3. 点击 "✓ Commit"（或按 `Ctrl+Enter`）

### 步骤4：发布到GitHub

1. 点击 "..." 菜单 → "Publish to GitHub"
2. 选择仓库名称和可见性
3. 点击 "Publish to GitHub"
4. 可能需要登录GitHub

---

## 📝 后续更新代码

上传后，如果修改了代码，需要再次推送：

```bash
# 查看修改的文件
git status

# 添加修改的文件
git add .

# 提交修改
git commit -m "描述你的修改"

# 推送到GitHub
git push
```

---

## ⚠️ 常见问题

### Q: 提示需要登录？

**方法1：使用Personal Access Token**
1. GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. 点击 "Generate new token"
3. 选择权限：`repo`（全部）
4. 生成后复制token
5. 推送时使用token作为密码

**方法2：使用Git Credential Manager**
- Windows会自动使用Windows凭据管理器
- 首次推送时会弹出浏览器登录

### Q: 提示 "remote origin already exists"？

说明已经添加过远程仓库，可以：
```bash
# 查看现有远程仓库
git remote -v

# 如果需要修改，先删除再添加
git remote remove origin
git remote add origin https://github.com/你的用户名/仓库名.git
```

### Q: 如何忽略某些文件？

已创建 `.gitignore` 文件，包含：
- `node_modules/` - 依赖包（不需要上传）
- `watch_records.json` - 观看记录（本地数据）
- `*.log` - 日志文件
- `.env` - 环境变量（如果有）

### Q: 如何删除已上传的文件？

```bash
# 从Git中删除（但保留本地文件）
git rm --cached 文件名

# 提交删除
git commit -m "删除文件"
git push
```

### Q: 如何创建分支？

```bash
# 创建新分支
git checkout -b 分支名

# 切换分支
git checkout 分支名

# 推送分支
git push -u origin 分支名
```

---

## 🎯 快速命令参考

```bash
# 初始化仓库
git init

# 添加所有文件
git add .

# 提交
git commit -m "提交信息"

# 添加远程仓库
git remote add origin https://github.com/用户名/仓库名.git

# 推送代码
git push -u origin main

# 查看状态
git status

# 查看提交历史
git log
```

---

## ✅ 检查清单

上传前确认：
- [ ] 已安装Git
- [ ] 已注册GitHub账号
- [ ] `.gitignore` 文件已配置（已创建）
- [ ] 敏感信息已排除（如API密钥等）
- [ ] 代码可以正常运行

上传后确认：
- [ ] 所有文件都已上传
- [ ] 可以在GitHub上看到代码
- [ ] 可以正常访问仓库

---

## 🚀 下一步

上传到GitHub后，可以：
1. **部署到Railway** - 使用GitHub仓库自动部署
2. **部署到Render** - 连接GitHub仓库
3. **分享给他人** - 提供GitHub链接
4. **协作开发** - 邀请团队成员

---

祝上传顺利！🎉

