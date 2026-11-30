<template>
    <DocPage category="基础" name="AppAvatar" title="头像"
        description="用户头像展示，支持图片、首字回退、圆形或方形、尺寸与右下角状态点。">
        <DemoBlock title="尺寸与外形" description="size 接受数字或 CSS 长度；shape 支持 circle 与 square。">
            <div class="doc_avatar_row">
                <AppAvatar name="HugStars" :size="28" />
                <AppAvatar name="HugStars" :size="40" />
                <AppAvatar name="HugStars" :size="56" />
                <AppAvatar name="HugStars" :size="56" shape="square" />
                <AppAvatar name="Wash UI" :size="56" bordered />
            </div>
        </DemoBlock>

        <DemoBlock title="图片与回退" description="图片加载失败时自动回退到 name 的首字；没有 name 时保留空占位。">
            <div class="doc_avatar_row">
                <AppAvatar :src="photo" name="HugStars" :size="56" />
                <AppAvatar src="/missing-avatar.png" name="HugStars" :size="56" />
                <AppAvatar src="/missing-avatar.png" :size="56" />
            </div>
        </DemoBlock>

        <DemoBlock title="状态点" description="status 显示右下角状态点，statusLabel 可覆盖读屏文案。">
            <div class="doc_avatar_row">
                <AppAvatar name="在线" status="online" :size="48" />
                <AppAvatar name="离开" status="away" :size="48" />
                <AppAvatar name="忙碌" status="busy" :size="48" />
                <AppAvatar name="离线" status="offline" :size="48" />
            </div>
        </DemoBlock>

        <template #api>
            <ApiTable :rows="propsRows" />
        </template>
    </DocPage>
</template>

<script setup>
import { ApiTable, DemoBlock, DocPage } from '../components/index.js'

const photo = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96'%3E%3Crect width='96' height='96' fill='%23dbeafe'/%3E%3Ccircle cx='48' cy='36' r='17' fill='%236366f1'/%3E%3Crect x='20' y='60' width='56' height='40' rx='20' fill='%236366f1'/%3E%3C/svg%3E"

const propsRows = [
    { name: 'src', type: 'string', default: "''", desc: '图片地址；加载失败时回退到首字' },
    { name: 'alt', type: 'string', default: "''", desc: '图片替代文本，默认使用 name' },
    { name: 'name', type: 'string', default: "''", desc: '用于生成首字回退和无障碍名称' },
    { name: 'size', type: 'number | string', default: '40', desc: '尺寸，数字按 px 处理' },
    { name: 'shape', type: 'circle | square', default: 'circle', desc: '外形' },
    { name: 'status', type: 'online | away | busy | offline', default: "''", desc: '右下角状态点' },
    { name: 'statusLabel', type: 'string', default: "''", desc: '状态点读屏文案' },
    { name: 'bordered', type: 'boolean', default: 'false', desc: '显示外圈描边' },
]
</script>

<style>
.doc_avatar_row {
    display: flex;
    align-items: center;
    gap: 16px;
    flex-wrap: wrap;
}
</style>
