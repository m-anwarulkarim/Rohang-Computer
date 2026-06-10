import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingBag,
  MessageSquare,
  Wrench,
  Image as ImageIcon,
  Star,
  FileText,
  Settings,
  Users,
  LogOut,
  ExternalLink,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useRcAuth } from "./RcAuthContext";

const items = [
  { title: "Dashboard", url: "/rc-admin", icon: LayoutDashboard, end: true },
  { title: "Orders", url: "/rc-admin/orders", icon: ShoppingBag },
  { title: "Messages", url: "/rc-admin/quotations", icon: MessageSquare },
  { title: "Services", url: "/rc-admin/services", icon: Wrench },
  { title: "Gallery", url: "/rc-admin/gallery", icon: ImageIcon },
  { title: "Reviews", url: "/rc-admin/reviews", icon: Star },
  { title: "Pages", url: "/rc-admin/pages", icon: FileText },
  { title: "Settings", url: "/rc-admin/settings", icon: Settings },
  { title: "Users", url: "/rc-admin/users", icon: Users, ownerOnly: true },
];

export default function RcAdminSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { pathname } = useLocation();
  const { isOwner, signOut, user } = useRcAuth();

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Rohang Admin</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items
                .filter((i) => !i.ownerOnly || isOwner)
                .map((item) => {
                  const active = item.end ? pathname === item.url : pathname.startsWith(item.url);
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild isActive={active}>
                        <NavLink to={item.url} end={item.end} className="flex items-center gap-2">
                          <item.icon className="h-4 w-4" />
                          {!collapsed && <span>{item.title}</span>}
                        </NavLink>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <NavLink to="/" className="flex items-center gap-2">
                    <ExternalLink className="h-4 w-4" />
                    {!collapsed && <span>View site</span>}
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={signOut}>
                  <LogOut className="h-4 w-4" />
                  {!collapsed && <span>Logout</span>}
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
            {!collapsed && user && (
              <div className="px-3 pt-2 text-xs text-muted-foreground truncate">{user.email}</div>
            )}
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
