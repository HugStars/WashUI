import { inject } from 'vue'

export const LIST_CONTEXT = Symbol('wa_list_context')

/**
 * 获取最近的 AppList 上下文
 * @returns {object|null} 列表上下文
 */
export function useListContext() {
    return inject(LIST_CONTEXT, null)
}
