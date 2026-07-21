import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { Undo2, Redo2, Pencil, Trash2, Flame } from 'lucide-react-native';
import { useThemeStore } from '../store/useThemeStore';

interface MessageContextMenuProps {
  visible: boolean;
  onClose: () => void;
  onReaction: (emoji: string) => void;
  onReply: () => void;
  onForward: () => void;
  onEdit?: () => void;
  onDeleteForEveryone?: () => void;
  onDeleteForMe: () => void;
  isMyMessage: boolean;
}

const EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];

export const MessageContextMenu: React.FC<MessageContextMenuProps> = ({
  visible,
  onClose,
  onReaction,
  onReply,
  onForward,
  onEdit,
  onDeleteForEveryone,
  onDeleteForMe,
  isMyMessage,
}) => {
  const theme = useThemeStore((state) => state.theme);

  if (!visible) return null;

  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onClose}>
      <TouchableOpacity activeOpacity={1} style={styles.overlay} onPress={onClose}>
        <View style={[styles.menuCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          {/* Reaction bar */}
          <View style={styles.reactionBar}>
            {EMOJIS.map((emoji) => (
              <TouchableOpacity
                key={emoji}
                onPress={() => { onReaction(emoji); onClose(); }}
                style={styles.emojiButton}
              >
                <Text style={styles.emojiText}>{emoji}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />

          <TouchableOpacity style={styles.menuItem} onPress={() => { onReply(); onClose(); }}>
            <Undo2 size={18} color={theme.colors.text} style={{ marginRight: 12 }} />
            <Text style={[styles.menuText, { color: theme.colors.text }]}>Reply</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={() => { onForward(); onClose(); }}>
            <Redo2 size={18} color={theme.colors.text} style={{ marginRight: 12 }} />
            <Text style={[styles.menuText, { color: theme.colors.text }]}>Forward</Text>
          </TouchableOpacity>

          {isMyMessage && onEdit && (
            <TouchableOpacity style={styles.menuItem} onPress={() => { onEdit(); onClose(); }}>
              <Pencil size={18} color={theme.colors.text} style={{ marginRight: 12 }} />
              <Text style={[styles.menuText, { color: theme.colors.text }]}>Edit Message</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.menuItem} onPress={() => { onDeleteForMe(); onClose(); }}>
            <Trash2 size={18} color={theme.colors.error} style={{ marginRight: 12 }} />
            <Text style={[styles.menuText, { color: theme.colors.error }]}>Delete for Me</Text>
          </TouchableOpacity>

          {isMyMessage && onDeleteForEveryone && (
            <TouchableOpacity style={styles.menuItem} onPress={() => { onDeleteForEveryone(); onClose(); }}>
              <Flame size={18} color={theme.colors.error} style={{ marginRight: 12 }} />
              <Text style={[styles.menuText, { color: theme.colors.error }]}>Delete for Everyone</Text>
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  menuCard: {
    width: '100%',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    elevation: 8,
  },
  reactionBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 8,
  },
  emojiButton: {
    padding: 6,
  },
  emojiText: {
    fontSize: 24,
  },
  divider: {
    height: 1,
    marginVertical: 10,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  menuText: {
    fontSize: 16,
    fontWeight: '500',
  },
});

