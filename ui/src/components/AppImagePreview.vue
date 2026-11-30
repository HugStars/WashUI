<template>
    <Teleport to="body">
        <Transition appear :duration="{ enter: 220, leave: 180 }"
            enter-active-class="wa_image_preview_enter_active" leave-active-class="wa_image_preview_leave_active"
            enter-from-class="wa_image_preview_enter_from" leave-to-class="wa_image_preview_leave_to"
            @after-leave="OnAfterLeave">
            <div v-if="Visible" ref="RootEl" class="wa_image_preview" role="dialog" aria-modal="true"
                :aria-label="ariaLabel" tabindex="-1" @click.self="OnMaskClick">
                <header class="wa_image_preview_bar">
                    <span class="wa_image_preview_count" aria-live="polite" aria-atomic="true">
                        {{ Images.length ? `${CurrentIndex + 1} / ${Images.length}` : '0 / 0' }}
                    </span>
                    <div class="wa_image_preview_actions">
                        <button v-if="showList && Images.length > 1" type="button" class="wa_image_preview_btn"
                            :aria-label="Mode === 'list' ? '单图模式' : '列表模式'"
                            :aria-pressed="Mode === 'list'"
                            :title="Mode === 'list' ? '单图模式' : '列表模式'" @click="ToggleMode">
                            <AppIcon :name="Mode === 'list' ? 'image' : 'grid'" :size="18" />
                        </button>
                        <button v-if="closable" type="button" class="wa_image_preview_btn" aria-label="关闭"
                            title="关闭" @click="RequestClose">
                            <AppIcon name="close" :size="20" />
                        </button>
                    </div>
                </header>

                <div v-if="Mode === 'single'" ref="StageEl" class="wa_image_preview_stage"
                    @click.self="OnStageClick" @dblclick="OnDoubleClick" @wheel="OnWheel"
                    @pointerdown="OnPointerDown" @pointermove="OnPointerMove" @pointerup="OnPointerEnd"
                    @pointercancel="OnPointerEnd" @touchstart="OnTouchStart" @touchmove="OnTouchMove"
                    @touchend="OnTouchEnd" @touchcancel="OnTouchCancel">
                    <button v-if="CanPrev" type="button" class="wa_image_preview_nav wa_image_preview_prev"
                        aria-label="上一张" title="上一张" @click.stop="Step(-1)">
                        <AppIcon name="chevron-left" :size="26" />
                    </button>

                    <img v-if="DisplaySrc && !Failed" ref="ImageEl" :key="DisplaySrc"
                        class="wa_image_preview_image" :class="{ wa_image_preview_zoomed: Scale > 1 }"
                        :src="DisplaySrc" :alt="AltText" draggable="false" :style="ImageStyle" @load="OnLoad"
                        @error="OnError" />

                    <p v-else class="wa_image_preview_error">
                        {{ Failed ? errorText : emptyText }}
                    </p>

                    <button v-if="CanNext" type="button" class="wa_image_preview_nav wa_image_preview_next"
                        aria-label="下一张" title="下一张" @click.stop="Step(1)">
                        <AppIcon name="chevron" :size="26" />
                    </button>
                </div>

                <div v-else ref="ListEl" class="wa_image_preview_list">
                    <button v-for="(image, imageIndex) in Images" :key="`${image.src}-${imageIndex}`" type="button"
                        class="wa_image_preview_list_item" :class="{ on: imageIndex === CurrentIndex }"
                        :aria-label="image.alt || `第 ${imageIndex + 1} 张图片`" @click="Select(imageIndex)">
                        <img class="wa_image_preview_list_image" :src="image.origin || image.src"
                            :alt="image.alt || `第 ${imageIndex + 1} 张图片`" loading="lazy" draggable="false" />
                    </button>
                </div>

                <footer v-if="Mode === 'single' && Images.length" class="wa_image_preview_foot">
                    <span class="wa_image_preview_hint">{{ HintText }}</span>
                    <span class="wa_image_preview_foot_extra">
                        <slot name="footer" :index="CurrentIndex" :image="Current" />
                    </span>
                </footer>
            </div>
        </Transition>
    </Teleport>
</template>

<script setup>
import { computed, nextTick, onUnmounted, ref, watch } from 'vue'
import { isTopModal, pushModal, removeModal } from '../core/modal_stack.js'
import { lockPage, unlockPage } from '../composables/usePageLock.js'
import { useReducedMotion } from '../composables/useReducedMotion.js'
import AppIcon from './AppIcon.vue'

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
const DOUBLE_CLICK_SCALE = 2
const SWIPE_THRESHOLD = 50
const CLICK_SUPPRESS_MS = 300

const props = defineProps({
    open: {
        type: Boolean,
        default: false,
    },
    /** 图片项：字符串或 { src, origin?, alt? } */
    images: {
        type: Array,
        default: () => [],
    },
    index: {
        type: Number,
        default: 0,
    },
    /**
     * single：单图浏览；list：单列列表
     * @type {'single' | 'list'}
     */
    mode: {
        type: String,
        default: 'single',
    },
    /** 首尾循环切换 */
    loop: {
        type: Boolean,
        default: true,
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
    /** 是否显示单图 / 列表模式切换按钮 */
    showList: {
        type: Boolean,
        default: true,
    },
    wheelZoom: {
        type: Boolean,
        default: true,
    },
    doubleClickZoom: {
        type: Boolean,
        default: true,
    },
    maxScale: {
        type: Number,
        default: 4,
    },
    ariaLabel: {
        type: String,
        default: '图片预览',
    },
    errorText: {
        type: String,
        default: '图片加载失败',
    },
    emptyText: {
        type: String,
        default: '暂无图片',
    },
    /** 自定义底部提示；不传时按触摸 / 桌面自动选择 */
    hint: {
        type: String,
        default: '',
    },
})

const emit = defineEmits(['update:open', 'update:index', 'update:mode', 'close'])

const Images = computed(() => props.images
    .map(item => {
        if (typeof item === 'string') return { src: item, origin: '', alt: '' }
        if (!item || typeof item !== 'object') return null

        return {
            src: typeof item.src === 'string' ? item.src : '',
            origin: typeof item.origin === 'string' ? item.origin : '',
            alt: typeof item.alt === 'string' ? item.alt : '',
        }
    })
    .filter(item => item && (item.src || item.origin)))

const Visible = ref(props.open)
const Mode = ref(props.mode === 'list' ? 'list' : 'single')
const CurrentIndex = ref(ClampIndex(props.index))
const Failed = ref(false)
const UseFallback = ref(false)
const Scale = ref(1)
const OffsetX = ref(0)
const OffsetY = ref(0)
const Pinching = ref(false)
const Dragging = ref(false)

const RootEl = ref(null)
const StageEl = ref(null)
const ImageEl = ref(null)
const ListEl = ref(null)
const ReducedMotion = useReducedMotion()

const Uid = Symbol('wa_image_preview')
const TouchDevice = typeof window !== 'undefined' && window.matchMedia
    ? window.matchMedia('(hover: none)').matches
    : false
let PrevActive = null
let Locked = false
let LastGestureAt = 0
let TouchActive = false
let PinchDistance = 0
let PinchScale = 1
let TouchStartX = 0
let TouchStartY = 0
let TouchOffsetX = 0
let TouchOffsetY = 0
let SwipeStartX = 0
let SwipeStartY = 0
let PointerId = null
let PointerStartX = 0
let PointerStartY = 0
let PointerOffsetX = 0
let PointerOffsetY = 0

const Current = computed(() => Images.value[CurrentIndex.value] || null)
const MaxScale = computed(() => Math.max(1, props.maxScale))
const AltText = computed(() => Current.value?.alt || `第 ${CurrentIndex.value + 1} 张图片`)
const DisplaySrc = computed(() => {
    const item = Current.value
    if (!item) return ''
    if (UseFallback.value && item.src) return item.src
    return item.origin || item.src
})
const CanPrev = computed(() => Images.value.length > 1 && (props.loop || CurrentIndex.value > 0))
const CanNext = computed(() => Images.value.length > 1 && (props.loop || CurrentIndex.value < Images.value.length - 1))
const HintText = computed(() => {
    if (props.hint) return props.hint
    if (TouchDevice) return '双指缩放 · 双击放大 · 左右滑动切换'
    return '滚轮缩放 · 放大后拖动 · 方向键切换 · Esc 关闭'
})
const ImageStyle = computed(() => ({
    transform: `translate3d(${OffsetX.value}px, ${OffsetY.value}px, 0) scale(${Scale.value})`,
    transition: Pinching.value || Dragging.value || ReducedMotion.value
        ? 'none'
        : 'transform .18s var(--wa_ease_out)',
}))

// 把外部 index 夹到有效范围，空列表回到 0
function ClampIndex(value) {
    if (!Images.value.length) return 0
    const index = Number(value) || 0
    return Math.min(Images.value.length - 1, Math.max(0, index))
}

/**
 * 限制放大后的拖动范围，避免图片被拖出可视区域
 * @returns {void}
 */
function ClampOffset() {
    const image = ImageEl.value
    const stage = StageEl.value
    if (!image || !stage) return

    if (Scale.value <= 1) {
        OffsetX.value = 0
        OffsetY.value = 0
        return
    }

    const maxX = Math.max(0, (image.clientWidth * Scale.value - stage.clientWidth) / 2)
    const maxY = Math.max(0, (image.clientHeight * Scale.value - stage.clientHeight) / 2)
    OffsetX.value = Math.min(maxX, Math.max(-maxX, OffsetX.value))
    OffsetY.value = Math.min(maxY, Math.max(-maxY, OffsetY.value))
}

/**
 * 设置缩放比例并校正拖动范围
 * @param {number} value 目标缩放比例
 * @returns {void}
 */
function SetScale(value) {
    Scale.value = Math.min(MaxScale.value, Math.max(1, value))

    if (Scale.value === 1) {
        OffsetX.value = 0
        OffsetY.value = 0
        return
    }

    ClampOffset()
}

/**
 * 重置缩放与拖动
 * @returns {void}
 */
function ResetZoom() {
    Scale.value = 1
    OffsetX.value = 0
    OffsetY.value = 0
    Pinching.value = false
    Dragging.value = false
    PinchDistance = 0
}

/**
 * 切换当前图片并同步 v-model:index
 * @param {number} value 目标下标
 * @returns {void}
 */
function SetIndex(value) {
    const index = ClampIndex(value)
    if (index === CurrentIndex.value) return

    CurrentIndex.value = index
    emit('update:index', index)
    ResetZoom()
}

/**
 * 切换到上一张或下一张
 * @param {number} delta 偏移量
 * @returns {void}
 */
function Step(delta) {
    if (Images.value.length < 2) return

    const count = Images.value.length
    let next = CurrentIndex.value + delta
    if (props.loop) next = (next + count) % count
    else next = Math.min(count - 1, Math.max(0, next))

    SetIndex(next)
}

// 列表模式选择某张图片后回到单图
function Select(index) {
    SetIndex(index)
    Mode.value = 'single'
    emit('update:mode', 'single')
    ResetZoom()
}

// 单图与列表模式互切
function ToggleMode() {
    Mode.value = Mode.value === 'list' ? 'single' : 'list'
    emit('update:mode', Mode.value)
    ResetZoom()
}

// 请求关闭，实际 DOM 等离场动画结束后再清理
function RequestClose() {
    if (!Visible.value) return
    emit('update:open', false)
}

// 点击全屏遮罩空白处关闭
function OnMaskClick() {
    if (props.closeOnMask) RequestClose()
}

// 放大状态下点击图片空白不关闭，避免误触
function OnStageClick() {
    if (Date.now() - LastGestureAt < CLICK_SUPPRESS_MS) return
    if (Scale.value > 1) return
    OnMaskClick()
}

// 双击在 1x 与 2x 之间切换
function OnDoubleClick(event) {
    if (!props.doubleClickZoom) return
    if (event.target instanceof Element && event.target.closest('button')) return

    SetScale(Scale.value > 1 ? 1 : DOUBLE_CLICK_SCALE)
}

// 滚轮缩放，向上放大、向下缩小
function OnWheel(event) {
    if (!props.wheelZoom || !DisplaySrc.value || Failed.value) return

    event.preventDefault()
    SetScale(Scale.value * (event.deltaY < 0 ? 1.15 : 0.87))
}

/**
 * 计算两指距离
 * @param {TouchList} touches 触点列表
 * @returns {number} 两指距离
 */
function TouchDistance(touches) {
    const dx = touches[0].clientX - touches[1].clientX
    const dy = touches[0].clientY - touches[1].clientY
    return Math.hypot(dx, dy)
}

// 触摸目标在按钮上时不接管手势，保留按钮点击
function IsTouchButton(target) {
    return target instanceof Element && Boolean(target.closest('button'))
}

function OnTouchStart(event) {
    if (IsTouchButton(event.target)) return

    TouchActive = true
    if (event.touches.length === 2) {
        Pinching.value = true
        Dragging.value = false
        PinchDistance = TouchDistance(event.touches)
        PinchScale = Scale.value
        return
    }

    if (event.touches.length !== 1) return

    Pinching.value = false
    const touch = event.touches[0]
    TouchStartX = touch.clientX
    TouchStartY = touch.clientY
    TouchOffsetX = OffsetX.value
    TouchOffsetY = OffsetY.value
    SwipeStartX = touch.clientX
    SwipeStartY = touch.clientY
}

function OnTouchMove(event) {
    if (!TouchActive) return

    if (event.touches.length === 2) {
        if (!PinchDistance) return
        if (event.cancelable) event.preventDefault()

        LastGestureAt = Date.now()
        SetScale(PinchScale * (TouchDistance(event.touches) / PinchDistance))
        return
    }

    if (event.touches.length !== 1 || Scale.value <= 1) return
    if (event.cancelable) event.preventDefault()

    LastGestureAt = Date.now()
    Dragging.value = true
    OffsetX.value = TouchOffsetX + (event.touches[0].clientX - TouchStartX)
    OffsetY.value = TouchOffsetY + (event.touches[0].clientY - TouchStartY)
    ClampOffset()
}

function OnTouchEnd(event) {
    if (!TouchActive) return

    const wasPinching = Pinching.value
    TouchActive = false
    Pinching.value = false
    Dragging.value = false
    PinchDistance = 0

    if (Scale.value < 1.05) ResetZoom()
    if (wasPinching || Scale.value > 1) return

    const touch = event.changedTouches?.[0]
    if (!touch) return

    const deltaX = touch.clientX - SwipeStartX
    const deltaY = touch.clientY - SwipeStartY
    if (Math.abs(deltaX) < SWIPE_THRESHOLD || Math.abs(deltaX) < Math.abs(deltaY)) return

    LastGestureAt = Date.now()
    Step(deltaX < 0 ? 1 : -1)
}

function OnTouchCancel() {
    TouchActive = false
    Pinching.value = false
    Dragging.value = false
    PinchDistance = 0
}

// 桌面端放大后按住鼠标拖动
function OnPointerDown(event) {
    if (event.pointerType !== 'mouse' || event.button !== 0 || Scale.value <= 1) return
    if (event.target instanceof Element && event.target.closest('button')) return

    Dragging.value = true
    PointerId = event.pointerId
    PointerStartX = event.clientX
    PointerStartY = event.clientY
    PointerOffsetX = OffsetX.value
    PointerOffsetY = OffsetY.value
    event.currentTarget.setPointerCapture?.(event.pointerId)
}

function OnPointerMove(event) {
    if (!Dragging.value || event.pointerId !== PointerId) return

    LastGestureAt = Date.now()
    OffsetX.value = PointerOffsetX + (event.clientX - PointerStartX)
    OffsetY.value = PointerOffsetY + (event.clientY - PointerStartY)
    ClampOffset()
}

function OnPointerEnd(event) {
    if (!Dragging.value || event.pointerId !== PointerId) return

    Dragging.value = false
    PointerId = null
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
    }
}

// 图片加载成功
function OnLoad() {
    Failed.value = false
    nextTick(ClampOffset)
}

// origin 失败时回退到 src，仍失败才显示错误
function OnError() {
    const item = Current.value
    if (!item) {
        Failed.value = true
        return
    }

    const primary = item.origin || item.src
    if (!UseFallback.value && item.src && item.src !== primary) {
        UseFallback.value = true
        return
    }

    Failed.value = true
}

function Focusables() {
    const root = RootEl.value
    if (!root) return []
    return [...root.querySelectorAll(FOCUSABLE)].filter(el => el.getClientRects().length > 0)
}

// 只在模态栈顶响应 Esc、方向键与 Tab 焦点陷阱
function OnKeydown(event) {
    if (!isTopModal(Uid)) return

    if (event.key === 'Escape' && props.closeOnEsc) {
        event.preventDefault()
        RequestClose()
        return
    }

    if (event.key === 'ArrowLeft' && Mode.value === 'single') {
        event.preventDefault()
        Step(-1)
        return
    }

    if (event.key === 'ArrowRight' && Mode.value === 'single') {
        event.preventDefault()
        Step(1)
        return
    }

    if (event.key === 'Tab') TrapFocus(event)
}

// Tab 在预览内循环，避免焦点跑回被 inert 的背景
function TrapFocus(event) {
    const root = RootEl.value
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

    if (!Locked) {
        PrevActive = document.activeElement
        lockPage()
        Locked = true
    }

    pushModal(Uid)
    document.addEventListener('keydown', OnKeydown)
    nextTick(() => RootEl.value?.focus({ preventScroll: true }))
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

// 离场动画结束后再释放页面锁
function OnAfterLeave() {
    Deactivate()
    emit('close')
}

watch(() => props.index, value => {
    if (Visible.value) SetIndex(value)
})

watch(() => props.mode, value => {
    Mode.value = value === 'list' ? 'list' : 'single'
})

watch(Images, () => {
    const next = ClampIndex(CurrentIndex.value)
    if (next === CurrentIndex.value) return

    CurrentIndex.value = next
    emit('update:index', next)
})

watch(DisplaySrc, () => {
    Failed.value = false
})

watch([CurrentIndex, () => props.open], () => {
    Failed.value = false
    UseFallback.value = false
    ResetZoom()
})

// 切到列表模式后把当前图片滚进可视区域
watch(Mode, mode => {
    if (mode !== 'list') return
    nextTick(() => ListEl.value?.querySelector('.on')?.scrollIntoView?.({ block: 'center' }))
})

watch(() => props.open, open => {
    Visible.value = open
    if (open) {
        CurrentIndex.value = ClampIndex(props.index)
        Mode.value = props.mode === 'list' ? 'list' : 'single'
        Failed.value = false
        UseFallback.value = false
        ResetZoom()
        Activate()
    }
}, { immediate: true })

onUnmounted(() => {
    if (typeof document === 'undefined') return

    document.removeEventListener('keydown', OnKeydown)
    removeModal(Uid)
    if (Locked) {
        unlockPage()
        Locked = false
    }
})

defineExpose({
    close: RequestClose,
    next: () => Step(1),
    prev: () => Step(-1),
    resetZoom: ResetZoom,
})
</script>

<style>
.wa_image_preview {
    position: fixed;
    inset: 0;
    z-index: calc(var(--wa_z_dialog) + 10);
    overflow: hidden;
    color: #fff;
    background: #000000f2;
    font: 14px/1.6 var(--wa_font_family);
    touch-action: none;
}

.wa_image_preview_enter_active,
.wa_image_preview_leave_active {
    transition: opacity var(--wa_duration_fast) var(--wa_ease_out);
}

.wa_image_preview_enter_from,
.wa_image_preview_leave_to {
    opacity: 0;
}

.wa_image_preview_btn {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    padding: 0;
    border: 1px solid #ffffff2e;
    border-radius: 50%;
    color: #fff;
    background: #00000066;
    cursor: pointer;
    transition: background var(--wa_duration_fast) var(--wa_ease_out);
}

.wa_image_preview_btn:hover {
    background: #ffffff24;
}

.wa_image_preview_btn:focus-visible {
    outline: 2px solid var(--wa_color_accent);
    outline-offset: 2px;
}

.wa_image_preview_bar {
    position: absolute;
    top: 0;
    right: 0;
    left: 0;
    z-index: 3;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: max(12px, env(safe-area-inset-top)) 14px 12px;
    background: linear-gradient(to bottom, #000000b3, transparent);
}

.wa_image_preview_count {
    color: #ffffffd9;
    font-size: 13px;
    font-variant-numeric: tabular-nums;
}

.wa_image_preview_actions {
    display: flex;
    align-items: center;
    gap: 8px;
    pointer-events: auto;
}

.wa_image_preview_stage {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    overflow: hidden;
    touch-action: none;
}

.wa_image_preview_image {
    display: block;
    width: auto;
    height: auto;
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
    transform-origin: center;
    will-change: transform;
    cursor: zoom-in;
    user-select: none;
    -webkit-user-drag: none;
}

.wa_image_preview_zoomed {
    cursor: grab;
}

.wa_image_preview_zoomed:active {
    cursor: grabbing;
}

.wa_image_preview_nav {
    position: absolute;
    top: 50%;
    z-index: 2;
    display: grid;
    place-items: center;
    width: 44px;
    height: 64px;
    padding: 0;
    border: 1px solid #ffffff24;
    border-radius: 12px;
    color: #fff;
    background: #00000059;
    cursor: pointer;
    transform: translateY(-50%);
    transition:
        background var(--wa_duration_fast) var(--wa_ease_out),
        opacity var(--wa_duration_fast) var(--wa_ease_out);
}

.wa_image_preview_nav:hover {
    background: #ffffff24;
}

.wa_image_preview_nav:focus-visible {
    outline: 2px solid var(--wa_color_accent);
    outline-offset: 2px;
}

.wa_image_preview_prev {
    left: max(10px, env(safe-area-inset-left));
}

.wa_image_preview_next {
    right: max(10px, env(safe-area-inset-right));
}

.wa_image_preview_list {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: max(64px, calc(56px + env(safe-area-inset-top))) 8px calc(8px + env(safe-area-inset-bottom));
    overflow-y: auto;
    overscroll-behavior: contain;
    touch-action: pan-y;
}

.wa_image_preview_list_item {
    display: block;
    flex: none;
    width: 100%;
    padding: 0;
    border: 0;
    border-radius: 8px;
    background: #000;
    overflow: hidden;
    cursor: zoom-in;
}

.wa_image_preview_list_item.on {
    outline: 2px solid var(--wa_color_accent);
    outline-offset: 2px;
}

.wa_image_preview_list_item:focus-visible {
    outline: 2px solid var(--wa_color_accent);
    outline-offset: 2px;
}

.wa_image_preview_list_image {
    display: block;
    width: 100%;
    height: auto;
    user-select: none;
    -webkit-user-drag: none;
}

.wa_image_preview_error {
    position: absolute;
    padding: 0 16px;
    color: #ffffffb3;
    font-size: 13px;
    text-align: center;
}

.wa_image_preview_foot {
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 3;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
    background: linear-gradient(to top, #000000b3, transparent);
    color: #ffffff8c;
    font-size: 12px;
}

.wa_image_preview_hint {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.wa_image_preview_foot_extra {
    display: inline-flex;
    flex: none;
    align-items: center;
    gap: 10px;
    pointer-events: auto;
}

@media (max-width: 860px) {

    .wa_image_preview_nav {
        display: none;
    }
}

@media (prefers-reduced-motion: reduce) {

    .wa_image_preview_enter_active,
    .wa_image_preview_leave_active,
    .wa_image_preview_image,
    .wa_image_preview_btn,
    .wa_image_preview_nav {
        transition: none;
    }
}
</style>
