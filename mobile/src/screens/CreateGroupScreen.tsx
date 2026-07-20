import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useThemeStore } from '../store/useThemeStore';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Avatar } from '../components/Avatar';

export const CreateGroupScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const theme = useThemeStore((state) => state.theme);
  const [groupName, setGroupName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!groupName.trim()) {
      Alert.alert('Validation Error', 'Please enter a group name');
      return;
    }

    setLoading(true);
    try {
      Alert.alert('Group Created', `Group "${groupName}" created successfully!`);
      navigation.goBack();
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Could not create group');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Avatar size={70} />
        <Text style={[styles.title, { color: theme.colors.text }]}>New Group</Text>
      </View>

      <Input
        label="Group Name"
        placeholder="Enter group subject"
        value={groupName}
        onChangeText={setGroupName}
      />

      <Input
        label="Group Description (Optional)"
        placeholder="Add group description"
        value={description}
        onChangeText={setDescription}
        multiline
      />

      <Button title="Create Group" onPress={handleCreate} loading={loading} style={{ marginTop: 20 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 50,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginTop: 12,
  },
});
