import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Phone, PhoneMissed, ArrowDownLeft, ArrowUpRight, Video } from 'lucide-react-native';
import { useThemeStore } from '../store/useThemeStore';
import { Avatar } from '../components/Avatar';

interface CallRecord {
  id: string;
  name: string;
  type: 'incoming' | 'outgoing' | 'missed';
  isVideo: boolean;
  time: string;
}

export const CallsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const theme = useThemeStore((state) => state.theme);

  const callLogs: CallRecord[] = [
    { id: 'c1', name: 'Alex Rivera', type: 'incoming', isVideo: false, time: 'Today, 10:45 AM' },
    { id: 'c2', name: 'Sarah Connor', type: 'missed', isVideo: true, time: 'Today, 9:20 AM' },
    { id: 'c3', name: 'Pulse Core Devs', type: 'outgoing', isVideo: false, time: 'Yesterday, 4:15 PM' },
    { id: 'c4', name: 'Elena Rostova', type: 'incoming', isVideo: true, time: 'July 19, 6:00 PM' },
  ];

  const handleStartCall = (name: string, isVideo: boolean) => {
    navigation.navigate('Call', { recipientName: name, isVideo });
  };

  const renderCallIcon = (type: 'incoming' | 'outgoing' | 'missed') => {
    if (type === 'missed') {
      return <PhoneMissed size={14} color={theme.colors.error} style={{ marginRight: 4 }} />;
    }
    if (type === 'incoming') {
      return <ArrowDownLeft size={14} color={theme.colors.primary} style={{ marginRight: 4 }} />;
    }
    return <ArrowUpRight size={14} color={theme.colors.primary} style={{ marginRight: 4 }} />;
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border }]}>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Calls</Text>
        <TouchableOpacity style={styles.iconBtn} onPress={() => handleStartCall('Alex Rivera', false)}>
          <Phone size={20} color={theme.colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Call History */}
      <FlatList
        data={callLogs}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.callCard, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border }]}
            onPress={() => handleStartCall(item.name, item.isVideo)}
            activeOpacity={0.7}
          >
            <Avatar size={46} isOnline={false} showStatus={false} />
            <View style={styles.callInfo}>
              <Text style={[styles.name, { color: item.type === 'missed' ? theme.colors.error : theme.colors.text }]}>
                {item.name}
              </Text>
              <View style={styles.subRow}>
                {renderCallIcon(item.type)}
                <Text style={[styles.timeText, { color: theme.colors.textSecondary }]}>{item.time}</Text>
              </View>
            </View>
            <TouchableOpacity onPress={() => handleStartCall(item.name, item.isVideo)} style={styles.actionBtn}>
              {item.isVideo ? (
                <Video size={20} color={theme.colors.primary} />
              ) : (
                <Phone size={20} color={theme.colors.primary} />
              )}
            </TouchableOpacity>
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
  callCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  callInfo: {
    flex: 1,
    marginLeft: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },
  timeText: {
    fontSize: 13,
  },
  actionBtn: {
    padding: 8,
  },
});
