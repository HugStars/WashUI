<template>
    <div v-if="!bare" class="wa_field">
        <slot />
    </div>
    <template v-else>
        <slot />
    </template>
</template>

<script setup>
defineProps({
    /** 裸字段模式：不渲染 .wa_field 外壳 */
    bare: Boolean,
})
</script>
