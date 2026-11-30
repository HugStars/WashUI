import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import AppCol from '@ui/src/components/AppCol.vue'
import AppDivider from '@ui/src/components/AppDivider.vue'
import AppGrid from '@ui/src/components/AppGrid.vue'
import AppRow from '@ui/src/components/AppRow.vue'
import AppStack from '@ui/src/components/AppStack.vue'

describe('layout atoms', () => {
    it('AppStack applies direction and gap', () => {
        const wrapper = mount(AppStack, {
            props: { direction: 'row', gap: '10', wrap: true },
        })

        const style = wrapper.attributes('style')
        expect(style).toContain('gap: 10px')
        expect(style).toContain('flex-flow: wrap')
    })

    it('AppGrid supports fixed and adaptive columns', () => {
        const fixed = mount(AppGrid, { props: { columns: 3, gap: '8px' } })
        const adaptive = mount(AppGrid, { props: { min: 140 } })

        expect(fixed.attributes('style')).toContain('repeat(3, minmax(0px, 1fr))')
        expect(adaptive.attributes('style'))
            .toContain('repeat(auto-fit, minmax(min(140px, 100%), 1fr))')
    })

    it('AppRow and AppCol expose the 24-column grid', () => {
        const wrapper = mount(AppRow, {
            props: { gap: 10 },
            slots: {
                default: () => [
                    h(AppCol, { span: 8, sm: 12 }, () => 'A'),
                    h(AppCol, { span: 16 }, () => 'B'),
                ],
            },
        })

        const cols = wrapper.findAll('.wa_col')

        expect(wrapper.attributes('style')).toContain('gap: 10px')
        expect(cols[0].attributes('style')).toContain('--wa_col_span: 8')
        expect(cols[0].attributes('style')).toContain('--wa_col_span_sm: 12')
        expect(cols[1].attributes('style')).toContain('--wa_col_span: 16')
    })

    it('AppDivider renders orientation, label and dashed modifier', () => {
        const horizontal = mount(AppDivider, { props: { text: '更多', dashed: true } })
        const vertical = mount(AppDivider, { props: { vertical: true } })

        expect(horizontal.attributes('aria-orientation')).toBe('horizontal')
        expect(horizontal.find('.wa_divider_label').text()).toBe('更多')
        expect(horizontal.classes()).toContain('wa_divider_dashed')
        expect(vertical.attributes('aria-orientation')).toBe('vertical')
        expect(vertical.find('.wa_divider_line').exists()).toBe(true)
    })
})
