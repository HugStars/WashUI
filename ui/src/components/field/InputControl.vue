<template>
    <div class="wa_input"
        :class="{ on: invalid, off: disabled, wa_input_sm: size === 'sm', wa_frosted: frosted }">
        <span v-if="hasPrefix" class="wa_input_affix">
            <slot name="prefix" />
        </span>
        <input :id="id" ref="InputEl" v-bind="$attrs" class="wa_input_control" :type="type"
            :value="modelValue ?? ''" :disabled="disabled" :readonly="readonly" :maxlength="maxlength"
            :aria-invalid="invalid ? 'true' : undefined" :aria-describedby="describedBy"
            @input="$emit('input', $event)" @blur="$emit('blur', $event)">
        <Transition enter-active-class="wa_input_clear_enter_active"
            leave-active-class="wa_input_clear_leave_active">
            <button v-if="clearable && HasValue" type="button" class="wa_input_clear" aria-label="清空"
                :disabled="disabled || readonly" @click="$emit('clear')">
                <AppIcon name="close" :size="14" />
            </button>
        </Transition>
        <span v-if="hasSuffix" class="wa_input_affix">
            <slot name="suffix" />
        </span>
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
    type: {
        type: String,
        default: 'text',
    },
    /**
     * @type {'md' | 'sm'}
     */
    size: {
        type: String,
        default: 'sm',
    },
    clearable: Boolean,
    disabled: Boolean,
    readonly: Boolean,
    maxlength: {
        type: [Number, String],
        default: undefined,
    },
    frosted: Boolean,
    invalid: Boolean,
    describedBy: {
        type: String,
        default: undefined,
    },
    hasPrefix: Boolean,
    hasSuffix: Boolean,
})

defineEmits(['input', 'blur', 'clear'])

const InputEl = ref(null)
const HasValue = computed(
    () => props.modelValue !== '' && props.modelValue !== null && props.modelValue !== undefined
)

/**
 * 聚焦内部原生输入框
 * @returns {void}
 */
function focus() {
    InputEl.value?.focus()
}

defineExpose({ focus })
</script>

<style>
.wa_input {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: var(--wa_control_height);
    padding: 0 var(--wa_space_3);
    border: 1px solid var(--wa_color_line);
    border-radius: var(--wa_radius_control);
    background: var(--wa_color_field);
    transition: border-color var(--wa_duration_fast), box-shadow var(--wa_duration_fast), opacity var(--wa_duration_fast);
}

.wa_input:hover {
    border-color: var(--wa_color_line_strong);
}

.wa_input:focus-within {
    border-color: var(--wa_color_text);
    box-shadow: 0 0 0 3px var(--wa_color_focus_ring);
}

.wa_input.on {
    border-color: var(--wa_color_danger);
}

.wa_input.on:focus-within {
    box-shadow: 0 0 0 3px var(--wa_color_danger_soft);
}

.wa_input.off {
    opacity: .55;
}

.wa_input_sm {
    min-height: var(--wa_control_height_sm);
    padding: 0 var(--wa_space_2);
}

.wa_input_control {
    flex: 1;
    min-width: 0;
    width: 100%;
    height: calc(var(--wa_control_height) - 2px);
    padding: 0;
    border: 0;
    border-radius: 0;
    outline: 0;
    color: inherit;
    background: transparent;
    box-shadow: none;
    font-size: 14px;
}

.wa_input_control:hover,
.wa_input_control:focus {
    border: 0;
    box-shadow: none;
}

.wa_input_control:disabled {
    cursor: not-allowed;
}

/* * 数字输入隐藏原生上下箭头，避免和自定义步进控件重复 */
.wa_input_control[type='number'] {
    appearance: textfield;
    -moz-appearance: textfield;
}

.wa_input_control[type='number']::-webkit-outer-spin-button,
.wa_input_control[type='number']::-webkit-inner-spin-button {
    margin: 0;
    -webkit-appearance: none;
}

.wa_input_sm .wa_input_control {
    height: calc(var(--wa_control_height_sm) - 2px);
    font-size: 13px;
}

.wa_input_affix {
    display: inline-flex;
    flex: none;
    align-items: center;
    color: var(--wa_color_text_faint);
}

.wa_input_clear {
    display: grid;
    flex: none;
    place-items: center;
    width: 22px;
    height: 22px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    color: var(--wa_color_text_faint);
    background: var(--wa_color_soft);
    cursor: pointer;
    transform-origin: center;
    transition:
        color var(--wa_duration_fast) var(--wa_ease_out),
        background var(--wa_duration_fast) var(--wa_ease_out),
        transform var(--wa_duration_base) var(--wa_ease_spring);
}

.wa_input_clear:hover {
    color: var(--wa_color_text);
    background: var(--wa_color_hover);
}

.wa_input_clear:active:not(:disabled) {
    transform: scale(.86);
}

.wa_input_clear_enter_active,
.wa_input_clear_leave_active {
    transition:
        opacity var(--wa_duration_instant) var(--wa_ease_out),
        transform var(--wa_duration_fast) var(--wa_ease_spring);
}

.wa_input_clear_enter_from,
.wa_input_clear_leave_to {
    opacity: 0;
    transform: scale(.6);
}

@media (prefers-reduced-motion: reduce) {
    .wa_input_clear,
    .wa_input_clear_enter_active,
    .wa_input_clear_leave_active {
        transition: none;
    }
}

.wa_input_clear:disabled {
    opacity: .4;
    cursor: not-allowed;
}
</style>
