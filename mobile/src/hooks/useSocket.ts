import { useEffect, useRef, useState, useCallback } from 'react';
import { Platform } from 'react-native';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../store/useAuthStore';

const getSocketUrl = (): string => {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    return `http://${window.location.hostname}:5000`;
  }
  // Standard Android emulator loopback host, or standard LAN dev port
  return Platform.OS === 'android' ? 'http://10.0.2.2:5000' : 'http://localhost:5000';
};

export interface SocketCallbacks {
  onReceiveMessage?: (message: any) => void;
  onTyping?: (data: { chatId: string; userId: string }) => void;
  onStopTyping?: (data: { chatId: string; userId: string }) => void;
  onMessageDelivered?: (data: any) => void;
  onMessageSeen?: (data: any) => void;
  onMessageDeleted?: (data: any) => void;
  onMessageEdited?: (data: any) => void;
  onUserOnline?: (data: { userId: string; online: boolean }) => void;
  onUserOffline?: (data: { userId: string; online: boolean; lastSeen?: string }) => void;
}

export const useSocket = (chatId?: string, callbacks?: SocketCallbacks) => {
  const socketRef = useRef<Socket | null>(null);
  const accessToken = useAuthStore((state) => state.accessToken);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const url = getSocketUrl();
    const socket = io(url, {
      auth: { token: accessToken || 'demo_token' },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      if (chatId) {
        socket.emit('join_chat', { chatId });
      }
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    if (callbacks?.onReceiveMessage) socket.on('receive_message', callbacks.onReceiveMessage);
    if (callbacks?.onTyping) socket.on('typing', callbacks.onTyping);
    if (callbacks?.onStopTyping) socket.on('stop_typing', callbacks.onStopTyping);
    if (callbacks?.onMessageDelivered) socket.on('message_delivered', callbacks.onMessageDelivered);
    if (callbacks?.onMessageSeen) socket.on('message_seen', callbacks.onMessageSeen);
    if (callbacks?.onMessageDeleted) socket.on('message_deleted', callbacks.onMessageDeleted);
    if (callbacks?.onMessageEdited) socket.on('message_edited', callbacks.onMessageEdited);
    if (callbacks?.onUserOnline) socket.on('user_online', callbacks.onUserOnline);
    if (callbacks?.onUserOffline) socket.on('user_offline', callbacks.onUserOffline);

    return () => {
      if (chatId) {
        socket.emit('leave_chat', { chatId });
      }
      socket.removeAllListeners();
      socket.disconnect();
    };
  }, [accessToken, chatId]);

  const sendMessage = useCallback((data: { chatId: string; text: string; replyToId?: string; mediaUrl?: string }) => {
    socketRef.current?.emit('send_message', data);
  }, []);

  const sendTyping = useCallback((chatIdToEmit: string) => {
    socketRef.current?.emit('typing', { chatId: chatIdToEmit });
  }, []);

  const sendStopTyping = useCallback((chatIdToEmit: string) => {
    socketRef.current?.emit('stop_typing', { chatId: chatIdToEmit });
  }, []);

  const emitMessageSeen = useCallback((chatIdToEmit: string, messageId: string) => {
    socketRef.current?.emit('message_seen', { chatId: chatIdToEmit, messageId });
  }, []);

  return {
    socket: socketRef.current,
    isConnected,
    sendMessage,
    sendTyping,
    sendStopTyping,
    emitMessageSeen,
  };
};

