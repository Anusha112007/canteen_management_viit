import React, { useState, useEffect } from 'react';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { DB } from '../../services/db';
import { Banknote, CreditCard, ChevronLeft, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { CartItem } from '../../types';

export const Payment: React.FC = () => {
  const { cart, removeItems } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'cash'>('upi');
  const [isProcessing, setIsProcessing] = useState(false);

  const checkoutItems: CartItem[] = location.state?.selectedItems || cart;

  const total = checkoutItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const gst = total * 0.05;
  const grandTotal = total + gst;

  useEffect(() => {
    // Prevent access if cart or checkout slice is empty
    if (checkoutItems.length === 0) {
      navigate('/cart');
    }
  }, [checkoutItems, navigate]);

  // const handlePayment = () => {
  //   if (total === 0) return;
    
  //   setIsProcessing(true);
  //   setTimeout(() => {
  //     if (user) {
  //       DB.createOrder({
  //         user_id: user.id,
  //         items: checkoutItems,
  //         total_amount: Number(grandTotal.toFixed(2)),
  //         payment_method: paymentMethod
  //       });
  //       removeItems(checkoutItems.map(item => item.id));
  //       navigate('/orders');
  //     }
  //   }, 1500);
  // };
  const handlePayment = async () => {
    console.log("Selected method:",paymentMethod);
  if (total === 0) return;

  // ✅ If CASH → keep your old logic
  if (paymentMethod !== 'upi') {
    setIsProcessing(true);

      setTimeout(async () => {
        if (user) {
          await DB.createOrder({
            user_id: user.id,
            items: checkoutItems,
            total_amount: Number(grandTotal.toFixed(2)),
            payment_method: paymentMethod
          });

        removeItems(checkoutItems.map(item => item.id));
        navigate('/orders');
      }
    }, 1500);

    return;
  }

  // ✅ If UPI → Razorpay
  setIsProcessing(true);

  try {
    console.log("Calling backend for order creation...");

    const res = await fetch("http://localhost:5000/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: grandTotal }) // Send actual amount
    });

    console.log("Backend response status:", res.status);
    
    if (!res.ok) {
        const errData = await res.json().catch(() => ({ error: "Unknown server error" }));
        throw new Error(errData.error || `Server returned ${res.status}`);
    }

    const order = await res.json();
    console.log("Order received from backend:", order);

    // ✅ HANDLE DEMO MODE (If keys are placeholders)
    if (order.id.startsWith("mock_order") || order.notes?.mode === 'demo') {
        console.log("[PAYMENT] Processing Demo Payment...");
        setTimeout(async () => {
          if (user) {
            await DB.createOrder({
              user_id: user.id,
              items: checkoutItems,
              total_amount: Number(grandTotal.toFixed(2)),
              payment_method: "upi"
            });
            removeItems(checkoutItems.map(item => item.id));
            navigate('/orders');
          }
        }, 1500);
        return;
    }

    if (!(window as any).Razorpay) {
      alert("Razorpay SDK failed to load. Please check your internet connection.");
      setIsProcessing(false);
      return;
    }

    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_SX6kVuAab1CT5R", 
      amount: order.amount,
      currency: "INR",
      name: "Smart Canteen",
      description: "Food Order Payment",
      order_id: order.id,
      theme: { color: "#3b82f6" },
      handler: async function (response: any) {
        console.log("Payment success:", response);

        if (user) {
          await DB.createOrder({
            user_id: user.id,
            items: checkoutItems,
            total_amount: Number(grandTotal.toFixed(2)),
            payment_method: "upi"
          });

          removeItems(checkoutItems.map(item => item.id));
          navigate('/orders');
        }
      },
      modal: {
        ondismiss: function() {
          console.log("Payment cancelled by user");
          setIsProcessing(false);
        }
      }
    };

    console.log("Opening Razorpay popup...");
    const rzp = new (window as any).Razorpay(options);
    
    rzp.on('payment.failed', function (response: any){
        alert("Payment failed: " + response.error.description);
        setIsProcessing(false);
    });

    rzp.open();

  } catch (err: any) {
    console.error("Payment Execution Error:", err);
    alert(`Could not start payment: ${err.message}. Ensure the backend server is running on port 5000.`);
    setIsProcessing(false);
  }
};

  if (checkoutItems.length === 0) return null;

  return (
    <div className="main-content flex-grow flex flex-col max-w-2xl mx-auto w-full animate-fade-in" style={{ padding: '2rem 1rem' }}>
      
      <button 
        onClick={() => navigate('/cart')} 
        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'none', border: 'none', color: 'var(--text-main)', fontWeight: 700, cursor: 'pointer', padding: '0 0 1.5rem 0', fontSize: '1rem' }}
      >
        <ChevronLeft size={20} /> Back to Cart
      </button>

      <div className="checkout-card" style={{ top: 'auto' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>Select Payment Method</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Choose how you'd like to pay for your order.</p>
        
        <div style={{ background: 'var(--bg-main)', padding: '1.5rem', borderRadius: 'var(--radius-md)', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 800, fontSize: '1.25rem' }}>
            <span>Amount to Pay</span>
            <span style={{ color: 'var(--primary)' }}>₹{grandTotal.toFixed(2)}</span>
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Includes ₹{gst.toFixed(2)} Taxes
          </div>
        </div>

        <div className="payment-methods">
          <button 
            className={`payment-btn ${paymentMethod === 'upi' ? 'active' : ''}`}
            onClick={() => {
              console.log("UPI clicked");
              setPaymentMethod('upi');
            }}
          >
            <CreditCard size={20} /> UPI / Online Payment
            <div className="radio-circle"></div>
          </button>
          
          <button 
            className={`payment-btn ${paymentMethod === 'cash' ? 'active' : ''}`}
            onClick={() => {
              console.log("Cash clicked");
              setPaymentMethod('cash');
            }}
          >
            <Banknote size={20} /> Cash at Canteen
            <div className="radio-circle"></div>
          </button>
        </div>

        <button 
          className="btn-primary" 
          onClick={handlePayment} 
          disabled={isProcessing}
          style={{ width: '100%', marginTop: '2rem', display: 'flex', gap: '0.5rem', padding: '1.2rem' }}
        >
          {isProcessing ? (
            'Processing Securely...'
          ) : (
            <>
              {paymentMethod === 'upi' ? <ShieldCheck size={20} /> : <CheckCircle2 size={20} />} 
              {paymentMethod === 'upi' ? 'Proceed to pay via UPI' : 'Confirm Cash Order'}
            </>
          )}
        </button>
      </div>
    </div>
  );
};
