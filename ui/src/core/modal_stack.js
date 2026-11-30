const Modals = []

/**
 * 记录当前打开的模态组件，后打开的在栈顶
 * @param {symbol} uid 模态组件唯一标识
 * @returns {void}
 */
export function pushModal(uid) {
    if (!Modals.includes(uid)) Modals.push(uid)
}

/**
 * 从模态栈中移除组件
 * @param {symbol} uid 模态组件唯一标识
 * @returns {void}
 */
export function removeModal(uid) {
    const index = Modals.indexOf(uid)
    if (index >= 0) Modals.splice(index, 1)
}

/**
 * 判断组件是否位于模态栈顶，用于 Esc 与焦点陷阱只响应最上层
 * @param {symbol} uid 模态组件唯一标识
 * @returns {boolean} 是否位于栈顶
 */
export function isTopModal(uid) {
    return Modals[Modals.length - 1] === uid
}
