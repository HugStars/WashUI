<template>
    <component :is="as" class="wa_grid" :style="GridStyle">
        <slot />
    </component>
</template>

<script setup>
import { computed } from 'vue'
import { toSize as ToSize } from '../utils/format.js'

const props = defineProps({
    /** 渲染标签 */
    as: {
        type: String,
        default: 'div',
    },
    /** 固定列数；设置 min 时忽略 */
    columns: {
        type: [Number, String],
        default: 12,
    },
    /** 自适应最小列宽，数字按 px 处理；设置后按容器宽度自动换列 */
    min: {
        type: [Number, String],
        default: '',
    },
    /** 子项间距，数字按 px 处理 */
    gap: {
        type: [Number, String],
        default: 12,
    },
    /** 交叉轴对齐，透传给 align-items */
    align: {
        type: String,
        default: '',
    },
    /** 使用 dense 自动填充空位 */
    dense: Boolean,
})

const GridStyle = computed(() => {
    const min = ToSize(props.min)
    const raw = props.columns
    const count = Number(raw)
    let columns = raw

    if (Number.isFinite(count) && count > 0) {
        columns = `repeat(${Math.floor(count)}, minmax(0, 1fr))`
    }

    if (min) columns = `repeat(auto-fit, minmax(min(${min}, 100%), 1fr))`

    return {
        gridTemplateColumns: columns,
        gap: ToSize(props.gap),
        alignItems: props.align || undefined,
        gridAutoFlow: props.dense ? 'row dense' : undefined,
    }
})
</script>

<style>
.wa_grid {
    display: grid;
    min-width: 0;
}

.wa_grid>* {
    min-width: 0;
}
</style>
