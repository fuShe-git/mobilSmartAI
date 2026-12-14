# MobilSmartAI

MobilSmartAI 是一个手机操作指引项目，由三部分组成：

- `app/`：React Native 0.73.6 客户端，使用 TypeScript
- `server/`：Python FastAPI 后端，负责调用大模型、生成任务方案和返回指引
- `app/android/`：Android 原生工程，包含无障碍服务、悬浮窗和原生桥接模块

当前项目没有自动化测试代码，测试方式主要是手动端到端测试：启动后端、启动前端、运行 Android App，然后按指引完成任务。

---

## 一、环境要求

### 1. Android 开发环境

需要安装：

- Android Studio
- Android SDK Platform 34
- Android Build-Tools 34.0.0
- JDK 17（建议）
- Android 模拟器或真机，系统版本至少 Android 6.0 / API 23

项目配置见：

- `app/android/build.gradle`
- `app/android/gradle.properties`
- `app/android/app/build.gradle`

### 2. 前端环境

需要安装：

- Node.js
- npm

前端脚本定义在 `app/package.json`：

```json
{
  "scripts": {
    "android": "react-native run-android",
    "start": "react-native start",
    "typecheck": "tsc --noEmit"
  }
}
```

### 3. 后端环境

需要 Python 3.x，依赖见 `server/requirements.txt`：

```text
fastapi>=0.110,<1
uvicorn[standard]>=0.27,<1
httpx>=0.26,<1
pydantic>=2.6,<3
pydantic-settings>=2.2,<3
python-dotenv>=1.0,<2
```

---

## 二、首次准备

### 1. 安装前端依赖

在 `app` 目录执行：

```powershell
cd d:/renfu-mycode/mobilsmartai/app
npm install
```

说明：React Native 的 Android 构建会引用 `node_modules`，没有这一步 Android Studio 或 Gradle 同步会失败。

### 2. 配置后端环境变量

进入 `server` 目录：

```powershell
cd d:/renfu-mycode/mobilsmartai/server
copy .env.example .env
```

编辑 `server/.env`，填写真实的大模型配置：

```text
LLM_BASE_URL=https://你的模型服务地址/v1
LLM_API_KEY=你的密钥
LLM_MODEL=模型名称
```

其他参数保持默认即可：

```text
API_HOST=0.0.0.0
API_PORT=8000
LLM_TIMEOUT_SECONDS=15
LLM_MAX_RETRIES=1
LOCAL_MATCH_MIN_SCORE=72
SESSION_TTL_MINUTES=30
SCENE_DATA_DIR=./app/data/scenes
```

### 3. 安装后端依赖

在 `server` 目录执行：

```powershell
pip install -r requirements.txt
```

---

## 三、启动流程

启动 App 前，需要同时保持三个服务/窗口运行：

| 窗口 | 作用 | 默认端口 |
|---|---|---|
| 后端服务 | 提供大模型和任务规划接口 | 8000 |
| Metro | React Native 前端开发服务器 | 8081 |
| Android App | 运行在模拟器或真机上 | 无 |

### 第 1 步：启动后端

在 `server` 目录执行：

```powershell
cd d:/renfu-mycode/mobilsmartai/server
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

看到类似输出说明启动成功：

```text
Uvicorn running on http://0.0.0.0:8000
Application startup complete
```

然后在浏览器访问：

```text
http://127.0.0.1:8000/health
```

如果能看到类似内容，说明后端正常：

```json
{
  "ok": true,
  "model": "mimo-v2-flash",
  "llmConfigured": true,
  "sceneCount": 1,
  "version": "0.1.0"
}
```

注意：如果 `llmConfigured` 是 `false`，说明 `.env` 里的 `LLM_BASE_URL` 或 `LLM_API_KEY` 没配置好。

### 第 2 步：启动前端 Metro

新开一个终端，在 `app` 目录执行：

```powershell
cd d:/renfu-mycode/mobilsmartai/app
npm start
```

看到：

```text
Dev server ready
```

说明 Metro 启动成功。

这个窗口不要关闭。Metro 负责给 Android App 提供 JavaScript/TypeScript 代码。

常用按键：

```text
r - 重新加载 App
d - 打开 React Native 开发者菜单
a - 运行到 Android 设备或模拟器
```

### 第 3 步：安装并运行 Android App

新开一个终端，在 `app` 目录执行：

```powershell
cd d:/renfu-mycode/mobilsmartai/app
npm run android
```

它会自动执行：

```text
Gradle 构建 debug APK
→ 安装到已连接的模拟器或真机
→ 启动 App
→ 连接已经运行的 Metro
```

如果已经启动 Metro，`npm run android` 会检测到并复用它。

也可以在 Android Studio 里点 `Run app`，效果基本相同。

### 第 4 步：打开 App

应用名称是：

```text
AI 操作向导
```

包名是：

```text
com.mobilsmartai
```

如果 App 没有自动出现在前台，可以在模拟器应用抽屉里搜索 `AI 操作向导`。

---

## 四、App 内配置

### 1. 设置后端地址

代码默认后端地址是：

```text
http://192.168.20.65:8000
```

如果你的电脑 IP 不是这个，需要在 App 的设置页修改。

路径：

```text
首页 → 设置 → 服务端地址
```

手机或模拟器和电脑必须能互相访问，最好连接同一个局域网。

### 2. 开启权限

首次使用需要开启：

- 无障碍服务
- 悬浮窗权限
- 通知权限，建议开启
- 微信需要提前安装

当前内置场景是“加微信好友”，所以 App 会检测微信是否安装。

---

## 五、手动测试流程

1. 确认后端窗口仍在运行
2. 确认 Metro 窗口仍在运行
3. 打开 `AI 操作向导`
4. 进入设置页确认后端地址
5. 返回首页，输入目标，例如：

```text
帮我加微信好友，手机号 13800138000
```

6. 点击开始指引
7. 按提示开启无障碍服务和悬浮窗权限
8. 根据 App 的悬浮气泡提示，在微信中逐步操作
9. 观察指引是否正确推进
10. 结束时点击停止

项目当前没有 Jest、Espresso 或 pytest 测试代码，所以以上属于手动端到端测试。

---

## 六、日常开发

### 修改前端代码

如果只改了 `app/src/` 下的 TypeScript/React Native 代码：

```text
在 Metro 窗口按 r
```

不需要重新安装 APK。

### 修改原生代码

如果改了以下文件：

```text
app/android/app/src/main/java/...
app/android/app/build.gradle
app/android/AndroidManifest.xml
```

需要重新执行：

```powershell
npm run android
```

或者在 Android Studio 点 `Run app`。

只在 Metro 按 `r` 不会更新原生代码。

### 查看崩溃日志

在 Android Studio 中：

```text
View → Tool Windows → Logcat
```

或快捷键：

```text
Alt + 6
```

然后：

1. 设备选择模拟器或真机
2. 过滤包名：

```text
com.mobilsmartai
```

3. 复现闪退
4. 查看红色 `FATAL EXCEPTION` 和 `Caused by:` 内容

---

## 七、常见问题

### 1. App 闪退：`libappmodules.so not found`

原因：项目关闭了 React Native 新架构：

```text
newArchEnabled=false
```

但 `MainApplication.kt` 调用了新架构入口 `load()`。

解决：确认 `app/android/app/src/main/java/com/mobilsmartai/MainApplication.kt` 中没有：

```kotlin
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.load
```

也没有：

```kotlin
load()
```

修改后必须重新执行 `npm run android`。

### 2. App 闪退：`libhermes.so not found`

原因：项目启用了 Hermes：

```text
hermesEnabled=true
```

但 `app/android/app/build.gradle` 的依赖中没有加入 Hermes 原生库。

解决：在 `dependencies` 中加入：

```gradle
implementation "com.facebook.react:hermes-android:0.73.6"
```

然后重新执行：

```powershell
npm run android
```

### 3. Metro 显示 `A dev server is already running`

说明 8081 端口已经有 Metro 在运行，不需要重复执行 `npm start`。

直接使用已有窗口即可。

### 4. `no devices/emulators found`

说明没有检测到 Android 设备。

解决：

- 在 Android Studio 的 Device Manager 中启动模拟器，或
- 用 USB 连接真机并开启 USB 调试，或
- 重新执行 `npm run android`，它通常会尝试启动默认模拟器

### 5. 后端 `/health` 访问不到

检查：

- 后端窗口是否还在运行
- 端口是否是 8000
- 电脑防火墙是否拦截
- 手机/模拟器和电脑是否在同一网络
- App 设置页里的后端 IP 是否正确

### 6. React Native 提示升级到 0.89

可以忽略。项目当前固定使用 React Native 0.73.6，不要随意升级。

---

## 八、常用命令速查

在 `server` 目录：

```powershell
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

在 `app` 目录：

```powershell
npm install
npm start
npm run android
npm run typecheck
```

检查后端：

```text
http://127.0.0.1:8000/health
```
