import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import AppChoiceList from '@ui/src/components/AppChoiceList.vue'

const options = [
    { label: '邮件', value: 'email' },
    { label: '短信', value: 'sms' },
    { label: '站内信', value: 'inbox' },
]

describe('AppChoiceList', () => {
    it('uses roving tabindex and arrow keys for single selection', async () => {
        const wrapper = mount(AppChoiceList, {
            props: { modelValue: 'email', options },
            attachTo: document.body,
        })
        const radios = wrapper.findAll('.wa_radio')

        expect(radios[0].attributes('tabindex')).toBe('0')
        expect(radios[1].attributes('tabindex')).toBe('-1')

        radios[0].element.focus()
        await radios[0].trigger('keydown', { key: 'ArrowDown' })
        await nextTick()

        expect(document.activeElement).toBe(radios[1].element)
        expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['sms'])
    })
})
