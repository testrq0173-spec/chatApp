import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Modal,
  TextInput,
  ScrollView,
} from 'react-native';
import { SquarePen, Search, XCircle, MessageSquare, User, Users } from 'lucide-react-native';
import { useThemeStore } from '../store/useThemeStore';
import { useAuthStore } from '../store/useAuthStore';
import { Avatar } from '../components/Avatar';
import { supabase } from '../lib/supabase';
import { decryptText } from '../utils/crypto';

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
  const user = useAuthStore((state) => state.user);

  const [search, setSearch] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [directName, setDirectName] = useState('');
  const [showDirectInput, setShowDirectInput] = useState(false);

  const onlineUsers = [
    { id: 'u1', name: 'Alex Rivera', isOnline: true },
    { id: 'u2', name: 'Sarah Connor', isOnline: true },
    { id: 'u3', name: 'Elena Rostova', isOnline: true },
    { id: 'u4', name: 'Michael Scott', isOnline: true },
  ];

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
      lastMessage: 'Sarah: E2E Encryption and Supabase active!',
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

  useEffect(() => {
    // Supabase Realtime channel for live messages across all chats
    const channel = supabase
      .channel('public:messages')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        async (payload) => {
          const newMsg = payload.new;
          if (newMsg) {
            const decryptedText = await decryptText(newMsg.text || '');
            setConversations((prev) =>
              prev.map((c) => {
                if (c.id === newMsg.chat_id) {
                  return {
                    ...c,
                    lastMessage: decryptedText,
                    time: 'Just now',
                    unreadCount: c.unreadCount + 1,
                  };
                }
                return c;
              })
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filteredConversations = conversations.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.lastMessage.toLowerCase().includes(search.toLowerCase())
  );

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

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Top Header */}
      <View style={[styles.header, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border }]}>
        <View style={styles.headerTitleRow}>
          <Text style={[styles.appTitle, { color: theme.colors.text }]}>Chats</Text>
          <View style={styles.headerIcons}>
            <TouchableOpacity style={styles.iconBtn} onPress={() => setModalVisible(true)}>
              <SquarePen size={22} color={theme.colors.primary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Search Bar */}
        <View style={[styles.searchBox, { backgroundColor: theme.colors.inputBg }]}>
          <Search size={18} color={theme.colors.textSecondary} style={{ marginRight: 8 }} />
          <TextInput
            style={[styles.searchInput, { color: theme.colors.text }]}
            placeholder="Search chats..."
            placeholderTextColor={theme.colors.textSecondary}
            value={search}
            onChangeText={setSearch}
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')}>
              <XCircle size={18} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Online Users Story Carousel */}
      <View style={[styles.storySection, { borderBottomColor: theme.colors.border }]}>
        <Text style={[styles.storyTitle, { color: theme.colors.textSecondary }]}>ACTIVE NOW</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.storyList}>
          {onlineUsers.map((u) => (
            <TouchableOpacity
              key={u.id}
              style={styles.storyItem}
              onPress={() => openChat(`chat-${u.id}`, u.name)}
            >
              <Avatar size={50} isOnline={true} showStatus={true} />
              <Text style={[styles.storyName, { color: theme.colors.text }]} numberOfLines={1}>
                {u.name.split(' ')[0]}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Conversations List */}
      <FlatList
        data={filteredConversations}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.chatCard,
              { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border },
            ]}
            onPress={() => openChat(item.id, item.name)}
            activeOpacity={0.7}
          >
            <Avatar size={50} isOnline={item.isOnline} showStatus={item.type === 'DIRECT'} />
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
        )}
      />

      {/* Floating Action Button */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.85}
      >
        <MessageSquare size={24} color="#FFFFFF" />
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
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>New Conversation</Text>

            {!showDirectInput ? (
              <>
                <TouchableOpacity
                  style={[styles.optionBtn, { backgroundColor: theme.colors.background }]}
                  onPress={() => setShowDirectInput(true)}
                >
                  <User size={22} color={theme.colors.primary} style={{ marginRight: 14 }} />
                  <View>
                    <Text style={[styles.optionTitle, { color: theme.colors.text }]}>New Direct Chat</Text>
                    <Text style={[styles.optionSub, { color: theme.colors.textSecondary }]}>
                      Message another user 1-on-1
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
                  <Users size={22} color={theme.colors.primary} style={{ marginRight: 14 }} />
                  <View>
                    <Text style={[styles.optionTitle, { color: theme.colors.text }]}>New Group Chat</Text>
                    <Text style={[styles.optionSub, { color: theme.colors.textSecondary }]}>
                      Create a team group with multiple members
                    </Text>
                  </View>
                </TouchableOpacity>
              </>
            ) : (
              <View style={{ width: '100%' }}>
                <Text style={[styles.inputLabel, { color: theme.colors.textSecondary }]}>
                  Enter user's name or email:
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
                  <Text style={styles.startBtnText}>Start Direct Messaging</Text>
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
    paddingHorizontal: 18,
    paddingTop: 50,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  appTitle: {
    fontSize: 24,
    fontWeight: '800',
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBtn: {
    padding: 6,
    marginLeft: 10,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  storySection: {
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  storyTitle: {
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 18,
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  storyList: {
    paddingHorizontal: 14,
  },
  storyItem: {
    alignItems: 'center',
    marginHorizontal: 8,
    width: 60,
  },
  storyName: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
  chatCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  chatInfo: {
    flex: 1,
    marginLeft: 14,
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
    paddingHorizontal: 7,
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
    bottom: 24,
    right: 20,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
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
    borderRadius: 14,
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

