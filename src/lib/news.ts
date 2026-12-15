import type { Locale } from './i18n';

export const newsPath = '/novedades';
export const latestNews = {
	id: 'polianteas',
	href: '/texoro/colecciones/polianteas',
	published: '2026-12-15T00:00:00+01:00'
};

export const newsLabels = {
	es: { title: 'Novedades', unread: 'Novedad sin leer', view: 'Ver colección', close: 'Cerrar aviso' },
	en: { title: 'News', unread: 'Unread news', view: 'View collection', close: 'Dismiss announcement' },
	fr: { title: 'Nouveautés', unread: 'Nouveauté non lue', view: 'Voir la collection', close: 'Fermer l’annonce' },
	pt: { title: 'Novidades', unread: 'Novidade por ler', view: 'Ver coleção', close: 'Fechar aviso' },
	it: { title: 'Novità', unread: 'Novità da leggere', view: 'Vedi la raccolta', close: 'Chiudi avviso' },
	de: { title: 'Neuigkeiten', unread: 'Ungelesene Neuigkeit', view: 'Zur Sammlung', close: 'Hinweis schließen' },
	zh: { title: '最新消息', unread: '有未读消息', view: '查看合集', close: '关闭通知' },
	ja: { title: 'お知らせ', unread: '未読のお知らせ', view: 'コレクションを見る', close: 'お知らせを閉じる' },
	ko: { title: '새 소식', unread: '읽지 않은 소식', view: '컬렉션 보기', close: '알림 닫기' },
	ru: { title: 'Новости', unread: 'Непрочитанная новость', view: 'К коллекции', close: 'Закрыть уведомление' },
	ar: { title: 'جديد', unread: 'خبر غير مقروء', view: 'عرض المجموعة', close: 'إغلاق الإشعار' }
} satisfies Record<Locale, { title: string; unread: string; view: string; close: string }>;
