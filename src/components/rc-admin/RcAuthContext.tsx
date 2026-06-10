import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

type Ctx = {
  user: User | null;
  session: Session | null;
  isAdmin: boolean;
  isOwner: boolean;
  loading: boolean;
  signOut: () => Promise<void>;
};

const RcAuthContext = createContext<Ctx | undefined>(undefined);

export function RcAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadRoles = async (uid: string | null) => {
    if (!uid) {
      setIsAdmin(false);
      setIsOwner(false);
      return;
    }
    const { data } = await supabase
      .from("rc_user_roles" as any)
      .select("role")
      .eq("user_id", uid);
    const roles = (data as any[] | null)?.map((r) => r.role) ?? [];
    setIsOwner(roles.includes("owner"));
    setIsAdmin(roles.includes("admin") || roles.includes("owner"));
  };

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      setUser(s?.user ?? null);
      setTimeout(() => loadRoles(s?.user?.id ?? null), 0);
    });

    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setUser(s?.user ?? null);
      loadRoles(s?.user?.id ?? null).finally(() => setLoading(false));
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <RcAuthContext.Provider value={{ user, session, isAdmin, isOwner, loading, signOut }}>
      {children}
    </RcAuthContext.Provider>
  );
}

export function useRcAuth() {
  const ctx = useContext(RcAuthContext);
  if (!ctx) throw new Error("useRcAuth must be used inside RcAuthProvider");
  return ctx;
}
