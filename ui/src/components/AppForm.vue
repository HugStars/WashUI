<template>
    <form class="wa_form" :class="`wa_form_${labelPosition}`" :style="FormStyle" novalidate
        @submit.prevent="OnSubmit">
        <slot />
    </form>
</template>

<script setup>
import { computed, provide, reactive } from 'vue'
import { FORM_CONTEXT } from '../composables/useForm.js'
import { toSize } from '../utils/format.js'
const props = defineProps({
    /** 表单数据对象；字段通过 prop 从该对象取值 */
    model: {
        type: Object,
        default: () => ({}),
    },
    /** 字段规则映射，例如 { name: { required: true } } */
    rules: {
        type: Object,
        default: () => ({}),
    },
    /**
     * 标签位置
     * @type {'top' | 'left'}
     */
    labelPosition: {
        type: String,
        default: 'top',
    },
    /**
     * 标签水平对齐
     * @type {'left' | 'center' | 'right'}
     */
    labelAlign: {
        type: String,
        default: 'left',
    },
    /** labelPosition=left 时的标签列宽，数字按 px 处理 */
    labelWidth: {
        type: [Number, String],
        default: 120,
    },
    /** 字段之间的间距，数字按 px 处理 */
    gap: {
        type: [Number, String],
        default: 24,
    },
})

const emit = defineEmits(['submit', 'validate'])

const Fields = new Map()
const InitialModel = { ...props.model }

function RegisterField(prop, field) {
    const set = Fields.get(prop) || new Set()
    set.add(field)
    Fields.set(prop, set)

    return () => {
        set.delete(field)
        if (!set.size) Fields.delete(prop)
    }
}

function FieldsOf(prop) {
    return Fields.get(prop) || new Set()
}

/**
 * 校验全部字段
 * @returns {Promise<boolean>} 是否全部通过
 */
async function validate() {
    let valid = true

    for (const set of Fields.values()) {
        for (const field of set) {
            const message = await field.validate('submit', true)
            if (message) valid = false
        }
    }

    emit('validate', valid)
    return valid
}

/**
 * 校验指定字段
 * @param {string} prop 字段名
 * @returns {Promise<string>} 错误文案，空字符串表示通过
 */
async function validateField(prop) {
    const set = FieldsOf(prop)
    if (!set.size) return ''

    const messages = await Promise.all([...set].map(field => field.validate('submit', true)))
    return messages.find(Boolean) || ''
}

/**
 * 清空所有字段的校验状态
 * @returns {void}
 */
function clearValidate() {
    for (const set of Fields.values()) {
        for (const field of set) field.clear()
    }
}

/**
 * 重置校验状态，并把 model 恢复为初始值（浅拷贝）
 * @returns {void}
 */
function resetFields() {
    for (const set of Fields.values()) {
        for (const field of set) field.reset()
    }
    Object.assign(props.model, InitialModel)
}

async function OnSubmit() {
    if (!await validate()) return
    emit('submit', props.model)
}

const FormStyle = computed(() => ({
    '--wa_form_gap': toSize(props.gap, '24px'),
    '--wa_form_label_width': toSize(props.labelWidth, '120px'),
}))

const FormContext = reactive({
    get model() {
        return props.model
    },
    get rules() {
        return props.rules
    },
    get labelPosition() {
        return props.labelPosition
    },
    get labelAlign() {
        return props.labelAlign
    },
    get labelWidth() {
        return props.labelWidth
    },
    registerField: RegisterField,
})
provide(FORM_CONTEXT, FormContext)

defineExpose({
    validate,
    validateField,
    resetFields,
    clearValidate,
})
</script>

<style>
.wa_form {
    display: grid;
    gap: var(--wa_form_gap, 16px);
    min-width: 0;
}
</style>
