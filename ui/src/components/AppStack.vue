<template>
    <component :is="as" class="wa_stack" :class="[`wa_stack_${direction}`, { wa_stack_inline: inline }]"
        :style="StackStyle">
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
    /**
     * 排列方向
     * @type {'row' | 'column'}
     */
    direction: {
        type: String,
        default: 'column',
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
    /** 主轴对齐，透传给 justify-content */
    justify: {
        type: String,
        default: '',
    },
    wrap: Boolean,
    inline: Boolean,
})

const StackStyle = computed(() => ({
    flexDirection: props.direction,
    gap: ToSize(props.gap),
    alignItems: props.align || undefined,
    justifyContent: props.justify || undefined,
    flexWrap: props.wrap ? 'wrap' : undefined,
}))
</script>

<style>
.wa_stack {
    display: flex;
    min-width: 0;
}

.wa_stack_inline {
    display: inline-flex;
}
</style>
