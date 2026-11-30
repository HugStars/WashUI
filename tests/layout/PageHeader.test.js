import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import PageHeader from '@ui/src/layout/PageHeader.vue'

function mountHeader(props = {}) {
    return mount(PageHeader, {
        props,
        global: { stubs: { teleport: true } },
    })
}

describe('PageHeader', () => {
    it('rebuilds the whole header in header transition mode', async () => {
        const wrapper = mountHeader({ title: '一', transition: 'header', transitionKey: 'one' })
        const first = wrapper.find('.wa_page_header').element

        expect(wrapper.find('.wa_page_header').classes()).toContain('wa_page_header_route')

        await wrapper.setProps({ title: '二', transitionKey: 'two' })
        await nextTick()

        expect(wrapper.find('.wa_page_header').element).not.toBe(first)
        expect(wrapper.find('h1').text()).toBe('二')
    })

    it('uses only the title transition by default', () => {
        const wrapper = mountHeader({ title: '一' })

        expect(wrapper.find('.wa_page_header').classes()).not.toContain('wa_page_header_route')
    })
})
