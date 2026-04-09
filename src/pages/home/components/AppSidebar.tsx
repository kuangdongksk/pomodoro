import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import AccessAlarmsIcon from "@mui/icons-material/AccessAlarms";
import SettingsIcon from "@mui/icons-material/Settings";
import { useNavigate } from "react-router-dom";
import TauriSvg from "../../../assets/tauri.svg";

export interface IAppSidebarProps {}

const routeData = {
  navMain: [
    {
      title: "番茄钟",
      url: "/pomodoro",
      icon: <AccessAlarmsIcon />,
    },
    {
      title: "设置",
      url: "/setting",
      icon: <SettingsIcon />,
    },
  ],
};

function AppSidebar(props: IAppSidebarProps) {
  const {} = props;
  const navigate = useNavigate();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center justify-between">
          <img className="w-[24px] h-[24px]" src={TauriSvg} alt="tauri" />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {routeData.navMain.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  isActive={item.url === location.pathname}
                  onClick={() => navigate(item.url)}
                >
                  <span>
                    <span>{item.icon && item.icon}</span>
                    <span>{item.title}</span>
                  </span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
export default AppSidebar;
