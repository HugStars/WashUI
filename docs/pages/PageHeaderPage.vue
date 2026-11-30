<template>
    <DocPage category="布局" name="PageHeader" title="页面标题" description="自动投递到 AppShell 顶部栏的标题组件，可以附带操作区。">
        <DemoBlock title="标题与操作" description="默认插槽替换标题，actions 显示在右侧；标题 key 变化时默认带淡出上移、淡入过渡。" :code="baseCode">
            <div class="doc_header_demo">
                <div class="wa_page_header">
                    <h1>页面标题</h1>
                    <div class="wa_page_actions">
                        <AppButton size="sm" variant="line">操作</AppButton>
                    </div>
                </div>
            </div>
        </DemoBlock>

        <DemoBlock title="居中与图标"
            description="align=center 让标题居中；icon-left / icon-right 在标题两侧放图标，title 插槽可以完全自定义标题内容。"
            :code="centerCode">
            <div class="doc_stack">
                <div class="doc_header_demo">
                    <div class="wa_page_header wa_page_header_center">
                        <span class="wa_page_icon"><AppIcon name="layout" :size="18" /></span>
                        <h1>居中标题</h1>
                        <span class="wa_page_icon"><AppIcon name="chevron" :size="16" /></span>
                    </div>
                </div>
                <div class="doc_header_demo">
                    <div class="wa_page_header">
                        <span class="wa_page_icon"><AppIcon name="grid" :size="18" /></span>
                        <h1>带图标的标题</h1>
                        <div class="wa_page_actions">
                            <AppButton size="sm" variant="line">操作</AppButton>
                        </div>
                    </div>
                </div>
            </div>
        </DemoBlock>

        <h2 class="doc_h2">过渡模式</h2>
        <p class="doc_text">
            默认 transition="title" 只过渡标题；使用 title 属性时自动以标题为 key，使用默认插槽或 title 插槽时传 transition-key。
            需要整个 PageHeader 一起重新进入时，设置 transition="header"，并用路由 fullPath 或唯一 name 作为 transition-key。
        </p>
        <AppCode :code="transitionCode" lang="html" />
        <p class="doc_note">
            transition="header" 会重建 center 与 actions，适合这些区域完全跟随路由且没有输入焦点；搜索框、主题切换等持久操作建议保留默认的标题过渡。
        </p>

        <h2 class="doc_h2">使用位置</h2>
        <AppCode :code="layoutCode" lang="html" />
        <ul class="doc_list doc_gap">
            <li>必须放在 AppShell 内，否则不会渲染。</li>
            <li>放在 RouterView 与 PageTransition 外，路由切换时标题或整块 Header 由自身过渡，不会随页面一起闪空。</li>
            <li>标题文案跟随路由时放在 meta.title；依赖页面内部状态的操作需要把状态提升到布局层。</li>
        </ul>

        <template #api>
            <ApiTable :rows="propsRows" />
            <ApiTable title="插槽" kind="slots" :rows="slotRows" />
        </template>
    </DocPage>
</template>

<script setup>
import { ApiTable, DemoBlock, DocPage } from '../components/index.js'

const propsRows = [
    { name: 'title', type: 'string', default: "''", desc: '标题文案' },
    { name: 'align', type: 'left | center', default: 'left', desc: '标题对齐；center 时标题占满剩余空间并居中' },
    { name: 'transition', type: 'title | header', default: 'title', desc: 'title 只过渡标题；header 整块重新进入' },
    { name: 'transitionKey', type: 'string | number | symbol', default: 'title', desc: '过渡 key；使用插槽或 header 模式时显式传入，固定值可关闭动画' },
]

const slotRows = [
    { name: 'default', type: '—', desc: '自定义标题内容（兼容旧写法）' },
    { name: 'title', type: '—', desc: '自定义标题内容' },
    { name: 'icon', type: '—', desc: '标题左侧图标的简写' },
    { name: 'icon-left', type: '—', desc: '标题左侧图标' },
    { name: 'icon-right', type: '—', desc: '标题右侧图标' },
    { name: 'center', type: '—', desc: '标题与操作之间的中间区域' },
    { name: 'actions', type: '—', desc: '标题右侧操作' },
]

const centerCode = `<PageHeader align="center">
    <template #icon-left>
        <AppIcon name="layout" :size="18" />
    </template>
    <template #title>居中标题</template>
    <template #icon-right>
        <AppIcon name="chevron" :size="16" />
    </template>
</PageHeader>`

const baseCode = `<PageHeader :title="route.meta.title">
    <template #actions>
        <AppButton size="sm" variant="line">操作</AppButton>
    </template>
</PageHeader>`

const layoutCode = `<AppShell :items="nav" :active="route.name" @navigate="go">
    <PageHeader :title="title" />

    <RouterView v-slot="{ Component }">
        <PageTransition>
            <component :is="Component" />
        </PageTransition>
    </RouterView>
</AppShell>`

const transitionCode = `<!-- 默认：只过渡标题，操作区保持稳定 -->
<PageHeader :title="route.meta.title" />

<!-- 自定义标题：用 transition-key 触发标题切换 -->
<PageHeader :transition-key="route.name">
    {{ route.meta.title }}
</PageHeader>

<!-- 整块 PageHeader 重新进入 -->
<PageHeader transition="header" :transition-key="route.fullPath" :title="route.meta.title">
    <template #actions>...</template>
</PageHeader>`
</script>

<style>
.doc_header_demo {
    padding: 14px 18px;
    border-radius: var(--wa_radius_control);
    background: var(--wa_color_soft);
}

.doc_header_demo .wa_page_header h1 {
    font-size: 18px;
}
</style>
