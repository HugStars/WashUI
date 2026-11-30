<template>
    <div ref="ItemEl" class="wa_form_item" :class="{
        wa_form_item_no_label: !HasLabel,
        wa_form_item_label_left: Position === 'left',
        wa_form_item_label_top: Position !== 'left',
        [`wa_form_item_label_align_${LabelAlign}`]: true,
    }" :style="ItemStyle" @focusout="OnFocusOut">
        <label v-if="HasLabel" class="wa_form_item_label" :for="LabelFor">
            <span class="wa_form_item_label_text">
                <slot name="label">{{ label }}</slot>
            </span>
            <span v-if="IsRequired" class="wa_form_item_required" aria-hidden="true">*</span>
        </label>

        <div class="wa_form_item_content">
            <div class="wa_form_item_control">
                <slot :error="FieldError" :validate="ValidateSubmit" />
                <p v-if="MessageIsError" :id="`${ItemId}-error`" class="wa_field_error wa_form_item_error"
                    role="alert">{{ ErrorMessage }}</p>
            </div>

            <p v-if="hint" :id="`${ItemId}-hint`" class="wa_form_item_hint"
                :class="{ is_hidden: MessageIsError }" :aria-hidden="MessageIsError ? 'true' : undefined">
                {{ hint }}
            </p>
        </div>
    </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, provide, ref, useId, useSlots, watch } from 'vue'
import { FIELD_SHELL } from '../composables/useFieldShell.js'
import { useFormContext } from '../composables/useForm.js'
import { checkRule, normalizeRules } from '../composables/useValidation.js'
import { toSize } from '../utils/format.js'

const props = defineProps({
    /** 对应 AppForm.model 与 AppForm.rules 的字段名 */
    prop: {
        type: String,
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
    /** 手动错误文案，优先于规则校验结果 */
    error: {
        type: String,
        default: '',
    },
    /** 强制显示必填标记；未传时根据规则里的 required 推断 */
    required: Boolean,
    /** 独立使用时的规则，优先于 AppForm.rules */
    rule: {
        type: [Object, Array],
        default: null,
    },
    /**
     * 覆盖 AppForm 的标签位置
     * @type {'top' | 'left'}
     */
    labelPosition: {
        type: String,
        default: '',
    },
    /**
     * 覆盖 AppForm 的标签水平对齐
     * @type {'' | 'left' | 'center' | 'right'}
     */
    labelAlign: {
        type: String,
        default: '',
    },
    /** 覆盖 AppForm 的标签列宽，数字按 px 处理 */
    labelWidth: {
        type: [Number, String],
        default: '',
    },
})

const slots = useSlots()
const form = useFormContext()
const ItemId = useId()
const ItemEl = ref(null)
const LabelFor = ref(undefined)
const FieldError = ref('')
const Touched = ref(false)
const Submitted = ref(false)

const HasLabel = computed(() => Boolean(props.label || slots.label))
const Value = computed(() => form ? form.model?.[props.prop] : undefined)
const FieldRules = computed(() => props.rule ?? form?.rules?.[props.prop] ?? null)
const IsRequired = computed(
    () => props.required || normalizeRules(FieldRules.value).some(rule => rule?.required)
)

const Position = computed(() => props.labelPosition || form?.labelPosition || 'top')
const LABEL_ALIGNS = new Set(['left', 'center', 'right'])
const LabelAlign = computed(() => {
    const value = props.labelAlign || form?.labelAlign || 'left'
    return LABEL_ALIGNS.has(value) ? value : 'left'
})
const ItemStyle = computed(() => {
    if (props.labelWidth === '') return undefined
    return { '--wa_form_label_width': toSize(props.labelWidth, '120px') }
})

const MessageIsError = computed(() => Boolean(props.error || FieldError.value))
const ErrorMessage = computed(() => props.error || FieldError.value)

// 字段组件在 FormItem 内只渲染控件本身，label / hint / error 由外壳统一负责
provide(FIELD_SHELL, {
    get bare() {
        return true
    },
    get errorId() {
        return MessageIsError.value ? `${ItemId}-error` : ''
    },
    get hintId() {
        return MessageIsError.value || !props.hint ? '' : `${ItemId}-hint`
    },
    get labeled() {
        return HasLabel.value
    },
})

function MatchesTrigger(rule, trigger) {
    const triggers = Array.isArray(trigger) ? trigger : [trigger]
    const ruleTrigger = rule.trigger ?? 'submit'
    const list = Array.isArray(ruleTrigger) ? ruleTrigger : [ruleTrigger]
    return triggers.some(item => list.includes(item))
}

/**
 * 执行字段校验
 * @param {string|string[]} trigger 触发方式
 * @param {boolean} force 是否忽略规则上的 trigger
 * @returns {string} 错误文案，空字符串表示通过
 */
function Validate(trigger = 'submit', force = false) {
    if (trigger === 'submit') Submitted.value = true

    const rules = normalizeRules(FieldRules.value)
    const numeric = typeof Value.value === 'number'

    for (const rule of rules) {
        if (!force && !MatchesTrigger(rule, trigger)) continue
        const message = checkRule(rule, Value.value, numeric)
        if (message) {
            FieldError.value = message
            return message
        }
    }

    FieldError.value = ''
    return ''
}

function ValidateSubmit() {
    Touched.value = true
    return Validate('submit', true)
}

function Clear() {
    FieldError.value = ''
}

function Reset() {
    Touched.value = false
    Submitted.value = false
    FieldError.value = ''
}

// 表单通过控制器调用字段，避免直接暴露内部 ref
const Controller = {
    validate: Validate,
    clear: Clear,
    reset: Reset,
}

let Unregister = null

function Register() {
    Unregister?.()
    Unregister = null
    if (form && props.prop) Unregister = form.registerField(props.prop, Controller)
}

// 把标签关联到插槽里的第一个表单控件，未设置 id 时补一个
function BindLabel() {
    const root = ItemEl.value
    if (!root) return

    const control = root.querySelector(
        'input:not([type="hidden"]), textarea, select, button, [tabindex]:not([tabindex="-1"])'
    )
    if (!control) return

    if (!control.id) control.id = `${ItemId}-control`
    LabelFor.value = control.id
}

function OnFocusOut(event) {
    const next = event.relatedTarget
    if (next instanceof Node && event.currentTarget.contains(next)) return

    Touched.value = true
    Validate('blur', true)
}

watch(Value, () => {
    if (!Touched.value && !Submitted.value) return
    Validate(['change', 'input'], true)
})

watch(() => props.prop, () => {
    Register()
    nextTick(BindLabel)
})

onMounted(() => {
    Register()
    BindLabel()
})

onUnmounted(() => {
    Unregister?.()
    Unregister = null
})

defineExpose({
    validate: Validate,
    clear: Clear,
    reset: Reset,
})
</script>

<style>
.wa_form_item {
    display: grid;
    align-content: start;
    min-width: 0;
}

.wa_form_item_label_left {
    grid-template-columns: var(--wa_form_label_width, 120px) minmax(0, 1fr);
    column-gap: 12px;
}

.wa_form_item_label_left>.wa_form_item_label {
    margin-bottom: 0;
    padding-top: 7px;
}

.wa_form_item_label_align_left>.wa_form_item_label {
    justify-content: flex-start;
    text-align: left;
}

.wa_form_item_label_align_center>.wa_form_item_label {
    justify-content: center;
    text-align: center;
}

.wa_form_item_label_align_right>.wa_form_item_label {
    justify-content: flex-end;
    text-align: right;
}

.wa_form_item_label_left>.wa_form_item_content {
    grid-column: 2;
}

.wa_form_item_label_left.wa_form_item_no_label>.wa_form_item_content {
    grid-column: 1 / -1;
}

.wa_form_item_no_label {
    grid-template-columns: minmax(0, 1fr);
}

.wa_form_item_label {
    display: flex;
    align-items: center;
    gap: 3px;
    margin-bottom: 6px;
    font-size: 12px;
    font-weight: 500;
    line-height: 1.5;
    color: var(--wa_color_text_muted);
}

.wa_form_item_label_text {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.wa_form_item_required {
    color: var(--wa_color_danger);
}

.wa_form_item_content {
    min-width: 0;
}

.wa_form_item_control {
    position: relative;
    min-width: 0;
}

/* * 提示占据正常高度；错误绝对定位到控件下方，出现时不推挤布局 */
.wa_form_item_hint {
    margin-top: 6px;
    font-size: 12px;
    line-height: 1.5;
    color: var(--wa_color_text_subtle);
}

.wa_form_item_hint.is_hidden {
    visibility: hidden;
}

.wa_form_item_error {
    position: absolute;
    top: 100%;
    right: 0;
    left: 0;
    z-index: 1;
    margin-top: 6px;
    font-size: 12px;
    line-height: 1.5;
    pointer-events: none;
}
</style>
