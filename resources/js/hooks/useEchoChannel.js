import { useEffect, useRef } from 'react';

/**
 * Subscribe to a Laravel Echo channel safely.
 * Handles Echo being unavailable (no connection) without crashing.
 *
 * @param {string} channelName  - e.g. 'news', 'article.5'
 * @param {string} eventName    - e.g. 'article.published' (without leading dot)
 * @param {Function} handler    - callback(payload)
 * @param {Array} deps          - additional effect deps
 */
export function useEchoChannel(channelName, eventName, handler, deps = []) {
    const handlerRef = useRef(handler);
    handlerRef.current = handler;

    useEffect(() => {
        if (!window.Echo) return;

        let channel;
        try {
            channel = window.Echo.channel(channelName);
            channel.listen('.' + eventName, (payload) => {
                try {
                    handlerRef.current(payload);
                } catch (err) {
                    console.error('[CaseNN] Echo handler error:', err);
                }
            });
        } catch (err) {
            console.warn('[CaseNN] Could not subscribe to channel:', channelName, err);
        }

        return () => {
            try {
                if (channel) window.Echo.leaveChannel(channelName);
            } catch (_) {}
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [channelName, eventName, ...deps]);
}
