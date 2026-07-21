import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { ChevronDown, ShieldCheck, Mic, MicOff, Video, VideoOff, Volume2, VolumeX, PhoneOff } from 'lucide-react-native';
import { useThemeStore } from '../store/useThemeStore';
import { Avatar } from '../components/Avatar';

export const CallScreen: React.FC<{ route: any; navigation: any }> = ({ route, navigation }) => {
  const theme = useThemeStore((state) => state.theme);
  const { recipientName = 'Alex Rivera', isVideo = false } = route.params || {};

  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(isVideo);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#0B0F19' }]}>
      {/* Top Header */}
      <View style={styles.topHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ChevronDown size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.callTypeTitle}>{isVideoOn ? 'HD Video Call' : 'Encrypted Voice Call'}</Text>
        <ShieldCheck size={20} color="#10B981" />
      </View>

      {/* Main Avatar & Call State */}
      <View style={styles.centerContainer}>
        <View style={styles.avatarWrapper}>
          <Avatar size={120} isOnline={true} showStatus={false} />
        </View>

        <Text style={styles.recipientName}>{recipientName}</Text>
        <Text style={styles.callDuration}>{formatTimer(seconds)}</Text>
      </View>

      {/* Control Buttons Bar */}
      <View style={styles.controlsBar}>
        <TouchableOpacity
          style={[styles.controlBtn, { backgroundColor: isMuted ? '#EF4444' : 'rgba(255,255,255,0.2)' }]}
          onPress={() => setIsMuted(!isMuted)}
        >
          {isMuted ? <MicOff size={24} color="#FFFFFF" /> : <Mic size={24} color="#FFFFFF" />}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlBtn, { backgroundColor: isVideoOn ? theme.colors.primary : 'rgba(255,255,255,0.2)' }]}
          onPress={() => setIsVideoOn(!isVideoOn)}
        >
          {isVideoOn ? <Video size={24} color="#FFFFFF" /> : <VideoOff size={24} color="#FFFFFF" />}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlBtn, { backgroundColor: isSpeaker ? theme.colors.primary : 'rgba(255,255,255,0.2)' }]}
          onPress={() => setIsSpeaker(!isSpeaker)}
        >
          {isSpeaker ? <Volume2 size={24} color="#FFFFFF" /> : <VolumeX size={24} color="#FFFFFF" />}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlBtn, styles.endCallBtn]}
          onPress={() => navigation.goBack()}
        >
          <PhoneOff size={26} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  backBtn: {
    padding: 6,
  },
  callTypeTitle: {
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: '600',
  },
  centerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarWrapper: {
    padding: 10,
    borderRadius: 70,
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    marginBottom: 20,
  },
  recipientName: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  callDuration: {
    color: '#10B981',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 1,
  },
  controlsBar: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    paddingBottom: 40,
    paddingHorizontal: 20,
  },
  controlBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  endCallBtn: {
    backgroundColor: '#EF4444',
  },
});
