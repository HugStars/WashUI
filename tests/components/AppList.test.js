import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import AppList from '@ui/src/components/AppList.vue'
import AppListRow from '@ui/src/components/AppListRow.vue'

describe('AppList', () => {
    it('renders divided and group variants', () => {
        const wrapper = mount(AppList, {
            props: { variant: 'group', divided: true, inset: true },
        })

        expect(wrapper.classes()).toContain('wa_list_group')
        expect(wrapper.classes()).toContain('wa_list_divided')
        expect(wrapper.classes()).toContain('wa_list_inset')
    })

    it('accepts a custom divider inset', () => {
        const wrapper = mount(AppList, {
            props: { inset: 20 },
        })

        expect(wrapper.classes()).toContain('wa_list_inset')
        expect(wrapper.attributes('style')).toContain('--wa_list_inset: 20px')
    })

    it('passes clickable down to rows and allows row overrides', () => {
        const wrapper = mount(AppList, {
            props: { clickable: true },
            slots: {
                default: () => [
                    h(AppListRow, { label: '默认继承' }),
                    h(AppListRow, { label: '显式关闭', clickable: false }),
                ],
            },
        })

        const rows = wrapper.findAll('.wa_list_row')
        expect(rows[0].element.tagName).toBe('BUTTON')
        expect(rows[1].element.tagName).toBe('DIV')
    })

    it('renders label and value', () => {
        const wrapper = mount(AppListRow, {
            props: { label: '版本', value: '0.3.0' },
        })

        expect(wrapper.find('.wa_list_label').text()).toBe('版本')
        expect(wrapper.find('.wa_list_value').text()).toBe('0.3.0')
    })

    it('supports top and responsive label positions', () => {
        const top = mount(AppListRow, {
            props: { label: '更新内容', value: '组件与文档', labelPosition: 'top' },
        })
        expect(top.classes()).toContain('wa_list_row_top')

        const responsive = mount(AppListRow, {
            props: { label: '更新内容', value: '组件与文档', labelPosition: 'responsive' },
        })
        expect(responsive.classes()).toContain('wa_list_row_responsive')
    })

    it('emits click only when clickable', async () => {
        const wrapper = mount(AppListRow, {
            props: { label: '通知', clickable: true },
        })

        await wrapper.trigger('click')
        expect(wrapper.emitted('click')).toHaveLength(1)

        const disabled = mount(AppListRow, {
            props: { label: '通知', clickable: true, disabled: true },
        })

        await disabled.trigger('click')
        expect(disabled.emitted('click')).toBeUndefined()
    })

    it('marks selected rows', () => {
        const wrapper = mount(AppListRow, {
            props: { label: '主题', selected: true },
        })

        expect(wrapper.classes()).toContain('on')
        expect(wrapper.attributes('aria-current')).toBe('true')
    })

    it('accepts a custom row padding', () => {
        const wrapper = mount(AppListRow, {
            props: { label: '主题', padding: 8 },
        })

        expect(wrapper.attributes('style')).toContain('padding: 8px')
    })

    it('supports a custom arrow slot', () => {
        const wrapper = mount(AppListRow, {
            props: { label: '进入设置', arrow: true },
            slots: { arrow: '<span class="custom-arrow"></span>' },
        })

        expect(wrapper.find('.custom-arrow').exists()).toBe(true)
        expect(wrapper.find('.wa_list_arrow svg').exists()).toBe(false)
    })

    it('supports an icon prop and icon size', () => {
        const wrapper = mount(AppListRow, {
            props: { label: '个人资料', icon: 'user', iconSize: 18 },
        })

        expect(wrapper.find('.wa_list_icon').exists()).toBe(true)
    })
})
