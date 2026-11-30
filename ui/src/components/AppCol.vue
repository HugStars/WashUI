<template>
    <component :is="as" class="wa_col" :style="ColStyle">
        <slot />
    </component>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
    /** 渲染标签 */
    as: {
        type: String,
        default: 'div',
    },
    /** 24 栅格中占据的列数 */
    span: {
        type: [Number, String],
        default: 24,
    },
    /** 窄屏（≤860px）下占据的列数，默认沿用 span */
    sm: {
        type: [Number, String],
        default: undefined,
    },
})

function Clamp(value) {
    const number = Number(value)
    if (!Number.isFinite(number)) return 24
    return Math.min(24, Math.max(1, Math.floor(number)))
}

const ColStyle = computed(() => ({
    '--wa_col_span': Clamp(props.span),
    '--wa_col_span_sm': Clamp(props.sm ?? props.span),
}))
</script>

<style>
.wa_col {
    grid-column: span var(--wa_col_span, 24);
    min-width: 0;
}

@media (max-width: 860px) {
    .wa_col {
        grid-column: span var(--wa_col_span_sm, var(--wa_col_span, 24));
    }
}
</style>
