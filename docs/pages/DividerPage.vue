<template>
    <DocPage category="布局" name="AppDivider" title="分隔线"
        description="横向或纵向的内容分隔，支持虚线、两端收缩、间距与中间文案。">
        <DemoBlock title="基础" description="默认横向分隔，spacing 控制与相邻内容的距离。">
            <div class="doc_stack">
                <p>上方内容</p>
                <AppDivider />
                <p>下方内容</p>
            </div>
        </DemoBlock>

        <DemoBlock title="文案位置" description="默认插槽或 text 显示在分隔线中间，label-position 支持 left / center / right。">
            <div class="doc_stack">
                <AppDivider text="默认居中" />
                <AppDivider text="靠左" label-position="left" />
                <AppDivider text="靠右" label-position="right" />
            </div>
        </DemoBlock>

        <DemoBlock title="虚线与收缩" description="dashed 使用虚线；inset 沿分隔线方向收缩两端。">
            <div class="doc_stack">
                <AppDivider dashed />
                <AppDivider dashed :inset="40" />
            </div>
        </DemoBlock>

        <DemoBlock title="纵向" description="vertical 在水平排列中分隔内容，容器需要有明确高度。">
            <div class="doc_inline_row">
                <span>概览</span>
                <AppDivider vertical />
                <span>成员</span>
                <AppDivider vertical dashed />
                <span>设置</span>
            </div>
        </DemoBlock>

        <template #api>
            <ApiTable :rows="propsRows" />
            <ApiTable title="插槽" kind="slots" :rows="slotRows" />
        </template>
    </DocPage>
</template>

<script setup>
import { ApiTable, DemoBlock, DocPage } from '../components/index.js'

const propsRows = [
    { name: 'vertical', type: 'boolean', default: 'false', desc: '纵向分隔线' },
    { name: 'dashed', type: 'boolean', default: 'false', desc: '使用虚线' },
    { name: 'inset', type: 'number | string', default: '0', desc: '沿分隔线方向收缩两端，数字按 px 处理' },
    { name: 'spacing', type: 'number | string', default: '16', desc: '与相邻内容的间距，数字按 px 处理' },
    { name: 'text', type: 'string', default: "''", desc: '分隔线文案，默认插槽优先' },
    { name: 'labelPosition', type: 'left | center | right', default: 'center', desc: '文案位置' },
]

const slotRows = [
    { name: 'default', type: '—', desc: '自定义分隔线文案' },
]
</script>

<style>
.doc_inline_row {
    display: flex;
    align-items: center;
    height: 32px;
    gap: 4px;
    color: var(--wa_color_text_muted);
}
</style>
