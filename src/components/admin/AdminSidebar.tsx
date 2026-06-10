import { useLocation, useNavigate } from "react-router-dom";
import { isLovablePreview } from "@/lib/previewMode";
import { getSavedPath } from "@/lib/adminPageState";
import reliableLogo from "@/assets/reliable-logo.png";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  LayoutDashboard, Package, Users, ShoppingCart, Plus, Search,
  ClipboardList, Trash2, Globe, Settings, Palette, Languages, Eye,
  ChevronDown, MousePointer2, Headphones, UserCog, UsersRound, Code,
  FileImage, Activity, Share2, ListOrdered, BookOpen, CalendarClock,
  ArrowUpDown, BellRing, ChevronsLeftRight, Keyboard, LogOut,
} from "@/components/admin/icons";
import { Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { useSidebar } from "@/components/ui/sidebar";
import { useState, useRef, useEffect, useCallback, createContext, useContext } from "react";
import { getCurrentAdminAccess } from "@/lib/adminAccess";

const SUPER_ADMIN_EMAIL = "hngarden@gmail.com";
const WEB_ORDER_SOURCE_FILTER = "traffic_source.is.null,traffic_source.neq.ecomdrive";
const WEB_ORDERS_BADGE_HOURS = 48;
const CONFIRMED_ORDERS_BADGE_HOURS = 72;

const getHoursAgoISOString = (hours: number) =>
  new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();

// Permission key → sidebar URL mapping
const permissionToUrl: Record<string, string> = {
  "overview": "/admin/overview",
  
  "product-list": "/admin/products",
  "categories": "/admin/categories",
  "product-tags": "/admin/product-tags",
  "orders-create": "/admin/orders/create",
  "orders-search": "/admin/orders/search",
  "orders-web": "/admin/orders/web",
  "orders-pre": "/admin/orders/pre",
  "orders-list": "/admin/orders/list",
  "orders-reports": "/admin/orders/reports",
  "orders-deleted": "/admin/orders/deleted",
  "users-admins": "/admin/users/admins",
  "users-customers": "/admin/users/customers",
  "website-api": "/admin/website/api",
  "website-media": "/admin/website/media",
  "website-ai": "/admin/website/ai",
  "website-ai-training": "/admin/website/ai-training",
  "website-rag": "/admin/website/rag",
  "website-meta-go": "/admin/website/meta-go",
  "website-redirects": "/admin/website/redirects",
  "settings-theme": "/admin/settings/theme",
  "settings-language": "/admin/settings/language",
  "settings-cursor": "/admin/settings/cursor",
  "settings-menu": "/admin/settings/menu",
  "settings-footer": "/admin/settings/footer",
  "settings-shortcuts": "/admin/settings/shortcuts",
  "support-inbox": "/admin/support/ai-inbox",
};

// Reverse: URL → permission key
const urlToPermission: Record<string, string> = {};
Object.entries(permissionToUrl).forEach(([k, v]) => { urlToPermission[v] = k; });

interface SubItem {
  title: string;
  url: string;
  icon: React.ElementType;
  badge?: number;
  badgeVariant?: "default" | "destructive";
  hideFromParent?: boolean;
  permissionKey?: string;
}

interface MenuItem {
  title: string;
  icon: React.ElementType;
  url?: string;
  subItems?: SubItem[];
  menuKey?: string;
}

// Shared style helpers for the redesigned dark sidebar
const itemBase =
  "rounded-xl transition-all duration-200 px-3 py-2 my-0.5 text-[13px]";
const itemIdle =
  "text-slate-300 hover:bg-white/5 hover:text-white";
const itemActive =
  "bg-gradient-to-r from-emerald-500/25 to-emerald-500/5 text-emerald-300 shadow-[inset_2px_0_0_0_hsl(var(--primary))]";

function HoverSubmenu({ item, currentPath, navigate }: { item: MenuItem; currentPath: string; navigate: (url: string) => void }) {
  const [open, setOpen] = useState(false);
  const timeout = useRef<ReturnType<typeof setTimeout>>();
  const triggerRef = useRef<HTMLDivElement>(null);
  const [popoverStyle, setPopoverStyle] = useState<React.CSSProperties>({});
  const hasActive = item.subItems?.some((sub) => currentPath === sub.url);

  const enter = () => {
    clearTimeout(timeout.current);
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setPopoverStyle({ position: "fixed", top: rect.top, left: rect.right + 4, zIndex: 9999 });
    }
    setOpen(true);
  };
  const leave = () => { timeout.current = setTimeout(() => setOpen(false), 150); };

  return (
    <SidebarGroup className="p-0" ref={triggerRef} onMouseEnter={enter} onMouseLeave={leave}>
      <SidebarMenuButton
        className={cn(
          itemBase,
          "w-full justify-center",
          hasActive ? itemActive : itemIdle
        )}
      >
        <span className="flex items-center gap-2">
          <item.icon className="w-[18px] h-[18px]" />
        </span>
      </SidebarMenuButton>

      {open && (
        <div
          className="bg-popover text-popover-foreground border border-border rounded-xl shadow-2xl py-1.5 min-w-[200px]"
          style={popoverStyle}
          onMouseEnter={enter}
          onMouseLeave={leave}
        >
          <div className="px-3 py-1.5 text-xs font-semibold text-muted-foreground border-b border-border mb-1">
            {item.title}
          </div>
          {item.subItems?.map((sub) => (
            <button
              key={sub.url}
              onClick={() => { navigate(getSavedPath(sub.url)); setOpen(false); }}
              className={cn(
                "flex items-center gap-2 w-full px-3 py-1.5 text-sm text-popover-foreground hover:bg-accent hover:text-accent-foreground transition-colors",
                currentPath === sub.url && "bg-accent text-primary font-medium"
              )}
            >
              <sub.icon className="w-3.5 h-3.5 shrink-0" />
              <span className="flex-1 text-left">{sub.title}</span>
              {sub.badge ? (
                <Badge variant={sub.badgeVariant || "default"} className="h-4 min-w-[16px] px-1 text-[9px] font-bold leading-none">
                  {sub.badge}
                </Badge>
              ) : null}
            </button>
          ))}
        </div>
      )}
    </SidebarGroup>
  );
}

function CollapsibleMenu({ item, currentPath, navigate, openMenus, onToggleMenu }: { 
  item: MenuItem; currentPath: string; navigate: (url: string) => void;
  openMenus: Set<string>; onToggleMenu: (title: string, open: boolean) => void;
}) {
  const isOpen = openMenus.has(item.title);
  const totalBadge = item.subItems?.reduce((sum, sub) => sum + (sub.hideFromParent ? 0 : (sub.badge || 0)), 0) || 0;
  const hasDestructiveBadge = item.subItems?.some(sub => (sub.badge || 0) > 0 && sub.badgeVariant === "destructive") || false;

  return (
    <Collapsible open={isOpen} onOpenChange={(open) => onToggleMenu(item.title, open)} className="group/collapsible">
      <SidebarGroup className="p-0">
        <CollapsibleTrigger asChild>
          <SidebarMenuButton
            className={cn(
              itemBase,
              "w-full justify-between",
              isOpen ? "bg-white/5 text-white" : itemIdle
            )}
          >
            <span className="flex items-center gap-2.5">
              <item.icon className="w-[18px] h-[18px]" />
              <span className="font-medium">{item.title}</span>
              {!isOpen && totalBadge > 0 && (
                <Badge
                  variant={hasDestructiveBadge ? "destructive" : "default"}
                  className={cn(
                    "h-[18px] min-w-[18px] px-1.5 text-[10px] font-bold leading-none rounded-full",
                    !hasDestructiveBadge && "bg-emerald-500/90 text-white border-0"
                  )}
                >
                  {totalBadge}
                </Badge>
              )}
            </span>
            <ChevronDown className="w-4 h-4 opacity-60 transition-transform group-data-[state=open]/collapsible:rotate-180" />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenuSub className="border-l border-white/10 ml-[18px] mt-1 pl-3 gap-0.5">
            {item.subItems?.map((sub) => (
              <SidebarMenuSubItem key={sub.url}>
                <SidebarMenuSubButton asChild isActive={currentPath === sub.url}>
                  <button
                    onClick={() => navigate(getSavedPath(sub.url))}
                    className={cn(
                      "flex items-center gap-2 w-full rounded-lg px-2.5 py-1.5 text-[12.5px] transition-colors [&>svg]:!text-current",
                      currentPath === sub.url
                        ? "bg-emerald-500/20 text-emerald-300 font-medium"
                        : "text-slate-200 hover:bg-white/5 hover:text-white"
                    )}
                  >
                    <sub.icon className="w-4 h-4 shrink-0 opacity-90" />
                    <span className="flex-1 text-left">{sub.title}</span>
                    {sub.badge ? (
                      <Badge variant={sub.badgeVariant || "default"} className="h-[16px] min-w-[16px] px-1 text-[9px] font-bold leading-none ml-auto rounded-full">
                        {sub.badge}
                      </Badge>
                    ) : null}
                  </button>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarGroup>
    </Collapsible>
  );
}

export function AdminSidebar() {
  const { state: sidebarState } = useSidebar();
  const isCollapsed = sidebarState === "collapsed";
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;
  const { t } = useLanguage();

  // Track which menus are open
  const [openMenus, setOpenMenus] = useState<Set<string>>(() => new Set());
  const [autoCollapse, setAutoCollapse] = useState(() => localStorage.getItem("admin_menu_auto_collapse") === "true");

  useEffect(() => {
    const handler = () => setAutoCollapse(localStorage.getItem("admin_menu_auto_collapse") === "true");
    window.addEventListener("admin-menu-auto-collapse-toggle", handler);
    return () => window.removeEventListener("admin-menu-auto-collapse-toggle", handler);
  }, []);

  const onToggleMenu = useCallback((title: string, open: boolean) => {
    setOpenMenus(prev => {
      if (open) {
        if (autoCollapse) {
          return new Set([title]);
        }
        return new Set(prev).add(title);
      } else {
        const next = new Set(prev);
        next.delete(title);
        return next;
      }
    });
  }, [autoCollapse]);

  // Fetch current user's role & permissions
  const { data: userAccess } = useQuery({
    queryKey: ["current-admin-access"],
    queryFn: async () => {
      const access = await getCurrentAdminAccess();
      if (access.status !== "authorized") {
        return { role: null, permissions: [] as string[], email: "", isSuperAdmin: false };
      }

      return {
        role: access.role,
        permissions: access.permissions,
        email: access.email,
        isSuperAdmin: access.isSuperAdmin,
      };
    },
  });

  // In Lovable preview, treat everyone as super admin so all menus are visible
  const PREVIEW_ALL_ACCESS = isLovablePreview();
  const isAdmin = PREVIEW_ALL_ACCESS || userAccess?.role === "admin" || userAccess?.isSuperAdmin;
  const userPermissions = userAccess?.permissions || [];

  // Check if a sub-item is allowed
  const hasPermission = (_permKey: string) => {
    if (isAdmin) return true; // Admins (and preview) see everything
    return userPermissions.includes(_permKey);
  };

  const { data: preOrderCount } = useQuery({
    queryKey: ["pre-order-count-today"],
    enabled: isAdmin,
    queryFn: async () => {
      const today = new Date().toISOString().split("T")[0];
      const { count, error } = await supabase
        .from("orders")
        .select("*", { count: "exact", head: true })
        .eq("status", "pre")
        .eq("is_deleted", false)
        .eq("pre_date", today);
      if (error) throw error;
      return count || 0;
    },
    refetchInterval: 30000,
  });

  const { data: pendingOrderCount } = useQuery({
    queryKey: ["pending-order-count"],
    enabled: isAdmin,
    queryFn: async () => {
      const { count, error } = await supabase
        .from("orders")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending")
        .eq("is_deleted", false)
        .gte("created_at", getHoursAgoISOString(WEB_ORDERS_BADGE_HOURS))
        .or(WEB_ORDER_SOURCE_FILTER);
      if (error) throw error;
      return count || 0;
    },
    refetchInterval: 30000,
  });

  const { data: confirmedOrderCount } = useQuery({
    queryKey: ["confirmed-order-count"],
    enabled: isAdmin,
    queryFn: async () => {
      const { count, error } = await supabase
        .from("orders")
        .select("*", { count: "exact", head: true })
        .eq("status", "confirmed")
        .eq("is_deleted", false)
        .gte("created_at", getHoursAgoISOString(CONFIRMED_ORDERS_BADGE_HOURS))
        .or(WEB_ORDER_SOURCE_FILTER);
      if (error) throw error;
      return count || 0;
    },
    refetchInterval: 30000,
  });

  const { data: deletedOrderCount } = useQuery({
    queryKey: ["deleted-order-count"],
    enabled: isAdmin,
    queryFn: async () => {
      const { count, error } = await supabase
        .from("orders")
        .select("*", { count: "exact", head: true })
        .eq("is_deleted", true);
      if (error) throw error;
      return count || 0;
    },
    refetchInterval: 30000,
  });



  const allMenuItems: (MenuItem & { permissionKey?: string })[] = [
    {
      menuKey: "my-activity",
      title: t("মাই একটিভিটি", "My Activity"),
      icon: Activity,
      url: "/admin/my-activity",
      // No permissionKey — always visible for all roles
    },
    {
      menuKey: "dashboard",
      title: t("ড্যাশবোর্ড", "Dashboard"),
      icon: LayoutDashboard,
      subItems: [
        { title: t("ওভারভিউ", "Overview"), url: "/admin/overview", icon: Eye, permissionKey: "overview" },
      ],
    },
    {
      menuKey: "customer-support",
      title: t("কাস্টমার সাপোর্ট", "Customer Support"),
      icon: Headphones,
      subItems: [],
    },
    {
      menuKey: "order-search",
      title: t("অর্ডার সার্চ", "Order Search"),
      icon: Search,
      url: "/admin/orders/search",
      permissionKey: "orders-search",
    },
    {
      menuKey: "product",
      title: t("পণ্য", "Product"),
      icon: Package,
      subItems: [
        { title: t("পণ্য তালিকা", "Product List"), url: "/admin/products", icon: ListOrdered, permissionKey: "product-list" },
        { title: t("ক্যাটাগরি", "Category"), url: "/admin/categories", icon: BookOpen, permissionKey: "categories" },
      ],
    },
    {
      menuKey: "all-orders",
      title: t("অর্ডারসমূহ", "All Orders"),
      icon: ShoppingCart,
      subItems: [
        { title: t("নতুন তৈরি", "Create New"), url: "/admin/orders/create", icon: Plus, permissionKey: "orders-create" },
        { title: t("ওয়েব অর্ডার", "Web Orders"), url: "/admin/orders/web", icon: ClipboardList, badge: pendingOrderCount || 0, permissionKey: "orders-web" },
        { title: t("প্রি-অর্ডার", "Pre Orders"), url: "/admin/orders/pre", icon: CalendarClock, badge: preOrderCount || 0, permissionKey: "orders-pre" },
        { title: t("অর্ডার তালিকা", "Order List"), url: "/admin/orders/list", icon: ClipboardList, badge: confirmedOrderCount || 0, permissionKey: "orders-list" },
        { title: t("মুছে ফেলা", "Deleted"), url: "/admin/orders/deleted", icon: Trash2, badge: deletedOrderCount || 0, hideFromParent: true, permissionKey: "orders-deleted" },
      ],
    },
    {
      menuKey: "users",
      title: t("ইউজার", "Users"),
      icon: Users,
      subItems: [
        { title: t("অ্যাডমিন", "Admins"), url: "/admin/users/admins", icon: UserCog, permissionKey: "users-admins" },
        { title: t("কাস্টমার", "Customers"), url: "/admin/users/customers", icon: UsersRound, permissionKey: "users-customers" },
      ],
    },
    {
      menuKey: "website",
      title: t("ওয়েবসাইট", "Website"),
      icon: Globe,
      subItems: [
        { title: "API", url: "/admin/website/api", icon: Code, permissionKey: "website-api" },
        { title: t("মিডিয়া", "Media"), url: "/admin/website/media", icon: FileImage, permissionKey: "website-media" },
        { title: t("ইমপোর্ট/এক্সপোর্ট", "Import/Export"), url: "/admin/website/import-export", icon: ArrowUpDown, permissionKey: "settings-import-export" },
        { title: "Meta Go", url: "/admin/website/meta-go", icon: Share2, permissionKey: "website-meta-go" },
        { title: t("রিডাইরেক্ট", "Redirects"), url: "/admin/website/redirects", icon: ChevronsLeftRight, permissionKey: "website-redirects" },
        { title: t("হিরো স্লাইডার", "Hero Slider"), url: "/admin/website/hero-slides", icon: FileImage, permissionKey: "website-media" },
      ],
    },
    {
      menuKey: "settings",
      title: t("সেটিংস", "Settings"),
      icon: Settings,
      subItems: [
        { title: t("থিম", "Theme"), url: "/admin/settings/theme", icon: Palette, permissionKey: "settings-theme" },
        { title: t("ভাষা", "Language"), url: "/admin/settings/language", icon: Languages, permissionKey: "settings-language" },
        { title: t("কার্সর ইফেক্ট", "Cursor Effect"), url: "/admin/settings/cursor", icon: MousePointer2, permissionKey: "settings-cursor" },
        { title: t("মেনু কন্ট্রোল", "Menu Control"), url: "/admin/settings/menu", icon: ChevronsLeftRight, permissionKey: "settings-menu" },
        { title: t("ফুটার এডিটর", "Footer Editor"), url: "/admin/settings/footer", icon: ChevronsLeftRight, permissionKey: "settings-footer" },
        { title: t("কীবোর্ড শর্টকাট", "Keyboard Shortcuts"), url: "/admin/settings/shortcuts", icon: Keyboard, permissionKey: "settings-shortcuts" },
      ],
    },
    {
      menuKey: "notification",
      title: t("নোটিফিকেশন", "Notification"),
      icon: BellRing,
      url: "/admin/notifications",
      permissionKey: "notifications-orders",
    },
    {
      menuKey: "whats-new",
      title: t("কী নতুন আছে?", "What's new?"),
      icon: Sparkles,
      url: "/admin/whats-new",
      // Always visible — no permissionKey
    },
  ];

  // Menu order from localStorage
  const [menuOrderVersion, setMenuOrderVersion] = useState(0);
  useEffect(() => {
    const handler = () => setMenuOrderVersion(v => v + 1);
    window.addEventListener("admin-menu-order-changed", handler);
    return () => window.removeEventListener("admin-menu-order-changed", handler);
  }, []);

  const savedOrder: string[] = (() => {
    try {
      const saved = localStorage.getItem("admin_menu_order");
      if (saved) return JSON.parse(saved);
    } catch {}
    return null;
  })();

  // Filter menu items by permissions (admins see all, moderators see only permitted)
  let menuItems = allMenuItems.map((group) => {
    // Top-level item with permissionKey: check permission
    if (!group.subItems && group.permissionKey && !hasPermission(group.permissionKey)) return null;
    if (!group.subItems) return group;
    const filteredSubs = group.subItems.filter((sub) =>
      hasPermission(sub.permissionKey || "")
    );
    if (filteredSubs.length === 0) return null;
    return { ...group, subItems: filteredSubs };
  }).filter(Boolean) as MenuItem[];

  // Sort by saved order if available
  if (savedOrder) {
    menuItems = [...menuItems].sort((a, b) => {
      const ai = savedOrder.indexOf(a.menuKey || "");
      const bi = savedOrder.indexOf(b.menuKey || "");
      return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
    });
  }

  // Initialize open menus with active route's parent on first render
  const initializedRef = useRef(false);
  if (!initializedRef.current && menuItems.length > 0) {
    initializedRef.current = true;
    const activeParent = menuItems.find(m => m.subItems?.some(sub => currentPath === sub.url));
    if (activeParent && !openMenus.has(activeParent.title)) {
      setOpenMenus(new Set([activeParent.title]));
    }
  }

  return (
    
    <Sidebar
      collapsible="icon"
      className="border-r border-white/5 [&>div]:bg-gradient-to-b [&>div]:from-slate-900 [&>div]:to-slate-950"
    >
      <SidebarHeader className="p-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl overflow-hidden bg-white flex items-center justify-center shadow-lg shadow-emerald-500/20 shrink-0">
            <img src={reliableLogo} alt="Reliable Seed" className="w-full h-full object-contain" />
          </div>
          <div className="group-data-[collapsible=icon]:hidden">
            <h2 className="font-display text-sm font-bold text-white">Reliable Seed</h2>
            <p className="text-[11px] text-slate-400">{t("প্রফেশনাল ড্যাশবোর্ড", "Professional Dashboard")}</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 py-3">
        {menuItems.map((item) => 
          item.url && !item.subItems ? (
            <SidebarGroup key={item.title} className="p-0">
              <SidebarMenuButton
                className={cn(
                  itemBase,
                  "w-full",
                  currentPath === item.url ? itemActive : itemIdle
                )}
                onClick={() => navigate(getSavedPath(item.url!))}
              >
                <span className="flex items-center gap-2.5">
                  <item.icon className="w-[18px] h-[18px]" />
                  <span className="group-data-[collapsible=icon]:hidden font-medium">{item.title}</span>
                </span>
              </SidebarMenuButton>
            </SidebarGroup>
          ) : isCollapsed ? (
            <HoverSubmenu
              key={item.title}
              item={item}
              currentPath={currentPath}
              navigate={navigate}
            />
          ) : (
          <CollapsibleMenu
            key={item.title}
            item={item}
            currentPath={currentPath}
            navigate={navigate}
            openMenus={openMenus}
            onToggleMenu={onToggleMenu}
          />
          )
        )}
      </SidebarContent>

      <SidebarFooter className="border-t border-white/5 p-3">
        <div className="flex gap-2 group-data-[collapsible=icon]:flex-col">
          <SidebarMenuButton
            className="flex-1 justify-center rounded-xl border border-white/10 text-slate-200 hover:bg-white/5 hover:text-white"
            onClick={() => window.open("/", "_blank")}
          >
            <Eye className="w-4 h-4" />
            <span className="group-data-[collapsible=icon]:hidden">{t("ওয়েবসাইট", "Website")}</span>
          </SidebarMenuButton>
          <SidebarMenuButton
            className="flex-1 justify-center rounded-xl text-rose-400 hover:bg-rose-500/10 hover:text-rose-300"
            onClick={async () => {
              await supabase.auth.signOut();
              navigate("/admin", { replace: true });
            }}
          >
            <LogOut className="w-4 h-4" />
            <span className="group-data-[collapsible=icon]:hidden">{t("লগআউট", "Logout")}</span>
          </SidebarMenuButton>
        </div>
      </SidebarFooter>
    </Sidebar>
    
  );
}
