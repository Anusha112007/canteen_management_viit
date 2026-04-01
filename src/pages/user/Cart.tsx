import React, { useState } from 'react';
import { useCart } from '../../contexts/CartContext';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, Clock, Trash2, Plus, Minus, ArrowRight, CheckSquare, Square } from 'lucide-react';

export const Cart: React.FC = () => {
  const { cart, removeFromCart, updateQuantity } = useCart();
  const navigate = useNavigate();
  const [deselectedIds, setDeselectedIds] = useState<Set<string>>(new Set());

  const toggleSelection = (id: string) => {
    const newSet = new Set(deselectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setDeselectedIds(newSet);
  };

  const allSelected = deselectedIds.size === 0 && cart.length > 0;

  const toggleAll = () => {
    if (allSelected) {
      setDeselectedIds(new Set(cart.map(i => i.id)));
    } else {
      setDeselectedIds(new Set());
    }
  };

  const selectedItems = cart.filter(item => !deselectedIds.has(item.id));
  const activeTotal = selectedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const maxPrepTime = selectedItems.length > 0 ? Math.max(...selectedItems.map(i => i.preparation_time || 10)) + 2 : 0;
  const [showUndo, setShowUndo] = useState(false);
  const { undoRemoveFromCart } = useCart();

  const handleRemove = (itemId: string) => {
    removeFromCart(itemId);
    setShowUndo(true);
    setTimeout(() => setShowUndo(false), 5000);
  };

  if (cart.length === 0) {
    return (
      <div className="main-content flex-grow flex flex-col items-center justify-center max-w-4xl mx-auto w-full animate-fade-in text-center" style={{ minHeight: '60vh' }}>
        <ShoppingBag size={80} style={{ color: 'var(--text-muted)', opacity: 0.3, marginBottom: '1.5rem' }} />
        <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '1rem' }}>Your cart is empty</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Looks like you haven't added anything to your cart yet.</p>
        <button className="btn-primary" onClick={() => navigate('/menu')} style={{ padding: '1rem 2.5rem' }}>
          Browse Menu
        </button>

        {/* Undo Toast for empty cart transition */}
        {showUndo && (
          <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', background: 'var(--secondary)', color: 'white', padding: '1rem 1.5rem', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)', display: 'flex', alignItems: 'center', gap: '1.5rem', zIndex: 2000, animation: 'fadeIn 0.3s ease' }}>
            <span>Item removed from cart</span>
            <button 
              onClick={() => { undoRemoveFromCart(); setShowUndo(false); }}
              style={{ background: 'var(--primary)', color: 'white', border: 'none', padding: '0.4rem 1rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem' }}
            >
              UNDO
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="main-content cart-layout animate-fade-in" style={{ padding: '2rem 1rem' }}>
      <div className="cart-items container glass-panel" style={{ padding: '0' }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--surface-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <ShoppingBag size={24} style={{ color: 'var(--primary)' }} />
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0 }}>Review Order</h2>
          </div>
          <button 
            onClick={toggleAll}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'transparent', border: 'none', cursor: 'pointer', color: allSelected ? 'var(--primary)' : 'var(--text-muted)', fontWeight: 700 }}
          >
            {allSelected ? <CheckSquare size={20} /> : <Square size={20} />} 
            Select All
          </button>
        </div>
        
        <div style={{ padding: '1.5rem' }}>
          {cart.map(item => (
            <div key={item.id} className="cart-item" style={{ opacity: deselectedIds.has(item.id) ? 0.6 : 1, transition: 'all 0.2s' }}>
              <button 
                onClick={() => toggleSelection(item.id)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '0.2rem', color: deselectedIds.has(item.id) ? 'var(--text-muted)' : 'var(--primary)' }}
                title={deselectedIds.has(item.id) ? "Select item" : "Deselect item"}
              >
                {deselectedIds.has(item.id) ? <Square size={22} /> : <CheckSquare size={22} />}
              </button>
              
              <img src={item.image_url} alt={item.name} className="cart-item-img" />
              <div className="cart-item-details">
                <h4>{item.name}</h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  <span>₹{item.price}</span>
                  <span>•</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Clock size={14} /> {item.preparation_time || 10}m</span>
                </div>
              </div>
              
              <div className="qty-controls">
                <button className="qty-btn" onClick={() => {
                  if (item.quantity === 1) handleRemove(item.id);
                  else updateQuantity(item.id, item.quantity - 1);
                }}><Minus size={16} /></button>
                <span>{item.quantity}</span>
                <button className="qty-btn" onClick={() => updateQuantity(item.id, item.quantity + 1)}><Plus size={16} /></button>
              </div>
              
              <div style={{ fontWeight: 800, width: '60px', textAlign: 'right', fontSize: '1.1rem' }}>
                ₹{item.price * item.quantity}
              </div>
              
              <button 
                onClick={() => handleRemove(item.id)} 
                style={{ background: '#ffebee', color: 'var(--danger)', border: 'none', padding: '0.5rem', borderRadius: '50%', cursor: 'pointer', marginLeft: '0.5rem' }}
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Undo Toast */}
      {showUndo && (
        <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', background: 'var(--secondary)', color: 'white', padding: '1rem 1.5rem', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)', display: 'flex', alignItems: 'center', gap: '1.5rem', zIndex: 2000, animation: 'fadeIn 0.3s ease' }}>
          <span>Item removed from cart</span>
          <button 
            onClick={() => { undoRemoveFromCart(); setShowUndo(false); }}
            style={{ background: 'var(--primary)', color: 'white', border: 'none', padding: '0.4rem 1rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem' }}
          >
            UNDO
          </button>
        </div>
      )}

      <div>
        <div className="checkout-card" style={{ top: '100px' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid var(--surface-border)' }}>Bill Details</h3>
          
          <div className="summary-row">
            <span>Item Total</span>
            <span style={{ fontWeight: 600 }}>₹{activeTotal.toFixed(2)}</span>
          </div>
          
          <div className="summary-row">
            <span>Taxes & Charges (5%)</span>
            <span style={{ fontWeight: 600 }}>₹{(activeTotal * 0.05).toFixed(2)}</span>
          </div>
          
          <div className="summary-row" style={{ marginTop: '1rem' }}>
            <span style={{ color: 'var(--text-main)' }}>Estimated Waiting Time</span>
            <span style={{ fontWeight: 800, color: 'var(--warning)', background: '#fffbeb', padding: '2px 8px', borderRadius: '8px' }}>~{maxPrepTime} mins</span>
          </div>
          
          <div className="summary-total">
            <span>Amount to Pay</span>
            <span style={{ color: 'var(--primary)', fontSize: '1.5rem' }}>₹{(activeTotal * 1.05).toFixed(2)}</span>
          </div>

          <button 
            className="btn-primary" 
            onClick={() => navigate('/payment', { state: { selectedItems } })} 
            disabled={selectedItems.length === 0}
            style={{ width: '100%', marginTop: '2.5rem', display: 'flex', gap: '0.5rem', padding: '1.2rem', justifyContent: 'center', fontSize: '1.1rem', opacity: selectedItems.length === 0 ? 0.5 : 1 }}
          >
            {selectedItems.length === 0 ? 'PLEASE SELECT ITEMS' : 'PROCEED TO PAYMENT'} <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};
