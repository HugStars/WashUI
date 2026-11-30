import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import AppImagePreview from '@ui/src/components/AppImagePreview.vue'

let wrapper

afterEach(() => {
    wrapper?.unmount()
    wrapper = null
    document.body.innerHTML = ''
})

const images = [
    { src: 'one.jpg', alt: '第一张' },
    { src: 'two.jpg', alt: '第二张' },
    { src: 'three.jpg', alt: '第三张' },
]

function mountPreview(props = {}) {
    wrapper = mount(AppImagePreview, {
        props: { open: true, images, ...props },
        attachTo: document.body,
    })
    return wrapper
}

describe('AppImagePreview', () => {
    it('renders through Teleport with counter and image', async () => {
        mountPreview()
        await nextTick()

        expect(document.querySelector('.wa_image_preview')).not.toBeNull()
        expect(document.querySelector('.wa_image_preview_count')?.textContent.trim()).toBe('1 / 3')
        expect(document.querySelector('.wa_image_preview_image')?.getAttribute('alt')).toBe('第一张')
    })

    it('steps to the next image and emits update:index', async () => {
        const component = mountPreview()
        await nextTick()

        document.querySelector('.wa_image_preview_next')?.click()
        await nextTick()

        expect(component.emitted('update:index')?.[0]).toEqual([1])
        expect(document.querySelector('.wa_image_preview_count')?.textContent.trim()).toBe('2 / 3')
    })

    it('supports keyboard navigation and Escape', async () => {
        const component = mountPreview()
        await nextTick()

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }))
        await nextTick()

        expect(component.emitted('update:index')?.[0]).toEqual([1])

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))

        expect(component.emitted('update:open')?.[0]).toEqual([false])
    })

    it('toggles list mode and selects a list item', async () => {
        const component = mountPreview()
        await nextTick()

        document.querySelector('.wa_image_preview_actions .wa_image_preview_btn')?.click()
        await nextTick()

        const items = document.querySelectorAll('.wa_image_preview_list_item')
        expect(items).toHaveLength(3)

        items[2].click()
        await nextTick()

        expect(component.emitted('update:mode')?.[0]).toEqual(['list'])
        expect(component.emitted('update:index')?.[0]).toEqual([2])
        expect(document.querySelector('.wa_image_preview_list')).toBeNull()
        expect(document.querySelector('.wa_image_preview_count')?.textContent.trim()).toBe('3 / 3')
    })

    it('requests close from the close button', async () => {
        const component = mountPreview()
        await nextTick()

        document.querySelector('[aria-label="关闭"]')?.click()

        expect(component.emitted('update:open')?.[0]).toEqual([false])
    })

    it('falls back from origin to src when loading fails', async () => {
        mountPreview({ images: [{ src: 'fallback.jpg', origin: 'origin.jpg', alt: '回退' }] })
        await nextTick()

        const image = document.querySelector('.wa_image_preview_image')
        expect(image?.getAttribute('src')).toBe('origin.jpg')

        image.dispatchEvent(new Event('error'))
        await nextTick()

        expect(document.querySelector('.wa_image_preview_image')?.getAttribute('src')).toBe('fallback.jpg')
    })

    it('shows empty text when there are no images', async () => {
        mountPreview({ images: [] })
        await nextTick()

        expect(document.querySelector('.wa_image_preview_count')?.textContent.trim()).toBe('0 / 0')
        expect(document.querySelector('.wa_image_preview_error')?.textContent.trim()).toBe('暂无图片')
    })
})
