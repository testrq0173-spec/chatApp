import React from 'react';
import { View, Image, StyleSheet, TouchableOpacity, Text } from 'react-native';

export const MediaViewerScreen: React.FC<{ route: any; navigation: any }> = ({ route, navigation }) => {
  const { mediaUrl } = route.params || {};

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeButton}>
        <Text style={styles.closeText}>✕ Close</Text>
      </TouchableOpacity>

      {mediaUrl ? (
        <Image source={{ uri: mediaUrl }} style={styles.mediaImage} />
      ) : (
        <Text style={styles.errorText}>No media available</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
    padding: 10,
  },
  closeText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  mediaImage: {
    width: '100%',
    height: '80%',
    resizeMode: 'contain',
  },
  errorText: {
    color: '#94A3B8',
    fontSize: 16,
  },
});
