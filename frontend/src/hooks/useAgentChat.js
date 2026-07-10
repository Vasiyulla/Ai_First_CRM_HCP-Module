import { useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { sendMessage, addUserMessage, clearChat } from '../store/slices/chatSessionSlice';

export function useAgentChat() {
  const dispatch = useDispatch();
  const { sessionId, messages, sending, error, lastToolUsed, lastStructuredData } = useSelector(
    (state) => state.chatSession
  );
  const selectedHcp = useSelector((state) => state.hcps.selectedHcp);

  const send = useCallback(
    async (message) => {
      dispatch(addUserMessage(message));
      const result = await dispatch(
        sendMessage({
          message,
          repId: 1,
          hcpId: selectedHcp?.id || null,
          sessionId,
        })
      );
      return result;
    },
    [dispatch, sessionId, selectedHcp]
  );

  const resetChat = useCallback(() => {
    dispatch(clearChat());
  }, [dispatch]);

  return {
    sessionId,
    messages,
    sending,
    error,
    lastToolUsed,
    lastStructuredData,
    send,
    resetChat,
  };
}
