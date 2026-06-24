# My Todo App — React + Electron + Google Sheets

个人 Todo 应用，数据同步到 Google Sheets，打包成 Windows 11 桌面程序。

---

## 项目结构

```
todo-app/
├── electron/
│   └── main.js              ← Electron 主进程
├── public/
│   └── index.html           ← HTML 模板
├── src/
│   ├── components/
│   │   ├── LoginScreen.js   ← 登录页面
│   │   ├── TodoList.js      ← 任务列表
│   │   ├── TodoItem.js      ← 单条任务
│   │   └── AddTodoModal.js  ← 新增/编辑弹窗
│   ├── services/
│   │   └── googleSheetsService.js  ← Google Sheets API
│   ├── App.js               ← 主组件
│   ├── App.css              ← 样式
│   └── index.js             ← React 入口
├── .env.example             ← 环境变量模板
├── package.json
└── README.md
```

---

## 🚀 快速开始

### 步骤 1 — 安装 Node.js

下载并安装 Node.js 18+ LTS：https://nodejs.org/

### 步骤 2 — 设置 Google Cloud Project

1. 打开 https://console.cloud.google.com/
2. 创建新项目（或使用现有项目）
3. 启用 **Google Sheets API**：
   - APIs & Services → Library → 搜索 "Google Sheets API" → Enable
4. 创建 OAuth 2.0 凭据：
   - APIs & Services → Credentials → Create Credentials → OAuth client ID
   - Application type: **Web application**
   - Authorized JavaScript origins:
     - `http://localhost:3000`
   - 复制生成的 **Client ID**

### 步骤 3 — 准备 Google Sheets

1. 在 Google Drive 创建新的 Spreadsheet
2. 把第一个 Sheet tab 命名为 `Todos`
3. 从 URL 复制 Spreadsheet ID：
   ```
   https://docs.google.com/spreadsheets/d/[SPREADSHEET_ID]/edit
   ```

### 步骤 4 — 配置环境变量

复制 `.env.example` 为 `.env`：

```bash
cp .env.example .env
```

编辑 `.env`：

```env
REACT_APP_GOOGLE_CLIENT_ID=你的ClientID.apps.googleusercontent.com
REACT_APP_SPREADSHEET_ID=你的SpreadsheetID
```

### 步骤 5 — 安装依赖

```bash
cd todo-app
npm install
```

### 步骤 6 — 运行（开发模式）

```bash
# 只跑 React (浏览器预览)
npm start

# 同时跑 Electron + React
npm run electron-dev
```

### 步骤 7 — 打包成 Windows .exe

```bash
npm run electron-build
```

打包完成后，安装程序在 `dist/` 文件夹里。

---

## Google Sheets 栏位说明

| 列 | 字段 | 说明 |
|----|------|------|
| A  | ID | 唯一标识符 |
| B  | Title | 任务标题 |
| C  | Priority | High / Medium / Low |
| D  | DueDate | 截止日期 (YYYY-MM-DD) |
| E  | Status | Pending / Done |
| F  | Category | 分类 |
| G  | Notes | 备注 |
| H  | CreatedAt | 创建时间 |

---

## 功能一览

- ✅ Google OAuth2 登录
- ✅ 从 Google Sheets 读写任务
- ✅ 新增、编辑、删除任务
- ✅ 设置优先级（High / Medium / Low）
- ✅ 设置截止日期（逾期警告）
- ✅ 分类标签
- ✅ 搜索过滤
- ✅ 完成进度统计
- ✅ 打包成 Windows 安装程序

---

## 常见问题

**Q: 登录时弹出 "This app isn't verified"**
A: 在 Google Cloud Console 把自己的 Google 账号加到 Test users 即可。

**Q: 读取 Sheets 失败**
A: 确认 Spreadsheet ID 正确，并且该 Google 账号有权限访问该 Sheet。

**Q: 打包后图标显示默认**
A: 在 `public/` 放一个 `icon.ico` 文件即可自定义图标。
