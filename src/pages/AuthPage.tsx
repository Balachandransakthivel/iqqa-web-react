import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthFormCard, AuthTab } from '../components/AuthModal';

interface AuthPageProps {
  initialTab?: AuthTab;
}

export const AuthPage: React.FC<AuthPageProps> = ({ initialTab = 'login' }) => {
  const navigate = useNavigate();

  return (
    <div className="page-muted" style={{ paddingTop: 32, paddingBottom: 48 }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'center' }}>
        <AuthFormCard
          standalone
          initialTab={initialTab}
          onSuccess={() => navigate('/profile', { replace: true })}
        />
      </div>
    </div>
  );
};
