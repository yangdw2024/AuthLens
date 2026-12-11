# AuthLens · 登录诊断

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24932671.svg)](https://doi.org/10.5281/zenodo.24932671)
[![Release](https://img.shields.io/github/v/release/yangdw2024/AuthLens?style=flat-square&color=2563eb&label=Release)](https://github.com/yangdw2024/AuthLens/releases) [![CI](https://img.shields.io/github/actions/workflow/status/yangdw2024/AuthLens/build.yml?branch=main&style=flat-square&logo=githubactions&logoColor=white&label=CI)](https://github.com/yangdw2024/AuthLens/actions/workflows/build.yml) [![Website](https://img.shields.io/badge/Website-Live_Portal-2563eb?style=flat-square&logo=githubpages&logoColor=white)](https://yangdw2024.github.io/AuthLens/) [![License](https://img.shields.io/github/license/yangdw2024/AuthLens?style=flat-square)](LICENSE) [![Platform](https://img.shields.io/badge/platform-Chrome_%7C_Edge-475569?style=flat-square)](https://yangdw2024.github.io/AuthLens/)

AuthLens 是从 Haven 的 Google QR SMS Helper 衍生的 Manifest V3 浏览器扩展。遇到扫码验证、授权未完成或应用回调报错时，在发生问题的标签页点击工具栏图标，可查看页面分类、浏览器给出的环境线索和相应操作建议。中英文界面可随浏览器语言切换。

## 加载到 Chrome 或 Edge

1. 从 [GitHub Releases](https://github.com/yangdw2024/AuthLens/releases/latest) 下载 `AuthLens-2.0.0.zip` 并解压。开发者也可自行构建并选择 `dist`。所选文件夹第一层应包含 `manifest.json`、`popup` 和 `_locales`。
2. 打开 `chrome://extensions` 或 `edge://extensions`，启用“开发者模式”，点击“加载已解压的扩展程序”，选择上一步的目录。
3. 在发生问题的网页上，从扩展菜单打开 **AuthLens**。若登录过程弹出新窗口，在新窗口打开扩展。官方指南由你点击后在新标签页打开。

## 如何解读结果

| 遇到的情况 | 面板提供的信息 |
| --- | --- |
| Google 二维码验证 | 依据 Google 账号域名和已知页面路径识别，展示扫码帮助与官方备选方式说明。是否提供短信或其他方式以当前账号页面为准。 |
| 设备提示离线或禁用 Cookie | 提示先检查网络或站点设置。地址协议、浏览器在线提示与 Cookie 开关分别列出。 |
| OAuth 应用登录失败 | 在支持的回调路径和 Google 账号页识别已知错误参数，区分用户拒绝、回调地址不匹配和其他错误。普通回调路径只提示返回应用确认。 |
| 地址不可读或暂不支持 | 提示切换到出现问题的网页。扩展无法据此判定登录成功、账号风控、服务端可用性或令牌签发。 |

“设置”可启用本地记录，默认关闭。开启后保存最近 50 条检查和反馈；每条仅含时间、诊断分类和可选反馈。点“有帮助”或“仍未解决”后，同类建议下会显示本机反馈次数。“记录”可清空历史，关闭记录也会清空，语言偏好保留。

## 开发与打包

需要 Node.js 22 或更新版本、npm 和 Python 3。扩展自身无需安装运行时依赖。以下命令在项目根目录的 PowerShell 内执行。

```powershell
New-Item -ItemType Directory -Force .work/tmp | Out-Null
$env:TEMP = (Resolve-Path .work/tmp).Path
$env:TMP = $env:TEMP
$env:npm_config_cache = Join-Path (Get-Location) '.work/npm-cache'
npm.cmd ci --ignore-scripts --no-fund
npm.cmd run package
```

`npm run build` 编译到 `dist`。`npm test` 重新编译并运行回归测试。`npm run package` 完成以上步骤并生成 ZIP 与 SHA-256 文件。打包后会逐项读回压缩内容，与构建目录比对。

浏览器入口测试使用本机已有的 Chrome 或 Edge。以下命令适用支持扩展测试协议的近期版本，测试档案生成在 `.work/tmp`。

```powershell
node scripts/browser-smoke.mjs 'C:\Program Files\Google\Chrome\Application\chrome.exe'
node scripts/browser-smoke.mjs 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
```

同一命令末尾加 `qr` 即使用本地模拟的 Google 二维码页面。两种测试均在浏览器内拦截测试网页请求。

## 架构与来源

工具栏弹窗向浏览器查询当前活动标签页 → 诊断模块生成固定类别 → 中英文界面显示建议 → 用户主动启用后将类别与反馈写入扩展自己的 IndexedDB。弹窗打开前没有页面脚本或后台工作进程运行。权限、数据边界及故障反馈方法见 [SECURITY.md](SECURITY.md)。

本仓库发布独立诊断版源码，保留 Haven 的原始声明和 [MIT 许可证](LICENSE)。本版产品定义采用独立诊断流程，未移植原版自动切换 Google 验证路径的功能。[上游项目](https://github.com/havenicec/google-qr-sms-helper)

[架构与资料](docs/架构与资料.md) · [变更记录](CHANGELOG.md)
