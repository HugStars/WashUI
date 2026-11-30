<template>
    <div v-if="!Bare" class="wa_field">
        <label v-if="label || $slots.label" class="wa_field_label" :for="TextareaId">
            <slot name="label">{{ label }}</slot>
        </label>

        <TextareaControl :id="TextareaId" ref="ControlEl" v-bind="$attrs" :model-value="modelValue"
            :rows="rows" :cols="cols" :wrap="wrap" :maxlength="maxlength" :resize="resize" :size="size"
            :frosted="frosted" :clearable="clearable" :disabled="disabled" :readonly="readonly"
            :invalid="Invalid" :described-by="DescribedBy" :aria-label="AriaLabel"
            @input="HandleInput" @blur="HandleBlur" @clear="Clear" />

        <div v-if="showCount" class="wa_textarea_meta">
            <FieldMessage :show="Message" :error="MessageIsError" :text="MessageText"
                :error-id="`${TextareaId}-error`" :hint-id="`${TextareaId}-hint`" />
            <span class="wa_textarea_count">{{ CountText }}</span>
        </div>
        <FieldMessage v-else :show="Message" :error="MessageIsError" :text="MessageText"
            :error-id="`${TextareaId}-error`" :hint-id="`${TextareaId}-hint`" />
    </div>

    <template v-else>
        <TextareaControl :id="TextareaId" ref="ControlEl" v-bind="$attrs" :model-value="modelValue"
            :rows="rows" :cols="cols" :wrap="wrap" :maxlength="maxlength" :resize="resize" :size="size"
            :frosted="frosted" :clearable="clearable" :disabled="disabled" :readonly="readonly"
            :invalid="Invalid" :described-by="DescribedBy" :aria-label="AriaLabel"
            @input="HandleInput" @blur="HandleBlur" @clear="Clear" />
        <div v-if="showCount" class="wa_textarea_meta">
            <span class="wa_textarea_count">{{ CountText }}</span>
        </div>
    </template>
</template>

<script setup>
import { computed, ref, useId } from 'vue'
import { useFieldShell } from '../composables/useFieldShell.js'
import { useFieldMessage } from '../composables/useFieldMessage.js'
import { useValidation } from '../composables/useValidation.js'
import FieldMessage from './field/FieldMessage.vue'
import TextareaControl from './field/TextareaControl.vue'

defineOptions({ inheritAttrs: false })

const props = defineProps({
    modelValue: {
        type: [String, Number],
        default: '',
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
    /** 文本域行数 */
    rows: {
        type: [Number, String],
        default: 3,
    },
    /** 原生 cols；实际宽度由父容器控制 */
    cols: {
        type: [Number, String],
        default: undefined,
    },
    /** 原生 wrap：soft / hard / off */
    wrap: {
        type: String,
        default: 'soft',
    },
    /** 原生 maxlength */
    maxlength: {
        type: [Number, String],
        default: undefined,
    },
    /**
     * 拖动缩放方向
     * @type {'none' | 'both' | 'horizontal' | 'vertical'}
     */
    resize: {
        type: String,
        default: 'none',
    },
    /** 在底部右侧显示字数统计 */
    showCount: Boolean,
    clearable: Boolean,
    /**
     * @type {'md' | 'sm'}
     */
    size: {
        type: String,
        default: 'sm',
    },
    /** 白色磨砂半透明表面，与 AppPopover 面板一致 */
    frosted: Boolean,
    /** 校验规则对象或数组；支持 required、min、max、pattern、validator、message、trigger */
    rule: {
        type: [Object, Array],
        default: null,
    },
    ariaLabel: {
        type: String,
        default: '文本域',
    },
    disabled: Boolean,
    readonly: Boolean,
})

const emit = defineEmits(['update:modelValue', 'change', 'clear'])

const TextareaId = useId()
const ControlEl = ref(null)
const FieldShell = useFieldShell()
const Bare = computed(() => Boolean(FieldShell?.bare))
const { DisplayError, OnBlur: ValidateBlur, OnInput: ValidateInput } = useValidation(
    props,
    () => props.modelValue,
    { defaultTrigger: 'blur' }
)
const DescribedBy = computed(() => {
    if (Bare.value) return FieldShell?.errorId || FieldShell?.hintId || undefined
    return DisplayError.value ? `${TextareaId}-error` : props.hint ? `${TextareaId}-hint` : undefined
})
const Invalid = computed(
    () => Boolean(DisplayError.value || (Bare.value && FieldShell?.errorId))
)
const AriaLabel = computed(() => {
    if (props.label) return undefined
    if (Bare.value && FieldShell?.labeled) return undefined
    return props.ariaLabel
})
const Length = computed(() => String(props.modelValue ?? '').length)
const HasMaxlength = computed(
    () => props.maxlength !== undefined && props.maxlength !== null && props.maxlength !== ''
)
const CountText = computed(() => HasMaxlength.value
    ? `${Length.value} / ${props.maxlength}`
    : `${Length.value}`)
const { Message, MessageText, MessageIsError } = useFieldMessage(
    () => DisplayError.value,
    () => props.hint
)

function HandleInput(event) {
    const value = event.target.value
    emit('update:modelValue', value)
    emit('change', value)
    ValidateInput(value)
}

function HandleBlur() {
    ValidateBlur(props.modelValue)
}

function Clear() {
    emit('update:modelValue', '')
    emit('clear')
    ValidateInput('')
    ControlEl.value?.focus()
}
</script>

<style>
.wa_textarea_meta {
    display: flex;
    align-items: baseline;
    gap: 8px;
    min-width: 0;
    margin-top: 6px;
}

.wa_textarea_meta>.wa_field_message {
    flex: 1;
    min-width: 0;
}

.wa_textarea_meta>.wa_field_hint,
.wa_textarea_meta>.wa_field_error {
    flex: 1;
    min-width: 0;
}

.wa_textarea_count {
    flex: none;
    margin-left: auto;
    font-size: 12px;
    line-height: 1.6;
    color: var(--wa_color_text_subtle);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
}

</style>
