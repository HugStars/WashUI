import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h, nextTick, reactive } from 'vue'
import AppForm from '@ui/src/components/AppForm.vue'
import AppFormItem from '@ui/src/components/AppFormItem.vue'
import AppInput from '@ui/src/components/AppInput.vue'
import AppSelect from '@ui/src/components/AppSelect.vue'
import AppTextarea from '@ui/src/components/AppTextarea.vue'

function MountForm(model, rules) {
    return mount(AppForm, {
        props: { model, rules },
        slots: {
            default: () => h(AppFormItem, {
                label: '名称',
                prop: 'name',
                hint: '请输入名称',
            }, () => h('input', {
                value: model.name,
                onInput: event => {
                    model.name = event.target.value
                },
            })),
        },
        attachTo: document.body,
    })
}

describe('AppForm', () => {
    it('blocks submit and shows field errors when validation fails', async () => {
        const model = reactive({ name: '' })
        const wrapper = MountForm(model, {
            name: { required: true, message: '请输入名称' },
        })

        await wrapper.find('form').trigger('submit')
        await flushPromises()

        expect(wrapper.emitted('submit')).toBeUndefined()
        expect(wrapper.find('.wa_field_error').text()).toBe('请输入名称')
        expect(wrapper.find('.wa_field_error').classes()).toContain('wa_form_item_error')

        await wrapper.find('input').setValue('Wash')
        await nextTick()
        expect(wrapper.find('.wa_field_error').exists()).toBe(false)

        await wrapper.find('form').trigger('submit')
        await flushPromises()

        expect(wrapper.emitted('submit')).toHaveLength(1)
        wrapper.unmount()
    })

    it('validates and resets fields through the exposed API', async () => {
        const model = reactive({ name: 'old' })
        const wrapper = MountForm(model, {
            name: { required: true, message: '请输入名称' },
        })

        expect(await wrapper.vm.validateField('name')).toBe('')
        expect(await wrapper.vm.validate()).toBe(true)

        model.name = ''
        await nextTick()
        expect(await wrapper.vm.validateField('name')).toBe('请输入名称')

        wrapper.vm.resetFields()
        await nextTick()

        expect(model.name).toBe('old')
        expect(wrapper.find('.wa_field_error').exists()).toBe(false)
        wrapper.unmount()
    })

    it('associates the item label with its first control', async () => {
        const wrapper = MountForm(reactive({ name: '' }), {})
        await nextTick()
        await nextTick()

        const label = wrapper.find('.wa_form_item_label')
        const input = wrapper.find('input')

        expect(label.attributes('for')).toBe(input.attributes('id'))
        wrapper.unmount()
    })

    it('does not render hint or error space when neither is used', () => {
        const wrapper = mount(AppFormItem, {
            props: { label: '名称' },
            slots: { default: () => h('input') },
        })

        expect(wrapper.find('.wa_form_item_hint').exists()).toBe(false)
        expect(wrapper.find('.wa_form_item_error').exists()).toBe(false)
        wrapper.unmount()
    })

    it('applies label alignment from the form and item props', () => {
        const wrapper = mount(AppForm, {
            props: {
                model: {},
                labelPosition: 'left',
                labelAlign: 'right',
            },
            slots: {
                default: () => [
                    h(AppFormItem, { label: '名称' }, () => h('input')),
                    h(AppFormItem, { label: '邮箱', labelAlign: 'center' }, () => h('input')),
                ],
            },
        })

        const items = wrapper.findAll('.wa_form_item')
        expect(items[0].classes()).toContain('wa_form_item_label_align_right')
        expect(items[1].classes()).toContain('wa_form_item_label_align_center')
        wrapper.unmount()
    })

    it('defaults left-positioned labels to left alignment', () => {
        const wrapper = mount(AppFormItem, {
            props: { label: '名称', labelPosition: 'left' },
            slots: { default: () => h('input') },
        })

        expect(wrapper.classes()).toContain('wa_form_item_label_align_left')
        wrapper.unmount()
    })

    it('renders AppInput in bare mode inside AppFormItem', async () => {
        const model = reactive({ name: '' })
        const wrapper = mount(AppForm, {
            props: {
                model,
                rules: { name: { required: true, message: '请输入名称' } },
            },
            slots: {
                default: () => h(AppFormItem, {
                    label: '名称',
                    prop: 'name',
                    hint: '请输入名称',
                }, () => h(AppInput, {
                    modelValue: model.name,
                    'onUpdate:modelValue': value => {
                        model.name = value
                    },
                })),
            },
            attachTo: document.body,
        })
        await nextTick()

        const input = wrapper.find('input')
        expect(wrapper.find('.wa_form_item .wa_field').exists()).toBe(false)
        expect(wrapper.find('.wa_field_message').exists()).toBe(false)
        expect(wrapper.find('.wa_input').exists()).toBe(true)
        expect(input.attributes('id')).toBe(wrapper.find('label').attributes('for'))
        expect(input.attributes('aria-describedby')).toBe(wrapper.find('.wa_form_item_hint').attributes('id'))

        await wrapper.find('form').trigger('submit')
        await flushPromises()

        expect(input.attributes('aria-invalid')).toBe('true')
        expect(input.attributes('aria-describedby')).toBe(wrapper.find('.wa_form_item_error').attributes('id'))
        wrapper.unmount()
    })

    it('renders AppTextarea in bare mode inside AppFormItem', async () => {
        const model = reactive({ note: '' })
        const wrapper = mount(AppForm, {
            props: {
                model,
                rules: { note: { required: true, message: '请输入备注' } },
            },
            slots: {
                default: () => h(AppFormItem, {
                    label: '备注',
                    prop: 'note',
                    hint: '最多 120 字',
                }, () => h(AppTextarea, {
                    modelValue: model.note,
                    'onUpdate:modelValue': value => {
                        model.note = value
                    },
                })),
            },
            attachTo: document.body,
        })
        await nextTick()

        const textarea = wrapper.find('textarea')
        expect(wrapper.find('.wa_form_item .wa_field').exists()).toBe(false)
        expect(wrapper.find('.wa_field_message').exists()).toBe(false)
        expect(wrapper.find('.wa_textarea').exists()).toBe(true)
        expect(wrapper.find('.wa_textarea_meta').exists()).toBe(false)
        expect(textarea.attributes('id')).toBe(wrapper.find('label').attributes('for'))
        expect(textarea.attributes('aria-label')).toBeUndefined()
        expect(textarea.attributes('aria-describedby')).toBe(wrapper.find('.wa_form_item_hint').attributes('id'))

        await wrapper.find('form').trigger('submit')
        await flushPromises()

        expect(textarea.attributes('aria-invalid')).toBe('true')
        expect(textarea.attributes('aria-describedby')).toBe(wrapper.find('.wa_form_item_error').attributes('id'))
        wrapper.unmount()
    })

    it('renders AppSelect in bare mode inside AppFormItem', async () => {
        const model = reactive({ role: '' })
        const wrapper = mount(AppForm, {
            props: {
                model,
                rules: { role: { required: true, message: '请选择角色' } },
            },
            slots: {
                default: () => h(AppFormItem, {
                    label: '角色',
                    prop: 'role',
                    hint: '请选择角色',
                }, () => h(AppSelect, {
                    modelValue: model.role,
                    options: [
                        { label: '管理员', value: 'admin' },
                        { label: '成员', value: 'member' },
                    ],
                    'onUpdate:modelValue': value => {
                        model.role = value
                    },
                })),
            },
            attachTo: document.body,
        })
        await nextTick()

        const trigger = wrapper.find('.wa_select_trigger')
        expect(wrapper.find('.wa_form_item .wa_field').exists()).toBe(false)
        expect(wrapper.find('.wa_form_item .wa_field_hint').exists()).toBe(false)
        expect(trigger.exists()).toBe(true)
        expect(trigger.attributes('id')).toBe(wrapper.find('label').attributes('for'))
        expect(trigger.attributes('aria-describedby')).toBe(wrapper.find('.wa_form_item_hint').attributes('id'))

        await wrapper.find('form').trigger('submit')
        await flushPromises()

        expect(wrapper.find('.wa_select_trigger').attributes('aria-invalid')).toBe('true')
        expect(wrapper.find('.wa_select_trigger').attributes('aria-describedby'))
            .toBe(wrapper.find('.wa_form_item_error').attributes('id'))
        wrapper.unmount()
    })
})
