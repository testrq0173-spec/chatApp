import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useThemeStore } from '../store/useThemeStore';

export interface MessageItem {
  id: string;
  senderId: string;
  text: string;
  createdAt: string;
  status?: 'SENDING' | 'SENT' | 'DELIVERED' | 'SEEN';
  mediaUrl?: string | null;
}

interface MessageBubbleProps {
  message: MessageItem;
  isMyMessage: boolean;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isMyMessage }) => {
  const theme = useThemeStore((state) => state.theme);

  const formattedTime = new Date(message.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const renderStatus = () => {
    if (!isMyMessage) return null;
    switch (message.status) {
      case 'SENDING': return '🕒';
      case 'SENT': return '✓';
      case 'DELIVERED': return '✓✓';
      case 'SEEN': return '✓✓';
      default: return '✓';
    }
  };

  return (
    <View
      style={[
        styles.container,
        isMyMessage ? styles.myMessageContainer : styles.otherMessageContainer,
      ]}
    >
      <View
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
          {isMyMessage && (
            <Text
              style={[
                styles.statusText,
                { color: message.status === 'SEEN' ? '#38BDF8' : 'rgba(255,255,255,0.8)' },
              ]}
            >
              {' '}{renderStatus()}
            </Text>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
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
    maxWidth: '78%',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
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
  statusText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
});
