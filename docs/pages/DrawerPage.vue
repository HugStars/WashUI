<template>
    <DocPage category="反馈" name="AppDrawer" title="抽屉"
        description="从屏幕边缘滑入的模态面板，适合筛选、菜单与详情；支持四个方向、遮罩关闭、Esc 与焦点陷阱。">
        <DemoBlock title="基础"
            description="placement 控制滑入方向；size 在左右方向表示宽度，在上下方向表示高度。抽屉打开时会锁定页面滚动并把背景设为 inert。">
            <div class="doc_stack">
                <div class="doc_row">
                    <AppChip v-for="item in placements" :key="item.value" :selected="placement === item.value"
                        @click="placement = item.value">{{ item.label }}</AppChip>
                </div>
                <div class="doc_row">
                    <AppButton variant="primary" @click="open = true">打开抽屉</AppButton>
                </div>
            </div>

            <AppDrawer v-model:open="open" title="筛选条件" :placement="placement" :size="drawerSize">
                <AppStack gap="14">
                    <AppInput v-model="keyword" label="关键词" placeholder="输入名称或编号" clearable />
                    <AppSelect v-model="status" label="状态" :options="statusOptions" />
                    <AppTextarea v-model="remark" label="备注" :rows="3" placeholder="可选" />
                </AppStack>

                <template #footer>
                    <AppButton variant="line" @click="open = false">取消</AppButton>
                    <AppButton variant="primary" @click="Apply">应用</AppButton>
                </template>
            </AppDrawer>
        </DemoBlock>

        <DemoBlock title="无标题与自定义底部"
            description="不传 title 时使用 aria-label 作为无障碍名称；footer 插槽可以放任意操作。">
            <div class="doc_row">
                <AppButton variant="line" @click="plainOpen = true">打开无标题抽屉</AppButton>
            </div>

            <AppDrawer v-model:open="plainOpen" aria-label="快捷操作" placement="bottom" :size="240">
                <AppStack direction="row" gap="10" wrap>
                    <AppButton variant="line">导出</AppButton>
                    <AppButton variant="line">分享</AppButton>
                    <AppButton variant="danger">删除</AppButton>
                </AppStack>
            </AppDrawer>
        </DemoBlock>

        <template #api>
            <ApiTable :rows="propsRows" />
            <ApiTable title="事件" kind="events" :rows="eventRows" />
            <ApiTable title="插槽" kind="slots" :rows="slotRows" />
        </template>
    </DocPage>
</template>

<script setup>
import { computed, ref } from 'vue'
import { toast } from 'wash-ui'
import { ApiTable, DemoBlock, DocPage } from '../components/index.js'

const open = ref(false)
const plainOpen = ref(false)
const placement = ref('right')
const keyword = ref('')
const status = ref('')
const remark = ref('')

const placements = [
    { label: '右侧', value: 'right' },
    { label: '左侧', value: 'left' },
    { label: '顶部', value: 'top' },
    { label: '底部', value: 'bottom' },
]

const statusOptions = [
    { label: '全部', value: 'all' },
    { label: '启用', value: 'enabled' },
    { label: '停用', value: 'disabled' },
]

const drawerSize = computed(
    () => placement.value === 'left' || placement.value === 'right' ? 380 : 300
)

function Apply() {
    open.value = false
    toast.success('筛选已应用')
}

const propsRows = [
    { name: 'open', type: 'boolean', default: 'false', desc: '是否打开，支持 v-model:open' },
    { name: 'title', type: 'string', default: "''", desc: '标题；没有标题时使用 ariaLabel' },
    { name: 'ariaLabel', type: 'string', default: '抽屉', desc: '没有标题时的无障碍名称' },
    { name: 'placement', type: 'right | left | top | bottom', default: 'right', desc: '滑入方向' },
    { name: 'size', type: 'number | string', default: "''", desc: '左右宽度或上下高度；默认 380 / 320' },
    { name: 'closable', type: 'boolean', default: 'true', desc: '显示右上角关闭按钮' },
    { name: 'closeOnMask', type: 'boolean', default: 'true', desc: '点击遮罩关闭' },
    { name: 'closeOnEsc', type: 'boolean', default: 'true', desc: '按 Esc 关闭' },
    { name: 'frosted', type: 'boolean', default: 'false', desc: '磨砂玻璃面板' },
]

const eventRows = [
    { name: 'update:open', type: 'boolean', desc: '请求打开或关闭' },
    { name: 'close', type: '—', desc: '离场动画结束后触发' },
]

const slotRows = [
    { name: 'default', type: '—', desc: '抽屉内容' },
    { name: 'title', type: '—', desc: '自定义标题' },
    { name: 'footer', type: '—', desc: '底部操作区' },
]
</script>
