import {
  Avatar,
  Button,
  Menu,
  MenuButton,
  MenuDivider,
  MenuItem,
  MenuList,
  useMediaQuery,
} from "@chakra-ui/react";
import { useRouter } from "next/router";
import useLoggedInUser, { notifyAuthChange } from "../hooks/useLoggedInUser";

const UserMenu = () => {
  const { user, mutate } = useLoggedInUser();
  const router = useRouter();
  const [isMobile] = useMediaQuery("(max-width: 768px)");

  const logout = () => {
    localStorage.removeItem("gaming-token");
    notifyAuthChange();
    mutate(undefined, { revalidate: false });
  };

  return (
    <Menu>
      <MenuButton
        as={Button}
        rightIcon={<Avatar src={user?.avatar ?? ""} />}
        bg="transparent"
        _active={{ background: "transparent" }}
        _hover={{ background: "transparent" }}
      >
        {isMobile ? null : user?.displayName}
      </MenuButton>
      <MenuList>
        <MenuItem onClick={() => router.push(`/users/${user?.username}`)}>
          Profile
        </MenuItem>
        <MenuDivider />
        <MenuItem onClick={logout}>Logout</MenuItem>
      </MenuList>
    </Menu>
  );
};

export default UserMenu;
