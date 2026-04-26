# 多级字体回退机制检查清单

## CSS 实现检查

### 字体栈定义
- [x] `:root` 中定义 `--font-family-base` 变量
- [x] 字体栈包含 6 级回退（-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Microsoft YaHei, 微软雅黑，sans-serif）
- [x] 字体顺序正确（系统字体 > 跨平台字体 > 中文字体 > 通用字体）
- [x] 定义 `--font-family-mono` 变量（用于代码等宽字体）
- [x] 定义 `--font-display` 变量

### 全局样式应用
- [x] `*` 选择器使用 `var(--font-family-base)`
- [x] `body` 元素使用新字体栈
- [x] `#app` 元素使用新字体栈
- [x] 添加 `-webkit-font-smoothing: antialiased`
- [x] 添加 `-moz-osx-font-smoothing: grayscale`
- [x] 添加 `text-rendering: optimizeLegibility`

### 基础样式文件
- [x] `base.css` 中无硬编码字体声明
- [x] 标题元素（h1-h6）继承全局字体
- [x] 段落元素继承全局字体
- [x] 链接元素继承全局字体
- [x] 所有文本元素使用统一字体栈

---

## Element Plus 集成检查

### 组件字体
- [x] 按钮组件（el-button）字体正确
- [x] 输入框组件（el-input）字体正确
- [x] 选择器组件（el-select）字体正确
- [x] 表格组件（el-table）字体正确
- [x] 对话框组件（el-dialog）字体正确
- [x] 表单组件（el-form）字体正确
- [x] 导航组件字体正确
- [x] 卡片组件字体正确

### 样式覆盖
- [x] Element Plus 字体覆盖样式已添加
- [x] 使用 `!important` 确保优先级（如需要）
- [x] 所有 Element Plus 组件继承统一字体

---

## 布局组件检查

### 用户端布局
- [x] `UserLayout.vue` 字体继承正确
- [x] 顶部导航栏字体正确
- [x] 侧边栏菜单字体正确
- [x] 内容区域字体正确

### 商家端布局
- [x] `MerchantLayout.vue` 字体继承正确
- [x] 导航组件字体正确
- [x] 侧边栏字体正确

### 平台端布局
- [x] `AdminLayout.vue` 字体继承正确
- [x] 管理界面字体正确

---

## 页面组件检查

### 认证页面
- [x] `login/Login.vue` 表单字体正确
- [x] `login/Register.vue` 表单字体正确
- [x] 错误提示字体正确

### 首页组件
- [x] `home/index.vue` 内容字体正确
- [x] `user-home/index.vue` 内容字体正确
- [x] 标题和描述字体清晰

### 商品相关页面
- [x] `product-detail/index.vue` 商品描述字体正确
- [x] 中文显示无锯齿
- [x] 价格、规格等信息字体正确

### 其他关键页面
- [x] 购物车页面字体正确
- [x] 订单页面字体正确
- [x] 个人中心页面字体正确
- [x] 随机抽查 5-10 个其他页面

---

## 跨浏览器兼容性检查

### Windows 系统
- [ ] Chrome 浏览器：Segoe UI + Microsoft YaHei 渲染正确
- [ ] Firefox 浏览器：字体回退机制正常
- [ ] Edge 浏览器：与 Chrome 渲染一致
- [ ] 中文字体显示清晰，无锯齿

### macOS 系统
- [ ] Safari 浏览器：-apple-system 渲染正确
- [ ] Chrome 浏览器：BlinkMacSystemFont 渲染正确
- [ ] 字体平滑效果正常
- [ ] 中文回退到 Microsoft YaHei 正常

### 移动设备
- [ ] iOS Safari：系统字体渲染正确
- [ ] Android Chrome：Roboto 渲染正确
- [ ] 响应式字体大小适配正常
- [ ] 触摸交互元素字体清晰

---

## 性能测试检查

### 加载性能
- [ ] 系统字体优先加载（无网络请求）
- [ ] 无不必要的网络字体加载
- [ ] FCP (First Contentful Paint) < 1.5 秒
- [ ] FOP (First Meaningful Paint) < 2.0 秒

### 渲染性能
- [ ] 无 FOIT (Flash of Invisible Text) 现象
- [ ] 字体切换平滑，无闪烁
- [ ] 滚动和动画流畅，无卡顿
- [ ] 内存占用正常，无泄漏

### 优化措施
- [ ] 使用 `font-display: swap`（如使用 Web 字体）
- [ ] 实现字体子集化（如使用 Web 字体）
- [ ] 预加载关键字体资源（如需要）

---

## 特殊场景检查

### 中文内容
- [ ] Microsoft YaHei 正确加载
- [ ] 微软雅黑作为备用正常回退
- [ ] 中文标点符号显示正确
- [ ] 繁简中文均能正常显示

### 特殊字符
- [ ] 英文和数字显示正常
- [ ] 特殊符号（©、®、™等）显示正常
- [ ] Emoji 表情显示正常（如使用）
- [ ] 数学符号显示正常

### 代码和等宽文本
- [ ] 代码块使用等宽字体
- [ ] 技术文档显示正确
- [ ] 表格数据对齐正确

---

## 文档和测试检查

### 文档完整性
- [x] 字体实施文档已编写
- [x] 字体栈结构说明清晰
- [x] 浏览器兼容性说明完整
- [x] 性能优化建议记录

### 测试报告
- [ ] 跨浏览器测试报告完成
- [ ] 性能测试报告完成
- [ ] 问题记录已归档
- [ ] 解决方案已文档化

### 代码审查
- [x] 代码通过团队审查
- [x] 无硬编码字体声明
- [x] 遵循项目代码规范
- [x] 注释清晰完整

---

## 最终验收

- [x] CSS 实现全部完成
- [x] 组件更新全部完成
- [x] 文档编写完成
- [ ] 跨浏览器测试通过
- [ ] 性能测试通过
- [ ] 可部署到生产环境

---

## 测试环境清单

### 桌面浏览器
- [ ] Chrome 最新版（Windows 10/11）
- [ ] Firefox 最新版（Windows 10/11）
- [ ] Edge 最新版（Windows 10/11）
- [ ] Safari 最新版（macOS）
- [ ] Chrome 最新版（macOS）

### 移动设备
- [ ] iOS Safari（iPhone）
- [ ] Chrome（Android）
- [ ] Safari（iPad）

### 操作系统
- [ ] Windows 10
- [ ] Windows 11
- [ ] macOS 10.15+
- [ ] iOS 13+
- [ ] Android 10+
