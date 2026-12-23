/** Öffentliche MQTT-Server für den Umweg. vite.config.ts erlaubt genau diese Adressen. */
export const relayUrls = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'] as const
