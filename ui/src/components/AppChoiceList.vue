<template>
    <div ref="PanelEl" class="wa_choice_list" :role="multiple ? 'group' : 'radiogroup'" :aria-label="ariaLabel"
        @keydown="OnKeydown">
        <div v-for="group in groups" :key="group.label" class="wa_choice_list_group">
            <p v-if="group.label" class="wa_choice_list_label">{{ group.label }}</p>
            <component :is="ItemComponent" v-for="item in group.options" :key="item.value"
                class="wa_choice_list_item" :value="item.value" :label="item.label" :disabled="item.disabled"
                :tabindex="multiple ? undefined : ItemTabindex(item)" />
        </div>

        <component :is="ItemComponent" v-for="item in options" :key="item.value" class="wa_choice_list_item"
            :value="item.value" :label="item.label" :disabled="item.disabled"
            :tabindex="multiple ? undefined : ItemTabindex(item)" />

        <p v-if="!HasOptions" class="wa_choice_list_empty">{{ emptyText }}</p>
    </div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { createChoiceGroup, provideChoiceGroup } from '../composables/useChoiceGroup.js'
import AppCheck from './AppCheck.vue'
import AppRadio from './AppRadio.vue'

const props = defineProps({
    /** multiple 时为数组，单选时为标量 */
    modelValue: {
        type: [Array, String, Number, Symbol, Boolean],
        default: undefined,
    },
    /** true：复选框；false：单选框 */
    multiple: Boolean,
    options: {
        type: Array,
        default: () => [],
    },
    groups: {
        type: Array,
        default: () => [],
    },
    checkSize: {
        type: [Number, String],
        default: 18,
    },
    /**
     * @type {'before' | 'after'}
     */
    labelPosition: {
        type: String,
        default: 'after',
    },
    disabled: Boolean,
    /** 挂载后聚焦选中项或第一项；下拉面板使用，常驻列表不要开启 */
    autofocus: Boolean,
    emptyText: {
        type: String,
        default: '暂无选项',
    },
    ariaLabel: {
        type: String,
        default: '选项列表',
    },
})

const emit = defineEmits(['update:modelValue', 'change'])

const PanelEl = ref(null)
const ItemComponent = computed(() => props.multiple ? AppCheck : AppRadio)
const HasOptions = computed(
    () => props.groups.some(group => group.options?.length) || props.options.length > 0
)

const { group } = createChoiceGroup(props, emit, props.multiple)
provideChoiceGroup(group)

const AllItems = computed(() => [
    ...props.groups.flatMap(item => item.options || []),
    ...props.options,
])

const TabStopValue = computed(() => {
    if (props.multiple) return undefined
    const enabled = AllItems.value.filter(item => !item.disabled)
    const selected = enabled.find(item => item.value === props.modelValue)
    return (selected || enabled[0])?.value
})

function ItemTabindex(item) {
    if (props.multiple || item.disabled) return undefined
    return item.value === TabStopValue.value ? 0 : -1
}

// 单选组只保留一个 Tab stop，方向键在可见选项之间移动并选中
function OnKeydown(event) {
    if (props.multiple) return
    const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']
    if (!keys.includes(event.key)) return

    const groupEl = PanelEl.value
    if (!groupEl) return

    const radios = [...groupEl.querySelectorAll('.wa_radio:not(:disabled)')]
    if (!radios.length) return

    event.preventDefault()

    const current = radios.indexOf(document.activeElement)
    let next = current < 0 ? 0 : current

    if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = radios.length - 1
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        next = current <= 0 ? radios.length - 1 : current - 1
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        next = (current + 1) % radios.length
    }

    const target = radios[next]
    target.focus({ preventScroll: true })
    target.click()
}

// 打开时把第一个已选项滚动到面板中间，长列表里不至于看不到当前选择
function ScrollCheckedToCenter() {
    const el = PanelEl.value
    const checked = el?.querySelector('.wa_check.on, .wa_radio.on')
    if (!el || !checked) return

    const row = checked.closest('.wa_choice_list_item') || checked
    const rowRect = row.getBoundingClientRect()
    const panelRect = el.getBoundingClientRect()
    const top = rowRect.top - panelRect.top + el.scrollTop
    const max = Math.max(0, el.scrollHeight - el.clientHeight)
    const target = top - (el.clientHeight - rowRect.height) / 2

    el.scrollTop = Math.max(0, Math.min(max, target))
}

function FocusChecked() {
    const el = PanelEl.value
    if (!el) return

    const target = el.querySelector('.wa_check.on, .wa_radio.on')
        || el.querySelector('.wa_check, .wa_radio')
    target?.focus({ preventScroll: true })
}

onMounted(() => nextTick(() => {
    ScrollCheckedToCenter()
    if (props.autofocus) FocusChecked()
}))

// 选项异步到达时重新滚动到已选项
watch([() => props.options, () => props.groups], () => nextTick(ScrollCheckedToCenter))
</script>
