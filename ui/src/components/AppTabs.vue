<template>
    <div ref="RootEl" class="wa_tabs" :class="[
        `wa_tabs_${variant}`,
        {
            wa_tabs_md: size === 'md',
            wa_tabs_rect: shape === 'rect',
            wa_tabs_transparent: transparent,
            wa_tabs_fill: ShouldFill,
            wa_tabs_pulling: ScrollDragging,
        },
    ]" :style="RootStyle">
        <div ref="ListEl" class="wa_tabs_list" :class="{ ready: SliderReady, wa_tabs_scrollable: Scrollable }" role="tablist" :aria-label="ariaLabel"
            @keydown="OnKeydown" @pointerdown="OnListPointerDown" @pointermove="OnListPointerMove"
            @pointerup="OnListPointerUp" @pointercancel="OnListPointerUp" @click.capture="OnListClickCapture"
            @contextmenu="OnContextMenu">
            <span class="wa_tabs_slider" :class="{ ready: SliderReady }" :style="SliderStyle" aria-hidden="true">
                <span class="wa_tabs_slider_inner" :class="{ bounce: SliderBounce, press: SliderPress }"
                    @animationend="OnSliderAnimationEnd"></span>
            </span>

            <button v-for="(item, index) in VisibleItems" :key="item.value" :ref="el => SetTabEl(item.value, el)"
                type="button" :id="TabId(index)" class="wa_tabs_tab"
                :class="{ on: item.value === modelValue, pressed: PressedKey === item.value }" role="tab"
                :aria-selected="item.value === modelValue" :aria-controls="HasPanel ? PanelId : undefined"
                :tabindex="item.value === modelValue ? 0 : -1" :disabled="item.disabled" @click="Choose(item)">
                <AppIcon v-if="item.icon" :name="item.icon" :size="IconSize" />
                {{ item.label }}
            </button>

            <!-- 与 AppShell 的更多菜单保持一致：固定 12px 间距，翻转时也不变 -->
            <AppPopover v-if="HiddenItems.length" v-model:open="MoreOpen" placement="bottom" :width="180" :gap="12"
                :padding="6" role="listbox" aria-label="更多标签">
                <template #trigger="{ open, triggerProps }">
                    <button :ref="el => SetTabEl(MORE_KEY, el)" :id="`${uid}-more`" v-bind="triggerProps" type="button"
                        class="wa_tabs_tab wa_tabs_more"
                        :class="{ on: MoreActive, open, pressed: PressedKey === MORE_KEY }" role="tab"
                        :aria-selected="MoreActive" :aria-controls="HasPanel ? PanelId : undefined"
                        :tabindex="MoreActive ? 0 : -1">
                        <AppIcon name="more" :size="18" />
                        更多
                    </button>
                </template>
                <template #default="{ close }">
                    <AppSelectPanel :options="MoreOptions" :model-value="modelValue" :size="size" :check-icon="false"
                        autofocus @select="item => SelectMore(item, close)" />
                </template>
            </AppPopover>
        </div>

        <div v-if="Badges.length" class="wa_tabs_badges">
            <AppBadge v-for="entry in Badges" :key="entry.key" class="wa_tabs_badge"
                :style="BadgeStyle(entry.key)" :value="entry.badge.text" :dot="entry.badge.dot"
                :tone="entry.badge.tone" :max="entry.badge.max ?? 99" :draggable="entry.badge.draggable"
                :max-distance="badgeMaxDistance"
                :aria-label="entry.badge.ariaLabel || BadgeLabel(entry)" :tabindex="-1" @click="OnBadgeClick(entry)"
                @clear="OnBadgeClear(entry)" />
        </div>

        <div v-if="HasPanel" :id="PanelId" class="wa_tabs_panel" role="tabpanel"
            :aria-labelledby="PanelLabelledBy" tabindex="0">
            <slot :active="modelValue" :item="ActiveItem" />
        </div>
    </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, useId, useSlots, watch } from 'vue'
import AppBadge from './AppBadge.vue'
import AppIcon from './AppIcon.vue'
import AppPopover from './AppPopover.vue'
import AppSelectPanel from './AppSelectPanel.vue'
import { usePressFeedback } from '../composables/usePressFeedback.js'
import { useReducedMotion } from '../composables/useReducedMotion.js'

const MORE_KEY = Symbol('wa-tabs-more')

const props = defineProps({
    modelValue: {
        type: [String, Number, Symbol],
        default: '',
    },
    /** { value, label, icon?, disabled? } */
    items: {
        type: Array,
        default: () => [],
    },
    /**
     * nav：带外框与玻璃背景；plain：无边框、无外框、无阴影；
     * group：按钮组，白磨砂底 + 选中黑块 + hover 内描边
     * @type {'nav' | 'plain' | 'group'}
     */
    variant: {
        type: String,
        default: 'nav',
    },
    /** 去掉磨砂、背景、边框和阴影 */
    transparent: Boolean,
    /**
     * @type {'sm' | 'md'}
     */
    size: {
        type: String,
        default: 'sm',
    },
    /**
     * 选项与外框形状：pill 胶囊；rect 小圆角矩形
     * @type {'pill' | 'rect'}
     */
    shape: {
        type: String,
        default: 'pill',
    },
    /** 标签项等宽铺满 */
    fill: Boolean,
    /**
     * 元素过多时的处理：scroll 横向滚动；more 收进“更多”按钮
     * @type {'scroll' | 'more'}
     */
    overflow: {
        type: String,
        default: 'scroll',
    },
    /** overflow=more 时最多显示的标签数（含“更多”） */
    max: {
        type: Number,
        default: 4,
    },
    ariaLabel: {
        type: String,
        default: '标签页',
    },
    /** 角标默认是否可拖拽清除；单项 badge.draggable 优先 */
    badgeDraggable: Boolean,
    /** 拖拽断开阈值（px） */
    badgeMaxDistance: {
        type: Number,
        default: 72,
    },
})

const emit = defineEmits(['update:modelValue', 'select', 'badge-clear'])

const slots = useSlots()
const uid = useId()

const PanelId = `${uid}-panel`
const HasPanel = computed(() => !!slots.default)
const ActiveIndex = computed(() => props.items.findIndex(item => item.value === props.modelValue))
const ActiveItem = computed(() => props.items[ActiveIndex.value] || null)
const IconSize = computed(() => props.size === 'md' ? 17 : 16)
const ShouldFill = computed(() => props.fill || props.overflow === 'more')
const Scrollable = computed(() => props.overflow === 'scroll' && !props.fill)
const TabId = index => `${uid}-tab-${index}`

const Limit = computed(() => Math.max(2, props.max))
const VisibleItems = computed(() => {
    if (props.overflow !== 'more' || props.items.length <= Limit.value) return props.items
    return props.items.slice(0, Limit.value - 1)
})
const HiddenItems = computed(() => props.items.slice(VisibleItems.value.length))
const MoreActive = computed(() => HiddenItems.value.some(item => item.value === props.modelValue))
const SliderTarget = computed(() => MoreActive.value ? MORE_KEY : props.modelValue)
const PanelLabelledBy = computed(() => {
    if (MoreActive.value) return `${uid}-more`
    return ActiveIndex.value >= 0 ? TabId(ActiveIndex.value) : undefined
})
const MoreOptions = computed(() => HiddenItems.value.map(item => {
    const badge = NormalizeBadge(item.badge)
    return {
        label: item.label,
        value: item.value,
        icon: item.icon,
        disabled: item.disabled,
        badge: badge ? { ...badge, max: badge.max ?? 99 } : null,
    }
}))

const ListEl = ref(null)
const RootEl = ref(null)
const TabEls = new Map()
const SliderStyle = ref({})
const SliderReady = ref(false)
const SliderBounce = ref(false)
const { Press: SliderPress, PressedKey, Clear: ClearPress, Start: OnPressStart } = usePressFeedback(
    '.wa_tabs_tab',
    TabEls
)
const MoreOpen = ref(false)
const BadgePosition = ref({})
const Pull = ref(0)
const ScrollDragging = ref(false)

const RootStyle = computed(() => ({
    '--wa_tabs_pull': `${Pull.value}px`,
}))

let BounceFrame = 0
let ScrollFrame = 0
let ResizeFrame = 0
let ResizeObserverInstance = null
let ScrollPointerId = null
let ScrollStartX = 0
let ScrollStartY = 0
let ScrollStartLeft = 0
let ScrollActive = false
let SuppressTabClick = false
let Unmounted = false

const ReducedMotion = useReducedMotion()
const TouchMedia = typeof window !== 'undefined' && window.matchMedia
    ? window.matchMedia('(hover: none)')
    : null

function SetTabEl(name, el) {
    if (el) TabEls.set(name, el)
    else TabEls.delete(name)
}

function NormalizeBadge(badge) {
    if (badge === null || badge === undefined || badge === false || badge === '') return null

    if (badge === true) {
        return { text: '', dot: true, tone: 'danger', draggable: props.badgeDraggable, max: undefined, ariaLabel: '' }
    }

    if (typeof badge === 'number' || typeof badge === 'string') {
        return { text: badge, dot: false, tone: 'danger', draggable: props.badgeDraggable, max: undefined, ariaLabel: '' }
    }

    if (typeof badge !== 'object') return null

    const text = badge.text ?? badge.value ?? ''
    return {
        text,
        dot: !!badge.dot && text === '',
        tone: badge.tone || 'danger',
        draggable: badge.draggable ?? props.badgeDraggable,
        max: badge.max,
        ariaLabel: badge.ariaLabel,
    }
}

function AggregateBadge(items) {
    let total = 0
    let hasNumber = false
    let dot = false
    let tone = ''
    let draggable = false

    for (const item of items) {
        const badge = NormalizeBadge(item.badge)
        if (!badge) continue

        if (badge.dot) {
            dot = true
        } else {
            const number = Number(badge.text)
            if (Number.isFinite(number)) {
                total += number
                hasNumber = true
            } else {
                dot = true
            }
        }

        tone ||= badge.tone
        draggable ||= badge.draggable
    }

    if (!hasNumber && !dot) return null
    return {
        text: hasNumber ? total : '',
        dot: !hasNumber,
        tone: tone || 'danger',
        draggable,
    }
}

const Badges = computed(() => {
    const result = []

    for (const item of VisibleItems.value) {
        const badge = NormalizeBadge(item.badge)
        if (badge) result.push({ key: item.value, item, index: props.items.indexOf(item), badge })
    }

    const hiddenBadge = AggregateBadge(HiddenItems.value)
    if (hiddenBadge) result.push({ key: MORE_KEY, item: null, index: -1, badge: hiddenBadge })

    return result
})

function BadgeLabel(entry) {
    if (entry.key === MORE_KEY) {
        return entry.badge.dot ? '更多标签，有未读' : `更多标签，${entry.badge.text} 条未读`
    }
    return ''
}

function BadgeStyle(key) {
    const position = BadgePosition.value[key]
    if (!position) return { visibility: 'hidden' }
    return {
        left: `${position.x}px`,
        top: `${position.y}px`,
    }
}

function UpdateBadges() {
    const root = RootEl.value
    const list = ListEl.value

    if (!root || !list || !Badges.value.length) {
        BadgePosition.value = {}
        return
    }

    // offset 不受按压缩放和过渡中的 transform 影响，避免切换时角标抖动
    const baseX = list.offsetLeft - list.scrollLeft
    const baseY = list.offsetTop
    const next = {}

    for (const entry of Badges.value) {
        const el = TabEls.get(entry.key)
        if (!el || !el.offsetWidth) continue

        next[entry.key] = {
            x: baseX + el.offsetLeft + el.offsetWidth - 4,
            y: baseY + el.offsetTop + 3,
        }
    }

    BadgePosition.value = next
}

function OnBadgeClick(entry) {
    if (entry.key === MORE_KEY) {
        MoreOpen.value = true
        return
    }

    const item = props.items.find(item => item.value === entry.key)
    if (!item) return

    Choose(item)
}

function OnBadgeClear(entry) {
    emit('badge-clear', {
        value: entry.key === MORE_KEY ? '' : entry.key,
        item: entry.item,
        index: entry.index,
        more: entry.key === MORE_KEY,
    })
}

function Refresh() {
    // note 直接调用时取消排队中的 resize 帧，避免和 ResizeObserver 重复测量
    cancelAnimationFrame(ResizeFrame)
    ResizeFrame = 0
    UpdateSlider()
    UpdateBadges()
}

// * resize 合并到 rAF，避免和 ResizeObserver 在同一帧重复测量滑块与角标
function ScheduleRefresh() {
    if (ResizeFrame) return
    ResizeFrame = requestAnimationFrame(() => {
        ResizeFrame = 0
        Refresh()
    })
}

function OnListScroll() {
    if (ScrollFrame) return
    ScrollFrame = requestAnimationFrame(() => {
        ScrollFrame = 0
        UpdateBadges()
    })
}

function UpdateSlider() {
    const list = ListEl.value
    const el = TabEls.get(SliderTarget.value)

    if (!list || !el) {
        SliderReady.value = false
        return
    }

    SliderStyle.value = {
        left: `${el.offsetLeft}px`,
        top: `${el.offsetTop}px`,
        width: `${el.offsetWidth}px`,
        height: `${el.offsetHeight}px`,
    }
    SliderReady.value = true
}

function ScrollActiveIntoView() {
    const list = ListEl.value
    const el = TabEls.get(SliderTarget.value)
    if (!list || !el) return

    const max = list.scrollWidth - list.clientWidth
    if (max <= 1) return

    const target = el.offsetLeft - (list.clientWidth - el.offsetWidth) / 2
    list.scrollTo({
        left: Math.max(0, Math.min(max, target)),
        behavior: 'smooth',
    })
}

function Choose(item) {
    if (item.disabled) return
    if (item.value === props.modelValue) return
    emit('update:modelValue', item.value)
    emit('select', item)
}

function OnKeydown(event) {
    const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End']
    if (!keys.includes(event.key)) return

    const enabled = props.items.filter(item => !item.disabled)
    if (!enabled.length) return

    event.preventDefault()

    const current = enabled.findIndex(item => item.value === props.modelValue)
    let next = 0

    if (event.key === 'End') next = enabled.length - 1
    else if (event.key === 'ArrowRight') next = current < 0 ? 0 : (current + 1) % enabled.length
    else if (event.key === 'ArrowLeft') next = current < 0 ? enabled.length - 1 : (current - 1 + enabled.length) % enabled.length

    const target = enabled[next]
    Choose(target)
    nextTick(() => {
        const el = TabEls.get(target.value) || TabEls.get(MORE_KEY)
        el?.focus()
    })
}

function SelectMore(option, close) {
    if (option.disabled) return
    const index = props.items.findIndex(item => item.value === option.value)
    if (index >= 0) Choose(props.items[index])
    close()
}

function PlayBounce() {
    cancelAnimationFrame(BounceFrame)
    SliderBounce.value = false

    if (ReducedMotion.value) return

    BounceFrame = requestAnimationFrame(() => {
        BounceFrame = requestAnimationFrame(() => {
            SliderBounce.value = true
        })
    })
}

function OnSliderAnimationEnd(event) {
    if (event.target === event.currentTarget) SliderBounce.value = false
}

function OnListPointerDown(event) {    // 上一次拖拽残留的拦截标记在本次按下时失效
    SuppressTabClick = false
    OnPressStart(event)

    if (!Scrollable.value) return
    if (event.pointerType === 'mouse' && event.button !== 0) return

    const list = ListEl.value
    if (!list) return

    ScrollPointerId = event.pointerId
    ScrollStartX = event.clientX
    ScrollStartY = event.clientY
    ScrollStartLeft = list.scrollLeft
    ScrollActive = false
}

function OnListPointerMove(event) {
    if (ScrollPointerId === null || event.pointerId !== ScrollPointerId) return

    const list = ListEl.value
    if (!list) return

    const dx = event.clientX - ScrollStartX
    const dy = event.clientY - ScrollStartY

    if (!ScrollActive) {
        // 横移明显大于纵向时才接管，避免抢走页面纵向滚动
        if (Math.abs(dx) < 6 || Math.abs(dx) <= Math.abs(dy)) return

        ScrollActive = true
        ScrollDragging.value = true
        ClearPress()

        try {
            list.setPointerCapture(event.pointerId)
        } catch {
            // 合成事件或指针已经失效时忽略
        }

        event.preventDefault()
    }

    const max = Math.max(0, list.scrollWidth - list.clientWidth)
    const next = ScrollStartLeft - dx

    if (next < 0) {
        list.scrollLeft = 0
        Pull.value = Math.min(72, -next * 0.45)
    } else if (next > max) {
        list.scrollLeft = max
        Pull.value = -Math.min(72, (next - max) * 0.45)
    } else {
        list.scrollLeft = next
        Pull.value = 0
    }
}

function OnListPointerUp(event) {
    if (ScrollPointerId === null || event.pointerId !== ScrollPointerId) return

    const list = ListEl.value
    if (list) {
        try {
            list.releasePointerCapture(event.pointerId)
        } catch {
            // 指针已经释放时忽略
        }
    }

    ScrollPointerId = null
    ScrollStartLeft = 0

    if (!ScrollActive) return

    ScrollActive = false
    ScrollDragging.value = false
    Pull.value = 0

    // 拖动结束后由捕获阶段的 click 消费，避免误触标签
    SuppressTabClick = true
}

function OnListClickCapture(event) {
    if (!SuppressTabClick) return

    SuppressTabClick = false
    event.preventDefault()
    event.stopPropagation()
}

// 触屏长按时不弹系统菜单，与 AppShell 导航行为一致
function OnContextMenu(event) {
    if (TouchMedia?.matches) event.preventDefault()
}

onMounted(() => {
    nextTick(() => {
        Refresh()
        ScrollActiveIntoView()
    })

    window.addEventListener('resize', ScheduleRefresh)
    document.fonts?.ready?.then(() => {
        if (!Unmounted) Refresh()
    })

    ListEl.value?.addEventListener('scroll', OnListScroll, { passive: true })

    if (typeof ResizeObserver !== 'undefined' && ListEl.value) {
        ResizeObserverInstance = new ResizeObserver(Refresh)
        ResizeObserverInstance.observe(ListEl.value)
    }
})

onUnmounted(() => {
    Unmounted = true
    window.removeEventListener('resize', ScheduleRefresh)
    ListEl.value?.removeEventListener('scroll', OnListScroll)
    ResizeObserverInstance?.disconnect()
    ResizeObserverInstance = null
    cancelAnimationFrame(BounceFrame)
    cancelAnimationFrame(ScrollFrame)
    cancelAnimationFrame(ResizeFrame)
})

watch(ListEl, (el, old) => {
    if (old) ResizeObserverInstance?.unobserve(old)
    if (el) {
        ResizeObserverInstance?.observe(el)
        nextTick(Refresh)
    }
})

watch(() => props.modelValue, () => {
    MoreOpen.value = false
    nextTick(() => {
        Refresh()
        PlayBounce()
        ScrollActiveIntoView()
    })
})

// 只监听会影响标签尺寸的字段；badge 是绝对定位覆盖层，不参与布局
const LayoutSignature = computed(() => props.items
    .map(item => [
        String(item.value),
        String(item.label ?? ''),
        String(item.icon ?? ''),
        Boolean(item.disabled),
    ].join('\u001f'))
    .join('\u001e'))

watch(
    [LayoutSignature, () => props.size, () => props.variant, () => props.fill, () => props.overflow, () => props.max],
    () => nextTick(Refresh),
)
</script>

<style>
.wa_tabs {
    --wa_tabs_height: 34px;
    --wa_tabs_font: 13px;
    --wa_tabs_radius: var(--wa_radius_pill);
    --wa_tabs_pad: 8px;
    --wa_tabs_gap: 8px;
    --wa_tabs_tab_pad: 14px;

    position: relative;
    display: grid;
    gap: 12px;
    min-width: 0;
}

.wa_tabs_rect {
    /* * 矩形模式改为紧凑尺寸：外框 3px / 项间 3px，选项高度与 chip sm 接近 */
    --wa_tabs_radius: var(--wa_radius_sm);
    --wa_tabs_height: 30px;
    --wa_tabs_font: 12px;
    --wa_tabs_pad: 3px;
    --wa_tabs_gap: 3px;
    --wa_tabs_tab_pad: 12px;
}

.wa_tabs_rect.wa_tabs_md {
    --wa_tabs_height: 36px;
    --wa_tabs_pad: 4px;
    --wa_tabs_gap: 4px;
    --wa_tabs_tab_pad: 16px;
}

.wa_tabs_rect.wa_tabs_md .wa_tabs_tab,
.wa_tabs_rect.wa_tabs_group .wa_tabs_tab {
    padding: 0 var(--wa_tabs_tab_pad);
}

.wa_tabs_md {
    --wa_tabs_height: 40px;
    --wa_tabs_font: 14px;
}

.wa_tabs_list {
    position: relative;
    display: flex;
    align-items: center;
    /* * 与 AppRadioGroup segmented 的 8px padding / 8px gap 保持一致 */
    gap: var(--wa_tabs_gap);
    padding: var(--wa_tabs_pad);
    overflow-x: auto;
    overflow-y: hidden;
    border: 1px solid var(--wa_color_border);
    border-radius: var(--wa_tabs_radius);
    background: var(--wa_color_glass);
    background: var(--wa_glass_gradient);
    -webkit-backdrop-filter: var(--wa_frosted_filter);
    backdrop-filter: var(--wa_frosted_filter);
    box-shadow: var(--wa_shadow_nav);
    scrollbar-width: none;
    user-select: none;
    -webkit-user-select: none;
}

.wa_tabs_scrollable {
    touch-action: pan-y;
}

.wa_tabs_list::-webkit-scrollbar {
    display: none;
}

.wa_tabs_plain .wa_tabs_list {
    /* * plain 无外框，padding 保持 0；选项间距与默认 nav 统一为 8px */
    gap: 8px;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: none;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    box-shadow: none;
}

.wa_tabs_transparent .wa_tabs_list {
    /* PageBar 标题栏上下文会注入这两个变量；没有时保持默认 6px */
    padding-block: var(--wa_page_bar_pad_block, 6px);
    padding-inline: var(--wa_page_bar_inset, 6px);
    border: 0;
    background: none;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    box-shadow: none;
}

/* * group：整体是一组按钮，未选中描边，选中为主按钮 */
.wa_tabs_group .wa_tabs_list {
    gap: 8px;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: none;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    box-shadow: none;
}

.wa_tabs_group .wa_tabs_tab {
    height: var(--wa_tabs_height);
    padding: 0 16px;
    border: 1px solid var(--wa_color_line);
    border-radius: var(--wa_tabs_radius);
    color: var(--wa_color_text_muted);
    background: transparent;
    box-shadow: none;
}

.wa_tabs_group .wa_tabs_tab.on,
.wa_tabs_group .wa_tabs_tab.on:hover {
    color: var(--wa_color_on_highlight);
    background: var(--wa_color_highlight);
    border-color: var(--wa_color_highlight);
    box-shadow: none;
}

.wa_tabs_group .wa_tabs_slider,
.wa_tabs_group .wa_tabs_slider_inner {
    display: none;
}

@media (hover: hover) and (pointer: fine) {
    .wa_tabs_group .wa_tabs_tab:hover:not(.on) {
        color: var(--wa_color_text);
        background: var(--wa_color_hover);
        border-color: var(--wa_color_line_strong);
    }
}

.wa_tabs_slider {
    position: absolute;
    top: 0;
    left: 0;
    z-index: 0;
    width: 0;
    height: 0;
    border-radius: var(--wa_tabs_radius);
    opacity: 0;
    pointer-events: none;
    translate: var(--wa_tabs_pull, 0px) 0;
    transition:
        left var(--wa_duration_slow) var(--wa_ease_spring),
        top var(--wa_duration_slow) var(--wa_ease_spring),
        width var(--wa_duration_slow) var(--wa_ease_spring),
        height var(--wa_duration_slow) var(--wa_ease_spring),
        translate var(--wa_duration_base) var(--wa_ease_spring),
        opacity var(--wa_duration_fast) linear;
}

.wa_tabs_slider.ready {
    opacity: 1;
}

.wa_tabs_slider_inner {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: inherit;
    background: var(--wa_color_nav_active);
    transition: transform var(--wa_duration_base) var(--wa_ease_out);
}

.wa_tabs_slider_inner.press {
    transform: scale(.9);
}

.wa_tabs_slider_inner.bounce {
    animation: wa_tabs_bounce var(--wa_duration_slower) var(--wa_ease_out);
}

.wa_tabs_tab {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    flex: none;
    height: var(--wa_tabs_height);
    padding: 0 var(--wa_tabs_tab_pad);
    border: 0;
    border-radius: var(--wa_tabs_radius);
    color: var(--wa_color_text_subtle);
    background: transparent;
    font: inherit;
    font-size: var(--wa_tabs_font);
    white-space: nowrap;
    cursor: pointer;
    transform-origin: center;
    translate: var(--wa_tabs_pull, 0px) 0;
    transition:
        color var(--wa_duration_fast) var(--wa_ease_out),
        background var(--wa_duration_fast) var(--wa_ease_out),
        box-shadow var(--wa_duration_fast) var(--wa_ease_out),
        translate var(--wa_duration_base) var(--wa_ease_spring),
        transform var(--wa_duration_base) var(--wa_ease_spring);
}

/* 图标不参与压缩；“更多”固定 18×18，与 AppShell 导航一致 */
.wa_tabs_tab>svg,
.wa_tabs_tab>.wa_icon_raw {
    flex: none;
}

.wa_tabs_more>svg,
.wa_tabs_more>.wa_icon_raw {
    width: 18px;
    height: 18px;
}

.wa_tabs_md .wa_tabs_tab {
    padding: 0 18px;
}

.wa_tabs_fill {
    width: 100%;
}

.wa_tabs_fill .wa_tabs_tab {
    flex: 1 1 0;
    min-width: 0;
}

@media (hover: hover) and (pointer: fine) {
    .wa_tabs_tab:hover {
        color: var(--wa_color_text);
        background: var(--wa_color_hover);
    }
}

.wa_tabs_tab:disabled {
    opacity: .45;
    cursor: not-allowed;
}

.wa_tabs_tab.open {
    color: var(--wa_color_text);
    background: var(--wa_color_hover);
}

.wa_tabs_tab.on,
.wa_tabs_tab.on:hover {
    color: var(--wa_color_text);
    background: transparent;
    transform: none;
}

.wa_tabs_list.ready .wa_tabs_tab.on,
.wa_tabs_list.ready .wa_tabs_tab.on:hover {
    color: var(--wa_color_on_nav_active);
}

.wa_tabs_tab:active,
.wa_tabs_tab.pressed,
.wa_tabs_tab.on:active,
.wa_tabs_tab.on.pressed {
    transform: scale(.94);
}

/* * 触屏没有 hover，用按下态补上同样的阴影反馈 */
@media (hover: none) {
    .wa_tabs_tab:active:not(:disabled),
    .wa_tabs_tab.pressed:not(:disabled) {
        background: var(--wa_color_hover);
    }
}

.wa_tabs_badges {
    position: absolute;
    inset: 0;
    z-index: 2;
    pointer-events: none;
    translate: var(--wa_tabs_pull, 0px) 0;
    transition: translate var(--wa_duration_base) var(--wa_ease_spring);
}

.wa_tabs_badge {
    position: absolute;
    transform: translate(-50%, -50%);
    pointer-events: auto;
}

.wa_tabs_pulling .wa_tabs_list {
    cursor: grabbing;
}

.wa_tabs_pulling .wa_tabs_tab,
.wa_tabs_pulling .wa_tabs_slider,
.wa_tabs_pulling .wa_tabs_badges {
    transition: none;
}

.wa_tabs_panel {
    min-width: 0;
}
.wa_tabs_panel:focus-visible {
    outline: 2px solid var(--wa_color_accent);
    outline-offset: 4px;
    border-radius: var(--wa_radius_control);
}

@keyframes wa_tabs_bounce {
    0% {
        scale: 1 1;
    }

    35% {
        scale: 1.08 .93;
    }

    58% {
        scale: .98 1.02;
    }

    78% {
        scale: 1.015 .99;
    }

    100% {
        scale: 1 1;
    }
}

@media (prefers-reduced-motion: reduce) {
    .wa_tabs_slider {
        transition: opacity var(--wa_duration_fast) linear;
    }

    .wa_tabs_slider_inner,
    .wa_tabs_tab,
    .wa_tabs_badges {
        transition: none;
    }

    .wa_tabs_slider_inner.bounce {
        animation: none;
    }

    .wa_tabs_slider_inner.press,
    .wa_tabs_tab:active,
    .wa_tabs_tab.pressed,
    .wa_tabs_tab.on:active,
    .wa_tabs_tab.on.pressed {
        transform: none;
    }
}
</style>
