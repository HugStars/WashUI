import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { createApp, h, nextTick } from 'vue'
import AppShell from '@ui/src/layout/AppShell.vue'

afterEach(() => {
    document.body.innerHTML = ''
})

describe('AppShell', () => {
    it('renders navigation from items', () => {
        const wrapper = mount(AppShell, {
            props: {
                items: [
                    { value: 'home', label: '开始', icon: 'home' },
                    { value: 'components', label: '组件', icon: 'list' },
                ],
            },
        })

        expect(wrapper.findAll('.wa_nav_item')).toHaveLength(2)
    })

    it('flattens groups into the same navigation list', () => {
        const wrapper = mount(AppShell, {
            props: {
                groups: [
                    { label: '基础', items: [{ value: 'home', label: '开始', icon: 'home' }] },
                    { label: '组件', items: [{ value: 'button', label: '按钮', icon: 'grid' }] },
                ],
            },
        })

        expect(wrapper.findAll('.wa_nav_item')).toHaveLength(2)
    })

    it('renders into an existing root element', async () => {
        const root = document.createElement('div')
        root.id = 'app-shell-root'
        document.body.appendChild(root)

        const wrapper = mount(AppShell, {
            props: { root: '#app-shell-root' },
            slots: { default: '页面内容' },
            attachTo: document.body,
        })
        await nextTick()

        expect(root.classList.contains('wa_shell')).toBe(true)
        expect(root.querySelector('.wa_main')?.textContent).toContain('页面内容')

        wrapper.unmount()

        expect(root.classList.contains('wa_shell')).toBe(false)
        expect(root.querySelector('.wa_main')).toBeNull()
    })

    it('can bind the shell to body', async () => {
        const wrapper = mount(AppShell, {
            props: {
                root: 'body',
                items: [{ value: 'home', label: '开始', icon: 'home' }],
            },
            slots: { default: '<div class="body_main">页面内容</div>' },
        })
        await nextTick()

        expect(document.body.classList.contains('wa_shell')).toBe(true)
        expect(document.body.querySelector('.wa_header')).not.toBeNull()
        expect(document.body.querySelector('.body_main')?.textContent).toContain('页面内容')
        expect(document.body.querySelector('.wa_shell')).toBeNull()

        wrapper.unmount()

        expect(document.body.classList.contains('wa_shell')).toBe(false)
        expect(document.body.querySelector('.body_main')).toBeNull()
    })

    it('syncs nav hidden state on a bound root', async () => {
        const root = document.createElement('div')
        document.body.appendChild(root)

        const wrapper = mount(AppShell, {
            props: { root, navHidden: true },
        })
        await nextTick()

        expect(root.classList.contains('wa_shell')).toBe(true)
        expect(root.classList.contains('wa_shell_nav_hidden')).toBe(true)

        await wrapper.setProps({ navHidden: false })

        expect(root.classList.contains('wa_shell_nav_hidden')).toBe(false)

        wrapper.unmount()

        expect(root.className).toBe('')
    })

    it('works when the app is mounted to body', async () => {
        document.body.innerHTML = ''

        const app = createApp({
            render: () => h(AppShell, {
                root: 'body',
                items: [{ value: 'home', label: '开始', icon: 'home' }],
            }, {
                default: () => h('div', { class: 'mounted_main' }, '页面内容'),
            }),
        })
        app.mount(document.body)
        await nextTick()

        expect(document.body.classList.contains('wa_shell')).toBe(true)
        expect(document.body.querySelector('.mounted_main')?.textContent).toContain('页面内容')
        expect(document.body.querySelector('.wa_shell')).toBeNull()

        app.unmount()

        expect(document.body.classList.contains('wa_shell')).toBe(false)
        expect(document.body.querySelector('.mounted_main')).toBeNull()
    })
})
