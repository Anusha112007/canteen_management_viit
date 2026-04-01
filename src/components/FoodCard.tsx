import React from 'react';
import { MenuItem } from '../types';
import { useCart } from '../contexts/CartContext';
import { Star } from 'lucide-react';

interface FoodCardProps {
  item: MenuItem;
  viewMode?: 'list' | 'grid';
}

export const FoodCard: React.FC<FoodCardProps> = ({ item, viewMode = 'list' }) => {
  const { addToCart } = useCart();

  return (
    <div className={`food-card ${viewMode === 'list' ? 'list-mode' : 'grid-mode'} ${!item.is_available ? 'unavailable' : ''}`}>
      
      {/* Left/Bottom Side: Details */}
      <div className="food-details-left" style={{ display: 'flex', flexDirection: 'column' }}>
        {/* Diet Icon */}
        <div className="food-header">
          <div className="diet-icon-box" style={{ color: item.is_veg ? 'var(--success)' : 'var(--danger)' }}>
            <div className="diet-icon-dot"></div>
          </div>
          <h3 className="food-name">{item.name}</h3>
        </div>

        <div className="food-price">₹{item.price}</div>
        
        <p className="food-desc">{item.description}</p>
        
        <div className="food-rating-row" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.5rem' }}>
          <span className="rating-badge" style={{ background: item.rating ? 'var(--success)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.2rem', padding: '0.2rem 0.5rem', borderRadius: '4px', color: 'white', fontWeight: 700, fontSize: '0.8rem' }}>
            {item.rating ? item.rating.toFixed(1) : '0.0'} <Star size={12} fill="white" />
          </span>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>({item.rating_count || 0})</span>
          <span style={{ color: 'var(--surface-border)', margin: '0 2px' }}>•</span>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {item.preparation_time || 10} MINS
          </span>
        </div>
      </div>

      {/* Right Side: Image and Add Button */}
      <div className="food-image-wrapper">
        <img src={item.image_url} alt={item.name} className="food-image" />
        <button 
          className={`food-add-btn ${!item.is_available ? 'disabled' : ''}`}
          onClick={() => item.is_available && addToCart(item)}
          disabled={!item.is_available}
        >
          {item.is_available ? 'ADD' : 'SOLD OUT'}
        </button>
      </div>

    </div>
  );
};
