import { useCallback } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { logoutUser } from "@/redux/slices/userSlice";

/**
 * The one logout used everywhere: server session, store, query cache, caches.
 * Signs out this device; pass `{ everywhere: true }` to sign out every device.
 */
const useLogout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useCallback(async (options) => {
    // Ignore click events passed straight in as `options`
    await dispatch(logoutUser({ everywhere: options?.everywhere === true }));
    queryClient.clear(); // drops cached admin and user data
    navigate("/auth", { replace: true });
  }, [dispatch, navigate, queryClient]);
};

export default useLogout;
