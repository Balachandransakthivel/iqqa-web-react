import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthFormCard, AuthTab } from '../components/AuthModal';
import { useApp } from '../context/AppContext';

interface AuthPageProps {
  initialTab?: AuthTab;
}

export const AuthPage: React.FC<AuthPageProps> = ({ initialTab = 'login' }) => {
  const navigate = useNavigate();
  const { cart } = useApp();

  return (
    <div className="page-muted" style={{ paddingTop: 24, paddingBottom: 48 }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'center' }}>
        <AuthFormCard
          standalone
          initialTab={initialTab}
          onSuccess={() =>
            navigate(cart.length > 0 ? '/cart' : '/', { replace: true })
          }
        />
      </div>
    </div>
  );
};
