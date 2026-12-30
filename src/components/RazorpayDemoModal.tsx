import React, { useState } from 'react';
import { CreditCard, ShieldCheck, Smartphone, X } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

interface RazorpayDemoModalProps {
  open: boolean;
  amount: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  onSuccess: (paymentId: string, methodLabel: string) => void;
  onClose: () => void;
}

type RzpTab = 'upi' | 'card';

export const RazorpayDemoModal: React.FC<RazorpayDemoModalProps> = ({
  open,
  amount,
  customerName,
  customerEmail,
  customerPhone,
  onSuccess,
  onClose,
}) => {
  const [tab, setTab] = useState<RzpTab>('upi');
  const [upiApp, setUpiApp] = useState('Google Pay');
  const [upiId, setUpiId] = useState('');
  const [cardLast4, setCardLast4] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  if (!open) return null;

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (tab === 'upi' && upiId.trim() && !upiId.includes('@')) {
      setError('Enter a valid UPI ID (example: name@okaxis) or pick a UPI app.');
      return;
    }

    if (tab === 'card' && cardLast4.replace(/\D/g, '').length < 4) {
      setError('Enter at least the last 4 digits to simulate card payment.');
      return;
    }

    setProcessing(true);
    window.setTimeout(() => {
      const paymentId = `pay_demo_${Date.now().toString(36).toUpperCase()}`;
      const label =
        tab === 'upi'
          ? `UPI via Razorpay (${upiId.trim() ? upiId.trim() : upiApp})`
          : `Card via Razorpay (•••• ${cardLast4.replace(/\D/g, '').slice(-4)})`;
      setProcessing(false);
      onSuccess(paymentId, label);
    }, 900);
  };

  return (
    <div className="modal-backdrop" onClick={() => !processing && onClose()}>
      <div
        className="modal-sheet rzp-sheet"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Razorpay Checkout"
      >
        <div className="rzp-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img
              src="/assets/images/iqqa_logo_2.png"
              alt="IQQA"
              className="rzp-logo"
            />
            <div>
              <div style={{ fontSize: 14, fontWeight: 800, color: '#fff' }}>
                IQQA Smart Market
              </div>
              <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.72)' }}>
                Razorpay Checkout • Test Mode
              </div>
            </div>
          </div>
          <button
            type="button"
            className="rzp-close-btn"
            onClick={onClose}
            disabled={processing}
            aria-label="Close payment window"
          >
            <X size={18} />
          </button>
        </div>

        <div className="rzp-amount-bar">
          <span style={{ fontSize: 12.5, color: 'var(--secondary-text)' }}>
            Total Payable
          </span>
          <strong style={{ fontSize: 20, fontWeight: 800, color: '#0a0a0a' }}>
            {formatCurrency(amount)}
          </strong>
        </div>

        <div className="rzp-body">
          <div className="rzp-demo-note">
            Demo mode — add <code>VITE_RAZORPAY_KEY_ID</code> in <code>.env</code> to launch live Razorpay Checkout.
          </div>

          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'upi'}
              className={`auth-tab ${tab === 'upi' ? 'active' : ''}`}
              onClick={() => {
                setTab('upi');
                setError(null);
              }}
            >
              <Smartphone size={15} /> UPI
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'card'}
              className={`auth-tab ${tab === 'card' ? 'active' : ''}`}
              onClick={() => {
                setTab('card');
                setError(null);
              }}
            >
              <CreditCard size={15} /> Card
            </button>
          </div>

          <form onSubmit={handlePay} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {tab === 'upi' ? (
              <>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--secondary-text)' }}>
                  Pay using UPI App
                </div>
                <div className="chips-row">
                  {['Google Pay', 'PhonePe', 'Paytm', 'BHIM UPI'].map((app) => (
                    <button
                      key={app}
                      type="button"
                      className={`chip ${upiApp === app && !upiId.trim() ? 'active' : ''}`}
                      onClick={() => {
                        setUpiApp(app);
                        setUpiId('');
                        setError(null);
                      }}
                    >
                      {app}
                    </button>
                  ))}
                </div>
                <div className="form-group" style={{ marginTop: 4 }}>
                  <label className="form-label">Or enter UPI ID</label>
                  <input
                    className="form-input"
                    placeholder="example@okaxis / mobile@ybl"
                    value={upiId}
                    onChange={(e) => {
                      setUpiId(e.target.value);
                      setError(null);
                    }}
                  />
                </div>
              </>
            ) : (
              <div className="form-group">
                <label className="form-label">Test Card Last 4 Digits</label>
                <input
                  className="form-input"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="4242"
                  value={cardLast4}
                  onChange={(e) => {
                    setCardLast4(e.target.value.replace(/\D/g, '').slice(0, 4));
                    setError(null);
                  }}
                />
                <span style={{ fontSize: 11.5, color: 'var(--muted-text)' }}>
                  No real card number needed in demo mode.
                </span>
              </div>
            )}

            <div className="rzp-customer-meta">
              <span>{customerName}</span>
              <span>•</span>
              <span>{customerPhone || customerEmail}</span>
            </div>

            {error && <div className="form-error">{error}</div>}

            <button
              type="submit"
              className="btn btn-primary btn-full"
              style={{ minHeight: 48, fontSize: 14.5 }}
              disabled={processing}
            >
              {processing ? 'Verifying payment...' : `Pay ${formatCurrency(amount)} with Razorpay`}
            </button>

            <div className="rzp-secure-row">
              <ShieldCheck size={14} /> Secured by Razorpay • 100% safe UPI &amp; card payments
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
