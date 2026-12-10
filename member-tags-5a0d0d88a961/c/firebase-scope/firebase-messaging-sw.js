/**
 * Firebase Cloud Messaging Service Worker（scope: /firebase-scope/）
 *
 * 配置经注册 URL 的 `?config=` query 下发（@arsaas/push firebase provider 注册时拼接），
 * SW 本体保持静态、不依赖任何站内配置端点。
 *
 * Firebase JS SDK 走 gstatic CDN，要求完整 X.Y.Z 版本号，升级只改这一处。
 * Changelog: https://firebase.google.com/support/release-notes/js
 */
const FIREBASE_VERSION = '12.19.0'
importScripts(`https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/firebase-app-compat.js`)
importScripts(`https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/firebase-messaging-compat.js`)

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

/** 向所有打开的页面广播事件（@arsaas/push sw-bridge 统一消费） */
function broadcast(type, data) {
	self.clients
		.matchAll({ type: 'window', includeUncontrolled: true })
		.then((clients) => clients.forEach((client) => client.postMessage({ type, data })))
}

function readConfig() {
	try {
		const raw = new URL(self.location.href).searchParams.get('config')
		return raw ? JSON.parse(raw) : null
	} catch {
		return null
	}
}

const config = readConfig()
if (config && config.projectId) {
	firebase.initializeApp(config)
	const messaging = firebase.messaging()

	// 后台消息：展示系统通知 + 广播 receive/display
	messaging.onBackgroundMessage((payload) => {
		const data = payload.data || {}
		const notification = payload.notification || {}
		const title = data.title || notification.title || 'Notification'

		broadcast('NOTIFICATION_RECEIVE', data)
		self.registration.showNotification(title, {
			body: data.body || notification.body || '',
			icon: data.icon || data.image || notification.image,
			image: data.image || notification.image,
			data,
		})
		broadcast('NOTIFICATION_DISPLAY', data)
	})
}

// 通知点击：有窗口 → 聚焦并广播（页面侧走点击链路）；无窗口 → 带参数新开
self.addEventListener('notificationclick', (event) => {
	event.notification.close()
	const data = event.notification.data || {}

	event.waitUntil(
		(async () => {
			const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
			if (clients.length) {
				const client = clients[0]
				if (client.focus) await client.focus()
				client.postMessage({ type: 'NOTIFICATION_CLICK', data })
				return
			}
			const params = new URLSearchParams({ fromNotification: 'true', pushProvider: 'firebase' })
			if (data.messageId) params.set('messageId', data.messageId)
			if (data.openPage) params.set('openPage', data.openPage)
			if (data.targetLink) params.set('targetLink', data.targetLink)
			await self.clients.openWindow('/?' + params.toString())
		})(),
	)
})

self.addEventListener('notificationclose', (event) => {
	broadcast('NOTIFICATION_DISMISS', (event.notification && event.notification.data) || {})
})
