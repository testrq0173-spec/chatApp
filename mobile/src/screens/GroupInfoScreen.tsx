import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, Alert } from 'react-native';
import { ArrowLeft, Phone, Video, LogOut } from 'lucide-react-native';
import { useThemeStore } from '../store/useThemeStore';
import { Avatar } from '../components/Avatar';

interface GroupMember {
  id: string;
  name: string;
  role: 'ADMIN' | 'MEMBER';
  isOnline: boolean;
}

export const GroupInfoScreen: React.FC<{ route: any; navigation: any }> = ({ route, navigation }) => {
  const theme = useThemeStore((state) => state.theme);
  const { groupName = 'Pulse Core Devs', memberCount = 4 } = route.params || {};

  const members: GroupMember[] = [
    { id: 'm1', name: 'Alex Rivera', role: 'ADMIN', isOnline: true },
    { id: 'm2', name: 'Sarah Connor', role: 'ADMIN', isOnline: true },
    { id: 'm3', name: 'Elena Rostova', role: 'MEMBER', isOnline: false },
    { id: 'm4', name: 'Michael Scott', role: 'MEMBER', isOnline: true },
  ];

  const handleLeaveGroup = () => {
    Alert.alert('Leave Group', `Are you sure you want to leave ${groupName}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Leave', style: 'destructive', onPress: () => navigation.popToTop() },
    ]);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={22} color={theme.colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Group Info</Text>
      </View>

      {/* Group Card */}
      <View style={[styles.groupCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
        <Avatar size={72} isOnline={false} showStatus={false} />
        <Text style={[styles.groupTitle, { color: theme.colors.text }]}>{groupName}</Text>
        <Text style={[styles.groupSub, { color: theme.colors.textSecondary }]}>Group • {members.length} members</Text>

        <View style={styles.quickActions}>
          <TouchableOpacity
            style={[styles.actionChip, { backgroundColor: theme.colors.inputBg }]}
            onPress={() => navigation.navigate('Call', { recipientName: groupName, isVideo: false })}
          >
            <Phone size={18} color={theme.colors.primary} />
            <Text style={[styles.chipText, { color: theme.colors.primary }]}>Audio</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionChip, { backgroundColor: theme.colors.inputBg }]}
            onPress={() => navigation.navigate('Call', { recipientName: groupName, isVideo: true })}
          >
            <Video size={18} color={theme.colors.primary} />
            <Text style={[styles.chipText, { color: theme.colors.primary }]}>Video</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Members Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
          {members.length} MEMBERS
        </Text>

        {members.map((m) => (
          <View key={m.id} style={[styles.memberRow, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border }]}>
            <Avatar size={42} isOnline={m.isOnline} showStatus={true} />
            <View style={styles.memberInfo}>
              <Text style={[styles.memberName, { color: theme.colors.text }]}>{m.name}</Text>
              <Text style={[styles.memberSub, { color: theme.colors.textSecondary }]}>
                {m.isOnline ? 'Online' : 'Offline'}
              </Text>
            </View>
            {m.role === 'ADMIN' && (
              <View style={[styles.adminBadge, { backgroundColor: theme.colors.primary + '20' }]}>
                <Text style={[styles.adminText, { color: theme.colors.primary }]}>Group Admin</Text>
              </View>
            )}
          </View>
        ))}
      </View>

      {/* Leave Group Action */}
      <TouchableOpacity
        style={[styles.leaveBtn, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
        onPress={handleLeaveGroup}
      >
        <LogOut size={18} color={theme.colors.error} style={{ marginRight: 8 }} />
        <Text style={[styles.leaveText, { color: theme.colors.error }]}>Leave Group</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  backBtn: {
    marginRight: 14,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  groupCard: {
    alignItems: 'center',
    margin: 16,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
  },
  groupTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 12,
  },
  groupSub: {
    fontSize: 14,
    marginTop: 2,
  },
  quickActions: {
    flexDirection: 'row',
    marginTop: 16,
  },
  actionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginHorizontal: 6,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 18,
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  memberInfo: {
    flex: 1,
    marginLeft: 12,
  },
  memberName: {
    fontSize: 15,
    fontWeight: '600',
  },
  memberSub: {
    fontSize: 12,
    marginTop: 2,
  },
  adminBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  adminText: {
    fontSize: 11,
    fontWeight: '700',
  },
  leaveBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 40,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  leaveText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
