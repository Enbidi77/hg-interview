import { DropdownMenu as Menu } from "radix-ui";
import { LogIn, LogOut, Moon, Sun, UserRound } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAction, useView } from "@/lib/api";
import { initial, update, useStore } from "@/stores";

export default function AvatarMenu() {
  const { me } = useView();
  const dark = useStore((s) => s.dark);
  const logout = useAction();
  const navigate = useNavigate();
  const initials = me?.name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
  return (
    <Menu.Root>
      <Menu.Trigger
        className="avatar"
        aria-label="Menu tài khoản"
        disabled={logout.isPending}
      >
        {initials || <UserRound />}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          className="glass account-menu"
          align="end"
          sideOffset={10}
          collisionPadding={12}
        >
          {me && (
            <>
              <Menu.Item asChild>
                <Link to="/profile">
                  <UserRound />
                  {me.name}
                </Link>
              </Menu.Item>
              <Menu.Separator />
            </>
          )}
          <Menu.Item onSelect={() => update({ dark: !dark })}>
            {dark ? <Sun /> : <Moon />}
            {dark ? "Giao diện sáng" : "Giao diện tối"}
          </Menu.Item>
          {me ? (
            <Menu.Item
              className="logout"
              onSelect={() =>
                logout.mutate(
                  { path: "auth/logout" },
                  {
                    onSuccess: () => {
                      update({ ...initial, dark });
                      navigate("/login", { replace: true });
                    },
                  },
                )
              }
            >
              <LogOut />
              Đăng xuất
            </Menu.Item>
          ) : (
            <Menu.Item asChild>
              <Link to="/login">
                <LogIn />
                Đăng nhập
              </Link>
            </Menu.Item>
          )}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
