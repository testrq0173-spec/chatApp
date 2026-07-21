import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Play, Pause } from 'lucide-react-native';
import { useThemeStore } from '../store/useThemeStore';

interface VoiceNotePlayerProps {
  durationSeconds?: number;
  audioUrl?: string;
  isMyMessage?: boolean;
}

export const VoiceNotePlayer: React.FC<VoiceNotePlayerProps> = ({
  durationSeconds = 12,
  isMyMessage = false,
}) => {
  const theme = useThemeStore((state) => state.theme);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress] = useState(0.4);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={togglePlay}
        style={[
          styles.playButton,
          { backgroundColor: isMyMessage ? '#FFFFFF' : theme.colors.primary },
        ]}
      >
        {isPlaying ? (
          <Pause size={18} color={isMyMessage ? theme.colors.primary : '#FFFFFF'} />
        ) : (
          <Play size={18} color={isMyMessage ? theme.colors.primary : '#FFFFFF'} style={{ marginLeft: 2 }} />
        )}
      </TouchableOpacity>

      <View style={styles.trackContainer}>
        {/* Waveform visualizer */}
        <View style={styles.waveform}>
          {[12, 24, 18, 30, 20, 10, 28, 16, 22, 14, 26, 18, 10, 22, 16].map((h, idx) => (
            <View
              key={idx}
              style={[
                styles.waveBar,
                {
                  height: h,
                  backgroundColor:
                    idx / 15 <= progress
                      ? isMyMessage
                        ? '#FFFFFF'
                        : theme.colors.primary
                      : isMyMessage
                      ? 'rgba(255,255,255,0.4)'
                      : theme.colors.border,
                },
              ]}
            />
          ))}
        </View>
        <Text
          style={[
            styles.duration,
            { color: isMyMessage ? 'rgba(255,255,255,0.8)' : theme.colors.textSecondary },
          ]}
        >
          {formatDuration(durationSeconds)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    width: 200,
  },
  playButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  trackContainer: {
    flex: 1,
  },
  waveform: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 30,
    justifyContent: 'space-between',
  },
  waveBar: {
    width: 3,
    borderRadius: 2,
  },
  duration: {
    fontSize: 11,
    marginTop: 2,
  },
});

