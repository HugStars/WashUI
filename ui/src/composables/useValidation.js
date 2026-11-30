import { computed, ref, watch } from 'vue'

function IsEmpty(value) {
    if (Array.isArray(value)) return value.length === 0
    return value === '' || value === null || value === undefined
}

function LengthOf(value) {
    if (Array.isArray(value)) return value.length
    return String(value ?? '').length
}

/**
 * 把单条规则或规则数组统一成数组，过滤空项
 * @param {object|object[]} rule 校验规则
 * @returns {object[]} 规则数组
 */
export function normalizeRules(rule) {
    if (!rule) return []
    return (Array.isArray(rule) ? rule : [rule]).filter(Boolean)
}

/**
 * 执行单条同步规则
 * @param {object} rule 校验规则
 * @param {*} value 待校验值
 * @param {boolean} numeric 是否按数字比较 min / max
 * @returns {string} 错误文案，空字符串表示通过
 */
export function checkRule(rule, value, numeric = false) {
    if (rule.required && IsEmpty(value)) {
        return rule.message || '请填写此项'
    }

    if (IsEmpty(value)) return ''

    if (numeric) {
        const number = Number(value)
        if (rule.min != null && number < rule.min) {
            return rule.message || `不能小于 ${rule.min}`
        }
        if (rule.max != null && number > rule.max) {
            return rule.message || `不能大于 ${rule.max}`
        }
    } else {
        if (rule.min != null && LengthOf(value) < rule.min) {
            return rule.message || `至少 ${rule.min} 个字符`
        }
        if (rule.max != null && LengthOf(value) > rule.max) {
            return rule.message || `最多 ${rule.max} 个字符`
        }
    }

    if (rule.pattern instanceof RegExp) {
        // 带 g / y 标志的正则会在多次 test 之间保留 lastIndex
        rule.pattern.lastIndex = 0
        const matched = rule.pattern.test(String(value))
        rule.pattern.lastIndex = 0
        if (!matched) return rule.message || '格式不正确'
    }

    if (typeof rule.validator === 'function') {
        try {
            const result = rule.validator(value)
            // 异步规则无法在同步校验中等待，明确提示而不是静默通过
            if (result && typeof result.then === 'function') {
                Promise.resolve(result).catch(() => { })
                return '暂不支持异步校验，请改用同步 validator'
            }
            if (result === false) return rule.message || '校验未通过'
            if (typeof result === 'string') return result
            if (result instanceof Error) return result.message || rule.message || '校验未通过'
        } catch (error) {
            return error?.message || rule.message || '校验未通过'
        }
    }

    return ''
}

/**
 * 组件级校验。
 * rule 支持对象或数组：
 * { required, min, max, pattern, validator, message, trigger }
 * trigger 支持 'blur' | 'input' | 'change' 或其数组。
 * min/max 对数字类型按数值比较，对其他值按字符串长度；异步 validator 暂不支持。
 */
export function useValidation(props, getValue, options = {}) {
    const defaultTrigger = options.defaultTrigger || 'blur'
    const Touched = ref(false)
    const RuleError = ref('')

    const Rules = computed(() => normalizeRules(props.rule))
    const DisplayError = computed(() => props.error || RuleError.value)
    const IsNumeric = () => props.type === 'number' || typeof getValue() === 'number'

    function Run(trigger, value, force = false) {
        const rules = Rules.value.filter(rule => {
            if (force) return true
            const ruleTrigger = rule.trigger ?? defaultTrigger
            return Array.isArray(ruleTrigger)
                ? ruleTrigger.includes(trigger)
                : ruleTrigger === trigger
        })

        for (const rule of rules) {
            const message = checkRule(rule, value, IsNumeric())
            if (message) {
                RuleError.value = message
                return message
            }
        }

        RuleError.value = ''
        return ''
    }

    function Validate(trigger = defaultTrigger, value = getValue(), force = false) {
        return Run(trigger, value, force)
    }

    function OnBlur(value = getValue()) {
        Touched.value = true
        return Validate('blur', value, true)
    }

    function OnInput(value = getValue()) {
        if (Touched.value) return Validate('input', value, true)
        return Validate('input', value)
    }

    function OnChange(value = getValue()) {
        Touched.value = true
        return Validate('change', value, true)
    }

    function Reset() {
        Touched.value = false
        RuleError.value = ''
    }

    watch(
        () => props.rule,
        () => {
            if (Touched.value) Validate(defaultTrigger, getValue(), true)
        },
        { deep: true }
    )

    return {
        Touched,
        RuleError,
        DisplayError,
        Validate,
        OnBlur,
        OnInput,
        OnChange,
        Reset,
    }
}
