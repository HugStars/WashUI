<template>
    <div class="wa_row" :style="RowStyle">
        <slot />
    </div>
</template>

<script setup>
import { computed } from 'vue'
import { toSize } from '../utils/format.js'

const props = defineProps({
    /** 列间距，数字按 px 处理 */
    gap: {
        type: [Number, String],
        default: 12,
    },
    /** 行内纵向对齐，透传给 align-items */
    align: {
        type: String,
        default: '',
    },
})

const RowStyle = computed(() => ({
    gap: toSize(props.gap),
    alignItems: props.align || undefined,
}))
</script>

<style>
.wa_row {
    display: grid;
    grid-template-columns: repeat(24, minmax(0, 1fr));
    min-width: 0;
}

.wa_row>* {
    min-width: 0;
}
</style>
