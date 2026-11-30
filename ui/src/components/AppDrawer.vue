<template>
    <Teleport to="body">
        <Transition name="wa_drawer" :duration="{ enter: ENTER_MS, leave: LEAVE_MS }"
            @after-leave="OnAfterLeave">
            <div v-if="Visible" class="wa_drawer_mask" :class="[
                `wa_drawer_${placement}`,
                { wa_drawer_frosted: frosted },
            ]" @click.self="OnMaskClick">
                <section ref="PanelEl" class="wa_drawer" :class="`wa_drawer_panel_${placement}`"
                    :style="PanelStyle" role="dialog" aria-modal="true"
                    :aria-labelledby="HasHead ? TitleId : undefined" :aria-label="HasHead ? undefined : ariaLabel"
                    tabindex="-1">
                    <header v-if="HasHead" class="wa_drawer_head">
                        <h2 :id="TitleId" class="wa_drawer_title">
                            <slot name="title">{{ title }}</slot>
                        </h2>
                        <button v-if="closable" type="button" class="wa_drawer_close" aria-label="关闭"
                            @click="RequestClose">
                            <AppIcon name="close" :size="18" />
                        </button>
                    </header>

                    <div class="wa_drawer_body">
                        <slot />
                    </div>

                    <footer v-if="$slots.footer" class="wa_drawer_foot">
                        <slot name="footer" />
                    </footer>
                </section>
            </div>
        </Transition>
    </Teleport>
</template>

<script setup>
import { computed, nextTick, onUnmounted, ref, useId, useSlots, watch } from 'vue'
import { isTopModal, pushModal, removeModal } from '../core/modal_stack.js'
import { lockPage, unlockPage } from '../composables/usePageLock.js'
import { toSize } from '../utils/format.js'
import AppIcon from './AppIcon.vue'

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

// 与 --wa_duration_slow / --wa_duration_medium 保持一致；显式时长让 Vue 等子元素动画结束
const ENTER_MS = 340
const LEAVE_MS = 240

const props = defineProps({
    open: Boolean,
    title: {
        type: String,
        default: '',
    },
    ariaLabel: {
        type: String,
        default: '抽屉',
    },
    /**
     * 滑入方向
     * @type {'right' | 'left' | 'top' | 'bottom'}
     */
    placement: {
        type: String,
        default: 'right',
    },
    /** 水平方向的宽度或垂直方向的高度，数字按 px 处理 */
    size: {
        type: [Number, String],
        default: '',
    },
    closable: {
        type: Boolean,
        default: true,
    },
    closeOnMask: {
        type: Boolean,
        default: true,
    },
    closeOnEsc: {
        type: Boolean,
        default: true,
    },
    /** 磨砂玻璃面板，与 AppDialog 的 frosted 一致 */
    frosted: Boolean,
})

const emit = defineEmits(['update:open', 'close'])

const slots = useSlots()
const TitleId = useId()
const Uid = Symbol('wa_drawer')
const Visible = ref(props.open)
const PanelEl = ref(null)

const HasHead = computed(() => Boolean(props.title || slots.title))
const IsHorizontal = computed(() => props.placement === 'left' || props.placement === 'right')
const PanelStyle = computed(() => {
    const fallback = IsHorizontal.value ? '380px' : '320px'
    return {
        '--wa_drawer_size': toSize(props.size, fallback),
    }
})

let PrevActive = null
let Locked = false

function Focusables() {
    const root = PanelEl.value
    if (!root) return []
    return [...root.querySelectorAll(FOCUSABLE)].filter(el => el.getClientRects().length > 0)
}

function OnKeydown(event) {
    if (!isTopModal(Uid)) return

    if (event.key === 'Escape' && props.closeOnEsc) {
        event.preventDefault()
        RequestClose()
        return
    }

    if (event.key !== 'Tab') return

    const root = PanelEl.value
    if (!root) return

    const list = Focusables()
    if (!list.length) {
        event.preventDefault()
        root.focus({ preventScroll: true })
        return
    }

    const first = list[0]
    const last = list[list.length - 1]
    const active = document.activeElement

    if (!root.contains(active) || active === root) {
        event.preventDefault()
        const target = event.shiftKey ? last : first
        target.focus()
        return
    }

    if (event.shiftKey && active === first) {
        event.preventDefault()
        last.focus()
    } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
    }
}

function Activate() {
    if (typeof document === 'undefined') return

    PrevActive = document.activeElement
    pushModal(Uid)
    if (!Locked) {
        lockPage()
        Locked = true
    }

    document.addEventListener('keydown', OnKeydown)
    nextTick(() => PanelEl.value?.focus({ preventScroll: true }))
}

function RestoreFocus() {
    const el = PrevActive
    PrevActive = null
    if (!(el instanceof HTMLElement) || !document.contains(el)) return
    el.focus({ preventScroll: true })
}

function Deactivate() {
    if (typeof document === 'undefined') return

    document.removeEventListener('keydown', OnKeydown)
    removeModal(Uid)

    if (Locked) {
        unlockPage()
        Locked = false
    }

    RestoreFocus()
}

function RequestClose() {
    if (!Visible.value) return
    emit('update:open', false)
}

function OnMaskClick() {
    if (props.closeOnMask) RequestClose()
}

function OnAfterLeave() {
    Deactivate()
    emit('close')
}

watch(() => props.open, open => {
    Visible.value = open
    if (typeof document === 'undefined') return

    if (open) Activate()
    else document.removeEventListener('keydown', OnKeydown)
}, { immediate: true })

onUnmounted(() => {
    Deactivate()
})
</script>

<style>
.wa_drawer_mask {
    position: fixed;
    inset: 0;
    z-index: var(--wa_z_dialog);
    display: flex;
    overflow: hidden;
    padding: 0;
}

.wa_drawer_mask::before {
    content: '';
    position: absolute;
    inset: 0;
    background: var(--wa_color_mask);
    pointer-events: none;
}

.wa_drawer_mask.wa_drawer_frosted::before {
    background: var(--wa_color_mask_soft);
}

.wa_drawer_right {
    justify-content: flex-end;
}

.wa_drawer_left {
    justify-content: flex-start;
}

.wa_drawer_top {
    align-items: flex-start;
}

.wa_drawer_bottom {
    align-items: flex-end;
}

.wa_drawer {
    position: relative;
    display: flex;
    flex-direction: column;
    max-width: 100%;
    max-height: 100%;
    overflow: hidden;
    border: 1px solid var(--wa_color_dialog_line);
    background: var(--wa_color_dialog);
    box-shadow: var(--wa_shadow_dialog);
}

.wa_drawer_frosted .wa_drawer {
    border-color: var(--wa_color_border);
    background: var(--wa_color_glass);
    background: var(--wa_glass_gradient);
    -webkit-backdrop-filter: var(--wa_frosted_filter);
    backdrop-filter: var(--wa_frosted_filter);
}

.wa_drawer_panel_right {
    width: var(--wa_drawer_size, 380px);
    height: 100%;
    border-radius: var(--wa_radius_dialog) 0 0 var(--wa_radius_dialog);
}

.wa_drawer_panel_left {
    width: var(--wa_drawer_size, 380px);
    height: 100%;
    border-radius: 0 var(--wa_radius_dialog) var(--wa_radius_dialog) 0;
}

.wa_drawer_panel_top {
    width: 100%;
    height: var(--wa_drawer_size, 320px);
    border-radius: 0 0 var(--wa_radius_dialog) var(--wa_radius_dialog);
}

.wa_drawer_panel_bottom {
    width: 100%;
    height: var(--wa_drawer_size, 320px);
    border-radius: var(--wa_radius_dialog) var(--wa_radius_dialog) 0 0;
}

.wa_drawer:focus {
    outline: 0;
}

.wa_drawer_head {
    display: flex;
    flex: none;
    align-items: center;
    gap: 12px;
    min-width: 0;
    padding: 20px 24px;
    border-bottom: 1px solid var(--wa_color_line);
}

.wa_drawer_title {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    font-size: 16px;
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.wa_drawer_close {
    display: grid;
    flex: none;
    place-items: center;
    width: 32px;
    height: 32px;
    padding: 0;
    border: 0;
    border-radius: var(--wa_radius_control);
    color: var(--wa_color_text_subtle);
    background: transparent;
    cursor: pointer;
    transition:
        color var(--wa_duration_fast) var(--wa_ease_out),
        background var(--wa_duration_fast) var(--wa_ease_out),
        transform var(--wa_duration_base) var(--wa_ease_spring);
}

.wa_drawer_close:hover {
    color: var(--wa_color_text);
    background: var(--wa_color_hover);
}

.wa_drawer_close:active {
    transform: scale(.88);
}

.wa_drawer_body {
    flex: 1;
    min-width: 0;
    min-height: 0;
    padding: 20px 24px;
    overflow-y: auto;
    overscroll-behavior: contain;
}

.wa_drawer_foot {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: flex-end;
    gap: 10px;
    padding: 16px 24px;
    border-top: 1px solid var(--wa_color_line);
}

.wa_drawer-enter-active::before {
    transition: opacity var(--wa_duration_slow) var(--wa_ease_out);
}

.wa_drawer-leave-active::before {
    transition: opacity var(--wa_duration_fast) var(--wa_ease_out);
}

.wa_drawer-enter-active .wa_drawer {
    /* 抽屉位移不能使用弹性曲线，过冲会在边缘闪出空白 */
    transition: transform var(--wa_duration_slow) var(--wa_ease_out);
}

.wa_drawer-leave-active .wa_drawer {
    transition: transform var(--wa_duration_medium) var(--wa_ease_out);
}

.wa_drawer-enter-from::before,
.wa_drawer-leave-to::before {
    opacity: 0;
}

.wa_drawer_right.wa_drawer-enter-from .wa_drawer,
.wa_drawer_right.wa_drawer-leave-to .wa_drawer {
    transform: translateX(100%);
}

.wa_drawer_left.wa_drawer-enter-from .wa_drawer,
.wa_drawer_left.wa_drawer-leave-to .wa_drawer {
    transform: translateX(-100%);
}

.wa_drawer_top.wa_drawer-enter-from .wa_drawer,
.wa_drawer_top.wa_drawer-leave-to .wa_drawer {
    transform: translateY(-100%);
}

.wa_drawer_bottom.wa_drawer-enter-from .wa_drawer,
.wa_drawer_bottom.wa_drawer-leave-to .wa_drawer {
    transform: translateY(100%);
}

@media (max-width: 860px) {
    .wa_drawer_panel_left,
    .wa_drawer_panel_right {
        width: min(var(--wa_drawer_size), 88vw);
    }

    .wa_drawer_panel_top,
    .wa_drawer_panel_bottom {
        height: min(var(--wa_drawer_size), 80vh);
    }
}

@media (prefers-reduced-motion: reduce) {
    .wa_drawer-enter-active::before,
    .wa_drawer-leave-active::before,
    .wa_drawer-enter-active .wa_drawer,
    .wa_drawer-leave-active .wa_drawer,
    .wa_drawer_close {
        transition: none;
    }

    .wa_drawer_close:active {
        transform: none;
    }
}
</style>
