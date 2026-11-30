import { inject } from 'vue'

export const FORM_CONTEXT = Symbol('wa_form')

/**
 * 获取最近的 AppForm 上下文；独立使用 AppFormItem 时返回 null
 * @returns {object|null} 表单上下文
 */
export function useFormContext() {
    return inject(FORM_CONTEXT, null)
}
