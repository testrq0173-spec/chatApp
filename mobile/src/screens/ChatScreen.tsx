import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { ArrowLeft, Phone, Video, Info } from 'lucide-react-native';
import { useThemeStore } from '../store/useThemeStore';
import { useAuthStore } from '../store/useAuthStore';
import { Avatar } from '../components/Avatar';
import { MessageBubble, MessageItem } from '../components/MessageBubble';
import { ChatInput } from '../components/ChatInput';
import { MessageContextMenu } from '../components/MessageContextMenu';
import { supabase } from '../lib/supabase';
import { encryptText, decryptText } from '../utils/crypto';

export const ChatScreen: React.FC<{ route: any; navigation: any }> = ({ route, navigation }) => {
  const theme = useThemeStore((state) => state.theme);
  const user = useAuthStore((state) => state.user);

  const { chatId = 'chat-1', recipientName = 'Alex Rivera', isOnline = true } = route.params || {};

  const [messages, setMessages] = useState<MessageItem[]>([
    {
      id: 'm1',
      senderId: 'recipient-123',
      text: 'Hey! Welcome to Pulse Chat 👋',
      createdAt: new Date(Date.now() - 120000).toISOString(),
      status: 'SEEN',
    },
    {
      id: 'm2',
      senderId: 'recipient-123',
      text: '🔒 End-to-End Encrypted via Supabase Cloud Realtime.',
      createdAt: new Date(Date.now() - 60000).toISOString(),
      status: 'SEEN',
    },
  ]);

  const [isRemoteTyping, setIsRemoteTyping] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<MessageItem | null>(null);
  const [contextMenuVisible, setContextMenuVisible] = useState(false);
  const [replyToMessage, setReplyToMessage] = useState<MessageItem | null>(null);
  const [channel, setChannel] = useState<any>(null);

  useEffect(() => {
    // 1. Subscribe to Supabase Realtime broadcast channel for live E2E messaging & typing
    const chatChannel = supabase.channel(`chat_room_${chatId}`, {
      config: { broadcast: { self: false } },
    });

    chatChannel
      .on('broadcast', { event: 'message' }, async ({ payload }) => {
        const decryptedText = await decryptText(payload.encryptedText, chatId);
        setMessages((prev) => [
          {
            id: payload.id || 'm-' + Date.now(),
            senderId: payload.senderId,
            text: decryptedText,
            mediaUrl: payload.mediaUrl,
            replyToText: payload.replyToText,
            createdAt: payload.createdAt || new Date().toISOString(),
            status: 'DELIVERED',
          },
          ...prev,
        ]);
      })
      .on('broadcast', { event: 'typing' }, () => setIsRemoteTyping(true))
      .on('broadcast', { event: 'stop_typing' }, () => setIsRemoteTyping(false))
      .subscribe();

    setChannel(chatChannel);

    return () => {
      supabase.removeChannel(chatChannel);
    };
  }, [chatId]);

  const sendTyping = () => {
    if (channel) {
      channel.send({ type: 'broadcast', event: 'typing', payload: { userId: user?.id } });
      setTimeout(() => {
        channel.send({ type: 'broadcast', event: 'stop_typing', payload: { userId: user?.id } });
      }, 3000);
    }
  };

  const handleSend = async (text: string, mediaUrl?: string) => {
    const encrypted = await encryptText(text, chatId);

    const newMsg: MessageItem = {
      id: 'm-' + Date.now(),
      senderId: user?.id || 'me',
      text,
      mediaUrl,
      replyToText: replyToMessage ? replyToMessage.text : null,
      createdAt: new Date().toISOString(),
      status: 'SENT',
    };
    setMessages((prev) => [newMsg, ...prev]);
    setReplyToMessage(null);

    if (channel) {
      channel.send({
        type: 'broadcast',
        event: 'message',
        payload: {
          id: newMsg.id,
          senderId: user?.id || 'me',
          encryptedText: encrypted,
          mediaUrl,
          replyToText: replyToMessage ? replyToMessage.text : null,
          createdAt: newMsg.createdAt,
        },
      });
    }
  };

  const handleReaction = (emoji: string) => {
    if (!selectedMessage) return;
    setMessages((prev) =>
      prev.map((msg) => {
        if (msg.id === selectedMessage.id) {
          const currentReactions = msg.reactions || [];
          return { ...msg, reactions: [...currentReactions, emoji] };
        }
        return msg;
      })
    );
  };

  const handleDeleteMessage = (forEveryone: boolean = false) => {
    if (!selectedMessage) return;
    setMessages((prev) => prev.filter((m) => m.id !== selectedMessage.id));
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft size={22} color={theme.colors.text} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.headerProfile}
          onPress={() => navigation.navigate('GroupInfo', { groupName: recipientName })}
        >
          <Avatar size={38} isOnline={isOnline} showStatus={true} />
          <View style={styles.headerInfo}>
            <Text style={[styles.recipientName, { color: theme.colors.text }]}>{recipientName}</Text>
            <Text style={[styles.statusText, { color: isRemoteTyping ? theme.colors.primary : theme.colors.textSecondary }]}>
              {isRemoteTyping ? 'typing...' : isOnline ? 'Online' : 'Offline'}
            </Text>
          </View>
        </TouchableOpacity>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => navigation.navigate('Call', { recipientName, isVideo: false })}
          >
            <Phone size={20} color={theme.colors.primary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => navigation.navigate('Call', { recipientName, isVideo: true })}
          >
            <Video size={20} color={theme.colors.primary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => navigation.navigate('GroupInfo', { groupName: recipientName })}
          >
            <Info size={20} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Message List */}
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MessageBubble
            message={item}
            isMyMessage={item.senderId === (user?.id || 'me')}
            onLongPress={() => {
              setSelectedMessage(item);
              setContextMenuVisible(true);
            }}
            onPressMedia={(url) => navigation.navigate('MediaViewer', { mediaUrl: url })}
          />
        )}
        inverted
        contentContainerStyle={styles.listContent}
      />

      {/* Chat Input Bar */}
      <ChatInput
        onSend={handleSend}
        onTyping={sendTyping}
        replyToText={replyToMessage ? replyToMessage.text : null}
        onCancelReply={() => setReplyToMessage(null)}
      />

      {/* Context Menu Modal */}
      <MessageContextMenu
        visible={contextMenuVisible}
        onClose={() => setContextMenuVisible(false)}
        onReaction={handleReaction}
        onReply={() => selectedMessage && setReplyToMessage(selectedMessage)}
        onForward={() => {}}
        onDeleteForMe={() => handleDeleteMessage(false)}
        onDeleteForEveryone={() => handleDeleteMessage(true)}
        isMyMessage={selectedMessage?.senderId === (user?.id || 'me')}
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 50,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: 6,
    marginRight: 4,
  },
  headerProfile: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerInfo: {
    marginLeft: 10,
  },
  recipientName: {
    fontSize: 16,
    fontWeight: '600',
  },
  statusText: {
    fontSize: 12,
    marginTop: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBtn: {
    padding: 6,
    marginLeft: 4,
  },
  listContent: {
    paddingVertical: 12,
  },
});

