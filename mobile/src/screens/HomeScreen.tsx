import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Modal,
  TextInput,
} from 'react-native';
import { useThemeStore } from '../store/useThemeStore';
import { useAuthStore } from '../store/useAuthStore';
import { Avatar } from '../components/Avatar';

interface Conversation {
  id: string;
  name: string;
  lastMessage: string;
  time: string;
  unreadCount: number;
  isOnline: boolean;
  type: 'DIRECT' | 'GROUP';
}

export const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const mode = useThemeStore((state) => state.mode);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [modalVisible, setModalVisible] = useState(false);
  const [directName, setDirectName] = useState('');
  const [showDirectInput, setShowDirectInput] = useState(false);

  const [conversations, setConversations] = useState<Conversation[]>([
    {
      id: 'chat-1',
      name: 'Alex Rivera',
      lastMessage: 'Hey! Welcome to Pulse Chat 👋',
      time: '10:42 AM',
      unreadCount: 2,
      isOnline: true,
      type: 'DIRECT',
    },
    {
      id: 'chat-2',
      name: 'Pulse Core Devs',
      lastMessage: 'Sarah: Socket event handling updated!',
      time: '9:15 AM',
      unreadCount: 0,
      isOnline: false,
      type: 'GROUP',
    },
    {
      id: 'chat-3',
      name: 'Sarah Connor',
      lastMessage: 'Sent a voice note (0:12)',
      time: 'Yesterday',
      unreadCount: 0,
      isOnline: true,
      type: 'DIRECT',
    },
  ]);

  const openChat = (chatId: string, recipientName: string) => {
    navigation.navigate('Chat', { chatId, recipientName, isOnline: true });
  };

  const handleStartDirectChat = () => {
    if (!directName.trim()) return;
    const newChatId = `chat-${Date.now()}`;
    const newConv: Conversation = {
      id: newChatId,
      name: directName.trim(),
      lastMessage: 'Start of a new conversation',
      time: 'Just now',
      unreadCount: 0,
      isOnline: true,
      type: 'DIRECT',
    };
    setConversations((prev) => [newConv, ...prev]);
    setModalVisible(false);
    setShowDirectInput(false);
    setDirectName('');
    openChat(newChatId, newConv.name);
  };

  const renderItem = ({ item }: { item: Conversation }) => (
    <TouchableOpacity
      style={[
        styles.chatCard,
        { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border },
      ]}
      onPress={() => openChat(item.id, item.name)}
      activeOpacity={0.7}
    >
      <Avatar size={48} isOnline={item.isOnline} showStatus={item.type === 'DIRECT'} />
      <View style={styles.chatInfo}>
        <View style={styles.chatHeaderRow}>
          <Text style={[styles.chatName, { color: theme.colors.text }]}>{item.name}</Text>
          <Text style={[styles.chatTime, { color: theme.colors.textSecondary }]}>
            {item.time}
          </Text>
        </View>
        <View style={styles.chatSubRow}>
          <Text
            style={[styles.chatSnippet, { color: theme.colors.textSecondary }]}
            numberOfLines={1}
          >
            {item.lastMessage}
          </Text>
          {item.unreadCount > 0 && (
            <View style={[styles.badge, { backgroundColor: theme.colors.primary }]}>
              <Text style={styles.badgeText}>{item.unreadCount}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border },
        ]}
      >
        <View style={styles.userInfo}>
          <Avatar size={40} isOnline={true} showStatus={true} />
          <View style={styles.userText}>
            <Text style={[styles.userName, { color: theme.colors.text }]}>
              {user?.name || 'User'}
            </Text>
            <Text style={[styles.userStatus, { color: theme.colors.onlineStatus }]}>Online</Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={toggleTheme} style={styles.iconButton}>
            <Text style={{ fontSize: 18 }}>{mode === 'dark' ? '☀️' : '🌙'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={logout} style={styles.iconButton}>
            <Text style={{ fontSize: 14, fontWeight: '600', color: theme.colors.error }}>
              Logout
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Conversations List */}
      <FlatList
        data={conversations}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
      />

      {/* Floating Action Button (+) */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.85}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>

      {/* New Chat Action Modal */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => {
          setModalVisible(false);
          setShowDirectInput(false);
        }}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => {
            setModalVisible(false);
            setShowDirectInput(false);
          }}
        >
          <View
            style={[
              styles.modalContent,
              { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
            ]}
          >
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>New Chat</Text>

            {!showDirectInput ? (
              <>
                <TouchableOpacity
                  style={[styles.optionBtn, { backgroundColor: theme.colors.background }]}
                  onPress={() => setShowDirectInput(true)}
                >
                  <Text style={{ fontSize: 20, marginRight: 12 }}>💬</Text>
                  <View>
                    <Text style={[styles.optionTitle, { color: theme.colors.text }]}>
                      New Direct Chat
                    </Text>
                    <Text style={[styles.optionSub, { color: theme.colors.textSecondary }]}>
                      Start messaging another user directly
                    </Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.optionBtn, { backgroundColor: theme.colors.background }]}
                  onPress={() => {
                    setModalVisible(false);
                    navigation.navigate('CreateGroup');
                  }}
                >
                  <Text style={{ fontSize: 20, marginRight: 12 }}>👥</Text>
                  <View>
                    <Text style={[styles.optionTitle, { color: theme.colors.text }]}>
                      New Group Chat
                    </Text>
                    <Text style={[styles.optionSub, { color: theme.colors.textSecondary }]}>
                      Create a group with multiple members
                    </Text>
                  </View>
                </TouchableOpacity>
              </>
            ) : (
              <View style={{ width: '100%' }}>
                <Text style={[styles.inputLabel, { color: theme.colors.textSecondary }]}>
                  Enter recipient name or username:
                </Text>
                <TextInput
                  style={[
                    styles.textInput,
                    {
                      color: theme.colors.text,
                      backgroundColor: theme.colors.background,
                      borderColor: theme.colors.border,
                    },
                  ]}
                  placeholder="e.g. John Doe"
                  placeholderTextColor={theme.colors.textSecondary}
                  value={directName}
                  onChangeText={setDirectName}
                  autoFocus={true}
                />
                <TouchableOpacity
                  style={[styles.startBtn, { backgroundColor: theme.colors.primary }]}
                  onPress={handleStartDirectChat}
                >
                  <Text style={styles.startBtnText}>Start Chat</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userText: {
    marginLeft: 12,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
  },
  userStatus: {
    fontSize: 12,
    fontWeight: '500',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    padding: 8,
    marginLeft: 8,
  },
  listContent: {
    paddingVertical: 8,
  },
  chatCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  chatInfo: {
    flex: 1,
    marginLeft: 12,
  },
  chatHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chatName: {
    fontSize: 16,
    fontWeight: '600',
  },
  chatTime: {
    fontSize: 12,
  },
  chatSubRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  chatSnippet: {
    fontSize: 14,
    flex: 1,
    marginRight: 8,
  },
  badge: {
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  fab: {
    position: 'absolute',
    bottom: 28,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4.5,
  },
  fabIcon: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '300',
    marginTop: -2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    padding: 24,
    alignItems: 'flex-start',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  optionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  optionSub: {
    fontSize: 12,
    marginTop: 2,
  },
  inputLabel: {
    fontSize: 13,
    marginBottom: 8,
  },
  textInput: {
    width: '100%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    fontSize: 15,
    marginBottom: 14,
  },
  startBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  startBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
