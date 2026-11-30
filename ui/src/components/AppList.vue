<template>
    <div class="wa_list" :class="[`wa_list_${variant}`, { wa_list_divided: divided, wa_list_inset: HasInset }]"
        :style="ListStyle">
        <slot />
    </div>
</template>

<script setup>
import { computed, provide } from 'vue'
import { LIST_CONTEXT } from '../composables/useListContext.js'

const props = defineProps({
    /**
     * plain：普通列表；group：圆角卡片分组（首尾行随外框圆角裁切）
     * @type {'plain' | 'group'}
     */
    variant: {
        type: String,
        default: 'plain',
    },
    /** 行与行之间显示分割线 */
    divided: {
        type: Boolean,
        default: true,
    },
    /**
     * 分割线左右内缩：true 使用 14px，数字按 px 处理，字符串可为任意 CSS 长度
     * @type {boolean | number | string}
     */
    inset: {
        type: [Boolean, Number, String],
        default: false,
    },
    /** 所有未显式设置 clickable 的行默认可点击 */
    clickable: Boolean,
})

const HasInset = computed(() => props.inset !== false && props.inset !== '')
const ListStyle = computed(() => {
    if (!HasInset.value) return undefined
    const value = props.inset === true
        ? '14px'
        : typeof props.inset === 'number' ? `${props.inset}px` : props.inset
    return { '--wa_list_inset': value }
})

provide(LIST_CONTEXT, {
    get clickable() {
        return props.clickable
    },
})
</script>

<style>
.wa_list {
    display: grid;
    min-width: 0;
}

/* * group：外层圆角 + overflow 裁切，首尾行自然获得相同圆角 */
.wa_list_group {
    overflow: hidden;
    border: 1px solid var(--wa_color_line);
    border-radius: var(--wa_radius_popover);
    background: var(--wa_color_surface);
}

.wa_list_divided .wa_list_row+.wa_list_row {
    border-top: 1px solid var(--wa_color_line);
}

/* * 选中行与它相邻的上下分割线一起隐藏，避免线条穿过高亮块 */
.wa_list_divided .wa_list_row.on,
.wa_list_divided .wa_list_row.on+.wa_list_row,
.wa_list_divided .wa_list_row:has(+ .wa_list_row.on) {
    border-top-color: transparent;
}

/* * inset：分割线左右内缩，用伪元素画线，避免影响行内容宽度 */
.wa_list_inset.wa_list_divided .wa_list_row+.wa_list_row {
    position: relative;
    border-top-color: transparent;
}

.wa_list_inset.wa_list_divided .wa_list_row+.wa_list_row::before {
    content: '';
    position: absolute;
    top: -1px;
    right: var(--wa_list_inset, 14px);
    left: var(--wa_list_inset, 14px);
    height: 1px;
    background: var(--wa_color_line);
}

.wa_list_inset.wa_list_divided .wa_list_row.on::before,
.wa_list_inset.wa_list_divided .wa_list_row.on+.wa_list_row::before,
.wa_list_inset.wa_list_divided .wa_list_row:has(+ .wa_list_row.on)::before {
    background: transparent;
}
</style>
