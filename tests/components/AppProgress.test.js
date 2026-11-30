import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AppProgress from '@ui/src/components/AppProgress.vue'

describe('AppProgress', () => {
    it('renders bar width, label and aria values', () => {
        const wrapper = mount(AppProgress, {
            props: { value: 42, showLabel: true },
        })

        expect(wrapper.attributes('aria-valuenow')).toBe('42')
        expect(wrapper.attributes('aria-valuemax')).toBe('100')
        expect(wrapper.find('.wa_progress_label').text()).toBe('42%')
        expect(wrapper.find('.wa_progress_bar').attributes('style')).toContain('width: 42%')
    })

    it('clamps value and respects a custom max', () => {
        const wrapper = mount(AppProgress, {
            props: { value: 15, max: 10, showLabel: true },
        })

        expect(wrapper.attributes('aria-valuenow')).toBe('10')
        expect(wrapper.attributes('aria-valuemax')).toBe('10')
        expect(wrapper.find('.wa_progress_label').text()).toBe('100%')
        expect(wrapper.find('.wa_progress_bar').attributes('style')).toContain('width: 100%')
    })

    it('renders a circle with stroke offset', () => {
        const wrapper = mount(AppProgress, {
            props: { type: 'circle', value: 25, showLabel: true },
        })

        const circle = wrapper.find('.wa_progress_circle_value')
        expect(circle.attributes('pathLength')).toBe('100')
        expect(circle.attributes('style')).toContain('stroke-dashoffset: 75')
        expect(wrapper.find('.wa_progress_circle_label').text()).toBe('25%')
    })

    it('hides the numeric value when indeterminate', () => {
        const wrapper = mount(AppProgress, {
            props: { indeterminate: true, showLabel: true },
        })

        expect(wrapper.attributes('aria-valuenow')).toBeUndefined()
        expect(wrapper.attributes('aria-valuetext')).toBe('进行中')
        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.find('.wa_progress_label').text()).toBe('进行中')
    })
})
