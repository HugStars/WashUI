<template>
    <div class="wa_textarea" :class="[`wa_textarea_${size}`, {
        on: invalid,
        off: disabled || readonly,
        wa_frosted: frosted,
        has_clear: clearable && HasValue,
    }]">
        <textarea :id="id" ref="TextareaEl" v-bind="$attrs" class="wa_textarea_control"
            :value="modelValue ?? ''" :rows="rows" :cols="cols" :wrap="wrap" :maxlength="maxlength"
            :style="{ resize }" :disabled="disabled" :readonly="readonly"
            :aria-invalid="invalid ? 'true' : undefined" :aria-describedby="describedBy"
            :aria-label="ariaLabel" @input="$emit('input', $event)" @blur="$emit('blur', $event)"></textarea>
        <button v-if="clearable && HasValue" type="button" class="wa_textarea_clear" aria-label="清空"
            :disabled="disabled || readonly" @click="$emit('clear')">
            <AppIcon name="close" :size="14" />
        </button>
    </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import AppIcon from '../AppIcon.vue'

defineOptions({ inheritAttrs: false })

const props = defineProps({
    id: {
        type: String,
        required: true,
    },
    modelValue: {
        type: [String, Number],
        default: '',
    },
    rows: {
        type: [Number, String],
        default: 3,
    },
    cols: {
        type: [Number, String],
        default: undefined,
    },
    wrap: {
        type: String,
        default: 'soft',
    },
    maxlength: {
        type: [Number, String],
        default: undefined,
    },
    /**
     * @type {'none' | 'both' | 'horizontal' | 'vertical'}
     */
    resize: {
        type: String,
        default: 'none',
    },
    /**
     * @type {'md' | 'sm'}
     */
    size: {
        type: String,
        default: 'sm',
    },
    frosted: Boolean,
    clearable: Boolean,
    disabled: Boolean,
    readonly: Boolean,
    invalid: Boolean,
    describedBy: {
        type: String,
        default: undefined,
    },
    ariaLabel: {
        type: String,
        default: undefined,
    },
})

defineEmits(['input', 'blur', 'clear'])

const TextareaEl = ref(null)
const HasValue = computed(
    () => props.modelValue !== '' && props.modelValue !== null && props.modelValue !== undefined
)

/**
 * 聚焦内部原生文本域
 * @returns {void}
 */
function focus() {
    TextareaEl.value?.focus()
}

defineExpose({ focus })
</script>

<style>
.wa_textarea {
    position: relative;
    display: flex;
    align-items: stretch;
    width: 100%;
    min-width: 0;
    padding: 8px var(--wa_space_3);
    overflow: hidden;
    border: 1px solid var(--wa_color_line);
    border-radius: var(--wa_radius_control);
    background: var(--wa_color_field);
    transition:
        border-color var(--wa_duration_fast) var(--wa_ease_out),
        box-shadow var(--wa_duration_fast) var(--wa_ease_out),
        background var(--wa_duration_fast) var(--wa_ease_out),
        opacity var(--wa_duration_fast) var(--wa_ease_out);
}

.wa_textarea:hover {
    border-color: var(--wa_color_line_strong);
}

.wa_textarea:focus-within {
    border-color: var(--wa_color_text);
    box-shadow: 0 0 0 3px var(--wa_color_focus_ring);
}

.wa_textarea.on {
    border-color: var(--wa_color_danger);
}

.wa_textarea.on:focus-within {
    box-shadow: 0 0 0 3px var(--wa_color_danger_soft);
}

.wa_textarea.off {
    opacity: .55;
}

.wa_textarea_sm {
    padding: 6px var(--wa_space_2);
}

.wa_textarea_md {
    padding: 10px var(--wa_space_3);
}

.wa_textarea.has_clear {
    padding-right: 40px;
}

.wa_textarea_clear {
    position: absolute;
    top: 8px;
    right: 8px;
    display: grid;
    place-items: center;
    width: 22px;
    height: 22px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    color: var(--wa_color_text_faint);
    background: var(--wa_color_soft);
    cursor: pointer;
    transition:
        color var(--wa_duration_fast) var(--wa_ease_out),
        background var(--wa_duration_fast) var(--wa_ease_out);
}

.wa_textarea_clear:hover:not(:disabled) {
    color: var(--wa_color_text);
    background: var(--wa_color_hover);
}

.wa_textarea_clear:disabled {
    opacity: .4;
    cursor: not-allowed;
}

.wa_textarea_control {
    flex: 1;
    min-width: 0;
    min-height: 0;
    width: 100%;
    padding: 0;
    border: 0;
    border-radius: 0;
    outline: 0;
    color: inherit;
    background: transparent;
    box-shadow: none;
    font: inherit;
    font-size: 13px;
    line-height: 1.6;
}

.wa_textarea_md .wa_textarea_control {
    font-size: 14px;
}

.wa_textarea_control:hover,
.wa_textarea_control:focus {
    border: 0;
    box-shadow: none;
}

.wa_textarea_control:disabled {
    cursor: not-allowed;
}

@media (prefers-reduced-motion: reduce) {
    .wa_textarea {
        transition: none;
    }
}
</style>
