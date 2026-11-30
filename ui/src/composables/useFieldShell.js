import { inject } from 'vue'

export const FIELD_SHELL = Symbol('wa_field_shell')

/**
 * 获取最近的表单字段外壳上下文
 * @returns {object|null} 字段外壳配置；独立使用时返回 null
 */
export function useFieldShell() {
    return inject(FIELD_SHELL, null)
}
