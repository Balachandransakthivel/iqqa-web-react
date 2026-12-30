import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Banknote,
  Check,
  MapPin,
  ShieldCheck,
  Smartphone,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatFullAddress } from '../utils/formatters';
import { getRazorpayKey, loadRazorpayScript } from '../utils/razorpay';
import { RazorpayDemoModal } from '../components/RazorpayDemoModal';

const PAYMENT_OPTIONS = [
  {
    id: 'razorpay',
    label: 'UPI / Online Pay (Razorpay)',
    sub: 'Pay instantly via GPay, PhonePe, Paytm, Cards or Netbanking',
    icon: Smartphone,
    status: 'PAID' as const,
  },
  {
    id: 'cod',
    label: 'Cash on Delivery',
    sub: 'Pay by cash or UPI when your order arrives',
    icon: Banknote,
    status: 'COD' as const,
  },
];

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    user,
    cart,
    subtotal,
    productDiscount,
    couponDiscount,
    deliveryFee,
    finalTotal,
    selectedAddress,
    setAddressModalOpen,
    openAuthModal,
    placeOrder,
    showToast,
  } = useApp();

  const [paymentId, setPaymentId] = useState<'razorpay' | 'cod'>('razorpay');
  const [placing, setPlacing] = useState(false);
  const [rzpDemoOpen, setRzpDemoOpen] = useState(false);
  const razorpayKey = getRazorpayKey();

  if (cart.length === 0) {
    return (
      <div className="container" style={{ paddingTop: 40 }}>
        <div className="empty-state card">
          <h2>Your cart is empty</h2>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/')}>
            Browse Products
          </button>
        </div>
      </div>
    );
  }

  const completeOrder = (methodLabel: string, status: 'PAID' | 'COD', txnId?: string) => {
    if (!selectedAddress) return;
    const order = placeOrder({
      address: selectedAddress,
      paymentMethod: methodLabel,
      paymentStatus: status,
      paymentId: txnId,
    });
    setPlacing(false);
    setRzpDemoOpen(false);
    navigate(`/order-success/${order.id}`, { replace: true });
  };

  const handleRazorpayCheckout = async () => {
    if (!razorpayKey) {
      setPlacing(false);
      setRzpDemoOpen(true);
      return;
    }

    const loaded = await loadRazorpayScript();
    if (!loaded || !window.Razorpay) {
      setPlacing(false);
      showToast('Could not load Razorpay. Opening test mode instead.');
      setRzpDemoOpen(true);
      return;
    }

    const rzp = new window.Razorpay({
      key: razorpayKey,
      amount: Math.round(finalTotal * 100),
      currency: 'INR',
      name: 'IQQA Smart Market',
      description: `Order of ${cart.length} item${cart.length === 1 ? '' : 's'}`,
      image: '/assets/images/iqqa_logo_2.png',
      prefill: {
        name: selectedAddress?.fullName || user.name,
        email: user.email,
        contact: (selectedAddress?.phone || user.phone).replace(/\s+/g, ''),
      },
      method: {
        upi: true,
        card: true,
        netbanking: true,
        wallet: true,
      },
      theme: {
        color: '#0a0a0a',
      },
      handler: (response) => {
        completeOrder('UPI / Online Pay (Razorpay)', 'PAID', response.razorpay_payment_id);
      },
      modal: {
        ondismiss: () => {
          setPlacing(false);
          showToast('Payment cancelled');
        },
      },
    });
    rzp.open();
  };

  const handlePlaceOrder = () => {
    if (!selectedAddress) {
      setAddressModalOpen(true);
      return;
    }
    setPlacing(true);

    if (paymentId === 'razorpay') {
      void handleRazorpayCheckout();
      return;
    }

    window.setTimeout(() => {
      completeOrder('Cash on Delivery', 'COD');
    }, 450);
  };

  return (
    <div className="page-muted" style={{ paddingTop: 20, paddingBottom: 40 }}>
      <div className="container">
        <div className="page-back-row">
          <button
            type="button"
            className="icon-circle-btn"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={18} />
          </button>
          <h1 className="page-title">Checkout</h1>
        </div>

        <div className="two-col-layout">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Optional Login / Register banner for guests */}
            {user.isGuest && (
              <div
                className="card card-padded"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 12,
                  background: '#0a0a0a',
                  color: '#fff',
                  borderColor: '#0a0a0a',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <UserCheck size={19} />
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 700 }}>
                      Have an IQQA account?
                    </div>
                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.72)' }}>
                      Login or register to save orders and speed up checkout.
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ background: '#fff', color: '#0a0a0a' }}
                    onClick={() => openAuthModal('login')}
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{
                      background: 'transparent',
                      color: '#fff',
                      borderColor: 'rgba(255,255,255,0.4)',
                    }}
                    onClick={() => openAuthModal('register')}
                  >
                    Register
                  </button>
                </div>
              </div>
            )}

            {/* Address */}
            <div className="card card-padded">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 800 }}>
                  <MapPin size={18} color="var(--blinkit-green)" /> Delivery Address
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setAddressModalOpen(true)}
                >
                  Change
                </button>
              </div>
              {selectedAddress ? (
                <div style={{ fontSize: 13.5, lineHeight: 1.5 }}>
                  <strong>{selectedAddress.label}</strong> • {selectedAddress.fullName} ({selectedAddress.phone})
                  <div style={{ color: 'var(--secondary-text)' }}>
                    {formatFullAddress(selectedAddress)}
                  </div>
                </div>
              ) : (
                <div style={{ fontSize: 13.5, color: 'var(--accent-red)' }}>
                  Please select a delivery address to place your order.
                </div>
              )}
            </div>

            {/* Payment Method */}
            <div className="card card-padded">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  marginBottom: 12,
                }}
              >
                <div style={{ fontSize: 15, fontWeight: 800 }}>Payment Method</div>
                <span className="status-pill status-gray" style={{ fontSize: 11 }}>
                  <ShieldCheck size={12} /> Razorpay Secured
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {PAYMENT_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = paymentId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentId(opt.id as 'razorpay' | 'cod')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: 14,
                        borderRadius: 12,
                        border: active
                          ? '2px solid #0a0a0a'
                          : '1px solid var(--card-border)',
                        background: active ? 'var(--secondary-bg)' : 'var(--white)',
                        textAlign: 'left',
                        cursor: 'pointer',
                      }}
                    >
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 10,
                          background: active ? '#0a0a0a' : 'var(--secondary-bg)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Icon size={20} color={active ? '#ffffff' : '#111111'} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          {opt.label}
                          {opt.id === 'razorpay' && !razorpayKey && (
                            <span
                              style={{
                                fontSize: 10,
                                fontWeight: 700,
                                padding: '2px 6px',
                                borderRadius: 4,
                                background: '#e4e4e7',
                                color: '#111',
                              }}
                            >
                              TEST MODE
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--secondary-text)', marginTop: 2 }}>
                          {opt.sub}
                        </div>
                      </div>
                      {active && <Check size={18} color="#0a0a0a" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="card card-padded">
            <div style={{ fontSize: 15, fontWeight: 800, marginBottom: 12 }}>
              Order Summary ({cart.length} item{cart.length === 1 ? '' : 's'})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 240, overflowY: 'auto', marginBottom: 12 }}>
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, gap: 10 }}
                >
                  <span style={{ color: 'var(--secondary-text)' }}>
                    {item.name} ({item.variantLabel}) × {item.quantity}
                  </span>
                  <strong style={{ whiteSpace: 'nowrap' }}>
                    {formatCurrency(item.price * item.quantity)}
                  </strong>
                </div>
              ))}
            </div>

            <hr className="divider" style={{ marginBlock: 10 }} />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 7, fontSize: 13.5 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--secondary-text)' }}>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              {productDiscount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--blinkit-green)' }}>
                  <span>You saved</span>
                  <span>− {formatCurrency(productDiscount)}</span>
                </div>
              )}
              {couponDiscount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--blinkit-green)' }}>
                  <span>Coupon discount</span>
                  <span>− {formatCurrency(couponDiscount)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--secondary-text)' }}>Delivery fee</span>
                <span style={{ color: deliveryFee === 0 ? 'var(--blinkit-green)' : undefined }}>
                  {deliveryFee === 0 ? 'FREE' : formatCurrency(deliveryFee)}
                </span>
              </div>
              <hr className="divider" style={{ marginBlock: 6 }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 17, fontWeight: 800 }}>
                <span>Total Payable</span>
                <span>{formatCurrency(finalTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-full"
              style={{ marginTop: 16, minHeight: 50, fontSize: 15 }}
              disabled={placing}
              onClick={handlePlaceOrder}
            >
              {placing
                ? paymentId === 'razorpay'
                  ? 'Opening Razorpay...'
                  : 'Placing order...'
                : paymentId === 'razorpay'
                  ? `Pay ${formatCurrency(finalTotal)} via Razorpay`
                  : `Place Order (COD) • ${formatCurrency(finalTotal)}`}
            </button>
          </div>
        </div>
      </div>

      <RazorpayDemoModal
        open={rzpDemoOpen}
        amount={finalTotal}
        customerName={selectedAddress?.fullName || user.name}
        customerEmail={user.email}
        customerPhone={selectedAddress?.phone || user.phone}
        onSuccess={(txnId, methodLabel) => completeOrder(methodLabel, 'PAID', txnId)}
        onClose={() => {
          setRzpDemoOpen(false);
          setPlacing(false);
        }}
      />
    </div>
  );
};
