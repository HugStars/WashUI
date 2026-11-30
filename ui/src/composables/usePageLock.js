let LockCount = 0
let LockSnapshot = null
let LockObserver = null
const LockedNodes = new Map()

// 弹框自身、toast 容器不能 inert，否则会一起失去交互
function IsLockExempt(el) {
    return el.classList.contains('wa_toast_box') || el.classList.contains('wa_dialog_mask')
        || el.classList.contains('wa_drawer_mask') || el.classList.contains('wa_image_preview')
}

// 记录元素原始属性后再锁定；同一次锁定里重复调用直接跳过
function LockNode(el) {
    if (!el || el.nodeType !== 1 || LockedNodes.has(el) || IsLockExempt(el)) return

    const entry = {
        hadInert: el.hasAttribute('inert'),
        inert: el.getAttribute('inert'),
        ariaHidden: el.getAttribute('aria-hidden'),
        appliedInert: '',
        appliedAriaHidden: 'true',
    }

    el.setAttribute('inert', '')
    el.setAttribute('aria-hidden', 'true')
    LockedNodes.set(el, entry)
}

/**
 * 锁定页面滚动，并把背景节点设为 inert；支持嵌套弹框与抽屉重复调用
 * @returns {void}
 */
export function lockPage() {
    if (typeof document === 'undefined') return
    if (LockCount++ > 0) return

    const root = document.documentElement
    const body = document.body

    for (const el of body.children) LockNode(el)

    // 打开后动态插入的 body 节点也要锁定，不能只依赖首次快照
    if (typeof MutationObserver !== 'undefined') {
        LockObserver = new MutationObserver(records => {
            for (const record of records) {
                for (const node of record.addedNodes) {
                    if (node.nodeType === 1) LockNode(node)
                }
            }
        })
        LockObserver.observe(body, { childList: true })
    }

    LockSnapshot = {
        overflow: root.style.overflow,
        overscroll: root.style.overscrollBehavior,
        bodyOverscroll: body.style.overscrollBehavior,
    }

    root.style.overflow = 'hidden'
    root.style.overscrollBehavior = 'none'
    body.style.overscrollBehavior = 'none'
}

/**
 * 解除页面锁；只有所有调用方都释放后才恢复背景节点
 * @returns {void}
 */
export function unlockPage() {
    if (typeof document === 'undefined' || LockCount === 0) return
    if (--LockCount > 0) return

    LockObserver?.disconnect()
    LockObserver = null

    const snapshot = LockSnapshot
    LockSnapshot = null
    if (!snapshot) return

    const root = document.documentElement
    root.style.overflow = snapshot.overflow
    root.style.overscrollBehavior = snapshot.overscroll
    document.body.style.overscrollBehavior = snapshot.bodyOverscroll

    for (const [el, entry] of LockedNodes) {
        // 只回滚仍保持我们写入值的元素，外部在弹框期间改过就尊重外部结果
        if (el.getAttribute('inert') === entry.appliedInert) {
            if (entry.hadInert) el.setAttribute('inert', entry.inert ?? '')
            else el.removeAttribute('inert')
        }
        if (el.getAttribute('aria-hidden') === entry.appliedAriaHidden) {
            if (entry.ariaHidden === null) el.removeAttribute('aria-hidden')
            else el.setAttribute('aria-hidden', entry.ariaHidden)
        }
    }
    LockedNodes.clear()
}
