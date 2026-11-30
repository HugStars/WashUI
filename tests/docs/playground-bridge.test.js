import { afterEach, describe, expect, it, vi } from 'vitest'

class FakeChannel {
    static instances = []

    constructor(name) {
        this.name = name
        this.messages = []
        this.onmessage = null
        FakeChannel.instances.push(this)
    }

    postMessage(message) {
        this.messages.push(message)
    }

    close() {}
}

afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    FakeChannel.instances = []
})

describe('playground bridge', () => {
    it('sends code to one tab and waits for its applied acknowledgement', async () => {
        vi.useFakeTimers()
        vi.stubGlobal('BroadcastChannel', FakeChannel)
        vi.resetModules()

        const { OpenInPlayground } = await import('@docs/playground-bridge.js')
        const onSuccess = vi.fn()
        const onError = vi.fn()

        OpenInPlayground('<template><div /></template>', { onSuccess, onError })

        const channel = FakeChannel.instances[0]
        const ping = channel.messages.find(message => message.type === 'ping')

        channel.onmessage({ data: { type: 'pong', token: ping.token, tabId: 'tab-a' } })

        const code = channel.messages.find(message => message.type === 'code')
        expect(code.target).toBe('tab-a')
        expect(onSuccess).not.toHaveBeenCalled()

        channel.onmessage({
            data: { type: 'applied', token: ping.token, target: 'tab-b' },
        })
        expect(onSuccess).not.toHaveBeenCalled()

        channel.onmessage({
            data: { type: 'applied', token: ping.token, target: 'tab-a' },
        })
        expect(onSuccess).toHaveBeenCalledTimes(1)
        expect(onError).not.toHaveBeenCalled()
    })
})
