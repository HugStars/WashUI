<template>
    <DocPage category="加载" name="AppProgress" title="进度条"
        description="展示任务完成百分比，支持条形与环形、语义色、标签和不确定进度。">
        <DemoBlock title="条形" description="value 与 max 决定百分比；show-label 在右侧显示百分比。">
            <AppStack gap="14">
                <AppProgress :value="32" show-label />
                <AppProgress :value="68" tone="success" show-label />
                <AppProgress :value="90" tone="warning" show-label />
                <AppProgress :value="100" tone="danger" label="失败" show-label />
            </AppStack>
        </DemoBlock>

        <DemoBlock title="尺寸与不确定进度" description="size=sm 使用 4px 高轨道；indeterminate 表示任务进行中但无法计算百分比。">
            <AppStack gap="14">
                <AppProgress :value="56" size="sm" show-label />
                <AppProgress indeterminate show-label label="处理中" />
            </AppStack>
        </DemoBlock>

        <DemoBlock title="环形" description="type=circle 使用 SVG 描边，diameter 与 stroke-width 控制尺寸；show-label 显示在圆心。">
            <div class="doc_row">
                <AppProgress type="circle" :value="42" show-label />
                <AppProgress type="circle" :value="76" tone="success" :diameter="88" :stroke-width="9" show-label />
                <AppProgress type="circle" :value="24" tone="danger" :diameter="60" :stroke-width="6" show-label />
                <AppProgress type="circle" indeterminate tone="warning" show-label label="同步中" />
            </div>
        </DemoBlock>

        <DemoBlock title="动态更新" description="value 变化时条形与环形都会平滑过渡。">
            <div class="doc_stack">
                <AppProgress :value="progress" show-label />
                <div class="doc_row">
                    <AppButton size="sm" variant="line" @click="Step(-10)">-10</AppButton>
                    <AppButton size="sm" variant="line" @click="Step(10)">+10</AppButton>
                </div>
            </div>
        </DemoBlock>

        <template #api>
            <ApiTable :rows="propsRows" />
        </template>
    </DocPage>
</template>

<script setup>
import { ref } from 'vue'
import { ApiTable, DemoBlock, DocPage } from '../components/index.js'

const progress = ref(40)

function Step(delta) {
    progress.value = Math.min(100, Math.max(0, progress.value + delta))
}

const propsRows = [
    { name: 'value', type: 'number | string', default: '0', desc: '当前进度' },
    { name: 'max', type: 'number | string', default: '100', desc: '进度上限' },
    { name: 'type', type: 'bar | circle', default: 'bar', desc: '条形或环形' },
    { name: 'tone', type: 'default | accent | success | warning | danger', default: 'default', desc: '语义色' },
    { name: 'size', type: 'sm | md', default: 'md', desc: '条形轨道高度' },
    { name: 'indeterminate', type: 'boolean', default: 'false', desc: '不确定进度，隐藏具体百分比' },
    { name: 'showLabel', type: 'boolean', default: 'false', desc: '显示百分比或自定义文案' },
    { name: 'label', type: 'string', default: "''", desc: '自定义文案，默认显示整数百分比' },
    { name: 'diameter', type: 'number | string', default: '72', desc: '环形直径，数字按 px 处理' },
    { name: 'strokeWidth', type: 'number', default: '8', desc: '环形线宽' },
    { name: 'ariaLabel', type: 'string', default: '进度', desc: '无障碍名称' },
]
</script>
