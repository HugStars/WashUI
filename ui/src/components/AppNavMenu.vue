<template>
    <nav v-if="NormalizedGroups.length" class="wa_nav_menu" :class="`wa_nav_menu_${size}`" :aria-label="ariaLabel">
        <div ref="BodyEl" class="wa_nav_menu_body">
            <span class="wa_nav_menu_glider" :class="{ ready: GliderReady }" :style="GliderStyle" aria-hidden="true"></span>

            <div v-for="group in NormalizedGroups" :key="group.key" class="wa_nav_menu_group">
                <p v-if="group.title" class="wa_nav_menu_title">{{ group.title }}</p>

                <div class="wa_nav_menu_list">
                    <component :is="ItemTag(item)" v-for="(item, index) in group.items"
                        :key="ItemKey(item, index, group)" :ref="el => SetItemEl(ItemKey(item, index, group), el)"
                        v-bind="LinkProps(item)" class="wa_nav_menu_link"
                        :class="{ on: IsActive(item, index), off: item.disabled }"
                        :aria-current="IsActive(item, index) ? 'page' : undefined"
                        :aria-disabled="item.disabled || undefined" :tabindex="item.disabled ? -1 : undefined"
                        @click="OnClick(item, index, $event)">
                        <AppIcon v-if="item.icon" :name="item.icon" :size="IconSize" class="wa_nav_menu_icon" />
                        <span class="wa_nav_menu_text">{{ item.label }}</span>
                        <AppBadge v-if="item.badge" v-bind="BadgeProps(item)" readonly class="wa_nav_menu_badge"
                            aria-hidden="true" />
                    </component>
                </div>
            </div>
        </div>
    </nav>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import AppBadge from './AppBadge.vue'
import AppIcon from './AppIcon.vue'

const props = defineProps({
    /** 当前选中的菜单值 */
    modelValue: {
        type: [String, Number, Symbol],
        default: '',
    },
    /** 分组菜单：[{ title, items: [...] }]，items 与 options 都兼容 */
    groups: {
        type: Array,
        default: () => [],
    },
    /** 无分组菜单：[{ label, value, href, icon?, badge?, disabled? }] */
    items: {
        type: Array,
        default: () => [],
    },
    /** 链接组件；默认 a，传 RouterLink 时自动改用 to */
    linkComponent: {
        type: [String, Object, Function],
        default: 'a',
    },
    /**
     * md 用于宽松侧栏，sm 为默认紧凑菜单
     * @type {'sm' | 'md'}
     */
    size: {
        type: String,
        default: 'sm',
    },
    /** 布局变化标识；变化时重新测量选中滑块，例如侧栏模式切换 */
    layoutKey: {
        type: [String, Number],
        default: '',
    },
    /** 选中项变化或首次挂载时，是否自动把选中项滚动到可视区域中间 */
    autoScroll: {
        type: Boolean,
        default: true,
    },
    ariaLabel: {
        type: String,
        default: '导航菜单',
    },
})

const emit = defineEmits(['update:modelValue', 'select'])

const BodyEl = ref(null)
const GliderReady = ref(false)
const GliderStyle = ref({})
const ItemEls = new Map()
let ResizeObserverInstance = null
let FirstPaint = true
let FirstTimer = 0
let GliderFrame = 0

const NormalizedGroups = computed(() => {
    const groups = props.groups.map((group, index) => ({
        key: `group-${index}-${group.title || group.label || ''}`,
        title: group.title ?? group.label ?? '',
        items: group.items || group.options || [],
    }))

    // 与 AppSelectPanel 一致：groups 和 items 可以同时使用
    if (props.items.length) {
        groups.push({ key: 'default', title: '', items: props.items })
    }

    return groups
})

const IconSize = computed(() => props.size === 'sm' ? 16 : 18)

const ActiveKey = computed(() => {
    for (const group of NormalizedGroups.value) {
        for (let index = 0; index < group.items.length; index++) {
            if (IsActive(group.items[index], index)) {
                return ItemKey(group.items[index], index, group)
            }
        }
    }
    return ''
})

function ValueOf(item, index) {
    return item.value ?? item.href ?? index
}

function ItemKey(item, index, group) {
    return `${group.key}-${index}-${String(ValueOf(item, index))}`
}

function IsActive(item, index) {
    return ValueOf(item, index) === props.modelValue
}

function ItemTag(item) {
    return item.to || item.href ? props.linkComponent : 'button'
}

function LinkProps(item) {
    if (item.to) {
        if (props.linkComponent === 'a') {
            return { href: typeof item.to === 'string' ? item.to : '#' }
        }
        return { to: item.to }
    }

    if (!item.href) return { type: 'button' }

    if (props.linkComponent === 'a') {
        return {
            href: item.href,
            target: item.external ? '_blank' : undefined,
            rel: item.external ? 'noreferrer' : undefined,
        }
    }

    return { to: item.href }
}

function SetItemEl(key, el) {
    const node = el?.$el || el
    if (typeof HTMLElement !== 'undefined' && node instanceof HTMLElement) ItemEls.set(key, node)
    else ItemEls.delete(key)
}

function BadgeProps(item) {
    const badge = item.badge

    if (badge === true) return { dot: true, value: '' }
    if (typeof badge === 'string' || typeof badge === 'number') return { value: badge }
    if (!badge || typeof badge !== 'object') return {}

    return {
        value: badge.text ?? badge.value ?? '',
        dot: !!badge.dot,
        tone: badge.tone || 'danger',
        max: badge.max ?? 99,
    }
}

function OnClick(item, index, event) {
    if (item.disabled) {
        event.preventDefault()
        return
    }

    const value = ValueOf(item, index)
    emit('update:modelValue', value)
    emit('select', item)

    // 没有 href 的菜单项是动作按钮，不应该尝试跳转
    if (!item.href) event.preventDefault()
}

function UpdateGlider() {
    // note 直接调用时取消排队中的帧，避免 ResizeObserver 和 resize 同帧重复测量
    cancelAnimationFrame(GliderFrame)
    GliderFrame = 0

    const body = BodyEl.value
    const el = ItemEls.get(ActiveKey.value)

    if (!body || !el) {
        GliderReady.value = false
        return
    }

    const bodyRect = body.getBoundingClientRect()
    const rect = el.getBoundingClientRect()
    const next = {
        transform: `translate(${rect.left - bodyRect.left}px, ${rect.top - bodyRect.top}px)`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
    }

    // 首次直接落位，不要从左上角滑进来
    if (FirstPaint) {
        FirstPaint = false
        GliderStyle.value = { ...next, transition: 'none' }
        GliderReady.value = true
        FirstTimer = setTimeout(() => {
            GliderStyle.value = next
        }, 0)
        return
    }

    GliderStyle.value = next
    GliderReady.value = true
}

// * resize 合并到 rAF，避免和 ResizeObserver 在同一帧重复测量菜单滑块
function ScheduleGlider() {
    if (GliderFrame) return
    GliderFrame = requestAnimationFrame(() => {
        GliderFrame = 0
        UpdateGlider()
    })
}

// section 选中项定位
// * 滚动容器通常在组件外部（例如文档侧栏 .doc_side），这里只找最近的可滚动祖先
// ! 不要改成 scrollIntoView，否则可能把整个页面一起滚走
function ScrollActiveIntoView() {
    if (!props.autoScroll) return

    const el = ItemEls.get(ActiveKey.value)
    if (!el) return

    let parent = el.parentElement
    while (parent) {
        const style = getComputedStyle(parent)
        if (/(auto|scroll)/.test(style.overflowY)) {
            const max = parent.scrollHeight - parent.clientHeight
            if (max <= 0) return

            const parentRect = parent.getBoundingClientRect()
            const rect = el.getBoundingClientRect()
            const top = rect.top - parentRect.top + parent.scrollTop
            parent.scrollTop = Math.max(0, Math.min(max, top - (parent.clientHeight - rect.height) / 2))
            return
        }
        parent = parent.parentElement
    }
}

watch(ActiveKey, () => nextTick(() => {
    UpdateGlider()
    ScrollActiveIntoView()
}))
watch(() => props.size, () => nextTick(UpdateGlider))
watch(() => props.layoutKey, () => nextTick(UpdateGlider))

onMounted(async () => {
    await nextTick()
    UpdateGlider()
    ScrollActiveIntoView()

    if (typeof ResizeObserver !== 'undefined' && BodyEl.value) {
        ResizeObserverInstance = new ResizeObserver(UpdateGlider)
        ResizeObserverInstance.observe(BodyEl.value)
    }

    window.addEventListener('resize', ScheduleGlider)
})

onUnmounted(() => {
    clearTimeout(FirstTimer)
    ResizeObserverInstance?.disconnect()
    window.removeEventListener('resize', ScheduleGlider)
    cancelAnimationFrame(GliderFrame)
    ItemEls.clear()
})
</script>

<style>
.wa_nav_menu {
    --wa_nav_group_gap: calc(var(--wa_space_3) + var(--wa_space_1));
    --wa_nav_title_gap: calc(var(--wa_space_3) + var(--wa_space_1));
    --wa_nav_gap: var(--wa_space_2);
    --wa_nav_pad_y: var(--wa_space_2);
    --wa_nav_pad_x: var(--wa_space_3);
    --wa_nav_hover_shift: 2px;
    --wa_nav_active_shift: 2px;

    min-width: 0;
}

.wa_nav_menu_sm {
    --wa_nav_group_gap: 10px;
    --wa_nav_title_gap: 10px;
    --wa_nav_gap: 6px;
    --wa_nav_pad_y: 6px;
    --wa_nav_pad_x: 10px;
}

.wa_nav_menu_body {
    position: relative;
    display: grid;
    gap: 0;
    min-width: 0;
}

/* * 分组之间用细分隔线区分，比单靠间距更清楚 */
.wa_nav_menu_group+.wa_nav_menu_group {
    margin-top: var(--wa_nav_group_gap);
    padding-top: calc(var(--wa_nav_group_gap) - 2px);
    border-top: 1px solid var(--wa_color_line);
}

.wa_nav_menu_glider {
    position: absolute;
    top: 0;
    left: 0;
    z-index: 0;
    border-radius: var(--wa_radius_control);
    background: var(--wa_color_highlight);
    opacity: 0;
    pointer-events: none;
    transition:
        transform var(--wa_duration_slow) var(--wa_ease_spring),
        width var(--wa_duration_slow) var(--wa_ease_spring),
        height var(--wa_duration_slow) var(--wa_ease_spring),
        opacity var(--wa_duration_fast) var(--wa_ease_out);
    will-change: transform;
}

.wa_nav_menu_glider.ready {
    opacity: 1;
}

.wa_nav_menu_group {
    display: grid;
    gap: var(--wa_nav_title_gap);
    min-width: 0;
}

.wa_nav_menu_list {
    display: grid;
    gap: var(--wa_nav_gap);
    min-width: 0;
}

.wa_nav_menu_title {
    display: flex;
    align-items: center;
    justify-self: start;
    width: fit-content;
    padding: 0 4px;
    border-radius: 0;
    color: var(--wa_color_text_faint);
    background: none;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: .04em;
    line-height: 1.5;
    white-space: nowrap;
}

.wa_nav_menu_sm .wa_nav_menu_title {
    padding: 0 2px;
    font-size: 11px;
}

.wa_nav_menu_link {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: var(--wa_space_2);
    width: 100%;
    min-width: 0;
    min-height: 36px;
    padding: var(--wa_nav_pad_y) var(--wa_nav_pad_x);
    border: 0;
    border-radius: var(--wa_radius_control);
    color: var(--wa_color_text_muted);
    background: transparent;
    font: inherit;
    font-size: 13px;
    line-height: 1.6;
    text-align: left;
    text-decoration: none;
    cursor: pointer;
    transition:
        padding-left var(--wa_duration_base) var(--wa_ease_spring),
        color var(--wa_duration_fast) var(--wa_ease_out),
        background var(--wa_duration_fast) var(--wa_ease_out);
}

.wa_nav_menu_sm .wa_nav_menu_link {
    min-height: 30px;
    font-size: 12px;
}

.wa_nav_menu_link:hover {
    padding-left: calc(var(--wa_nav_pad_x) + var(--wa_nav_hover_shift));
    color: var(--wa_color_text);
    background: var(--wa_color_hover);
}

.wa_nav_menu_link.on,
.wa_nav_menu_link.on:hover {
    padding-left: calc(var(--wa_nav_pad_x) + var(--wa_nav_active_shift));
    color: var(--wa_color_on_highlight);
    background: transparent;
    font-weight: 600;
}

.wa_nav_menu_link.off {
    opacity: .45;
    cursor: not-allowed;
}

.wa_nav_menu_icon {
    flex: none;
    color: var(--wa_color_text_subtle);
    transition:
        color var(--wa_duration_fast) var(--wa_ease_out),
        translate var(--wa_duration_fast) var(--wa_ease_out);
}

.wa_nav_menu_link:hover .wa_nav_menu_icon {
    translate: 1px 0;
}

.wa_nav_menu_link.on .wa_nav_menu_icon {
    color: inherit;
    translate: 0 0;
}

.wa_nav_menu_text {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.wa_nav_menu_badge {
    flex: none;
}

/* 选中项是反色底，default 角标需要同步反转，否则会和链接背景融在一起 */
.wa_nav_menu_link.on .wa_nav_menu_badge.wa_badge_default {
    --wa_badge_bg: var(--wa_color_on_highlight);
    --wa_badge_color: var(--wa_color_highlight);
}

@media (prefers-reduced-motion: reduce) {
    .wa_nav_menu_glider,
    .wa_nav_menu_link {
        transition: none;
    }
}
</style>
