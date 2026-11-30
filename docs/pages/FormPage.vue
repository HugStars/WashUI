<template>
    <DocPage category="表单" name="AppForm" title="表单"
        description="统一管理字段布局、规则校验与提交。AppFormItem 负责标签、必填标记和错误信息，AppForm 在提交时校验全部字段。">
        <DemoBlock title="完整表单"
            description="rules 以字段名为键；AppFormItem 会自动读取对应规则，在失焦和值变化时更新错误。控件放进 AppFormItem 后只渲染输入框本身，label、hint、error 由 FormItem 统一负责，避免重复嵌套。hint 会占据自身文本高度，但字段始终顶部对齐；错误文案绝对定位在字段下方，不会推挤同一行其他字段。提交全部通过后才触发 submit。">
            <AppForm ref="formRef" :model="form" :rules="rules" @submit="OnSubmit">
                <div class="doc_form_grid">
                    <AppFormItem label="名称" prop="name" hint="2-12 个字符">
                        <AppInput v-model="form.name" placeholder="例如：生产环境" clearable />
                    </AppFormItem>
                    <AppFormItem label="邮箱" prop="email">
                        <AppInput v-model="form.email" placeholder="name@example.com" clearable />
                    </AppFormItem>
                </div>

                <AppFormItem label="角色" prop="role">
                    <AppSelect v-model="form.role" placeholder="请选择角色" :options="roleOptions" />
                </AppFormItem>

                <AppFormItem label="备注" prop="note" hint="最多 120 字">
                    <AppTextarea v-model="form.note" :maxlength="120" :rows="3" show-count
                        placeholder="补充说明..." />
                </AppFormItem>

                <div class="doc_row">
                    <AppButton type="submit" variant="primary">提交</AppButton>
                    <AppButton variant="line" @click="OnReset">重置</AppButton>
                    <AppButton variant="line" @click="OnClear">清空校验</AppButton>
                </div>
            </AppForm>
        </DemoBlock>

        <DemoBlock title="左侧标签" description="label-position=left 让标签与内容分成两列，label-width 控制标签列宽；label-align 默认 left，可设 center 或 right。">
            <AppForm :model="layoutForm" label-position="left" :label-width="88" :gap="24">
                <AppFormItem label="服务名" prop="service">
                    <AppInput v-model="layoutForm.service" placeholder="api-gateway" />
                </AppFormItem>
                <AppFormItem label="端口" prop="port">
                    <AppInput v-model="layoutForm.port" type="number" placeholder="8080" />
                </AppFormItem>
                <AppFormItem label="描述" prop="desc">
                    <AppInput v-model="layoutForm.desc" placeholder="可选" />
                </AppFormItem>
            </AppForm>
        </DemoBlock>

        <template #api>
            <ApiTable title="AppForm" :rows="formProps" />
            <ApiTable title="AppFormItem" :rows="itemProps" />
            <ApiTable title="AppForm 事件" kind="events" :rows="formEvents" />
            <ApiTable title="AppForm 方法" :rows="formMethods" />
            <ApiTable title="插槽" kind="slots" :rows="slotRows" />
        </template>
    </DocPage>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { toast } from 'wash-ui'
import { ApiTable, DemoBlock, DocPage } from '../components/index.js'

const formRef = ref(null)
const form = reactive({
    name: '',
    email: '',
    role: '',
    note: '',
})
const layoutForm = reactive({
    service: '',
    port: '',
    desc: '',
})

const roleOptions = [
    { label: '管理员', value: 'admin' },
    { label: '开发者', value: 'developer' },
    { label: '只读成员', value: 'viewer' },
]

const rules = {
    name: [
        { required: true, message: '请输入名称' },
        { min: 2, max: 12, message: '名称长度为 2-12 个字符' },
    ],
    email: { required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: '请输入正确的邮箱地址' },
    role: { required: true, message: '请选择角色' },
    note: { max: 120, message: '备注最多 120 个字符' },
}

async function OnSubmit() {
    toast.success('表单校验通过')
}

function OnReset() {
    formRef.value?.resetFields()
}

function OnClear() {
    formRef.value?.clearValidate()
}

const formProps = [
    { name: 'model', type: 'object', default: '{}', desc: '表单数据对象，字段通过 prop 取值' },
    { name: 'rules', type: 'object', default: '{}', desc: '字段规则映射，结构与 useValidation 的 rule 一致' },
    { name: 'labelPosition', type: 'top | left', default: 'top', desc: '标签位置' },
    { name: 'labelAlign', type: 'left | center | right', default: 'left', desc: '标签水平对齐' },
    { name: 'labelWidth', type: 'number | string', default: '120', desc: '左侧标签列宽，数字按 px 处理' },
    { name: 'gap', type: 'number | string', default: '24', desc: '字段间距，数字按 px 处理；需容纳一行错误文案' },
]

const itemProps = [
    { name: 'prop', type: 'string', default: "''", desc: '对应 model 与 rules 的字段名' },
    { name: 'label', type: 'string', default: "''", desc: '标签文案，也可以用 label 插槽' },
    { name: 'hint', type: 'string', default: "''", desc: '没有错误时显示的提示' },
    { name: 'error', type: 'string', default: "''", desc: '手动错误文案，优先于规则结果' },
    { name: 'required', type: 'boolean', default: 'false', desc: '强制显示必填标记' },
    { name: 'rule', type: 'Object | Array', default: 'null', desc: '独立使用时的规则，优先于 AppForm.rules' },
    { name: 'labelPosition', type: 'top | left', default: '继承 AppForm', desc: '覆盖表单的标签位置' },
    { name: 'labelAlign', type: 'left | center | right', default: '继承 AppForm', desc: '覆盖表单的标签对齐' },
    { name: 'labelWidth', type: 'number | string', default: '继承 AppForm', desc: '覆盖表单的标签列宽' },
]

const formEvents = [
    { name: 'submit', type: 'model', desc: '全部字段校验通过后触发' },
    { name: 'validate', type: 'boolean', desc: '调用 validate() 后触发，参数为是否通过' },
]

const formMethods = [
    { name: 'validate()', type: 'Promise<boolean>', desc: '校验全部字段' },
    { name: 'validateField(prop)', type: 'Promise<string>', desc: '校验指定字段并返回错误文案' },
    { name: 'resetFields()', type: 'void', desc: '重置校验状态，并把 model 恢复为初始值（浅拷贝）' },
    { name: 'clearValidate()', type: 'void', desc: '只清空校验状态，不修改 model' },
]

const slotRows = [
    { name: 'default', type: '—', desc: '表单字段' },
    { name: 'default（AppFormItem）', type: '{ error, validate }', desc: '字段控件，可读取当前错误或手动校验' },
    { name: 'label（AppFormItem）', type: '—', desc: '自定义标签内容' },
]
</script>

<style>
.doc_form_grid {
    display: grid;
    align-items: start;
    grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr));
    gap: 24px 12px;
}
</style>
