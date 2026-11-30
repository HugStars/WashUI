import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AppAvatar from '@ui/src/components/AppAvatar.vue'

describe('AppAvatar', () => {
    it('builds initials from names', () => {
        const latin = mount(AppAvatar, { props: { name: 'John Doe' } })
        const chinese = mount(AppAvatar, { props: { name: '张三' } })
        const camel = mount(AppAvatar, { props: { name: 'HugStars' } })

        expect(latin.find('.wa_avatar_fallback').text()).toBe('JD')
        expect(chinese.find('.wa_avatar_fallback').text()).toBe('张三')
        expect(camel.find('.wa_avatar_fallback').text()).toBe('HS')
    })

    it('falls back when the image fails', async () => {
        const wrapper = mount(AppAvatar, {
            props: { src: '/missing.png', name: 'Wash' },
        })

        await wrapper.find('img').trigger('error')

        expect(wrapper.find('img').exists()).toBe(false)
        expect(wrapper.find('.wa_avatar_fallback').text()).toBe('WA')
    })

    it('renders an accessible status dot', () => {
        const wrapper = mount(AppAvatar, {
            props: { name: '张三', status: 'online' },
        })

        expect(wrapper.find('.wa_avatar_status').attributes('aria-label')).toBe('在线')
    })

    it('applies size and shape modifiers', () => {
        const wrapper = mount(AppAvatar, {
            props: { name: 'Wash', size: 56, shape: 'square', bordered: true },
        })

        expect(wrapper.attributes('style')).toContain('--wa_avatar_size: 56px')
        expect(wrapper.classes()).toEqual(expect.arrayContaining([
            'wa_avatar_square',
            'wa_avatar_bordered',
        ]))
    })
})
