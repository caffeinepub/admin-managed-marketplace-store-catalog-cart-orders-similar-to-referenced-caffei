import { type ReactNode } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useIsCallerAdmin } from '../../hooks/queries/useCurrentUser';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';

interface AdminGuardProps {
  children: ReactNode;
}

export default function AdminGuard({ children }: AdminGuardProps) {
  const { identity } = useInternetIdentity();
  const { data: isAdmin, isLoading } = useIsCallerAdmin();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !isAdmin) {
      navigate({ to: '/access-denied' });
    }
  }, [isAdmin, isLoading, navigate]);

  if (!identity || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return <>{children}</>;
}
