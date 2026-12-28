import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { collectionsApi } from '../../api/collections';
import { queryKeys } from '../../api/queryKeys';
import type { GameRequest, PageRequest } from '../../api/types';

// One big page: collections are small, and search/sort on screen 2.2 work on the loaded list.
// TODO: switch to useInfiniteQuery if collections grow past this.
const MY_COLLECTION_PAGE: PageRequest = { page: 0, size: 200 };

export function useMyCollection() {
  return useQuery({
    queryKey: queryKeys.collection.mine(MY_COLLECTION_PAGE),
    queryFn: () => collectionsApi.mine(MY_COLLECTION_PAGE),
  });
}

function useInvalidateCollection() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: queryKeys.collection.all });
}

export function useAddToCollection() {
  const invalidate = useInvalidateCollection();
  return useMutation({ mutationFn: collectionsApi.addGame, onSuccess: invalidate });
}

export function useAddManualGame() {
  const invalidate = useInvalidateCollection();
  return useMutation({
    mutationFn: ({ game, cover }: { game: GameRequest; cover?: Blob }) => collectionsApi.addManualGame(game, cover),
    onSuccess: invalidate,
  });
}

export function useRemoveFromCollection() {
  const invalidate = useInvalidateCollection();
  return useMutation({ mutationFn: collectionsApi.removeGame, onSuccess: invalidate });
}
