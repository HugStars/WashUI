# WashUI

<p align="center">
    <a href="https://www.npmjs.com/package/wash-ui"><img src="https://img.shields.io/npm/v/wash-ui" alt="npm version"></a>
    <a href="./LICENSE"><img src="https://img.shields.io/npm/l/wash-ui" alt="license"></a>
    <a href="https://www.npmjs.com/package/wash-ui"><img src="https://img.shields.io/badge/types-included-blue" alt="types"></a>
    <br>
    <a href="https://github.com/HugStars/WashUI/actions/workflows/ci.yml"><img src="https://github.com/HugStars/WashUI/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
    <a href="https://vuejs.org"><img src="https://img.shields.io/badge/Vue-3-42b883?logo=vue.js&amp;logoColor=white" alt="Vue 3"></a>
    <a href="https://vite.dev"><img src="https://img.shields.io/badge/Vite-7-646cff?logo=vite&amp;logoColor=white" alt="Vite 7"></a>
    <br>
    <a href="https://nodejs.org"><img src="https://img.shields.io/badge/Node-%3E%3D20-339933?logo=node.js&amp;logoColor=white" alt="Node >=20"></a>
    <a href="https://developer.mozilla.org/docs/Web/JavaScript/Guide/Modules"><img src="https://img.shields.io/badge/module-ESM-f7df1e?logo=javascript&amp;logoColor=black" alt="ESM"></a>
</p>

`wash-ui` 前端设计系统。包含设计变量、Vue 3 组件、页面布局、Toast、路由工厂、工具函数与组合式函数。

- 纯 CSS 变量 + 原生 CSS，不依赖 Tailwind、UI 框架或预处理器
- 组件与布局分离：`components/` 是 UI 组件，`layout/` 是页面结构
- 只发布 ESM，面向现代浏览器与 Vite
- MIT 许可

## 安装

```bash
pnpm add wash-ui
```

## 引入

```js
import 'wash-ui/style.css'
```

`style.css` 已包含 `tokens.css`。只使用变量时改为：

```js
import 'wash-ui/tokens.css'
```

两者不要同时引入。

包内附带 `types/` 声明，组件子路径和主入口都能直接获得 Props 提示。

## 初始化

```js
import { createApp } from 'vue'
import 'wash-ui/style.css'
import { createUi } from 'wash-ui'
import App from './App.vue'

const app = createApp(App)

app.use(createUi({
    theme: 'auto',
    tokens: {
        color_accent: '#6366f1',
        radius_card: '20px',
    },
    themes: {
        light: { color_canvas: '#f7f7f8' },
        dark: { color_canvas: '#101012' },
    },
}))

app.mount('#app')
```

- `createUi` 全局注册全部组件与布局，并初始化主题
- `tokens` 在所有主题生效；`themes.light` / `themes.dark` 覆盖同名 token
- 键名自动补 `--wa_` 前缀，也可以传完整变量名
- 默认主题存储键为 `wa_theme`

## 页面骨架

```html
<template>
    <AppShell root="body" :items="nav" :active="route.name" @navigate="go">
        <PageHeader :title="route.meta.title || '首页'" />

        <RouterView v-slot="{ Component }">
            <PageTransition>
                <component :is="Component" />
            </PageTransition>
        </RouterView>
    </AppShell>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const nav = [
    { value: 'home', label: '首页', icon: 'home' },
    { value: 'list', label: '列表', icon: 'list' },
]

function go(item) {
    if (route.name !== item.value) router.push({ name: item.value })
}
</script>
```

PageHeader 必须放在 AppShell 内，并且放在 RouterView 与 PageTransition 外。PageTransition 要求页面组件是单根元素。
PageHeader 默认只过渡标题；需要整块 Header 重新进入时设置 `transition="header"`，并把路由 `fullPath` 传给 `transition-key`。整块模式会重建 `center` 与 `actions`，适合这些区域完全跟随路由的场景。

## 组件

| 组件 | 参数 | 事件 | 插槽 |
| --- | --- | --- | --- |
| `AppButton` | `variant`、`size`、`type`、`loading`、`disabled` | 原生 `click` | 默认 |
| `AppCard` | `title`、`compact`、`frosted` | 无 | 默认、`title`、`actions`、`footer` |
| `AppCode` | `code`、`lang`、`showLineNumbers`、`showLang`、`copyable`、`maxHeight` | 无 | 无 |
| `AppChip` | `selected`、`text`、`frosted`、`disabled`、`size` | 原生 `click` | 默认 |
| `AppAvatar` | `src`、`alt`、`name`、`size`、`shape`、`status`、`statusLabel`、`bordered` | 无 | 无 |
| `AppDivider` | `vertical`、`dashed`、`inset`、`spacing`、`text`、`labelPosition` | 无 | 默认 |
| `AppStat` | `label`、`value` | 无 | 默认、`label` |
| `AppEmpty` | `text` | 无 | 默认、`action` |
| `AppIcon` | `name`、`icon`、`size`、`strokeWidth`、`morph`、`spring`、`reducedMotion` | 无 | 无 |
| `AppThemeToggle` | `size` | `change` | 无 |
| `AppSpinner` | `size` | 无 | 无 |
| `AppSkeleton` | `width`、`height`、`radius` | 无 | 无 |
| `AppInput` | `modelValue`、`label`、`hint`、`error`、`rule`、`type`、`size`、`clearable`、`maxlength`、`showCount`、`frosted`、`disabled`、`readonly` | `update:modelValue`、`change`、`clear` | `label`、`prefix`、`suffix` |
| `AppTextarea` | `modelValue`、`label`、`hint`、`error`、`rule`、`rows`、`cols`、`wrap`、`maxlength`、`showCount`、`clearable`、`resize`、`size`、`frosted`、`disabled`、`readonly` | `update:modelValue`、`change`、`clear` | `label` |
| `AppForm` | `model`、`rules`、`labelPosition`、`labelAlign`、`labelWidth`、`gap` | `submit`、`validate` | 默认 |
| `AppFormItem` | `prop`、`label`、`hint`、`error`、`required`、`rule`、`labelPosition`、`labelAlign`、`labelWidth` | 无 | 默认、`label` |
| `AppSelect` | `modelValue`、`options`、`groups`、`label`、`hint`、`error`、`rule`、`placeholder`、`size`、`checkPosition`、`frosted`、`disabled` | `update:modelValue`、`change` | `label` |
| `AppSelectPanel` | `modelValue`、`options`、`groups`、`emptyText` | `select` | 无 |
| `AppUpload` | `modelValue`、`label`、`hint`、`error`、`accept`、`multiple`、`maxSize`、`maxCount`、`disabled` | `update:modelValue`、`change`、`reject`、`remove` | 无 |
| `AppPanel` | `title`、`description`、`tone`、`compact` | 无 | 默认、`title`、`actions`、`footer` |
| `AppPopover` | `open`、`placement`、`offset`、`width`、`matchTrigger`、`role`、`ariaLabel`、`disabled`、`closeOnOutside`、`closeOnEsc` | `update:open`、`open`、`close` | `trigger`、默认 |
| `AppDialog` | `open`、`title`、`ariaLabel`、`describedBy`、`width`、`closable`、`closeOnMask`、`closeOnEsc`、`gesture`、`frosted` | `update:open`、`close` | 默认、`title`、`footer` |
| `AppDrawer` | `open`、`title`、`ariaLabel`、`placement`、`size`、`closable`、`closeOnMask`、`closeOnEsc`、`frosted` | `update:open`、`close` | 默认、`title`、`footer` |
| `AppImagePreview` | `open`、`images`、`index`、`mode`、`loop`、`closable`、`closeOnMask`、`closeOnEsc`、`showList`、`wheelZoom`、`doubleClickZoom`、`maxScale`、`ariaLabel`、`errorText`、`emptyText`、`hint` | `update:open`、`update:index`、`update:mode`、`close` | `footer` |
| `AppProgress` | `value`、`max`、`type`、`tone`、`size`、`indeterminate`、`showLabel`、`label`、`diameter`、`strokeWidth` | 无 | 无 |
| `AppStack` | `direction`、`gap`、`align`、`justify`、`wrap`、`inline`、`as` | 无 | 默认 |
| `AppGrid` | `columns`、`min`、`gap`、`align`、`dense`、`as` | 无 | 默认 |
| `AppRow` | `gap`、`align` | 无 | 默认 |
| `AppCol` | `span`、`sm`、`as` | 无 | 默认 |

`AppButton` 的 `variant`：`default`、`primary`、`line`、`danger`；`size`：`md`、`sm`。

`AppCode` 基于 Speed-highlight，`lang` 支持 `js`、`ts`、`html`、`css`、`json`、`md`、`py`、`bash`、`sql`、`go`、`java`、`c`、`rs`、`yaml`、`xml` 等 34 种语言，也接受 `javascript`、`python`、`shell` 等常见别名。完整列表与标签从 `codeLanguages` 导入：

```js
import { codeLanguages } from 'wash-ui'

// [{ value: 'js', label: 'JavaScript' }, ...]
```

```vue
<AppCode :code="source" lang="ts" show-line-numbers :max-height="360" />
```

`maxHeight` 为 `0` 时不限制高度；`showLang` 与 `copyable` 都关闭时不再渲染头部。

## 按需引入

组件与布局都有独立子路径入口，构建后保留独立模块，便于打包器做 JS tree-shaking：

```js
import AppButton from 'wash-ui/components/AppButton'
import AppShell from 'wash-ui/layout/AppShell'
import 'wash-ui/style.css'
```

也可以继续从主入口按需导入：

```js
import { AppButton, AppShell } from 'wash-ui'
```

样式统一抽取在 `dist/style.css`，按需引入组件时仍需引入一次。

`createUi()` 会全量注册所有组件；需要 tree-shaking 时使用上面的子路径导入，并手动注册需要的组件。
`AppPanel` 的 `tone`：`default`、`success`、`warning`、`help`、`danger`。
`AppDialog` 是受控组件，必须使用 `v-model:open`。
`AppImagePreview` 的 `images` 支持字符串或 `{ src, origin, alt }`；优先加载 `origin`，失败时回退 `src`。单图模式支持滚轮 / 双指缩放、双击放大、放大后拖动，列表模式适合连续浏览长图。

## 图标

`AppIcon` 使用 [Morphicons](https://www.morphicons.com)（MIT）做图标形变：`name` 或 `icon` 变化时，会自动从旧图标过渡到新图标。

```vue
<AppIcon :name="open ? 'close' : 'menu'" />
<AppIcon name="home" :size="20" :stroke-width="1.8" />
<AppIcon name="static-icon" :morph="false" />
```

- `morph`：是否启用形变，默认 `true`
- `spring`：`snappy`、`smooth`、`bouncy` 或 `{ stiffness, damping }`
- `speed`：播放速度倍率，默认 `1`，按弹簧时间缩放换算
- `strokeWidth`：描边宽度，默认 `1.8`
- `reducedMotion`：`never`、`user`（默认，跟随系统）、`always`
- `icon`：直接传 IconNode 数组或 24 grid 的 `d` 字符串，优先级高于 `name`
- 原始 `<svg>` 字符串会先通过 `svgToIcon` 转成 24 网格并参与形变；无法转换时经安全过滤后渲染，无法安全解析时忽略

全局配置形变默认值：

```js
app.use(createUi({
    iconDefaults: {
        spring: 'snappy',
        speed: 1,
        strokeWidth: 1.8,
        reducedMotion: 'user',
    },
}))
```

- 组件上的 props 优先于 `iconDefaults`
- 运行时可用 `configureIconDefaults()` 修改
- `getIconDefaults()` 返回当前默认值

全局新增或覆盖图标：

```js
app.use(createUi({
    icons: {
        badge: [
            ['circle', { cx: 12, cy: 12, r: 9 }],
            ['path', { d: 'm8 12 3 3 5-6' }],
        ],
        logo: '<svg viewBox="0 0 24 24"><path d="..." fill="currentColor" /></svg>',
    },
}))
```

- 数组形式沿用 `strokeWidth`、`currentColor` 等规则
- 字符串 SVG 会自动转换并参与形变；转换失败时经安全过滤后渲染，尺寸仍由 `size` 控制
- 运行时使用 `configureIcons()`；传 `null` 可移除图标
- `iconNames()` 返回当前图标名列表
- `iconGroups` 提供内置图标的分类信息，可用于文档或图标选择器

## 布局

| 布局 | 参数 | 事件 | 插槽 |
| --- | --- | --- | --- |
| `AppRouteBar` | `loading` | 无 | 无 |
| `AppShell` | `items`、`groups`、`active`、`navLayout`、`autoHideNav`、`autoHideThreshold`、`root` | `update:active`、`navigate` | 默认、`footer` |
| `PageBar` | `bleed` | 无 | 默认 |
| `PageHeader` | `title`、`align`、`transition`、`transitionKey` | 无 | 默认、`title`、`icon`、`icon-left`、`icon-right`、`center`、`actions` |
| `PageTransition` | 无 | 无 | 默认 |

`navLayout`：`auto`（默认，桌面仅图标、移动端图标+文本）、`inline`、`stacked`、`icon`、`text`。
`root` 传 CSS 选择器或 HTMLElement 时，直接把 `wa_shell` 类挂到该元素并通过 Teleport 渲染内容，不再额外创建包裹层；例如 Vue 应用挂载到 body 时传 `root="body"`。
`PageBar` 桌面端在原位置渲染，移动端（≤860px）自动投递到 `AppShell` 顶部标题栏下方，共用标题栏的磨砂背景；`bleed` 会抵消标题栏的左右内边距，并通过 `--wa_page_bar_inset` 把标题栏内边距暴露给插槽内容，`AppTabs` 已内置适配。

`AppShell` 不再内置 `AppRouteBar`。需要顶部进度条时，把它单独放到应用根部：

```vue
<AppRouteBar />
```

需要手动控制时传 `loading`：

```vue
<AppRouteBar :loading="loading" />
```

## Toast

```js
import { toast } from 'wash-ui'

toast('普通提示')
toast.success('已保存')
toast.warning('请注意')
toast.help('使用说明')
toast.danger('请求失败')

const task = toast.loading('处理中...')
task.update('success', '完成')
task.close()

toast('常驻提示', { persistent: true })
toast('三秒后关闭', { duration: 3000 })
toast.clear()

toast('距顶部 120px', { top: 120 })
toast.configure({ top: 80 })
toast.configure({ top: null }) // 恢复 CSS 默认
```

Toast 使用 `textContent` 写入内容，不解析 HTML。顶部距离会自动叠加 `env(safe-area-inset-top)`；初始化时可通过 `createUi({ toast: { top: 80 } })` 设置全局默认。

## Loading

```js
import { loading, loadingManager } from 'wash-ui'

loading.show('save', '保存中...', {
    priority: 1,
    icon: 'loader',
    gradient: true,
    blur: 10,
})

loading.update('save', '正在写入...')
loading.update('save', { icon: 'database', spin: false, blur: 16 })
loading.hide('save')

loading.show('sync', '同步中...', { priority: 0 })
loading.count()
loading.has('sync')
loading.clear()
```

- 全局单例遮罩，多个 id 可同时注册
- 按 `priority` 选择显示，同级取最新
- 同一 id 重复 `show` 会覆盖配置
- `icon` 使用内置图标名，`spin` 控制是否旋转
- `gradient` 开启从透明到 `#00000059` 的渐变背景
- `blur` 设置磨砂模糊半径（px），`0` 为关闭
- 多个任务同时存在时，以当前显示的优先级最高任务的配置为准
- 打开时锁定页面滚动并保留当前滚动位置，关闭后恢复
- `loadingManager` 是 `loading` 的别名
- 加载遮罩没有关闭按钮，由业务代码调用 `hide(id)` / `clear()` 关闭

## 主题

```js
import { useTheme } from 'wash-ui'

const { mode, theme, setTheme, toggleTheme } = useTheme()
```

- `mode`：`light`、`dark`、`auto`
- `theme`：当前实际主题
- `setTheme('auto')`、`toggleTheme()`
- 运行时修改 tokens：

```js
import { configureTokens } from 'wash-ui'

configureTokens({
    tokens: { color_accent: '#6366f1' },
    themes: { dark: { color_canvas: '#101012' } },
})
```

首屏防闪：

```html
<script>
    try {
        var saved = localStorage.getItem('wa_theme')
        var dark = saved === 'dark' || (saved !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches)
        document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    } catch (e) { }
</script>
```

## 路由

```js
import { createAppRouter } from 'wash-ui/router'

const router = createAppRouter({
    routes,
    history: 'web',
    title: to => `${to.meta?.title || '概览'} · 我的应用`,
    minLoading: 320,
    onNavigate(to) {
        console.info(to.fullPath)
    },
})
```

工厂负责顶部进度条、`document.title` 与滚动位置恢复。`minLoading` 是最短显示时间，默认 320ms。

## 组合式函数与工具

```js
import { useClipboard, useRequest } from 'wash-ui'
import { formatBytes, formatSpeed, formatMbps, formatDuration, formatCount } from 'wash-ui/utils'
```

- `useClipboard` 返回 `{ copied, copy }`
- `useRequest` 返回 `{ data, error, loading, run, cancel, reset }`
- `formatBytes`、`formatSpeed`、`formatMbps`、`formatDuration`、`formatCount` 都是纯函数

## 命名

- 所有 CSS 类名、CSS 变量、动画名使用下划线拼接，统一 `wa_` 前缀
- 状态类统一使用 `.on`
- 不使用 `!important`
- 组件与布局样式写在各自 SFC 的 `<style>` 中，构建时抽取为 `dist/style.css`
- `styles/` 保留 `base.css`、`form.css`、`loading.css` 与汇总入口 `index.css`
- `core/` 存放图标、主题、Toast、Loading、路由状态、插件与代码语言等运行时模块；`toast.css` 与 `toast.js` 同目录
- 主题通过 `[data-theme='dark']` 覆盖变量，不覆盖组件规则

主要变量：

| 分组 | 变量 |
| --- | --- |
| 画布/表面 | `--wa_color_canvas`、`--wa_color_surface`、`--wa_color_dialog` |
| 文字 | `--wa_color_text`、`--wa_color_text_muted`、`--wa_color_text_subtle`、`--wa_color_text_faint` |
| 容器 | `--wa_color_glass`、`--wa_color_border`、`--wa_color_line`、`--wa_color_soft`、`--wa_color_hover` |
| 强调 | `--wa_color_accent`、`--wa_color_success`、`--wa_color_warning`、`--wa_color_help`、`--wa_color_danger` |
| 导航选中 | `--wa_color_nav_active`、`--wa_color_on_nav_active` |
| 圆角 | `--wa_radius_card`、`--wa_radius_control`、`--wa_radius_small`、`--wa_radius_popover`、`--wa_radius_dialog`、`--wa_radius_pill` |
| 间距 | `--wa_space_1`、`--wa_space_2`、`--wa_space_3`、`--wa_popover_padding` |
| 控件高度 | `--wa_control_height`、`--wa_control_height_sm` |
| 磨砂 | `--wa_blur` |
| 阴影 | `--wa_shadow_nav`、`--wa_shadow_dialog`、`--wa_shadow_toast` |
| 动效 | `--wa_duration_fast`、`--wa_duration_base`、`--wa_ease_out` |
| 层级 | `--wa_z_header`、`--wa_z_nav`、`--wa_z_popover`、`--wa_z_dialog`、`--wa_z_toast`、`--wa_z_route` |
| 布局 | `--wa_body_width`、`--wa_font_family`、`--wa_font_mono` |

## 文档

仓库根目录就是文档站，从根执行：

```bash
pnpm install
pnpm dev
```

访问 `http://localhost:5180`。构建与目录说明见根 `README.md`。

## 发布

在仓库根目录执行：

```bash
pnpm test
pnpm build:ui
pnpm version:ui patch   # 或 minor / major
pnpm publish:ui
```

`pnpm version:ui` 会修改 `ui/package.json`、自动提交并打 tag；`pnpm publish:ui` 等价于 `pnpm --filter wash-ui publish`，`prepublishOnly` 会自动构建。首次发布或登录过期时先执行 `npm login`。`files` 只包含 `dist`、`types`、`tokens.css`、`tokens.js`、`LICENSE` 与 `README.md`。
