<template>
    <DocPage category="反馈" name="AppImagePreview" title="图片预览"
        description="全屏图片浏览，支持滚轮 / 双指缩放、拖动、左右切换、键盘操作与单列列表模式。">
        <DemoBlock title="基础"
            description="点击任意缩略图打开预览。单图模式下向上滚动或双指张开可放大，双击在 1x / 2x 之间切换；放大后可拖动画面。">
            <div class="doc_preview_grid">
                <button v-for="(image, imageIndex) in images" :key="imageIndex" type="button"
                    class="doc_preview_thumb" :aria-label="`预览第 ${imageIndex + 1} 张图片`"
                    @click="Open(imageIndex)">
                    <img :src="image.origin || image.src" :alt="image.alt" loading="lazy" />
                </button>
            </div>

            <AppImagePreview v-model:open="open" v-model:index="index" :images="images" />
        </DemoBlock>

        <DemoBlock title="列表模式"
            description="mode='list' 打开时直接显示单列列表，右上角按钮可在单图与列表之间切换；列表模式适合连续浏览长图。">
            <div class="doc_row">
                <AppButton variant="primary" @click="OpenList">打开列表模式</AppButton>
            </div>

            <AppImagePreview v-model:open="listOpen" v-model:index="listIndex" :images="images" mode="list" />
        </DemoBlock>

        <DemoBlock title="自定义提示与底部" description="hint 覆盖默认操作提示；footer 插槽接收当前 index 与 image。">
            <div class="doc_row">
                <AppButton variant="line" @click="footerOpen = true">打开自定义预览</AppButton>
            </div>

            <AppImagePreview v-model:open="footerOpen" :images="images" hint="WashUI 图片预览">
                <template #footer="{ index: imageIndex, image }">
                    <span class="doc_preview_footer">{{ imageIndex + 1 }} / {{ images.length }} · {{ image.alt }}</span>
                </template>
            </AppImagePreview>
        </DemoBlock>

        <template #api>
            <ApiTable :rows="propsRows" />
            <ApiTable title="事件" kind="events" :rows="eventRows" />
            <ApiTable title="插槽" kind="slots" :rows="slotRows" />
        </template>
    </DocPage>
</template>

<script setup>
import { ref } from 'vue'
import { AppImagePreview } from 'wash-ui'
import { ApiTable, DemoBlock, DocPage } from '../components/index.js'

const open = ref(false)
const index = ref(0)
const listOpen = ref(false)
const listIndex = ref(0)
const footerOpen = ref(false)

// 用内联 SVG 生成示例图，断网和离线文档也能正常显示
function CreateImage(label, width, height, from, to) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
        <defs>
            <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="${from}" />
                <stop offset="1" stop-color="${to}" />
            </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#g)" />
        <text x="50%" y="50%" fill="#ffffff" font-family="sans-serif" font-size="48"
            text-anchor="middle" dominant-baseline="middle">${label}</text>
    </svg>`

    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

const images = [
    { src: CreateImage('WashUI 1', 1200, 800, '#05cfa4', '#0b1f1a'), alt: '青绿色渐变示例' },
    { src: CreateImage('WashUI 2', 900, 1400, '#7c9cff', '#151b3d'), alt: '蓝色竖向示例' },
    { src: CreateImage('WashUI 3', 1600, 900, '#ffb35c', '#3d2310'), alt: '橙色横向示例' },
    { src: CreateImage('WashUI 4', 1000, 1000, '#ff7b8a', '#3d1018'), alt: '红色方形示例' },
]

// 从指定缩略图打开
function Open(imageIndex) {
    index.value = imageIndex
    open.value = true
}

// 直接以列表模式打开
function OpenList() {
    listIndex.value = 0
    listOpen.value = true
}

const propsRows = [
    { name: 'open', type: 'boolean', default: 'false', desc: '是否打开，支持 v-model:open' },
    { name: 'images', type: 'Array', default: '[]', desc: '图片列表；元素为字符串或 { src, origin?, alt? }' },
    { name: 'index', type: 'number', default: '0', desc: '当前图片下标，支持 v-model:index' },
    { name: 'mode', type: 'single | list', default: 'single', desc: '初始显示模式，支持 v-model:mode' },
    { name: 'loop', type: 'boolean', default: 'true', desc: '切换图片时首尾循环' },
    { name: 'closable', type: 'boolean', default: 'true', desc: '显示关闭按钮' },
    { name: 'closeOnMask', type: 'boolean', default: 'true', desc: '点击遮罩空白处关闭' },
    { name: 'closeOnEsc', type: 'boolean', default: 'true', desc: '按 Esc 关闭' },
    { name: 'showList', type: 'boolean', default: 'true', desc: '显示单图 / 列表模式切换按钮' },
    { name: 'wheelZoom', type: 'boolean', default: 'true', desc: '允许滚轮缩放' },
    { name: 'doubleClickZoom', type: 'boolean', default: 'true', desc: '允许双击放大' },
    { name: 'maxScale', type: 'number', default: '4', desc: '最大缩放倍数' },
    { name: 'ariaLabel', type: 'string', default: '图片预览', desc: '对话框无障碍名称' },
    { name: 'errorText', type: 'string', default: '图片加载失败', desc: '加载失败提示' },
    { name: 'emptyText', type: 'string', default: '暂无图片', desc: '图片列表为空时的提示' },
    { name: 'hint', type: 'string', default: "''", desc: '底部操作提示；不传时按触摸 / 桌面自动选择' },
]

const eventRows = [
    { name: 'update:open', type: 'boolean', desc: '请求打开或关闭' },
    { name: 'update:index', type: 'number', desc: '当前图片变化' },
    { name: 'update:mode', type: 'single | list', desc: '单图 / 列表模式变化' },
    { name: 'close', type: '—', desc: '离场动画结束后触发' },
]

const slotRows = [
    { name: 'footer', type: '{ index, image }', desc: '单图模式底部右侧内容' },
]
</script>

<style>
.doc_preview_grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: 10px;
    max-width: 640px;
}

.doc_preview_thumb {
    display: block;
    aspect-ratio: 4 / 3;
    padding: 0;
    border: 1px solid var(--wa_color_line);
    border-radius: var(--wa_radius_control);
    overflow: hidden;
    background: var(--wa_color_field);
    cursor: zoom-in;
}

.doc_preview_thumb img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform var(--wa_duration_base) var(--wa_ease_out);
}

.doc_preview_thumb:hover img {
    transform: scale(1.04);
}

.doc_preview_thumb:focus-visible {
    outline: 2px solid var(--wa_color_accent);
    outline-offset: 2px;
}

.doc_preview_footer {
    color: var(--wa_color_text_muted);
    font-size: 12px;
}

@media (prefers-reduced-motion: reduce) {

    .doc_preview_thumb img {
        transition: none;
    }
}
</style>
