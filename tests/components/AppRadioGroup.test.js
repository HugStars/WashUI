import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import AppRadioGroup from '@ui/src/components/AppRadioGroup.vue'

const options = [
    { label: '基础版', value: 'basic' },
    { label: '专业版', value: 'pro' },
]

const segmentedOptions = [
    { label: '月付', value: 'month' },
    { label: '年付', value: 'year' },
    { label: '团队', value: 'team' },
]

let wrapper

afterEach(() => {
    wrapper?.unmount()
    wrapper = null
})

describe('AppRadioGroup', () => {
    it('selects a value through an option', async () => {
        wrapper = mount(AppRadioGroup, {
            props: { modelValue: 'basic', options },
        })

        await wrapper.findAll('.wa_radio')[1].trigger('click')

        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['pro'])
        expect(wrapper.emitted('change')?.[0]).toEqual(['pro'])
    })

    it('renders segmented variant', () => {
        wrapper = mount(AppRadioGroup, {
            props: { modelValue: 'basic', options, variant: 'segmented' },
        })

        expect(wrapper.find('.wa_choice_group').classes()).toContain('wa_choice_group_segmented')
        expect(wrapper.findAll('.wa_radio_segmented')).toHaveLength(2)
    })

    it('maps size to the default radio check size', () => {
        wrapper = mount(AppRadioGroup, {
            props: { modelValue: 'basic', options, size: 'md' },
        })

        expect(wrapper.find('.wa_radio').attributes('style')).toContain('--wa_radio_size: 24px')
    })

    it('lets checkSize override size', () => {
        wrapper = mount(AppRadioGroup, {
            props: { modelValue: 'basic', options, size: 'md', checkSize: 18 },
        })

        expect(wrapper.find('.wa_radio').attributes('style')).toContain('--wa_radio_size: 18px')
    })

    it('renders a glider and segmented buttons', async () => {
        wrapper = mount(AppRadioGroup, {
            props: { options: segmentedOptions, modelValue: 'month', variant: 'segmented' },
            attachTo: document.body,
        })
        await nextTick()

        expect(wrapper.find('.wa_choice_group_glider').exists()).toBe(true)
        expect(wrapper.findAll('.wa_radio_segmented')).toHaveLength(3)
        expect(wrapper.find('.wa_radio_segmented.on').exists()).toBe(true)
    })

    it('defaults to sm and applies rect modifiers', () => {
        wrapper = mount(AppRadioGroup, {
            props: { options: segmentedOptions, modelValue: 'month', variant: 'segmented' },
        })
        expect(wrapper.find('.wa_choice_group').classes()).toContain('wa_choice_group_segmented_sm')
        expect(wrapper.find('.wa_choice_group').classes()).not.toContain('wa_choice_group_segmented_rect')

        wrapper.unmount()
        wrapper = mount(AppRadioGroup, {
            props: { options: segmentedOptions, modelValue: 'month', variant: 'segmented', size: 'md', shape: 'rect' },
        })

        expect(wrapper.find('.wa_choice_group').classes()).toContain('wa_choice_group_segmented_md')
        expect(wrapper.find('.wa_choice_group').classes()).toContain('wa_choice_group_segmented_rect')
    })

    it('emits the selected value when a segmented option is clicked', async () => {
        wrapper = mount(AppRadioGroup, {
            props: { options: segmentedOptions, modelValue: 'month', variant: 'segmented' },
        })

        await wrapper.findAll('.wa_radio_segmented')[1].trigger('click')
        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['year'])
        expect(wrapper.emitted('change')?.[0]).toEqual(['year'])
    })

    it('keeps disabled options disabled', () => {
        wrapper = mount(AppRadioGroup, {
            props: {
                options: [
                    { label: '月付', value: 'month' },
                    { label: '年付', value: 'year', disabled: true },
                ],
                modelValue: 'month',
                variant: 'segmented',
            },
        })

        expect(wrapper.findAll('.wa_radio_segmented')[1].attributes('disabled')).toBeDefined()
    })

    it('moves the tab stop off a disabled selected option', () => {
        wrapper = mount(AppRadioGroup, {
            props: {
                options: [
                    { label: '基础版', value: 'basic', disabled: true },
                    { label: '专业版', value: 'pro' },
                ],
                modelValue: 'basic',
            },
        })

        const radios = wrapper.findAll('.wa_radio')
        expect(radios[0].attributes('tabindex')).toBe('-1')
        expect(radios[1].attributes('tabindex')).toBe('0')
    })
})
