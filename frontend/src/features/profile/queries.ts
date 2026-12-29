import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../api/queryKeys';
import type { UserProfile } from '../../api/types';
import { usersApi } from '../../api/users';

/** The logged-in user's profile; shares its cache with AuthProvider. */
export function useMe() {
  return useQuery({ queryKey: queryKeys.me, queryFn: usersApi.me, staleTime: 5 * 60_000 });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: usersApi.updateMe,
    // The response is the updated profile: put it straight into the cache.
    onSuccess: (profile) => queryClient.setQueryData<UserProfile>(queryKeys.me, profile),
  });
}

export function useUploadAvatar() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: usersApi.uploadAvatar,
    // Refetch so `dataUpdatedAt` changes: it versions the avatar URL, which stays the same.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.me }),
  });
}

export function useChangePassword() {
  return useMutation({ mutationFn: usersApi.changePassword });
}
