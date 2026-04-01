import { MenuItem, Order, User } from '../types';

const API_BASE_URL = 'http://localhost:5000/api';

export const DB = {
  async init() {
    // MongoDB initialization is handled on the server side
    // We could pre-populate data here if needed by calling an endpoint
  },

  // USERS
  async getUsers(): Promise<User[]> {
    // This might be sensitive, usually only for admin
    return []; 
  },

  async getUserByEmail(email: string): Promise<User | undefined> {
    const res = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
    });
    if (!res.ok) return undefined;
    const data = await res.json();
    return data.user;
  },

  async getUserByPhone(phone: string): Promise<User | undefined> {
    // Need an endpoint for this if used
    return undefined;
  },

  async getUserById(id: string): Promise<User | undefined> {
    // Need an endpoint for this
    return undefined;
  },

  async registerUser(userData: Omit<User, 'id' | 'role'>) {
    const res = await fetch(`${API_BASE_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Registration failed");
    return data.user;
  },

  async updateUser(id: string, updates: Partial<User>) {
    // Need an endpoint for this
  },

  async updateUserPassword(email: string, newPassword: string) {
    // Need an endpoint for this
  },

  // MENU
  async getMenu(): Promise<MenuItem[]> {
    const res = await fetch(`${API_BASE_URL}/menu`);
    if (!res.ok) return [];
    const data = await res.json();
    // Convert Mongo _id to id
    return data.map((item: any) => ({ ...item, id: item._id }));
  },
  
  async saveMenu(menu: MenuItem[]) {
    // Usually menu items are handled individually
  },

  async addMenuItem(item: Omit<MenuItem, 'id'>) {
    const res = await fetch(`${API_BASE_URL}/menu`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item)
    });
    const data = await res.json();
    return { ...data, id: data._id };
  },

  async updateMenuItem(id: string, updates: Partial<MenuItem>) {
    const res = await fetch(`${API_BASE_URL}/menu/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    return res.json();
  },

  async deleteMenuItem(id: string) {
    await fetch(`${API_BASE_URL}/menu/${id}`, { method: 'DELETE' });
  },

  async getMenuByDayAndCategory(day: string, category: string): Promise<MenuItem[]> {
    const menu = await this.getMenu();
    return menu.filter(item => item.day === day && item.category === category);
  },

  async addRating(itemId: string, newRating: number) {
    // Need an endpoint for this
  },

  // ORDERS
  async getOrders(): Promise<Order[]> {
    const res = await fetch(`${API_BASE_URL}/orders`);
    if (!res.ok) return [];
    const data = await res.json();
    return data.map((order: any) => ({ ...order, id: order._id }));
  },

  async saveOrders(orders: Order[]) {
    // Not needed for MongoDB
  },

  async deleteOrder(orderId: string) {
    // Need an endpoint for this
  },

  async updateOrderStatus(orderId: string, status: Order['order_status'], cancelledBy?: 'admin' | 'user') {
    await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, cancelled_by: cancelledBy })
    });
  },

  async createOrder(orderData: Omit<Order, 'id' | 'order_status' | 'created_at' | 'total_prep_time'>) {
    const res = await fetch(`${API_BASE_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Order failed");
    return { ...data, id: data._id };
  },

  async getUserOrders(userId: string): Promise<Order[]> {
    const res = await fetch(`${API_BASE_URL}/orders/user/${userId}`);
    if (!res.ok) return [];
    const data = await res.json();
    return data.map((order: any) => ({ ...order, id: order._id }));
  },
};
