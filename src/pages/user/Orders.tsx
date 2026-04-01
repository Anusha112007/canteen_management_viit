import React, { useEffect, useState } from 'react';
import { DB } from '../../services/db';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import { Order } from '../../types';
import { Clock, CheckCircle, Package, Edit3, XCircle, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Orders: React.FC = () => {
  const { user } = useAuth();
  const { loadOrder, clearCart } = useCart();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [now, setNow] = useState(Date.now());
  const [filter, setFilter] = useState<'active' | 'delivered' | 'cancelled'>('active');
  const [ratedItems, setRatedItems] = useState<string[]>(() => {
    return JSON.parse(localStorage.getItem('userRatedItems') || '[]');
  });

  const handleRateItem = async (orderId: string, itemId: string, rating: number) => {
    const uniqueKey = `${orderId}_${itemId}`;
    console.log(`Recording ${rating}-star rating for Item #${itemId}`);
    await DB.addRating(itemId, rating);
    
    const newRated = [...ratedItems, uniqueKey];
    setRatedItems(newRated);
    localStorage.setItem('userRatedItems', JSON.stringify(newRated));
  };

  const fetchOrders = async () => {
    if (user) {
      const allOrders = await DB.getOrders();
      setOrders(allOrders.filter(o => o.user_id === user.id).sort((a, b) => b.created_at - a.created_at));
    }
  };

  useEffect(() => {
    fetchOrders();
    const fetchInterval = setInterval(fetchOrders, 1000); // Check auto-updates from db every 1s for real-time feel
    return () => clearInterval(fetchInterval);
  }, [user]);

  useEffect(() => {
    const timerInterval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timerInterval);
  }, []);

  const handleModifyOrder = async (order: Order) => {
    if(confirm("To modify your order, it will be pulled back into your cart and temporarily paused from the queue. Proceed?")) {
      clearCart(); // To prevent merging old cart info out of sequence
      loadOrder(order.items);
      await DB.deleteOrder(order.id);
      navigate('/cart');
    }
  };

  const cancelOrder = async (order: Order) => {
    if(confirm("Are you sure you want to cancel this order? This cannot be undone.")) {
      await DB.updateOrderStatus(order.id, 'cancelled', 'user');
      fetchOrders();
    }
  };

  if (orders.length === 0) {
    return (
      <div className="main-content flex-grow flex flex-col items-center justify-center max-w-4xl mx-auto w-full animate-fade-in text-center" style={{ minHeight: '60vh' }}>
        <Package size={80} style={{ color: 'var(--text-muted)', opacity: 0.3, marginBottom: '1.5rem' }} />
        <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '1rem' }}>No orders yet</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>You haven't placed any food orders today.</p>
        <button className="btn-primary" onClick={() => navigate('/menu')} style={{ padding: '1rem 2.5rem' }}>
          Explore Menu
        </button>
      </div>
    );
  }

  return (
    <div className="main-content flex-grow max-w-4xl mx-auto w-full animate-fade-in" style={{ padding: '2rem 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 className="section-title" style={{ border: 'none', margin: 0 }}>Your Live Orders</h1>
          <p style={{ color: 'var(--text-muted)' }}>Track your food queue status here.</p>
        </div>
        
        {/* Filter Pills */}
        <div style={{ display: 'flex', background: 'white', borderRadius: 'var(--radius-full)', padding: '0.3rem', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--surface-border)' }}>
          <button 
            onClick={() => setFilter('active')}
            style={{ padding: '0.6rem 1.2rem', background: filter === 'active' ? 'var(--primary)' : 'transparent', color: filter === 'active' ? 'white' : 'var(--text-muted)', border: 'none', borderRadius: 'var(--radius-full)', cursor: 'pointer', fontWeight: 700, transition: 'all 0.2s' }}
          >Active</button>
          <button 
            onClick={() => setFilter('delivered')}
            style={{ padding: '0.6rem 1.2rem', background: filter === 'delivered' ? 'var(--success)' : 'transparent', color: filter === 'delivered' ? 'white' : 'var(--text-muted)', border: 'none', borderRadius: 'var(--radius-full)', cursor: 'pointer', fontWeight: 700, transition: 'all 0.2s' }}
          >Delivered</button>
          <button 
            onClick={() => setFilter('cancelled')}
            style={{ padding: '0.6rem 1.2rem', background: filter === 'cancelled' ? 'var(--danger)' : 'transparent', color: filter === 'cancelled' ? 'white' : 'var(--text-muted)', border: 'none', borderRadius: 'var(--radius-full)', cursor: 'pointer', fontWeight: 700, transition: 'all 0.2s' }}
          >Cancelled</button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {orders
          .filter(order => {
            if (filter === 'active') return order.order_status !== 'completed' && order.order_status !== 'cancelled';
            if (filter === 'delivered') return order.order_status === 'completed';
            return order.order_status === 'cancelled';
          })
          .map(order => {
          const isReady = order.order_status === 'ready';
          const isCompleted = order.order_status === 'completed';
          const isCancelled = order.order_status === 'cancelled';
          const isPreparing = order.order_status === 'preparing';
          const orderTime = new Date(order.created_at);
          
          const timeElapsedMs = now - order.created_at;
          const WINDOW_MODIFICATION = 30000; // 30 seconds
          const canModify = isPreparing && timeElapsedMs <= WINDOW_MODIFICATION;
          const secondsRemaining = Math.max(0, Math.ceil((WINDOW_MODIFICATION - timeElapsedMs) / 1000));

          let statusLabel = 'Preparing';
          let statusColor = 'var(--warning)';
          let statusBg = '#fef3c7';
          let StatusIcon = Clock;

          if (isReady) {
            statusLabel = 'Ready for Pickup';
            statusColor = 'var(--success)';
            statusBg = '#dcfce7';
            StatusIcon = CheckCircle;
          } else if (isCompleted) {
            statusLabel = 'Delivered';
            statusColor = 'var(--primary)';
            statusBg = '#eff6ff';
            StatusIcon = Package;
          } else if (isCancelled) {
            statusLabel = order.cancelled_by === 'admin' ? 'Cancelled by Admin' : 'Cancelled by You';
            statusColor = 'var(--danger)';
            statusBg = '#fee2e2';
            StatusIcon = XCircle;
          }

          return (
            <div key={order.id} className="glass-panel" style={{ 
              padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', 
              borderLeft: `6px solid ${statusColor}`,
              opacity: isCancelled ? 0.7 : 1
            }}>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '0.25rem' }}>Order #{order.id.slice(0, 8)}</h3>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{orderTime.toLocaleTimeString()} • {order.items.length} items</span>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                    Payment Mode: <span style={{ textTransform: 'uppercase', fontWeight: 700 }}>{order.payment_method}</span>
                  </div>
                  {!isCancelled && !isCompleted && (
                    <div style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 700, marginTop: '0.25rem' }}>
                      ⏱ Est. Ready In: {order.total_prep_time} mins
                    </div>
                  )}
                </div>
                <div style={{ 
                    display: 'flex', alignItems: 'center', gap: '0.5rem', 
                    background: statusBg, color: statusColor, 
                    padding: '0.5rem 1rem', borderRadius: 'var(--radius-full)', fontWeight: 700 
                  }}>
                    <StatusIcon size={18} />
                    {statusLabel}
                </div>
              </div>

              <div style={{ background: 'var(--bg-main)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                {order.items.map(item => (
                  <div key={item.id} style={{ marginBottom: '1rem', borderBottom: '1px dashed var(--surface-border)', paddingBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
                      <span><span style={{ fontWeight: 800 }}>{item.quantity}x</span> {item.name}</span>
                      <span style={{ fontWeight: 600 }}>₹{item.price * item.quantity}</span>
                    </div>
                    {/* Item Rater shown ONLY when order is picked up (completed) */}
                    {order.order_status === 'completed' && (
                      <ItemRater 
                        orderId={order.id} 
                        itemId={item.id} 
                        isRated={ratedItems.includes(`${order.id}_${item.id}`)} 
                        onRate={handleRateItem} 
                      />
                    )}
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', margin: '0.5rem 0 0 0', fontWeight: 800, color: 'var(--primary)', alignItems: 'center' }}>
                  <span>Total Amount Paid</span>
                  <span style={{ fontSize: '1.25rem' }}>₹{order.total_amount}</span>
                </div>
              </div>

              {/* Order Modification Actions - only available within 30s of placing */}
              {isPreparing && canModify && (
                <div style={{ background: '#fef2f2', border: '1px dashed var(--danger)', padding: '1rem', borderRadius: 'var(--radius-sm)', marginTop: '0.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', fontSize: '0.9rem', color: 'var(--danger)', fontWeight: 700 }}>
                    <span>Action Window Closing...</span>
                    <span>{secondsRemaining}s remaining</span>
                  </div>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <button onClick={() => handleModifyOrder(order)} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', background: 'white', color: 'var(--primary)', border: '1px solid var(--primary)', padding: '0.75rem', borderRadius: 'var(--radius-full)', cursor: 'pointer', fontWeight: 700, transition: 'all 0.2s' }}>
                      <Edit3 size={18} /> Modify Order
                    </button>
                    <button onClick={() => cancelOrder(order)} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', background: '#ffebee', color: 'var(--danger)', padding: '0.75rem', borderRadius: 'var(--radius-full)', border: 'none', cursor: 'pointer', fontWeight: 700, transition: 'all 0.2s' }}>
                      <XCircle size={18} /> Cancel Order
                    </button>
                  </div>
                </div>
              )}

              {isPreparing && !canModify && (
                <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Modification window closed. Order is locking into queue.
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  );
};

// Extracted Sub-component for clean animated rating logic
const ItemRater: React.FC<{ orderId: string, itemId: string, onRate: (orderId: string, itemId: string, rating: number) => void, isRated: boolean }> = ({ orderId, itemId, onRate, isRated }) => {
  const [hoveredStar, setHoveredStar] = useState<number>(0);
  
  const getEmoji = (rating: number) => {
    switch(rating) {
      case 1: return '😡';
      case 2: return '😞';
      case 3: return '😐';
      case 4: return '🙂';
      case 5: return '🤩';
      default: return '🤍';
    }
  };

  if (isRated) {
    return (
      <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', color: 'var(--success)', fontSize: '0.85rem', fontWeight: 700, marginTop: '0.5rem' }}>
        <CheckCircle size={14} /> Rated
      </div>
    );
  }

  return (
    <div className="item-rater-container" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.75rem', background: 'white', padding: '0.4rem 0.8rem', borderRadius: 'var(--radius-full)', width: 'fit-content', border: '1px solid var(--surface-border)', boxShadow: 'var(--shadow-sm)' }}>
      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>Rate:</span>
      <div style={{ display: 'flex', gap: '0.2rem' }}>
        {[1, 2, 3, 4, 5].map(star => (
          <button
            key={star}
            onClick={() => onRate(orderId, itemId, star)}
            onMouseEnter={() => setHoveredStar(star)}
            onMouseLeave={() => setHoveredStar(0)}
            className="star-rating-btn"
            style={{ 
              background: 'transparent', border: 'none', cursor: 'pointer', padding: '0', 
              color: star <= hoveredStar ? '#fbbf24' : '#e2e8f0',
              transform: star <= hoveredStar ? 'scale(1.2)' : 'scale(1)',
              transition: 'all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
            }}
          >
            <Star size={16} fill={star <= hoveredStar ? "currentColor" : "none"} />
          </button>
        ))}
      </div>
      <div style={{ fontSize: '1.2rem', minWidth: '24px', textAlign: 'center', transition: 'transform 0.2s', transform: hoveredStar > 0 ? 'scale(1.2)' : 'scale(1)' }}>
        {hoveredStar > 0 && getEmoji(hoveredStar)}
      </div>
    </div>
  );
};
