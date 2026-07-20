import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../store/useAuthStore';

const SOCKET_URL = 'http://localhost:5000'; // Default dev server URL

export const useSocket = (chatId?: string) => {
  const socketRef = useRef<Socket | null>(null);
  const accessToken = useAuthStore((state) => state.accessToken);

  useEffect(() => {
    if (!accessToken) return;

    const socket = io(SOCKET_URL, {
      auth: { token: accessToken },
      transports: ['websocket'],
    });

    socketRef.current = socket;

    if (chatId) {
      socket.emit('join_chat', { chatId });
    }

    return () => {
      if (chatId) {
        socket.emit('leave_chat', { chatId });
      }
      socket.disconnect();
    };
  }, [accessToken, chatId]);

  const sendMessage = (data: { chatId: string; text: string; replyToId?: string }) => {
    socketRef.current?.emit('send_message', data);
  };

  const sendTyping = (chatId: string) => {
    socketRef.current?.emit('typing', { chatId });
  };

  const sendStopTyping = (chatId: string) => {
    socketRef.current?.emit('stop_typing', { chatId });
  };

  return {
    socket: socketRef.current,
    sendMessage,
    sendTyping,
    sendStopTyping,
  };
};
