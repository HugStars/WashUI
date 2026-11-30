<template>
    <div class="wa_field_message" :class="{ show: show }">
        <p v-if="error" :id="errorId" class="wa_field_error">{{ text }}</p>
        <p v-else-if="text" :id="hintId" class="wa_field_hint">{{ text }}</p>
    </div>
</template>

<script setup>
defineProps({
    /** 是否展开高度并显示文案 */
    show: Boolean,
    /** 当前文案是否为错误 */
    error: Boolean,
    text: {
        type: String,
        default: '',
    },
    errorId: {
        type: String,
        default: undefined,
    },
    hintId: {
        type: String,
        default: undefined,
    },
})
</script>
