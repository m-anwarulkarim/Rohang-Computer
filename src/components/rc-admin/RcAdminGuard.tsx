import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useRcAuth } from "./RcAuthContext";
import { Loader2 } from "lucide-react";

export default function RcAdminGuard({ children }: { children: ReactNode }) {
  const { user, isAdmin, loading } = useRcAuth();
  const loc = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/rc-admin/login" state={{ from: loc.pathname }} replace />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 p-6 text-center">
        <h1 className="text-xl font-semibold">Access denied</h1>
        <p className="text-sm text-muted-foreground max-w-md">
          Your account does not have admin access for Rohang Computer. Ask the owner to assign you a role.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
