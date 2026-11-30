<template>
    <div class="wa_divider" :class="[
        vertical ? 'wa_divider_vertical' : 'wa_divider_horizontal',
        {
            wa_divider_dashed: dashed,
            wa_divider_with_label: !vertical && HasLabel,
            [`wa_divider_label_${labelPosition}`]: !vertical && HasLabel,
        },
    ]" :style="DividerStyle" role="separator" :aria-orientation="vertical ? 'vertical' : 'horizontal'">
        <span v-if="vertical" class="wa_divider_line" aria-hidden="true"></span>
        <template v-else>
            <span class="wa_divider_line" aria-hidden="true"></span>
            <span v-if="HasLabel" class="wa_divider_label">
                <slot>{{ text }}</slot>
            </span>
            <span class="wa_divider_line" aria-hidden="true"></span>
        </template>
    </div>
</template>

<script setup>
import { computed, useSlots } from 'vue'
import { toSize as ToSize } from '../utils/format.js'

const props = defineProps({
    vertical: Boolean,
    dashed: Boolean,
    /** 沿分隔线方向收缩两端，数字按 px 处理 */
    inset: {
        type: [Number, String],
        default: 0,
    },
    /** 分隔线与相邻内容的间距，数字按 px 处理 */
    spacing: {
        type: [Number, String],
        default: 16,
    },
    text: {
        type: String,
        default: '',
    },
    /**
     * 文案位置
     * @type {'left' | 'center' | 'right'}
     */
    labelPosition: {
        type: String,
        default: 'center',
    },
})

const slots = useSlots()
const HasLabel = computed(() => Boolean(props.text || slots.default))

const DividerStyle = computed(() => ({
    '--wa_divider_space': ToSize(props.spacing),
    '--wa_divider_inset': ToSize(props.inset),
}))
</script>

<style>
.wa_divider {
    flex: none;
    min-width: 0;
    border: 0;
}

.wa_divider_horizontal {
    display: flex;
    align-items: center;
    gap: var(--wa_space_3);
    width: 100%;
    margin: var(--wa_divider_space) var(--wa_divider_inset);
}

.wa_divider_vertical {
    display: inline-flex;
    align-self: stretch;
    width: 1px;
    min-height: 1em;
    margin: var(--wa_divider_inset) var(--wa_divider_space);
}

.wa_divider_line {
    flex: 1;
    height: 1px;
    background: var(--wa_color_line);
}

.wa_divider_vertical .wa_divider_line {
    width: 1px;
    height: 100%;
}

.wa_divider_dashed .wa_divider_line {
    background: repeating-linear-gradient(
        90deg,
        var(--wa_color_line) 0 6px,
        transparent 6px 10px
    );
}

.wa_divider_vertical.wa_divider_dashed .wa_divider_line {
    background: repeating-linear-gradient(
        180deg,
        var(--wa_color_line) 0 6px,
        transparent 6px 10px
    );
}

.wa_divider_label {
    flex: none;
    max-width: 70%;
    overflow: hidden;
    font-size: 12px;
    line-height: 1.6;
    color: var(--wa_color_text_subtle);
    text-overflow: ellipsis;
    white-space: nowrap;
}

.wa_divider_label_left .wa_divider_line:first-child {
    flex: 0 0 24px;
}

.wa_divider_label_right .wa_divider_line:last-child {
    flex: 0 0 24px;
}
</style>
