import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet, Text } from 'react-native';
import { useThemeStore } from '../store/useThemeStore';

interface ChatInputProps {
  onSend: (text: string) => void;
  onTyping?: () => void;
}

export const ChatInput: React.FC<ChatInputProps> = ({ onSend, onTyping }) => {
  const theme = useThemeStore((state) => state.theme);
  const [text, setText] = useState('');

  const handleSend = () => {
    if (!text.trim()) return;
    onSend(text.trim());
    setText('');
  };

  const handleChangeText = (val: string) => {
    setText(val);
    if (onTyping) onTyping();
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surface, borderTopColor: theme.colors.border }]}>
      <TouchableOpacity style={styles.attachButton}>
        <Text style={{ fontSize: 20 }}>📎</Text>
      </TouchableOpacity>

      <TextInput
        style={[styles.input, { backgroundColor: theme.colors.inputBg, color: theme.colors.text }]}
        placeholder="Type a message..."
        placeholderTextColor={theme.colors.textSecondary}
        value={text}
        onChangeText={handleChangeText}
        multiline
      />

      <TouchableOpacity
        onPress={handleSend}
        style={[styles.sendButton, { backgroundColor: text.trim() ? theme.colors.primary : theme.colors.border }]}
        disabled={!text.trim()}
      >
        <Text style={styles.sendIcon}>➔</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  attachButton: {
    padding: 8,
  },
  input: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    maxHeight: 100,
    fontSize: 15,
    marginHorizontal: 8,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendIcon: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
