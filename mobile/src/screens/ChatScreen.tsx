import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useThemeStore } from '../store/useThemeStore';
import { useAuthStore } from '../store/useAuthStore';
import { Avatar } from '../components/Avatar';
import { MessageBubble, MessageItem } from '../components/MessageBubble';
import { ChatInput } from '../components/ChatInput';
import { useSocket } from '../hooks/useSocket';

export const ChatScreen: React.FC<{ route: any; navigation: any }> = ({ route, navigation }) => {
  const theme = useThemeStore((state) => state.theme);
  const user = useAuthStore((state) => state.user);

  const { chatId, recipientName = 'Recipient', isOnline = true } = route.params || {};

  const { sendMessage, sendTyping } = useSocket(chatId);

  const [messages, setMessages] = useState<MessageItem[]>([
    {
      id: 'm1',
      senderId: 'recipient-123',
      text: 'Hey! Welcome to Pulse Chat 👋',
      createdAt: new Date(Date.now() - 60000).toISOString(),
      status: 'SEEN',
    },
  ]);

  const [isTyping, setIsTyping] = useState(false);

  const handleSend = (text: string) => {
    const newMsg: MessageItem = {
      id: 'm-' + Date.now(),
      senderId: user?.id || 'me',
      text,
      createdAt: new Date().toISOString(),
      status: 'SENT',
    };
    setMessages((prev) => [newMsg, ...prev]);
    if (chatId) {
      sendMessage({ chatId, text });
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={[styles.backIcon, { color: theme.colors.text }]}>◀</Text>
        </TouchableOpacity>
        <Avatar size={38} isOnline={isOnline} showStatus={true} />
        <View style={styles.headerInfo}>
          <Text style={[styles.recipientName, { color: theme.colors.text }]}>{recipientName}</Text>
          <Text style={[styles.statusText, { color: theme.colors.textSecondary }]}>
            {isTyping ? 'typing...' : isOnline ? 'Online' : 'Offline'}
          </Text>
        </View>
      </View>

      {/* Message List */}
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MessageBubble message={item} isMyMessage={item.senderId === (user?.id || 'me')} />
        )}
        inverted
        contentContainerStyle={styles.listContent}
      />

      {/* Chat Input */}
      <ChatInput onSend={handleSend} onTyping={() => sendTyping(chatId)} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingTop: 50,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  backButton: {
    marginRight: 10,
    padding: 4,
  },
  backIcon: {
    fontSize: 18,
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
  },
  listContent: {
    paddingVertical: 12,
  },
});
