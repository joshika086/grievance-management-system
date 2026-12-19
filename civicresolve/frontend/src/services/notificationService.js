import { getNotifications, getSession, saveNotifications } from './storage';

export const notificationService = {
  async getNotifications() {
    const user = getSession()?.user;
    if (!user) return [];
    return getNotifications()
      .filter((n) => n.userId === user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 15);
  },

  async markAsRead(id) {
    const list = getNotifications();
    saveNotifications(list.map((n) => (n.id === id ? { ...n, read: true } : n)));
  },

  async markAllAsRead() {
    const user = getSession()?.user;
    if (!user) return;
    const list = getNotifications();
    saveNotifications(list.map((n) => (n.userId === user.id ? { ...n, read: true } : n)));
  },
};
