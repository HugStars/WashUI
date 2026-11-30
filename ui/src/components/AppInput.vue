<template>
    <div v-if="!Bare" class="wa_field">
        <label v-if="label || $slots.label" class="wa_field_label" :for="InputId">
            <slot name="label">{{ label }}</slot>
        </label>
        <InputControl :id="InputId" ref="ControlEl" v-bind="$attrs" :model-value="modelValue" :type="type"
            :size="size" :clearable="clearable" :disabled="disabled" :readonly="readonly" :maxlength="maxlength"
            :frosted="frosted" :invalid="Invalid" :described-by="DescribedBy"
            :has-prefix="Boolean($slots.prefix)" :has-suffix="Boolean($slots.suffix)" @input="HandleInput"
            @blur="HandleBlur" @clear="Clear">
            <template #prefix>
                <slot name="prefix" />
            </template>
            <template #suffix>
                <slot name="suffix" />
            </template>
        </InputControl>
        <div v-if="showCount" class="wa_input_meta">
            <FieldMessage :show="Message" :error="MessageIsError" :text="MessageText" :error-id="ErrorId"
                :hint-id="HintId" />
            <span class="wa_input_count">{{ CountText }}</span>
        </div>
        <FieldMessage v-else :show="Message" :error="MessageIsError" :text="MessageText" :error-id="ErrorId"
            :hint-id="HintId" />
    </div>

    <template v-else>
        <InputControl :id="InputId" ref="ControlEl" v-bind="$attrs" :model-value="modelValue" :type="type"
            :size="size" :clearable="clearable" :disabled="disabled" :readonly="readonly" :maxlength="maxlength"
            :frosted="frosted" :invalid="Invalid" :described-by="DescribedBy"
            :has-prefix="Boolean($slots.prefix)" :has-suffix="Boolean($slots.suffix)" @input="HandleInput"
            @blur="HandleBlur" @clear="Clear">
            <template #prefix>
                <slot name="prefix" />
            </template>
            <template #suffix>
                <slot name="suffix" />
            </template>
        </InputControl>
        <div v-if="showCount" class="wa_input_meta">
            <span class="wa_input_count">{{ CountText }}</span>
        </div>
    </template>
</template>

<script setup>
import { computed, ref, useId } from 'vue'
import { useFieldShell } from '../composables/useFieldShell.js'
import { useFieldMessage } from '../composables/useFieldMessage.js'
import { useValidation } from '../composables/useValidation.js'
import FieldMessage from './field/FieldMessage.vue'
import InputControl from './field/InputControl.vue'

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
    /**
     * @type {'text' | 'password' | 'email' | 'number' | 'search' | 'tel' | 'url' | 'date' | 'time' | 'datetime-local' | 'month' | 'week' | 'color' | 'file' | 'range' | 'checkbox' | 'radio' | 'hidden'}
     */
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
    /** 原生 maxlength；声明为 prop 以便字数统计同步显示 */
    maxlength: {
        type: [Number, String],
        default: undefined,
    },
    /** 在底部右侧显示字数统计 */
    showCount: Boolean,
    /** 校验规则对象或数组；支持 required、min、max、pattern、validator、message、trigger */
    rule: {
        type: [Object, Array],
        default: null,
    },
    /** 白色磨砂半透明表面，与 AppPopover 面板一致 */
    frosted: Boolean,
})

const emit = defineEmits(['update:modelValue', 'change', 'clear'])

const InputId = useId()
const HintId = `${InputId}-hint`
const ErrorId = `${InputId}-error`
const ControlEl = ref(null)
const FieldShell = useFieldShell()
const Bare = computed(() => Boolean(FieldShell?.bare))
const Length = computed(() => String(props.modelValue ?? '').length)
const HasMaxlength = computed(
    () => props.maxlength !== undefined && props.maxlength !== null && props.maxlength !== ''
)
const CountText = computed(() => HasMaxlength.value
    ? `${Length.value} / ${props.maxlength}`
    : `${Length.value}`)
const { DisplayError, OnBlur: ValidateBlur, OnInput: ValidateInput } = useValidation(
    props,
    () => props.modelValue,
    { defaultTrigger: 'blur' }
)
const DescribedBy = computed(() => {
    if (Bare.value) return FieldShell?.errorId || FieldShell?.hintId || undefined
    return DisplayError.value ? ErrorId : props.hint ? HintId : undefined
})
const Invalid = computed(
    () => Boolean(DisplayError.value || (Bare.value && FieldShell?.errorId))
)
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
.wa_input_meta {
    display: flex;
    align-items: baseline;
    gap: 8px;
    min-width: 0;
    margin-top: 6px;
}

.wa_input_meta>.wa_field_message {
    flex: 1;
    min-width: 0;
}

.wa_input_count {
    flex: none;
    margin-left: auto;
    font-size: 12px;
    line-height: 1.6;
    color: var(--wa_color_text_subtle);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
}

</style>
