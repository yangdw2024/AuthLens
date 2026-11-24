import type { Issue } from '../diagnostics/inspect.js';
export const strings = {
  "zh": {
    "diagnostics": "诊断",
    "history": "记录",
    "settings": "设置",
    "subtitle": "登录诊断",
    "rescan": "重新检查",
    "checking": "正在检查…",
    "signals": "浏览器线索",
    "page": "当前页面",
    "network": "网络状态",
    "cookie": "Cookie 开关",
    "scheme": "地址协议",
    "online": "浏览器报告在线",
    "offlineValue": "浏览器报告离线",
    "on": "浏览器已启用",
    "off": "浏览器已禁用",
    "unknown": "无法读取",
    "guide": "官方指南 ↗",
    "feedback": "这条建议对你有帮助吗？",
    "helped": "有帮助",
    "pastFeedback": "此建议的本地反馈",
    "unresolved": "仍未解决",
    "saved": "已保存反馈",
    "empty": "还没有记录。",
    "disabled": "本地记录已关闭。可在设置中开启。",
    "erase": "清空记录",
    "recording": "保存本地诊断记录",
    "retention": "最多保留最近 50 条检查与反馈。关闭此项即清空记录。",
    "language": "界面语言",
    "auto": "跟随浏览器",
    "privacy": "点击扩展时读取当前标签页地址，只保存已启用的分类记录。完整网址、账号信息及错误原文均不写入记录。",
    "storageError": "本地存储暂时不可用。可继续检查，或重新打开面板再试。",
    "scan": "检查",
    "scope": "在线提示来自浏览器。站点连通性、单站 Cookie 规则和账号状态需在服务页面确认。",
    "action": "建议操作",
    "notes": "记录内容",
    "environment": "环境检查",
    "official": "账户与验证"
  },
  "en": {
    "diagnostics": "Inspect",
    "history": "History",
    "settings": "Settings",
    "subtitle": "Sign-in diagnostics",
    "rescan": "Check again",
    "checking": "Checking…",
    "signals": "Browser signals",
    "page": "Page type",
    "network": "Network status",
    "cookie": "Cookie setting",
    "scheme": "URL scheme",
    "online": "Browser reports online",
    "offlineValue": "Browser reports offline",
    "on": "Enabled in browser",
    "off": "Disabled in browser",
    "unknown": "Unavailable",
    "guide": "Official guide ↗",
    "feedback": "Did this guidance help?",
    "helped": "Helped",
    "pastFeedback": "Local feedback for this guidance",
    "unresolved": "Unresolved",
    "saved": "Feedback saved",
    "empty": "No records yet.",
    "disabled": "History is off. Enable it in Settings.",
    "erase": "Clear history",
    "recording": "Save local history",
    "retention": "Keep the latest 50 checks and feedback entries. Turning this off clears history.",
    "language": "Interface language",
    "auto": "Use browser language",
    "privacy": "Opening the extension reads the current tab address. Optional history stores categories, times and feedback. Addresses, account details and raw errors are excluded.",
    "storageError": "Local storage is unavailable. You can still inspect this tab or reopen the panel to retry.",
    "scan": "Check",
    "scope": "Online status comes from the browser. Check site connectivity, per-site cookie rules and account status on the service page.",
    "action": "Next step",
    "notes": "Data saved",
    "environment": "Environment",
    "official": "Account & verification"
  }
};
export const guides: Record<'zh' | 'en', Record<Issue, { title: string; advice: string }>> = {
  "zh": {
    "unavailable": {
      "title": "无法读取当前页面",
      "advice": "切换到要检查的普通网页，再点击工具栏中的 AuthLens。浏览器管理页可能限制扩展访问。"
    },
    "other": {
      "title": "普通网页",
      "advice": "回到遇到问题的登录、验证或授权回调页面，再打开 AuthLens。"
    },
    "insecure": {
      "title": "当前地址使用 HTTP",
      "advice": "先核对服务的官方网址和 HTTPS 地址，再输入登录信息。"
    },
    "accounts": {
      "title": "Google 登录页面",
      "advice": "核对地址栏和当前账号，按照页面提示继续。遇到登录问题可打开官方排查向导。"
    },
    "challenge": {
      "title": "Google 身份验证页面",
      "advice": "按页面提示完成验证。如果页面显示“试试其他方式”，可查看该账号可用的选项。无法使用现有方式时，参阅两步验证指南。"
    },
    "qr": {
      "title": "Google 二维码验证页面",
      "advice": "用手机相机扫描你刚打开的 Google 页面上的二维码，按手机提示继续。若页面提供“试试其他方式”，可在 Google 页面查看可选方式。"
    },
    "consent": {
      "title": "Google OAuth 授权页面",
      "advice": "核对应用名称和申请的权限。返回原应用后，在那里确认授权结果。"
    },
    "console": {
      "title": "Google Cloud 控制台",
      "advice": "若控制台打开了独立的验证窗口，请在那个窗口点击 AuthLens 查看页面线索。"
    },
    "callback": {
      "title": "疑似 OAuth 回调页面",
      "advice": "当前路径符合常见回调格式。回到发起登录的应用，检查它是否收到结果。"
    },
    "denied": {
      "title": "授权返回 access_denied",
      "advice": "应用未获得所请求的授权。若你主动取消，可直接返回应用；若仍需要登录，请核对请求的权限与组织策略。"
    },
    "mismatch": {
      "title": "回调地址不匹配",
      "advice": "联系应用维护者，核对客户端登记的回调地址与请求中的协议、主机、路径及末尾斜杠。"
    },
    "oauthError": {
      "title": "页面带有 OAuth 错误参数",
      "advice": "返回原应用查看它提供的错误说明。反馈给维护者时，仅提供错误类别。"
    },
    "offline": {
      "title": "浏览器报告离线",
      "advice": "检查设备的网络连接。网络恢复后刷新登录页面，重新检查。"
    },
    "cookies": {
      "title": "浏览器报告 Cookie 已禁用",
      "advice": "检查浏览器针对登录站点的 Cookie 设置，按需调整后重新加载页面。"
    }
  },
  "en": {
    "unavailable": {
      "title": "Tab unavailable",
      "advice": "Open the webpage you want to inspect and click AuthLens in the toolbar. Browser settings pages may restrict access."
    },
    "other": {
      "title": "Web page",
      "advice": "Open AuthLens on the sign-in, verification or callback page where the problem occurred."
    },
    "insecure": {
      "title": "HTTP address",
      "advice": "Check the service’s official HTTPS address before entering sign-in details."
    },
    "accounts": {
      "title": "Google sign-in",
      "advice": "Check the address bar and the selected account. Follow the prompts or use Google’s sign-in troubleshooter."
    },
    "challenge": {
      "title": "Google verification",
      "advice": "Follow the verification prompt. If Google offers “Try another way”, review your available options. See the two-step guide if you lost access."
    },
    "qr": {
      "title": "Google QR verification page",
      "advice": "Use your phone camera to scan the code on the Google page you just opened. Follow the phone prompt. If Google offers “Try another way”, review the alternatives on that page."
    },
    "consent": {
      "title": "Google OAuth authorization",
      "advice": "Review the app name and requested permissions. Return to the app to confirm the result."
    },
    "console": {
      "title": "Google Cloud Console",
      "advice": "If the console opened a separate verification window, open AuthLens in that window."
    },
    "callback": {
      "title": "Possible OAuth callback",
      "advice": "This path resembles an OAuth callback. Return to the app that started sign-in to check whether it received the result."
    },
    "denied": {
      "title": "Authorization returned access_denied",
      "advice": "The app did not receive the requested authorization. If you cancelled, return to the app. Otherwise, review the requested access and your organization’s policy."
    },
    "mismatch": {
      "title": "Redirect URI mismatch",
      "advice": "Ask the app maintainer to compare the registered redirect URI with the requested scheme, host, path and trailing slash."
    },
    "oauthError": {
      "title": "OAuth error parameter present",
      "advice": "Return to the app for its error explanation. Share only the error category when contacting its maintainer."
    },
    "offline": {
      "title": "Browser reports offline",
      "advice": "Check the device’s network connection. Refresh the sign-in page when connectivity returns and run the check again."
    },
    "cookies": {
      "title": "Browser reports cookies disabled",
      "advice": "Review cookie settings for the sign-in site and reload the page after any change."
    }
  }
};
const signIn = 'https://support.google.com/accounts/troubleshooter/2402620';
const oauth = 'https://developers.google.com/identity/protocols/oauth2/web-server';
export const links: Partial<Record<Issue, string>> = {
  accounts: signIn, console: signIn,
  qr: 'https://support.google.com/accounts/answer/9283368',
  challenge: 'https://support.google.com/accounts/answer/185834',
  cookies: 'https://support.google.com/accounts/answer/61416',
  consent: oauth, mismatch: oauth, denied: oauth, oauthError: oauth
};
