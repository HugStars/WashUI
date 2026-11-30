<template>
    <DocPage category="布局" name="AppShell" title="壳层" description="页面骨架，负责顶部栏、侧栏导航与页脚。">
        <h2 class="doc_h2">基本结构</h2>
        <AppCode :code="baseCode" lang="html" />

        <h2 class="doc_h2">导航项</h2>
        <AppCode :code="navCode" lang="js" />
        <p class="doc_text doc_gap">
            导航项格式为 { name, label, icon }。active 与 name 对应，支持字符串或 Symbol。
        </p>

        <h2 class="doc_h2">导航布局</h2>
        <ApiTable kind="values" :rows="navLayouts" />

        <h2 class="doc_h2">绑定已有根元素</h2>
        <p class="doc_text">
            root 接受 CSS 选择器或 HTMLElement。传入后会把 wa_shell 类挂到目标元素上，并通过 Teleport 渲染内容，不再额外创建 .wa_shell 包裹层。
            Vue 应用挂载到 body 时可以直接写 root="body"；挂载到 #app 时写 root="#app"。不传 root 则保持默认的包裹层。
        </p>
        <AppCode :code="rootCode" lang="html" />

        <h2 class="doc_h2">移动端手势隐藏导航</h2>
        <p class="doc_text">开启 auto-hide-nav 后，手指向上滑隐藏底部导航，向下滑或页面回到顶部时显示；只在移动端断点生效。</p>
        <AppCode :code="gestureCode" lang="html" />

        <h2 class="doc_h2">加载状态</h2>
        <p class="doc_text">
            AppShell 不再内置顶部进度条。需要顶部进度条时，请按「路由进度条」页单独使用 AppRouteBar，并由 routeLoading 驱动。
        </p>

        <template #api>
            <ApiTable :rows="propsRows" />
            <ApiTable title="事件" kind="events" :rows="eventRows" />
            <ApiTable title="插槽" kind="slots" :rows="slotRows" />
        </template>
    </DocPage>
</template>

<script setup>
import { ApiTable, DocPage } from '../components/index.js'

const navLayouts = [
    { name: 'auto', desc: '默认。桌面仅图标，移动端图标和文本' },
    { name: 'inline', desc: '横向图标和文本' },
    { name: 'stacked', desc: '上下排列' },
    { name: 'icon', desc: '仅图标' },
    { name: 'text', desc: '仅文本' },
]

const propsRows = [
    { name: 'items', type: 'Array', default: '[]', desc: '导航项 { value, label, icon }' },
    { name: 'groups', type: 'Array', default: '[]', desc: '分组导航 { label?, items: [] }；优先级高于 items' },
    { name: 'active', type: 'string | number | symbol', default: "''", desc: '当前项 value，支持 v-model:active' },
    { name: 'navLayout', type: 'auto | inline | stacked | icon | text', default: 'auto', desc: '导航布局' },
    { name: 'autoHideNav', type: 'boolean', default: 'false', desc: '移动端手指上滑隐藏底部导航、下滑显示，页面回到顶部时强制显示' },
    { name: 'autoHideThreshold', type: 'number', default: '10', desc: '手势判定阈值（px）；横向位移大于纵向时不触发' },
    { name: 'root', type: 'string | HTMLElement', default: 'null', desc: '绑定已有根元素；不传时创建 .wa_shell' },
]

const eventRows = [
    { name: 'update:active', type: 'string | symbol', desc: '选中项变化，支持 v-model:active' },
    { name: 'navigate', type: 'item', desc: '点击导航项' },
]

const slotRows = [
    { name: 'default', type: '—', desc: '页面主体' },
    { name: 'footer', type: '—', desc: '页脚，存在时才渲染' },
]

const rootCode = `// 文档站：createApp(App).mount('body')
// 直接复用 body 作为 .wa_shell，不再多一层 div
<AppShell root="body" :items="nav" v-model:active="active">
    <RouterView />
</AppShell>

// 挂载到 #app 时
<AppShell root="#app" :items="nav">
    <RouterView />
</AppShell>`

const gestureCode = `<AppShell :items="nav" v-model:active="active" auto-hide-nav :auto-hide-threshold="12">
    <!-- 页面内容 -->
</AppShell>`

const baseCode = `<AppShell :items="nav" v-model:active="active" :nav-layout="navLayout" @navigate="go">
    <PageHeader :title="title" />

    <RouterView v-slot="{ Component }">
        <PageTransition>
            <component :is="Component" />
        </PageTransition>
    </RouterView>

    <template #footer>
        页脚内容
    </template>
</AppShell>`

const navCode = `const nav = [
    { value: 'home', label: '开始', icon: 'home' },
    { value: 'components', label: '组件', icon: 'list' },
]

function go(item) {
    if (route.name !== item.value) router.navigate({ name: item.value })
}`
</script>
