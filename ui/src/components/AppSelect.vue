<template>
    <FieldRoot :bare="Bare">
        <label v-if="!Bare && (label || $slots.label)" class="wa_field_label" :for="SelectId">
            <slot name="label">{{ label }}</slot>
        </label>

        <AppPopover placement="bottom" match-trigger :role="multiple ? 'dialog' : 'listbox'" :aria-label="ariaLabel"
            :padding="PopoverPadding" :disabled="disabled" @update:open="OnOpenChange">
            <template #trigger="{ open, toggle, triggerProps }">
                <button :id="SelectId" v-bind="{ ...$attrs, ...triggerProps }" type="button" class="wa_select_trigger"
                    :class="{ on: Invalid, off: disabled, wa_select_sm: size === 'sm', wa_frosted: frosted }"
                    :disabled="disabled" :aria-invalid="Invalid ? 'true' : undefined"
                    :aria-describedby="DescribedBy" @keydown.down.prevent="toggle"
                    @keydown.up.prevent="toggle" @blur="HandleBlur">
                    <span class="wa_select_value"
                        :class="{ wa_select_placeholder: multiple ? !Values.length : !Selected }">{{ Shown }}</span>
                    <AppIcon class="wa_select_arrow" :name="open ? 'chevron-up' : 'chevron-down'" :size="15" />
                </button>
            </template>

            <template #default="{ close }">
                <AppCheckPanel v-if="multiple" :groups="groups" :options="options" :model-value="Values"
                    :check-size="PanelSize" :disabled="disabled" autofocus :empty-text="emptyText"
                    @update:model-value="UpdateMultiple" />
                <AppSelectPanel v-else :groups="groups" :options="options" :model-value="modelValue" :size="size"
                    :check-icon="checkIcon" :check-position="checkPosition" :icon-component="iconComponent"
                    :empty-text="emptyText" autofocus @select="item => Choose(item, close)" />
            </template>
        </AppPopover>

        <template v-if="!Bare">
            <p v-if="DisplayError" :id="`${SelectId}-error`" class="wa_field_error">{{ DisplayError }}</p>
            <p v-else-if="hint" :id="`${SelectId}-hint`" class="wa_field_hint">{{ hint }}</p>
        </template>
    </FieldRoot>
</template>

<script setup>
import { computed, ref, useId } from 'vue'
import { useChoiceSummary } from '../composables/useChoiceSummary.js'
import { useFieldShell } from '../composables/useFieldShell.js'
import { useValidation } from '../composables/useValidation.js'
import AppCheckPanel from './AppCheckPanel.vue'
import FieldRoot from './field/FieldRoot.vue'
import AppIcon from './AppIcon.vue'
import AppPopover from './AppPopover.vue'
import AppSelectPanel from './AppSelectPanel.vue'

defineOptions({ inheritAttrs: false })

const props = defineProps({
    modelValue: {
        type: [String, Number, Symbol, Array],
        default: '',
    },
    options: {
        type: Array,
        default: () => [],
    },
    groups: {
        type: Array,
        default: () => [],
    },
    label: {
        type: String,
        default: '',
    },
    hint: {
        type: String,
        default: '',
    },
    error: {
        type: String,
        default: '',
    },
    placeholder: {
        type: String,
        default: '',
    },
    /**
     * @type {'md' | 'sm'}
     */
    size: {
        type: String,
        default: 'sm',
    },
    /**
     * 选中对号的呈现方式，透传给下拉面板：
     * - true（默认）显示 ✓，false 不显示
     * - 字符串：短字符按文本显示，图标名按 iconComponent 渲染
     */
    checkIcon: {
        type: [Boolean, String],
        default: true,
    },
    /**
     * 选中标记的位置：before 在标签前，after 在标签后
     * @type {'before' | 'after'}
     */
    checkPosition: {
        type: String,
        default: 'after',
    },
    /** 图标组件，默认使用内置 AppIcon，可替换为其他图标库 */
    iconComponent: {
        type: [Object, Function],
        default: () => AppIcon,
    },
    /** 没有可选项时面板显示的文案 */
    emptyText: {
        type: String,
        default: '暂无选项',
    },
    multiple: Boolean,
    /** 校验规则对象或数组；支持 required、min、max、pattern、validator、message、trigger */
    rule: {
        type: [Object, Array],
        default: null,
    },
    /** 白色磨砂半透明表面，与 AppPopover 面板一致 */
    frosted: Boolean,
    disabled: Boolean,
})

const emit = defineEmits(['update:modelValue', 'change'])

const SelectId = useId()
const FieldShell = useFieldShell()
const Bare = computed(() => Boolean(FieldShell?.bare))
const PopoverOpen = ref(false)
const PopoverPadding = computed(() => props.size === 'sm' ? 6 : 8)
const PanelSize = computed(() => props.size === 'sm' ? 18 : 20)
const { AllOptions, Values, Summary } = useChoiceSummary(props)
const { DisplayError, OnBlur: ValidateBlur, OnChange: ValidateChange } = useValidation(
    props,
    () => props.multiple ? Values.value : props.modelValue,
    { defaultTrigger: 'change' }
)
const Selected = computed(() => AllOptions.value.find(item => item.value === props.modelValue))
const Shown = computed(() => props.multiple
    ? Summary.value
    : Selected.value?.label || props.placeholder || '请选择')
const ariaLabel = computed(() => props.label || props.placeholder || '选择')
const DescribedBy = computed(() => {
    if (Bare.value) return FieldShell?.errorId || FieldShell?.hintId || undefined
    return DisplayError.value ? `${SelectId}-error` : props.hint ? `${SelectId}-hint` : undefined
})
const Invalid = computed(
    () => Boolean(DisplayError.value || (Bare.value && FieldShell?.errorId))
)

function Choose(item, close) {
    if (item.disabled) return
    emit('update:modelValue', item.value)
    emit('change', item.value)
    ValidateChange(item.value)
    close()
}

function UpdateMultiple(values) {
    emit('update:modelValue', values)
    emit('change', values)
    ValidateChange(values)
}

function OnOpenChange(open) {
    PopoverOpen.value = open
    if (!open) ValidateBlur(props.multiple ? Values.value : props.modelValue)
}

function HandleBlur() {
    // 打开面板时焦点会移入选项，此时不算真正的失焦
    if (PopoverOpen.value) return
    ValidateBlur(props.multiple ? Values.value : props.modelValue)
}
</script>

<style>
.wa_select_trigger {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    min-height: var(--wa_control_height);
    padding: 0 var(--wa_space_3);
    border: 1px solid var(--wa_color_line);
    border-radius: var(--wa_radius_control);
    color: var(--wa_color_text);
    background: var(--wa_color_field);
    font: inherit;
    font-size: 14px;
    text-align: left;
    cursor: pointer;
    transition:
        border-color var(--wa_duration_fast) var(--wa_ease_out),
        box-shadow var(--wa_duration_fast) var(--wa_ease_out),
        background var(--wa_duration_fast) var(--wa_ease_out),
        color var(--wa_duration_fast) var(--wa_ease_out),
        opacity var(--wa_duration_fast) var(--wa_ease_out);
}

.wa_select_trigger:hover {
    border-color: var(--wa_color_line_strong);
}

/* * 面板打开时与输入框 focus 保持同一视觉：文字色边框 + 3px 焦点环 */
.wa_select_trigger[aria-expanded='true'] {
    border-color: var(--wa_color_text);
    background: var(--wa_color_hover);
    box-shadow: 0 0 0 3px var(--wa_color_focus_ring);
}

.wa_select_trigger:focus-visible {
    border-color: var(--wa_color_text);
    outline: 0;
    box-shadow: 0 0 0 3px var(--wa_color_focus_ring);
}

.wa_select_trigger.on {
    border-color: var(--wa_color_danger);
}

.wa_select_trigger.on:focus-visible,
.wa_select_trigger.on[aria-expanded='true'] {
    box-shadow: 0 0 0 3px var(--wa_color_danger_soft);
}

.wa_select_trigger.off {
    opacity: .55;
    cursor: not-allowed;
}

.wa_select_trigger.wa_select_sm {
    min-height: var(--wa_control_height_sm);
    padding: 0 var(--wa_space_3);
    font-size: 13px;
}

.wa_select_value {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.wa_select_placeholder {
    color: var(--wa_color_text_subtle);
}

.wa_select_arrow {
    flex: none;
    color: var(--wa_color_text_faint);
}

@media (prefers-reduced-motion: reduce) {
    .wa_select_trigger {
        transition: none;
    }
}
</style>
