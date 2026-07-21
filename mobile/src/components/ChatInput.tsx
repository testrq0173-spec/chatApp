import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet, Text, Modal, Alert } from 'react-native';
import { Paperclip, Send, Mic, Square, XCircle, Image as ImageIcon, Camera, FileText, MapPin } from 'lucide-react-native';
import { useThemeStore } from '../store/useThemeStore';

interface ChatInputProps {
  onSend: (text: string, mediaUrl?: string) => void;
  onTyping?: () => void;
  replyToText?: string | null;
  onCancelReply?: () => void;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSend,
  onTyping,
  replyToText,
  onCancelReply,
}) => {
  const theme = useThemeStore((state) => state.theme);
  const [text, setText] = useState('');
  const [attachmentVisible, setAttachmentVisible] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  const handleSend = () => {
    if (!text.trim()) return;
    onSend(text.trim());
    setText('');
  };

  const handleSendVoiceNote = () => {
    onSend('🎙️ Voice note (0:08)');
    setIsRecording(false);
  };

  const handleSendSampleMedia = (type: string, url: string) => {
    setAttachmentVisible(false);
    onSend(`Sent ${type}`, url);
  };

  const handleChangeText = (val: string) => {
    setText(val);
    if (onTyping) onTyping();
  };

  return (
    <View style={[styles.wrapper, { backgroundColor: theme.colors.surface, borderTopColor: theme.colors.border }]}>
      {/* Reply Thread Bar */}
      {replyToText ? (
        <View style={[styles.replyBar, { backgroundColor: theme.colors.inputBg }]}>
          <View style={styles.replyTextWrapper}>
            <Text style={[styles.replyLabel, { color: theme.colors.primary }]}>Replying to:</Text>
            <Text style={[styles.replyText, { color: theme.colors.text }]} numberOfLines={1}>
              {replyToText}
            </Text>
          </View>
          <TouchableOpacity onPress={onCancelReply} style={styles.cancelReplyBtn}>
            <XCircle size={20} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        </View>
      ) : null}

      <View style={styles.container}>
        {/* Attachment Paperclip Button */}
        <TouchableOpacity style={styles.iconButton} onPress={() => setAttachmentVisible(true)}>
          <Paperclip size={22} color={theme.colors.textSecondary} />
        </TouchableOpacity>

        {/* Text Input */}
        <TextInput
          style={[styles.input, { backgroundColor: theme.colors.inputBg, color: theme.colors.text }]}
          placeholder="Type a message..."
          placeholderTextColor={theme.colors.textSecondary}
          value={text}
          onChangeText={handleChangeText}
          multiline
        />

        {/* Dynamic Action Button: Send or Mic */}
        {text.trim() ? (
          <TouchableOpacity
            onPress={handleSend}
            style={[styles.sendButton, { backgroundColor: theme.colors.primary }]}
          >
            <Send size={16} color="#FFFFFF" style={{ marginLeft: 2 }} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={() => {
              setIsRecording(!isRecording);
              if (!isRecording) {
                Alert.alert('Voice Note', 'Recording audio... Tap again to send', [
                  { text: 'Cancel', style: 'cancel', onPress: () => setIsRecording(false) },
                  { text: 'Send Voice Note', onPress: handleSendVoiceNote },
                ]);
              }
            }}
            style={[styles.sendButton, { backgroundColor: isRecording ? '#EF4444' : theme.colors.primary }]}
          >
            {isRecording ? <Square size={16} color="#FFFFFF" /> : <Mic size={18} color="#FFFFFF" />}
          </TouchableOpacity>
        )}
      </View>

      {/* Attachment Bottom Sheet Modal */}
      <Modal
        visible={attachmentVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setAttachmentVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setAttachmentVisible(false)}
        >
          <View style={[styles.attachmentSheet, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
            <Text style={[styles.sheetTitle, { color: theme.colors.text }]}>Share Content</Text>
            
            <View style={styles.sheetGrid}>
              <TouchableOpacity
                style={styles.gridItem}
                onPress={() =>
                  handleSendSampleMedia(
                    'Photo',
                    'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600'
                  )
                }
              >
                <View style={[styles.gridIcon, { backgroundColor: '#3B82F6' }]}>
                  <ImageIcon size={24} color="#FFFFFF" />
                </View>
                <Text style={[styles.gridLabel, { color: theme.colors.text }]}>Gallery</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.gridItem}
                onPress={() =>
                  handleSendSampleMedia(
                    'Camera Snapshot',
                    'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600'
                  )
                }
              >
                <View style={[styles.gridIcon, { backgroundColor: '#EC4899' }]}>
                  <Camera size={24} color="#FFFFFF" />
                </View>
                <Text style={[styles.gridLabel, { color: theme.colors.text }]}>Camera</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.gridItem}
                onPress={() => handleSendSampleMedia('Document', '')}
              >
                <View style={[styles.gridIcon, { backgroundColor: '#8B5CF6' }]}>
                  <FileText size={24} color="#FFFFFF" />
                </View>
                <Text style={[styles.gridLabel, { color: theme.colors.text }]}>Document</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.gridItem}
                onPress={() => handleSendSampleMedia('Live Location', '')}
              >
                <View style={[styles.gridIcon, { backgroundColor: '#10B981' }]}>
                  <MapPin size={24} color="#FFFFFF" />
                </View>
                <Text style={[styles.gridLabel, { color: theme.colors.text }]}>Location</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    borderTopWidth: 1,
  },
  replyBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  replyTextWrapper: {
    flex: 1,
    marginRight: 10,
  },
  replyLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  replyText: {
    fontSize: 13,
    marginTop: 2,
  },
  cancelReplyBtn: {
    padding: 2,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  iconButton: {
    padding: 8,
  },
  input: {
    flex: 1,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 8,
    maxHeight: 100,
    fontSize: 15,
    marginHorizontal: 6,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  attachmentSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    padding: 24,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 20,
    textAlign: 'center',
  },
  sheetGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
  },
  gridItem: {
    alignItems: 'center',
  },
  gridIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  gridLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
});

