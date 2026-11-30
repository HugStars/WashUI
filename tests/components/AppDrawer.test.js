import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import AppDrawer from '@ui/src/components/AppDrawer.vue'

let wrapper

afterEach(() => {
    wrapper?.unmount()
    wrapper = null
    document.body.innerHTML = ''
})

describe('AppDrawer', () => {
    it('renders an open drawer through Teleport', async () => {
        wrapper = mount(AppDrawer, {
            props: { open: true, title: '筛选' },
            slots: { default: '抽屉内容' },
            attachTo: document.body,
        })
        await nextTick()

        expect(document.querySelector('.wa_drawer')).not.toBeNull()
        expect(document.querySelector('.wa_drawer_title')?.textContent).toBe('筛选')
        expect(document.querySelector('.wa_drawer_body')?.textContent).toContain('抽屉内容')
        expect(document.querySelector('.wa_drawer')?.getAttribute('aria-modal')).toBe('true')
    })

    it('requests close from the close button and Escape', async () => {
        wrapper = mount(AppDrawer, {
            props: { open: true, title: '筛选' },
            attachTo: document.body,
        })
        await nextTick()

        document.querySelector('.wa_drawer_close')?.click()
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))

        expect(wrapper.emitted('update:open')?.[0]).toEqual([false])
        expect(wrapper.emitted('update:open')?.[1]).toEqual([false])
    })

    it('does not close on mask when closeOnMask is false', async () => {
        wrapper = mount(AppDrawer, {
            props: { open: true, closeOnMask: false, title: '固定' },
            attachTo: document.body,
        })
        await nextTick()

        document.querySelector('.wa_drawer_mask')?.click()

        expect(wrapper.emitted('update:open')).toBeUndefined()
    })
})
