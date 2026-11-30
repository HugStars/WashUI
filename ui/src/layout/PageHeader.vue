<template>
    <Teleport :to="Target || 'body'" :disabled="!Target">
        <div :key="RootKey" class="wa_page_header"
            :class="[`wa_page_header_${align}`, { wa_page_header_route: IsHeaderTransition }]">
            <span v-if="$slots['icon-left'] || $slots.icon" class="wa_page_icon wa_page_icon_left">
                <slot name="icon-left">
                    <slot name="icon" />
                </slot>
            </span>

            <Transition name="wa_page_header_swap" mode="out-in">
                <h1 v-if="title || $slots.title || $slots.default" :key="TitleKey">
                    <slot name="title">
                        <slot>{{ title }}</slot>
                    </slot>
                </h1>
            </Transition>

            <span v-if="$slots['icon-right']" class="wa_page_icon wa_page_icon_right">
                <slot name="icon-right" />
            </span>

            <div v-if="$slots.center" class="wa_page_center">
                <slot name="center" />
            </div>
            <div v-if="$slots.actions" class="wa_page_actions">
                <slot name="actions" />
            </div>
        </div>
    </Teleport>
</template>

<script setup>
import { computed, inject } from 'vue'
import { HEADER_TARGET } from '../core/keys.js'

const props = defineProps({
    title: {
        type: String,
        default: '',
    },
    /**
     * left：标题靠左；center：标题居中，操作仍靠右
     * @type {'left' | 'center'}
     */
    align: {
        type: String,
        default: 'left',
    },
    /** 标题切换动画的 key；不传时使用 title，使用插槽时可显式传入 */
    transitionKey: {
        type: [String, Number, Symbol],
        default: undefined,
    },
    /**
     * 过渡范围：title 只过渡标题；header 整个 PageHeader 重新进入
     * @type {'title' | 'header'}
     */
    transition: {
        type: String,
        default: 'title',
    },
})

const Target = inject(HEADER_TARGET, null)
const HeaderKey = computed(() => props.transitionKey ?? props.title)
const IsHeaderTransition = computed(() => props.transition === 'header')
const RootKey = computed(() => IsHeaderTransition.value ? HeaderKey.value : 'root')
const TitleKey = computed(() => IsHeaderTransition.value ? 'title' : HeaderKey.value)
</script>

<style>
.wa_page_header :focus-visible {
    outline: 2px solid var(--wa_color_accent);
    outline-offset: 2px;
}

.wa_page_header {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
}

.wa_page_header h1 {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    font-size: 22px;
    font-weight: 600;
    line-height: 1.3;
    white-space: nowrap;
}

.wa_page_icon {
    display: inline-flex;
    flex: none;
    align-items: center;
    color: var(--wa_color_text_muted);
}

.wa_page_center {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
    min-width: 0;
}

.wa_page_actions {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    margin-left: auto;
}

/* * 路由切换时标题淡出上移、新标题淡入，使用 transition-key 触发 */
.wa_page_header_swap_enter_active,
.wa_page_header_swap_leave_active {
    transition:
        opacity var(--wa_duration_fast) var(--wa_ease_out),
        transform var(--wa_duration_fast) var(--wa_ease_out);
}

.wa_page_header_swap_enter_from {
    opacity: 0;
    transform: translateY(3px);
}

.wa_page_header_swap_leave_to {
    opacity: 0;
    transform: translateY(-3px);
}

/* * transition="header"：整块重新进入；不做离场，避免 header 高度塌陷导致 PageBar 跳动 */
.wa_page_header_route {
    animation: wa_page_header_route_in var(--wa_duration_base) var(--wa_ease_out);
}

@keyframes wa_page_header_route_in {
    from {
        opacity: 0;
        transform: translateY(4px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

/* * align=center：标题占满剩余空间并居中，左右图标跟随标题 */
.wa_page_header_center h1 {
    flex: 1;
    justify-content: center;
    text-align: center;
}

@media (max-width: 860px) {
    .wa_page_header h1 {
        max-width: 100%;
        overflow: hidden;
        font-size: 18px;
        text-overflow: ellipsis;
    }
}

@media (prefers-reduced-motion: reduce) {

    .wa_page_header_swap_enter_active,
    .wa_page_header_swap_leave_active {
        transition: none;
    }

    .wa_page_header_route {
        animation: none;
    }
}
</style>
