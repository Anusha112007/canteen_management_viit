import React, { useEffect, useState } from 'react';
import { DB } from '../../services/db';
import { Order, User } from '../../types';
import { LayoutDashboard, RefreshCw, CheckCircle, Clock, LayoutGrid, List, User as UserIcon, Phone, Mail, X, ShoppingBag, Calendar } from 'lucide-react';

// ─── Customer Details Modal ────────────────────────────────────────────────────
interface CustomerModalProps {
  order: Order;
  onClose: () => void;
}

const CustomerModal: React.FC<CustomerModalProps> = ({ order, onClose }) => {
  const [customer, setCustomer] = useState<User | null>(null);
  const [allOrders, setAllOrders] = useState<Order[]>([]);

  useEffect(() => {
    const fetchData = async () => {
        const u = DB.getUserById ? await DB.getUserById(order.user_id) : (await DB.getUsers()).find(ux => ux.id === order.user_id);
        if (u) setCustomer(u);
        const orders = (await DB.getOrders()).filter(o => o.user_id === order.user_id);
        setAllOrders(orders);
    };
    fetchData();
  }, [order.user_id]);

  const totalSpent = allOrders.reduce((sum, o) => sum + o.total_amount, 0);

  const [isZoomed, setIsZoomed] = useState(false);

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)',
          backdropFilter: 'blur(6px)', zIndex: 1000,
          animation: 'fadeIn 0.2s ease'
        }}
      />

      {/* Image Zoom Backdrop */}
      {isZoomed && customer?.profile_picture && (
        <div 
          onClick={() => setIsZoomed(false)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
            backdropFilter: 'blur(10px)', zIndex: 2000,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'zoom-out', animation: 'fadeIn 0.3s ease'
          }}
        >
          <img 
            src={customer.profile_picture} 
            alt={customer.name}
            style={{ 
              maxWidth: '90%', maxHeight: '90%', borderRadius: '20px',
              boxShadow: '0 0 50px rgba(0,0,0,0.5)',
              transform: 'scale(1)', transition: 'transform 0.3s ease'
            }}
          />
          <button 
            style={{ position: 'absolute', top: '2rem', right: '2rem', background: 'white', border: 'none', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            onClick={(e) => { e.stopPropagation(); setIsZoomed(false); }}
          >
            <X size={24} color="black" />
          </button>
        </div>
      )}

      {/* Modal */}
      <div style={{
        position: 'fixed', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        background: 'var(--surface)', borderRadius: '20px',
        padding: '2rem', width: '90%', maxWidth: '460px',
        boxShadow: '0 32px 80px rgba(0,0,0,0.25)',
        zIndex: 1001, border: '1px solid var(--surface-border)',
        animation: 'slideUp 0.25s ease'
      }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            {/* Avatar */}
            <div 
              onClick={() => customer?.profile_picture && setIsZoomed(true)}
              style={{
                width: '64px', height: '64px', borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0, overflow: 'hidden', border: '3px solid white',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                cursor: customer?.profile_picture ? 'zoom-in' : 'default',
                transition: 'transform 0.2s ease'
              }}
              onMouseEnter={e => customer?.profile_picture && (e.currentTarget.style.transform = 'scale(1.05)')}
              onMouseLeave={e => customer?.profile_picture && (e.currentTarget.style.transform = 'scale(1)')}
            >
              {customer?.profile_picture ? (
                <img 
                  src={customer.profile_picture} 
                  alt={customer.name} 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                />
              ) : (
                <span style={{ fontSize: '1.75rem', fontWeight: 900, color: 'white' }}>
                  {customer?.name?.charAt(0)?.toUpperCase() || '?'}
                </span>
              )}
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-main)' }}>
                {customer?.name || 'Unknown Customer'}
              </h2>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)',
                background: 'var(--primary-light)', padding: '0.2rem 0.6rem',
                borderRadius: '999px', marginTop: '0.25rem'
              }}>
                <UserIcon size={11} /> Customer
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: '#f1f5f9', border: 'none', borderRadius: '50%',
              width: '36px', height: '36px', display: 'flex', alignItems: 'center',
              justifyContent: 'center', cursor: 'pointer', color: 'var(--text-muted)',
              transition: 'background 0.2s'
            }}
            onMouseEnter={e => (e.currentTarget.style.background = '#e2e8f0')}
            onMouseLeave={e => (e.currentTarget.style.background = '#f1f5f9')}
          >
            <X size={18} />
          </button>
        </div>

        {/* Contact Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.75rem' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '1rem',
            background: 'var(--bg-main)', borderRadius: '12px', padding: '1rem 1.1rem',
            border: '1px solid var(--surface-border)'
          }}>
            <div style={{
              width: '38px', height: '38px', borderRadius: '10px',
              background: 'linear-gradient(135deg, #22c55e, #16a34a)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <Phone size={18} color="white" />
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.1rem' }}>Phone Number</div>
              <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '0.05em' }}>
                {customer?.phone ? `+91 ${customer.phone}` : 'Not provided'}
              </div>
            </div>
          </div>

          <div style={{
            display: 'flex', alignItems: 'center', gap: '1rem',
            background: 'var(--bg-main)', borderRadius: '12px', padding: '1rem 1.1rem',
            border: '1px solid var(--surface-border)'
          }}>
            <div style={{
              width: '38px', height: '38px', borderRadius: '10px',
              background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <Mail size={18} color="white" />
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.1rem' }}>Email Address</div>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)' }}>
                {customer?.email || 'Not provided'}
              </div>
            </div>
          </div>

          <div style={{
            display: 'flex', alignItems: 'center', gap: '1rem',
            background: 'var(--bg-main)', borderRadius: '12px', padding: '1rem 1.1rem',
            border: '1px solid var(--surface-border)'
          }}>
            <div style={{
              width: '38px', height: '38px', borderRadius: '10px',
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <Calendar size={18} color="white" />
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.1rem' }}>Customer ID</div>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', fontFamily: 'monospace' }}>
                {order.user_id.slice(0, 16)}…
              </div>
            </div>
          </div>
        </div>

        {/* Order Stats */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr',
          gap: '0.75rem', marginBottom: '1.75rem'
        }}>
          <div style={{
            background: 'var(--primary-light)',
            borderRadius: '12px', padding: '1rem', textAlign: 'center',
            border: '1px solid var(--surface-border)'
          }}>
            <div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--primary)' }}>{allOrders.length}</div>
            <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--primary)' }}>Total Orders</div>
          </div>
          <div style={{
            background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
            borderRadius: '12px', padding: '1rem', textAlign: 'center',
            border: '1px solid #bbf7d0'
          }}>
            <div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--success)' }}>₹{totalSpent}</div>
            <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#16a34a' }}>Total Spent</div>
          </div>
        </div>

        {/* This Order */}
        <div style={{
          background: '#f8fafc', borderRadius: '12px', padding: '1rem',
          border: '1px solid #e2e8f0'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <ShoppingBag size={15} color="var(--primary)" />
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)' }}>
              This Order — #{order.id.slice(0, 8)} &nbsp;·&nbsp; ₹{order.total_amount}
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            {order.items.map(item => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                <span>{item.quantity}× {item.name}</span>
                <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes slideUp { from { transform: translate(-50%, -46%); opacity: 0 } to { transform: translate(-50%, -50%); opacity: 1 } }
      `}</style>
    </>
  );
};

// ─── Main Dashboard ────────────────────────────────────────────────────────────
export const Dashboard: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(() => {
    return (localStorage.getItem('adminDashboardView') as 'grid' | 'list') || 'list';
  });
  const [filter, setFilter] = useState<'active' | 'completed' | 'cancelled'>('active');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [users, setUsers] = useState<User[]>([]);

  const handleViewToggle = (mode: 'grid' | 'list') => {
    setViewMode(mode);
    localStorage.setItem('adminDashboardView', mode);
  };

  const loadOrders = async () => {
    const data = await DB.getOrders();
    setOrders(data.sort((a, b) => b.created_at - a.created_at));
    const allUsers = await DB.getUsers();
    setUsers(allUsers);
  };

  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 1000);
    return () => clearInterval(interval);
  }, []);

  const totalEarnings = orders
    .filter(o => o.order_status === 'completed' || o.order_status === 'ready')
    .reduce((sum, o) => sum + o.total_amount, 0);

  const activeOrders = orders.filter(o => o.order_status === 'preparing' || o.order_status === 'placed');
  const readyOrders = orders.filter(o => o.order_status === 'ready');

  return (
    <div className="main-content animate-fade-in">
      {/* Customer Modal */}
      {selectedOrder && (
        <CustomerModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 className="section-title" style={{ margin: 0, border: 'none' }}>
          <LayoutDashboard className="title-icon" style={{ color: 'var(--primary)', background: 'var(--primary-light)', padding: '10px', borderRadius: '12px' }} /> Live Admin Dashboard
        </h1>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', background: 'white', borderRadius: 'var(--radius-full)', padding: '0.4rem', boxShadow: 'var(--shadow-soft)' }}>
             <button 
              onClick={() => handleViewToggle('list')}
              style={{ padding: '0.6rem', background: viewMode === 'list' ? 'var(--primary-light)' : 'transparent', color: viewMode === 'list' ? 'var(--primary)' : 'var(--text-muted)', border: 'none', borderRadius: 'var(--radius-full)', cursor: 'pointer', transition: 'all 0.2s' }}
              title="List View"
            >
              <List size={20} />
            </button>
             <button 
              onClick={() => handleViewToggle('grid')}
              style={{ padding: '0.6rem', background: viewMode === 'grid' ? 'var(--primary-light)' : 'transparent', color: viewMode === 'grid' ? 'var(--primary)' : 'var(--text-muted)', border: 'none', borderRadius: 'var(--radius-full)', cursor: 'pointer', transition: 'all 0.2s' }}
              title="Grid View"
            >
              <LayoutGrid size={20} />
            </button>
          </div>
          <button className="btn-primary" onClick={loadOrders} style={{ width: 'auto', padding: '0.8rem 1.5rem' }}>
            <RefreshCw size={20} /> Refresh Queue
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Total Earnings</span>
          <span style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--success)' }}>₹{totalEarnings.toFixed(2)}</span>
        </div>
        <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Active Preparing Orders</span>
          <span style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--warning)' }}>{activeOrders.length}</span>
        </div>
        <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Ready for Pickup</span>
          <span style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)' }}>{readyOrders.length}</span>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.25rem' }}>Automated Order Queue</h2>
          <p style={{ color: 'var(--text-muted)' }}>Orders automatically transition from preparing to ready after their preparation time elapses.</p>
        </div>
        
        {/* Filter Pills */}
        <div style={{ display: 'flex', background: 'white', borderRadius: 'var(--radius-full)', padding: '0.3rem', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--surface-border)' }}>
          <button 
            onClick={() => setFilter('active')}
            style={{ padding: '0.6rem 1.2rem', background: filter === 'active' ? 'var(--primary)' : 'transparent', color: filter === 'active' ? 'white' : 'var(--text-muted)', border: 'none', borderRadius: 'var(--radius-full)', cursor: 'pointer', fontWeight: 700, transition: 'all 0.2s' }}
          >Active</button>
          <button 
            onClick={() => setFilter('completed')}
            style={{ padding: '0.6rem 1.2rem', background: filter === 'completed' ? 'var(--success)' : 'transparent', color: filter === 'completed' ? 'white' : 'var(--text-muted)', border: 'none', borderRadius: 'var(--radius-full)', cursor: 'pointer', fontWeight: 700, transition: 'all 0.2s' }}
          >Delivered</button>
          <button 
            onClick={() => setFilter('cancelled')}
            style={{ padding: '0.6rem 1.2rem', background: filter === 'cancelled' ? 'var(--danger)' : 'transparent', color: filter === 'cancelled' ? 'white' : 'var(--text-muted)', border: 'none', borderRadius: 'var(--radius-full)', cursor: 'pointer', fontWeight: 700, transition: 'all 0.2s' }}
          >Cancelled</button>
        </div>
      </div>

      <div className={`admin-orders-grid ${viewMode === 'list' ? 'list-view' : ''}`}>
        {orders
          .filter(order => {
            if (filter === 'active') return order.order_status !== 'completed' && order.order_status !== 'cancelled';
            return order.order_status === filter;
          })
          .map(order => {
          const orderTime = new Date(order.created_at);
          const isCancelled = order.order_status === 'cancelled';
          const isCompleted = order.order_status === 'completed';
          const customer = users.find(u => u.id === order.user_id);
          
          return (
            <div key={order.id} className={`order-ticket ${viewMode === 'list' ? 'list-mode' : ''}`} style={{ opacity: isCancelled ? 0.6 : 1 }}>
              <div className="order-ticket-header">
                <span className="order-ticket-id">#{order.id.slice(0, 8)}</span>
                <span className="order-ticket-time">
                  <Clock size={14} /> {orderTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              {/* Customer Info Strip */}
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  background: 'var(--bg-main)', borderRadius: '8px', padding: '0.5rem 0.75rem',
                  margin: '0.5rem 0', border: '1px solid var(--surface-border)'
                }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{
                    width: '32px', height: '32px', borderRadius: '50%',
                    background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    overflow: 'hidden', border: '2px solid white', boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                  }}>
                    {customer?.profile_picture ? (
                      <img 
                        src={customer.profile_picture} 
                        alt={customer.name} 
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                      />
                    ) : (
                      <span style={{ fontSize: '0.75rem', fontWeight: 900, color: 'white' }}>
                        {customer?.name?.charAt(0)?.toUpperCase() || '?'}
                      </span>
                    )}
                  </div>
                  <div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-main)', lineHeight: 1.2 }}>
                      {customer?.name || 'Unknown'}
                    </div>
                    {customer?.phone && (
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                        +91 {customer.phone}
                      </div>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => setSelectedOrder(order)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.3rem',
                    background: 'var(--primary-light)', color: 'var(--primary)',
                    border: '1px solid #bfdbfe', borderRadius: '6px',
                    padding: '0.3rem 0.6rem', fontSize: '0.75rem', fontWeight: 700,
                    cursor: 'pointer', transition: 'all 0.2s', whiteSpace: 'nowrap'
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary)'; e.currentTarget.style.color = 'white'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'var(--primary-light)'; e.currentTarget.style.color = 'var(--primary)'; }}
                >
                  <UserIcon size={12} /> Details
                </button>
              </div>

              <div className="order-ticket-items">
                {order.items.map(item => (
                  <div key={item.id} className="order-ticket-item-row">
                    <span className="order-ticket-qty">{item.quantity}×</span>
                    <span className="order-ticket-name">{item.name}</span>
                  </div>
                ))}
                <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 700 }}>
                  ⏱ Est. Prep: {order.total_prep_time} mins
                </div>
              </div>

              <div className="order-ticket-footer">
                <span className="order-ticket-total">₹{order.total_amount}</span>
                
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {order.order_status === 'preparing' && (
                    <>
                      <button 
                        onClick={async () => { await DB.updateOrderStatus(order.id, 'ready'); loadOrders(); }} 
                        style={{ background: 'var(--primary)', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                      >
                        MARK READY
                      </button>
                      <button 
                        onClick={async () => { if(confirm("Cancel this order?")) { await DB.updateOrderStatus(order.id, 'cancelled', 'admin'); loadOrders(); }}} 
                        style={{ background: '#fee2e2', color: 'var(--danger)', border: 'none', padding: '0.5rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}
                        title="Cancel Order"
                      >
                        <RefreshCw size={16} />
                      </button>
                    </>
                  )}
                  {order.order_status === 'ready' && (
                    <button 
                      onClick={async () => { await DB.updateOrderStatus(order.id, 'completed'); loadOrders(); }} 
                      style={{ background: 'var(--success)', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                    >
                      <CheckCircle size={16} /> DELIVER
                    </button>
                  )}
                  {isCancelled && <span style={{ color: 'var(--danger)', fontWeight: 700 }}>CANCELLED</span>}
                  {isCompleted && <span style={{ color: 'var(--success)', fontWeight: 700 }}>DELIVERED</span>}
                </div>
              </div>
            </div>
          );
        })}
        {orders.length === 0 && (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem', color: 'var(--text-muted)', background: 'white', borderRadius: 'var(--radius-md)' }}>
            No live orders.
          </div>
        )}
      </div>
    </div>
  );
};
