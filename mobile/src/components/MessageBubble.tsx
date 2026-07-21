import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Clock, Check, CheckCheck } from 'lucide-react-native';
import { useThemeStore } from '../store/useThemeStore';

export interface MessageItem {
  id: string;
  senderId: string;
  text: string;
  createdAt: string;
  status?: 'SENDING' | 'SENT' | 'DELIVERED' | 'SEEN';
  mediaUrl?: string | null;
  replyToText?: string | null;
  reactions?: string[];
}

interface MessageBubbleProps {
  message: MessageItem;
  isMyMessage: boolean;
  onLongPress?: () => void;
  onPressMedia?: (url: string) => void;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isMyMessage,
  onLongPress,
  onPressMedia,
}) => {
  const theme = useThemeStore((state) => state.theme);

  const formattedTime = new Date(message.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const renderStatusIcon = () => {
    if (!isMyMessage) return null;
    switch (message.status) {
      case 'SENDING':
        return <Clock size={13} color="rgba(255,255,255,0.6)" />;
      case 'SENT':
        return <Check size={13} color="rgba(255,255,255,0.8)" />;
      case 'DELIVERED':
        return <CheckCheck size={13} color="rgba(255,255,255,0.8)" />;
      case 'SEEN':
      default:
        return <CheckCheck size={14} color="#38BDF8" />;
    }
  };

  return (
    <View
      style={[
        styles.container,
        isMyMessage ? styles.myMessageContainer : styles.otherMessageContainer,
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.9}
        onLongPress={onLongPress}
        style={[
          styles.bubble,
          {
            backgroundColor: isMyMessage
              ? theme.colors.chatBubbleUser
              : theme.colors.chatBubbleOther,
            borderBottomRightRadius: isMyMessage ? 4 : 16,
            borderBottomLeftRadius: isMyMessage ? 16 : 4,
          },
        ]}
      >
        {/* Reply Quote Box */}
        {message.replyToText ? (
          <View
            style={[
              styles.replyQuoteBox,
              {
                backgroundColor: isMyMessage ? 'rgba(0,0,0,0.15)' : 'rgba(0,0,0,0.06)',
                borderLeftColor: isMyMessage ? '#FFFFFF' : theme.colors.primary,
              },
            ]}
          >
            <Text
              style={[
                styles.replyQuoteText,
                { color: isMyMessage ? '#FFFFFF' : theme.colors.text },
              ]}
              numberOfLines={1}
            >
              {message.replyToText}
            </Text>
          </View>
        ) : null}

        {/* Media Image Attachment */}
        {message.mediaUrl ? (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => onPressMedia && message.mediaUrl && onPressMedia(message.mediaUrl)}
          >
            <Image source={{ uri: message.mediaUrl }} style={styles.mediaImage} />
          </TouchableOpacity>
        ) : null}

        {/* Message Content */}
        {message.text ? (
          <Text
            style={[
              styles.messageText,
              {
                color: isMyMessage
                  ? theme.colors.chatBubbleUserText
                  : theme.colors.chatBubbleOtherText,
              },
            ]}
          >
            {message.text}
          </Text>
        ) : null}

        {/* Footer Meta Row */}
        <View style={styles.metaContainer}>
          <Text
            style={[
              styles.timeText,
              {
                color: isMyMessage ? 'rgba(255,255,255,0.7)' : theme.colors.textSecondary,
              },
            ]}
          >
            {formattedTime}
          </Text>
          {isMyMessage && <View style={styles.statusWrapper}>{renderStatusIcon()}</View>}
        </View>

        {/* Emoji Reactions Pill */}
        {message.reactions && message.reactions.length > 0 ? (
          <View style={styles.reactionsBadge}>
            <Text style={styles.reactionsText}>{message.reactions.join(' ')}</Text>
          </View>
        ) : null}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 3,
    marginHorizontal: 12,
    flexDirection: 'row',
  },
  myMessageContainer: {
    justifyContent: 'flex-end',
  },
  otherMessageContainer: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '80%',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  replyQuoteBox: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderLeftWidth: 3,
    marginBottom: 6,
  },
  replyQuoteText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  mediaImage: {
    width: 220,
    height: 150,
    borderRadius: 10,
    marginBottom: 6,
    resizeMode: 'cover',
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  metaContainer: {
    flexDirection: 'row',
    alignSelf: 'flex-end',
    marginTop: 4,
    alignItems: 'center',
  },
  timeText: {
    fontSize: 11,
  },
  statusWrapper: {
    marginLeft: 4,
  },
  reactionsBadge: {
    position: 'absolute',
    bottom: -10,
    right: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  reactionsText: {
    fontSize: 12,
  },
});

