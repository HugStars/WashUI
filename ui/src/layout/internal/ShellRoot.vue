<template>
    <Teleport v-if="Target" :to="Target">
        <slot />
    </Teleport>
    <div v-else class="wa_shell" :class="{ wa_shell_nav_hidden: navHidden }">
        <slot />
    </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'

const props = defineProps({
    /** 已有根元素：选择器或 HTMLElement */
    target: {
        type: [String, Object],
        default: null,
    },
    navHidden: Boolean,
})

const Applied = new Set()
const Target = ref(ResolveTarget(props.target))

// 解析 root 选择器或元素
function ResolveTarget(value) {
    if (!value || typeof document === 'undefined') return null
    if (typeof value === 'string') return document.querySelector(value)
    return value instanceof Element ? value : null
}

function AddClass(el, name) {
    if (!el || el.classList.contains(name)) return
    el.classList.add(name)
    Applied.add(name)
}

function RemoveClass(el, name) {
    if (!el || !Applied.has(name)) return
    el.classList.remove(name)
    Applied.delete(name)
}

function ApplyClasses(el) {
    AddClass(el, 'wa_shell')
    if (props.navHidden) AddClass(el, 'wa_shell_nav_hidden')
    else RemoveClass(el, 'wa_shell_nav_hidden')
}

function Release(el) {
    for (const name of Applied) el?.classList.remove(name)
    Applied.clear()
}

watch(() => props.target, value => {
    Release(Target.value)
    Target.value = ResolveTarget(value)
    ApplyClasses(Target.value)
})

watch(() => props.navHidden, hidden => {
    if (!Target.value) return
    if (hidden) AddClass(Target.value, 'wa_shell_nav_hidden')
    else RemoveClass(Target.value, 'wa_shell_nav_hidden')
})

onMounted(() => {
    ApplyClasses(Target.value)
})

onUnmounted(() => {
    Release(Target.value)
})
</script>
