<template>
    <DocPage category="布局" name="AppStack" title="布局原子"
        description="AppStack、AppGrid、AppRow / AppCol 覆盖一维排列、自适应网格与 24 栅格三种基础布局，避免每个页面重复写局部 CSS。">
        <DemoBlock title="Stack 纵向与横向"
            description="direction 控制主轴，gap 接受数字或 CSS 长度；wrap 只对横向排列生效。">
            <div class="doc_stack">
                <AppStack direction="row" gap="10" wrap>
                    <span v-for="item in tags" :key="item" class="doc_box doc_box_sm">{{ item }}</span>
                </AppStack>
                <AppStack gap="8">
                    <span v-for="item in tags.slice(0, 2)" :key="item" class="doc_box">{{ item }}</span>
                </AppStack>
            </div>
        </DemoBlock>

        <DemoBlock title="Grid 固定列与自适应"
            description="columns 设置固定列数；min 设置后按容器宽度自动换列，更适合卡片列表。">
            <div class="doc_stack">
                <AppGrid :columns="3" gap="10">
                    <span v-for="index in 6" :key="index" class="doc_box">列 {{ index }}</span>
                </AppGrid>
                <AppGrid min="140" gap="10">
                    <span v-for="index in 4" :key="index" class="doc_box">自适应 {{ index }}</span>
                </AppGrid>
            </div>
        </DemoBlock>

        <DemoBlock title="Row / Col 24 栅格"
            description="AppRow 内部是 24 列网格；AppCol 的 span 控制宽度，sm 控制 ≤860px 时的宽度。">
            <div class="doc_stack">
                <AppRow :gap="10">
                    <AppCol :span="8"><span class="doc_box">span 8</span></AppCol>
                    <AppCol :span="16"><span class="doc_box">span 16</span></AppCol>
                </AppRow>
                <AppRow :gap="10">
                    <AppCol :span="6" :sm="12"><span class="doc_box">6 / 12</span></AppCol>
                    <AppCol :span="6" :sm="12"><span class="doc_box">6 / 12</span></AppCol>
                    <AppCol :span="6" :sm="12"><span class="doc_box">6 / 12</span></AppCol>
                    <AppCol :span="6" :sm="12"><span class="doc_box">6 / 12</span></AppCol>
                </AppRow>
            </div>
        </DemoBlock>

        <template #api>
            <ApiTable title="AppStack" :rows="stackProps" />
            <ApiTable title="AppGrid" :rows="gridProps" />
            <ApiTable title="AppRow" :rows="rowProps" />
            <ApiTable title="AppCol" :rows="colProps" />
            <ApiTable title="插槽" kind="slots" :rows="slotRows" />
        </template>
    </DocPage>
</template>

<script setup>
import { ApiTable, DemoBlock, DocPage } from '../components/index.js'

const tags = ['概览', '成员', '权限', '日志']

const stackProps = [
    { name: 'direction', type: 'row | column', default: 'column', desc: '主轴方向' },
    { name: 'gap', type: 'number | string', default: '12', desc: '子项间距' },
    { name: 'align', type: 'string', default: "''", desc: '交叉轴对齐，透传给 align-items' },
    { name: 'justify', type: 'string', default: "''", desc: '主轴对齐，透传给 justify-content' },
    { name: 'wrap', type: 'boolean', default: 'false', desc: '横向排列时允许换行' },
    { name: 'inline', type: 'boolean', default: 'false', desc: '使用 inline-flex' },
    { name: 'as', type: 'string', default: 'div', desc: '渲染标签' },
]

const gridProps = [
    { name: 'columns', type: 'number | string', default: '12', desc: '固定列数；设置 min 时忽略' },
    { name: 'min', type: 'number | string', default: "''", desc: '自适应最小列宽，设置后按容器宽度换列' },
    { name: 'gap', type: 'number | string', default: '12', desc: '子项间距' },
    { name: 'align', type: 'string', default: "''", desc: '交叉轴对齐' },
    { name: 'dense', type: 'boolean', default: 'false', desc: '自动填充空位' },
    { name: 'as', type: 'string', default: 'div', desc: '渲染标签' },
]

const rowProps = [
    { name: 'gap', type: 'number | string', default: '12', desc: '列间距' },
    { name: 'align', type: 'string', default: "''", desc: '行内纵向对齐' },
]

const colProps = [
    { name: 'span', type: 'number', default: '24', desc: '24 栅格中占据的列数' },
    { name: 'sm', type: 'number', default: '继承 span', desc: '≤860px 时占据的列数' },
    { name: 'as', type: 'string', default: 'div', desc: '渲染标签' },
]

const slotRows = [
    { name: 'default', type: '—', desc: '布局内容' },
]
</script>

<style>
.doc_stack {
    min-width: 0;
}

.doc_box {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    padding: 8px 12px;
    border: 1px dashed var(--wa_color_line);
    border-radius: var(--wa_radius_control);
    color: var(--wa_color_text_muted);
    background: var(--wa_color_soft);
    font-size: 12px;
    text-align: center;
}

.doc_box_sm {
    min-height: 32px;
    padding: 4px 10px;
}
</style>
