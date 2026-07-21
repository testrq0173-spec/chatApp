import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Share,
  Alert,
  Platform,
} from 'react-native';
import { UserPlus, Search, MessageSquare, Share2, RefreshCw } from 'lucide-react-native';
import { useThemeStore } from '../store/useThemeStore';
import { Avatar } from '../components/Avatar';
import { supabase } from '../lib/supabase';

interface ContactItem {
  id: string;
  name: string;
  phoneOrEmail?: string;
  isRegistered: boolean;
  status?: string;
  isOnline?: boolean;
}

export const ContactsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const theme = useThemeStore((state) => state.theme);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'APP' | 'DEVICE'>('APP');
  const [syncing, setSyncing] = useState(false);

  const [registeredContacts, setRegisteredContacts] = useState<ContactItem[]>([
    { id: 'u1', name: 'Alex Rivera', phoneOrEmail: 'alex@pulse.chat', isRegistered: true, status: 'Building awesome apps 🚀', isOnline: true },
    { id: 'u2', name: 'Sarah Connor', phoneOrEmail: 'sarah@pulse.chat', isRegistered: true, status: 'Available for calls', isOnline: true },
    { id: 'u3', name: 'Michael Scott', phoneOrEmail: 'michael@pulse.chat', isRegistered: true, status: "World's Best Boss", isOnline: false },
    { id: 'u4', name: 'Elena Rostova', phoneOrEmail: 'elena@pulse.chat', isRegistered: true, status: 'Coding TypeScript...', isOnline: true },
  ]);

  const [deviceContactsToInvite, setDeviceContactsToInvite] = useState<ContactItem[]>([
    { id: 'inv-1', name: 'David Miller', phoneOrEmail: '+1 (555) 019-2834', isRegistered: false },
    { id: 'inv-2', name: 'Emma Watson', phoneOrEmail: '+1 (555) 012-9842', isRegistered: false },
    { id: 'inv-3', name: 'James Wilson', phoneOrEmail: 'james@gmail.com', isRegistered: false },
  ]);

  const syncDeviceContacts = async () => {
    try {
      setSyncing(true);

      if (Platform.OS === 'web') {
        Alert.alert('Device Contacts', 'Contact syncing is supported on Android and iOS devices.');
        return;
      }

      const Contacts = await import('expo-contacts');
      const { status } = await Contacts.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Permission to access phone contacts is required for syncing.');
        return;
      }

      const fieldsToFetch = Contacts.Fields ? [Contacts.Fields.Emails, Contacts.Fields.PhoneNumbers] : undefined;
      const { data } = await Contacts.getContactsAsync({ fields: fieldsToFetch });

      if (!data || data.length === 0) {
        Alert.alert('No Contacts', 'No contacts found on device.');
        return;
      }

      // Sample registered phone numbers / emails for matching (e.g. +1 555-019-2834, alex@pulse.chat)
      const registeredPhonesOrEmails = new Set(['+15550192834', 'alex@pulse.chat', 'sarah@pulse.chat', '5550192834']);

      const mapped: ContactItem[] = data.map((c: any, idx: number) => {
        const rawPhone = c.phoneNumbers?.[0]?.number || '';
        const cleanPhone = rawPhone.replace(/[^\d+]/g, '');
        const email = c.emails?.[0]?.email || '';

        const isUserOnApp = registeredPhonesOrEmails.has(cleanPhone) || registeredPhonesOrEmails.has(email);

        return {
          id: `device-${idx}-${c.id}`,
          name: c.name || 'Device Contact',
          phoneOrEmail: rawPhone || email || 'Contact Info',
          isRegistered: isUserOnApp,
          status: isUserOnApp ? 'Uses Pulse Chat • Active' : undefined,
          isOnline: isUserOnApp,
        };
      });

      // Sort: Registered users at the TOP, non-registered users at the BOTTOM
      const sortedContacts = mapped.sort((a, b) => (b.isRegistered ? 1 : 0) - (a.isRegistered ? 1 : 0));

      const registeredOnly = sortedContacts.filter((c) => c.isRegistered);
      const inviteOnly = sortedContacts.filter((c) => !c.isRegistered);

      if (registeredOnly.length > 0) {
        setRegisteredContacts((prev) => [...registeredOnly, ...prev]);
      }

      setDeviceContactsToInvite(sortedContacts);
      Alert.alert('Sync Complete', `Found ${registeredOnly.length} contacts on Pulse Chat and ${inviteOnly.length} contacts to invite.`);
    } catch (e: any) {
      Alert.alert('Sync Info', e.message || 'Device contact access unavailable in current build environment.');
    } finally {
      setSyncing(false);
    }
  };

  const handleInvite = async (contact: ContactItem) => {
    try {
      await Share.share({
        message: `Hey ${contact.name}! Join me on Pulse Chat for real-time E2E encrypted messaging and HD calling. Download now: https://pulse.chat/download`,
      });
    } catch (e: any) {
      console.error(e);
    }
  };

  const startChatWithContact = (contact: ContactItem) => {
    navigation.navigate('Chat', {
      chatId: `chat-${contact.id}`,
      recipientName: contact.name,
      isOnline: contact.isOnline ?? true,
    });
  };

  const currentList = activeTab === 'APP' ? registeredContacts : deviceContactsToInvite;
  const filtered = currentList.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.phoneOrEmail && c.phoneOrEmail.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border }]}>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Contacts</Text>
        <TouchableOpacity style={styles.iconBtn} onPress={syncDeviceContacts} disabled={syncing}>
          <RefreshCw size={20} color={theme.colors.primary} style={{ transform: [{ rotate: syncing ? '180deg' : '0deg' }] }} />
        </TouchableOpacity>
      </View>

      {/* Segmented Tab Bar */}
      <View style={[styles.tabBar, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border }]}>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'APP' && { borderBottomColor: theme.colors.primary, borderBottomWidth: 2 }]}
          onPress={() => setActiveTab('APP')}
        >
          <Text style={[styles.tabText, { color: activeTab === 'APP' ? theme.colors.primary : theme.colors.textSecondary }]}>
            On Pulse Chat ({registeredContacts.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'DEVICE' && { borderBottomColor: theme.colors.primary, borderBottomWidth: 2 }]}
          onPress={() => setActiveTab('DEVICE')}
        >
          <Text style={[styles.tabText, { color: activeTab === 'DEVICE' ? theme.colors.primary : theme.colors.textSecondary }]}>
            Invite Contacts ({deviceContactsToInvite.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Search Input */}
      <View style={[styles.searchContainer, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border }]}>
        <Search size={18} color={theme.colors.textSecondary} style={{ marginRight: 8 }} />
        <TextInput
          style={[styles.searchInput, { color: theme.colors.text }]}
          placeholder={activeTab === 'APP' ? 'Search users on Pulse Chat...' : 'Search phone contacts...'}
          placeholderTextColor={theme.colors.textSecondary}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Contacts List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.contactCard, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border }]}
            onPress={() => (item.isRegistered ? startChatWithContact(item) : handleInvite(item))}
            activeOpacity={0.7}
          >
            <Avatar size={46} isOnline={item.isOnline || false} showStatus={item.isRegistered} />
            <View style={styles.infoContainer}>
              <Text style={[styles.name, { color: theme.colors.text }]}>{item.name}</Text>
              <Text style={[styles.status, { color: theme.colors.textSecondary }]} numberOfLines={1}>
                {item.status || item.phoneOrEmail}
              </Text>
            </View>

            {item.isRegistered ? (
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: theme.colors.inputBg }]}
                onPress={() => startChatWithContact(item)}
              >
                <MessageSquare size={18} color={theme.colors.primary} />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.inviteBtn, { backgroundColor: theme.colors.primary }]}
                onPress={() => handleInvite(item)}
              >
                <Share2 size={14} color="#FFFFFF" style={{ marginRight: 4 }} />
                <Text style={styles.inviteText}>Invite</Text>
              </TouchableOpacity>
            )}
          </TouchableOpacity>
        )}
      />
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
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
  },
  iconBtn: {
    padding: 6,
  },
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  infoContainer: {
    flex: 1,
    marginLeft: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
  },
  status: {
    fontSize: 13,
    marginTop: 2,
  },
  actionBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inviteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
  },
  inviteText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
