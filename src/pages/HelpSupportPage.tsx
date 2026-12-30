import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Headphones } from 'lucide-react';

export const HelpSupportPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="page-muted" style={{ paddingTop: 20, paddingBottom: 40 }}>
      <div className="container">
        <div className="page-back-row">
          <button type="button" className="icon-circle-btn" onClick={() => navigate(-1)}>
            <ArrowLeft size={18} />
          </button>
          <h1 className="page-title">Help & Support</h1>
        </div>

        <div className="card card-padded" style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 16 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: 'var(--blinkit-green-bg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--blinkit-green)',
            }}
          >
            <Headphones size={24} />
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800 }}>IQQA Customer Care</div>
            <div style={{ fontSize: 13, color: 'var(--secondary-text)' }}>
              Need help with an order, refund, or delivery? Our support team is here to assist.
            </div>
          </div>
        </div>

        <div className="card card-padded" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[
            {
              q: 'How fast is delivery?',
              a: 'Orders are packed immediately from nearby IQQA stores and typically arrive in ~10 minutes.',
            },
            {
              q: 'How do I unlock free delivery?',
              a: 'Add items worth ₹199 or more to your cart to get free delivery automatically.',
            },
            {
              q: 'Which coupon codes are available?',
              a: 'Try WELCOME20 (20% off above ₹199), FRESH50 (₹50 off above ₹349), or IQQA10 (10% off above ₹99).',
            },
          ].map((faq) => (
            <div key={faq.q}>
              <div style={{ fontSize: 14, fontWeight: 700 }}>{faq.q}</div>
              <div style={{ fontSize: 13, color: 'var(--secondary-text)', marginTop: 3 }}>
                {faq.a}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
