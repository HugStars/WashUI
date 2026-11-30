<template>
    <span class="wa_avatar" :class="[`wa_avatar_${shape}`, { wa_avatar_bordered: bordered }]"
        :style="AvatarStyle">
        <img v-if="src && !Failed" class="wa_avatar_img" :src="src" :alt="altText" @error="Failed = true">
        <span v-else class="wa_avatar_fallback" aria-hidden="true">{{ Initials }}</span>

        <span v-if="status" class="wa_avatar_status" :class="`wa_avatar_status_${status}`" role="img"
            :aria-label="StatusText"></span>
    </span>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { toSize } from '../utils/format.js'

const props = defineProps({
    src: {
        type: String,
        default: '',
    },
    alt: {
        type: String,
        default: '',
    },
    /** 用于生成图片失败时的首字回退 */
    name: {
        type: String,
        default: '',
    },
    /** 尺寸，数字按 px 处理 */
    size: {
        type: [Number, String],
        default: 40,
    },
    /**
     * 外形
     * @type {'circle' | 'square'}
     */
    shape: {
        type: String,
        default: 'circle',
    },
    /**
     * 右下角状态点
     * @type {'' | 'online' | 'away' | 'busy' | 'offline'}
     */
    status: {
        type: String,
        default: '',
    },
    /** 自定义状态点读屏文案 */
    statusLabel: {
        type: String,
        default: '',
    },
    bordered: Boolean,
})

const STATUS_TEXT = {
    online: '在线',
    away: '离开',
    busy: '忙碌',
    offline: '离线',
}

const Failed = ref(false)
watch(() => props.src, () => {
    Failed.value = false
})

function FirstChar(word) {
    return Array.from(word)[0] || ''
}

function BuildInitials(name) {
    const compact = name.replace(/([a-z0-9])([A-Z])/g, '$1 $2')
        .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    const words = compact.split(/\s+/).filter(Boolean)

    if (words.length > 1) {
        return words.slice(0, 2).map(FirstChar).join('').toUpperCase()
    }

    return Array.from(name).slice(0, 2).join('').toUpperCase()
}

const Initials = computed(() => {
    const name = props.name.trim()
    return name ? BuildInitials(name) : ''
})

const altText = computed(() => props.alt || props.name || '头像')
const StatusText = computed(() => props.statusLabel || STATUS_TEXT[props.status] || '')
const AvatarStyle = computed(() => ({
    '--wa_avatar_size': toSize(props.size),
}))
</script>

<style>
.wa_avatar {
    position: relative;
    display: inline-grid;
    flex: none;
    place-items: center;
    width: var(--wa_avatar_size, 40px);
    height: var(--wa_avatar_size, 40px);
    overflow: visible;
    color: var(--wa_color_text_muted);
    background: var(--wa_color_soft);
    font-size: calc(var(--wa_avatar_size, 40px) * .36);
    font-weight: 600;
    line-height: 1;
    user-select: none;
}

.wa_avatar_circle {
    border-radius: 50%;
}

.wa_avatar_square {
    border-radius: var(--wa_radius_control);
}

.wa_avatar_bordered {
    box-shadow: 0 0 0 2px var(--wa_color_surface), 0 0 0 3px var(--wa_color_line);
}

.wa_avatar_img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: inherit;
}

.wa_avatar_fallback {
    display: grid;
    place-items: center;
    width: 100%;
    height: 100%;
    overflow: hidden;
    border-radius: inherit;
    text-transform: uppercase;
}

.wa_avatar_status {
    position: absolute;
    right: 0;
    bottom: 0;
    width: max(8px, calc(var(--wa_avatar_size, 40px) * .26));
    height: max(8px, calc(var(--wa_avatar_size, 40px) * .26));
    border-radius: 50%;
    box-shadow: 0 0 0 2px var(--wa_color_surface);
    background: var(--wa_color_text_faint);
}

.wa_avatar_status_online {
    background: var(--wa_color_success);
}

.wa_avatar_status_away {
    background: var(--wa_color_warning);
}

.wa_avatar_status_busy {
    background: var(--wa_color_danger);
}

.wa_avatar_status_offline {
    background: var(--wa_color_text_faint);
}
</style>
