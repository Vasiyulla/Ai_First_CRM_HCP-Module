import { useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchInteractions, createInteraction, updateInteraction } from '../store/slices/interactionsSlice';
import { addToast } from '../store/slices/uiSlice';

export function useInteractions() {
  const dispatch = useDispatch();
  const { items, loading, error, creating, currentInteraction } = useSelector(
    (state) => state.interactions
  );

  const loadInteractions = useCallback(
    (params) => dispatch(fetchInteractions(params)),
    [dispatch]
  );

  const logInteraction = useCallback(
    async (data) => {
      const result = await dispatch(createInteraction(data));
      if (createInteraction.fulfilled.match(result)) {
        dispatch(addToast({ type: 'success', message: '✅ Interaction logged successfully!' }));
      } else {
        dispatch(addToast({ type: 'error', message: result.payload || 'Failed to log interaction' }));
      }
      return result;
    },
    [dispatch]
  );

  const editInteraction = useCallback(
    async (id, data) => {
      const result = await dispatch(updateInteraction({ id, data }));
      if (updateInteraction.fulfilled.match(result)) {
        dispatch(addToast({ type: 'success', message: '✏️ Interaction updated!' }));
      }
      return result;
    },
    [dispatch]
  );

  return {
    interactions: items,
    loading,
    error,
    creating,
    currentInteraction,
    loadInteractions,
    logInteraction,
    editInteraction,
  };
}
