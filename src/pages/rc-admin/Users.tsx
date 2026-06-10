import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useRcAuth } from "@/components/rc-admin/RcAuthContext";
import { Shield, ShieldOff, Crown } from "lucide-react";

type Profile = { id: string; display_name: string | null };
type Role = { user_id: string; role: string };

export default function RcAdminUsers() {
  const { isOwner, user: me } = useRcAuth();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const [p, r] = await Promise.all([
      (supabase as any).from("profiles").select("id, display_name"),
      (supabase as any).from("rc_user_roles").select("user_id, role"),
    ]);
    if (p.error) toast.error(p.error.message);
    if (r.error) toast.error(r.error.message);
    setProfiles((p.data as Profile[]) ?? []);
    setRoles((r.data as Role[]) ?? []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const rolesFor = (uid: string) => roles.filter((r) => r.user_id === uid).map((r) => r.role);

  const grant = async (uid: string, role: "admin" | "owner") => {
    const { error } = await (supabase as any).from("rc_user_roles").insert({ user_id: uid, role });
    if (error) return toast.error(error.message);
    toast.success(`Granted ${role}`);
    load();
  };
  const revoke = async (uid: string, role: string) => {
    if (!confirm(`Revoke ${role}?`)) return;
    const { error } = await (supabase as any).from("rc_user_roles").delete().eq("user_id", uid).eq("role", role);
    if (error) return toast.error(error.message);
    toast.success(`Revoked ${role}`);
    load();
  };

  if (!isOwner) {
    return <Card><CardContent className="py-8 text-sm text-muted-foreground text-center">Only the owner can manage users.</CardContent></Card>;
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-semibold">Users & Roles</h2>
        <p className="text-sm text-muted-foreground">{profiles.length} users registered.</p>
      </div>
      {loading ? <div className="text-sm text-muted-foreground">Loading…</div> :
       <div className="grid gap-3">
         {profiles.map((p) => {
           const r = rolesFor(p.id);
           const isMe = p.id === me?.id;
           return (
             <Card key={p.id}>
               <CardHeader className="pb-2 flex-row items-center justify-between gap-2 space-y-0">
                 <CardTitle className="text-base truncate">
                   {p.display_name || p.id.slice(0, 8)} {isMe && <span className="text-xs text-muted-foreground">(you)</span>}
                 </CardTitle>
                 <div className="flex gap-1">
                   {r.includes("owner") && <Badge className="bg-amber-500/20 text-amber-700"><Crown className="h-3 w-3" /> owner</Badge>}
                   {r.includes("admin") && <Badge variant="secondary">admin</Badge>}
                   {r.length === 0 && <Badge variant="outline">user</Badge>}
                 </div>
               </CardHeader>
               <CardContent className="flex flex-wrap gap-2">
                 {!r.includes("admin") ? (
                   <Button size="sm" variant="outline" onClick={() => grant(p.id, "admin")}><Shield className="h-3.5 w-3.5" /> Grant admin</Button>
                 ) : (
                   <Button size="sm" variant="ghost" className="text-destructive" disabled={isMe} onClick={() => revoke(p.id, "admin")}><ShieldOff className="h-3.5 w-3.5" /> Revoke admin</Button>
                 )}
                 {!r.includes("owner") ? (
                   <Button size="sm" variant="outline" onClick={() => grant(p.id, "owner")}><Crown className="h-3.5 w-3.5" /> Grant owner</Button>
                 ) : (
                   <Button size="sm" variant="ghost" className="text-destructive" disabled={isMe} onClick={() => revoke(p.id, "owner")}><ShieldOff className="h-3.5 w-3.5" /> Revoke owner</Button>
                 )}
               </CardContent>
             </Card>
           );
         })}
       </div>}
    </div>
  );
}
