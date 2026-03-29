import { useAuth } from '@/contexts/AuthContext';
import { NavLink } from '@/components/NavLink';
import { useLocation } from 'react-router-dom';
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarFooter, useSidebar,
} from '@/components/ui/sidebar';
import { LayoutDashboard, Radio, UserCheck, Microscope, Activity, Clock, Settings, LogOut, AudioWaveform } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const navItems = [
  { title: 'Dashboard', url: '/', icon: LayoutDashboard },
  { title: 'Real-Time Detection', url: '/real-time', icon: Radio },
  { title: 'Speaker Verification', url: '/verification', icon: UserCheck },
  { title: 'Continuous Monitoring', url: '/monitoring', icon: Activity },
  { title: 'Forensic Analysis', url: '/forensic', icon: Microscope },
  { title: 'History Logs', url: '/history', icon: Clock },
  { title: 'Settings', url: '/settings', icon: Settings },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const location = useLocation();
  const { logout, history } = useAuth();

  return (
    <Sidebar collapsible="icon" className="border-r border-border">
      <SidebarContent>
        {/* Logo */}
        <div className="p-4 flex items-center gap-3 border-b border-border">
          <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center glow-primary">
            <AudioWaveform className="w-4 h-4 text-primary" />
          </div>
          {!collapsed && (
            <div>
              <h2 className="text-sm font-display font-bold text-foreground text-glow-primary">EchoTrace</h2>
              <p className="text-[10px] text-muted-foreground">AI Voice Auth</p>
            </div>
          )}
        </div>

        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] uppercase tracking-widest text-muted-foreground">Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={item.url === '/'}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
                      activeClassName="bg-primary/10 text-primary border border-primary/20"
                    >
                      <item.icon className="w-4 h-4 flex-shrink-0" />
                      {!collapsed && (
                        <span className="text-sm font-body flex-1">{item.title}</span>
                      )}
                      {!collapsed && item.url === '/history' && history.length > 0 && (
                        <Badge variant="secondary" className="bg-primary/20 text-primary text-[10px] font-display px-1.5 py-0">
                          {history.length}
                        </Badge>
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-border p-3">
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          {!collapsed && <span className="text-sm font-body">Sign Out</span>}
        </button>
      </SidebarFooter>
    </Sidebar>
  );
}
