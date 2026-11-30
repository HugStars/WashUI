<template>
    <div class="wa_progress" :class="[
        `wa_progress_type_${type}`,
        `wa_progress_${tone}`,
        `wa_progress_${size}`,
        { wa_progress_indeterminate: indeterminate },
    ]" role="progressbar" :aria-label="ariaLabel" aria-valuemin="0" :aria-valuemax="RangeMax"
        :aria-valuenow="indeterminate ? undefined : AriaValue" :aria-valuetext="indeterminate ? '进行中' : LabelText"
        :aria-busy="indeterminate ? 'true' : undefined">
        <template v-if="type === 'bar'">
            <div class="wa_progress_track">
                <div class="wa_progress_bar" :style="indeterminate ? undefined : { width: `${Percent}%` }"></div>
            </div>
            <span v-if="showLabel" class="wa_progress_label">{{ LabelText }}</span>
        </template>

        <template v-else>
            <div class="wa_progress_circle" :style="CircleStyle">
                <svg class="wa_progress_svg" viewBox="0 0 100 100" aria-hidden="true">
                    <circle class="wa_progress_circle_track" cx="50" cy="50" :r="Radius"
                        :stroke-width="strokeWidth" fill="none" />
                    <circle class="wa_progress_circle_value" cx="50" cy="50" :r="Radius" :stroke-width="strokeWidth"
                        fill="none" pathLength="100" :style="indeterminate ? undefined : CircleValueStyle" />
                </svg>
                <span v-if="showLabel" class="wa_progress_circle_label">{{ LabelText }}</span>
            </div>
        </template>
    </div>
</template>

<script setup>
import { computed } from 'vue'
import { toSize } from '../utils/format.js'

const props = defineProps({
    /** 当前进度，0 ~ max */
    value: {
        type: [Number, String],
        default: 0,
    },
    max: {
        type: [Number, String],
        default: 100,
    },
    /**
     * 外观
     * @type {'bar' | 'circle'}
     */
    type: {
        type: String,
        default: 'bar',
    },
    /**
     * 语义色
     * @type {'default' | 'accent' | 'success' | 'warning' | 'danger'}
     */
    tone: {
        type: String,
        default: 'default',
    },
    /**
     * 条形高度
     * @type {'sm' | 'md'}
     */
    size: {
        type: String,
        default: 'md',
    },
    indeterminate: Boolean,
    showLabel: Boolean,
    /** 自定义文案，默认显示整数百分比 */
    label: {
        type: String,
        default: '',
    },
    /** 环形直径，数字按 px 处理 */
    diameter: {
        type: [Number, String],
        default: 72,
    },
    /** 环形线宽 */
    strokeWidth: {
        type: Number,
        default: 8,
    },
    ariaLabel: {
        type: String,
        default: '进度',
    },
})

const RangeMax = computed(() => {
    const max = Number(props.max)
    return Number.isFinite(max) && max > 0 ? max : 100
})

const AriaValue = computed(() => {
    const value = Number(props.value)
    if (!Number.isFinite(value)) return 0
    return Math.min(RangeMax.value, Math.max(0, value))
})

const Percent = computed(() => {
    const value = AriaValue.value
    return Math.min(100, Math.max(0, Math.round((value / RangeMax.value) * 10000) / 100))
})

const LabelText = computed(() => {
    if (props.label) return props.label
    if (props.indeterminate) return '进行中'
    return `${Math.round(Percent.value)}%`
})
const Radius = computed(() => 50 - props.strokeWidth / 2)
const CircleStyle = computed(() => {
    const diameter = toSize(props.diameter)
    return {
        '--wa_progress_diameter': diameter,
        width: diameter,
        height: diameter,
    }
})
const CircleValueStyle = computed(() => ({
    strokeDasharray: 100,
    strokeDashoffset: 100 - Percent.value,
}))
</script>

<style>
.wa_progress {
    --wa_progress_color: var(--wa_color_highlight);
    --wa_progress_track: var(--wa_color_soft);

    display: flex;
    align-items: center;
    gap: var(--wa_space_3);
    min-width: 0;
    width: 100%;
}

.wa_progress_accent {
    --wa_progress_color: var(--wa_color_accent);
}

.wa_progress_success {
    --wa_progress_color: var(--wa_color_success);
}

.wa_progress_warning {
    --wa_progress_color: var(--wa_color_warning);
}

.wa_progress_danger {
    --wa_progress_color: var(--wa_color_danger);
}

.wa_progress_track {
    flex: 1;
    min-width: 0;
    height: 8px;
    overflow: hidden;
    border-radius: var(--wa_radius_pill);
    background: var(--wa_progress_track);
}

.wa_progress_sm .wa_progress_track {
    height: 4px;
}

.wa_progress_bar {
    width: 0;
    height: 100%;
    border-radius: inherit;
    background: var(--wa_progress_color);
    transition: width var(--wa_duration_base) var(--wa_ease_out);
}

.wa_progress_indeterminate .wa_progress_bar {
    width: 40%;
    animation: wa_progress_bar 1.2s var(--wa_ease_in_out) infinite;
}

@keyframes wa_progress_bar {
    from {
        transform: translateX(-110%);
    }

    to {
        transform: translateX(260%);
    }
}

.wa_progress_label {
    flex: none;
    min-width: 3.5em;
    font-size: 12px;
    line-height: 1.4;
    color: var(--wa_color_text_muted);
    font-variant-numeric: tabular-nums;
    text-align: right;
    white-space: nowrap;
}

.wa_progress_circle {
    position: relative;
    flex: none;
    display: grid;
    place-items: center;
}

.wa_progress_svg {
    width: 100%;
    height: 100%;
    transform: rotate(-90deg);
}

.wa_progress_circle_track {
    stroke: var(--wa_progress_track);
}

.wa_progress_circle_value {
    stroke: var(--wa_progress_color);
    stroke-linecap: round;
    stroke-dasharray: 100;
    stroke-dashoffset: 100;
    transform-box: view-box;
    transform-origin: 50% 50%;
    transition: stroke-dashoffset var(--wa_duration_base) var(--wa_ease_out);
}

.wa_progress_indeterminate .wa_progress_circle_value {
    stroke-dasharray: 28 72;
    animation: wa_progress_circle 1.1s linear infinite;
}

@keyframes wa_progress_circle {
    from {
        transform: rotate(0deg);
    }

    to {
        transform: rotate(360deg);
    }
}

.wa_progress_circle_label {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    font-size: calc(var(--wa_progress_diameter, 72px) * .2);
    font-weight: 600;
    color: var(--wa_color_text_muted);
    font-variant-numeric: tabular-nums;
}

@media (prefers-reduced-motion: reduce) {
    .wa_progress_bar,
    .wa_progress_circle_value {
        transition: none;
    }

    .wa_progress_indeterminate .wa_progress_bar,
    .wa_progress_indeterminate .wa_progress_circle_value {
        animation: none;
    }
}
</style>
