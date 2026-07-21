import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  FlatList,
  TextInput,
} from 'react-native';
import { Search, X, ChevronDown } from 'lucide-react-native';
import { useThemeStore } from '../store/useThemeStore';

export interface Country {
  name: string;
  flag: string;
  code: string;
  dialCode: string;
}

export const COUNTRIES: Country[] = [
  { name: 'India', flag: '🇮🇳', code: 'IN', dialCode: '+91' },
  { name: 'United States', flag: '🇺🇸', code: 'US', dialCode: '+1' },
  { name: 'United Kingdom', flag: '🇬🇧', code: 'GB', dialCode: '+44' },
  { name: 'Canada', flag: '🇨🇦', code: 'CA', dialCode: '+1' },
  { name: 'Australia', flag: '🇦🇺', code: 'AU', dialCode: '+61' },
  { name: 'Germany', flag: '🇩🇪', code: 'DE', dialCode: '+49' },
  { name: 'France', flag: '🇫🇷', code: 'FR', dialCode: '+33' },
  { name: 'Japan', flag: '🇯🇵', code: 'JP', dialCode: '+81' },
  { name: 'Singapore', flag: '🇸🇬', code: 'SG', dialCode: '+65' },
  { name: 'United Arab Emirates', flag: '🇦🇪', code: 'AE', dialCode: '+971' },
  { name: 'Saudi Arabia', flag: '🇸🇦', code: 'SA', dialCode: '+966' },
  { name: 'Brazil', flag: '🇧🇷', code: 'BR', dialCode: '+55' },
  { name: 'Mexico', flag: '🇲🇽', code: 'MX', dialCode: '+52' },
  { name: 'Italy', flag: '🇮🇹', code: 'IT', dialCode: '+39' },
  { name: 'Spain', flag: '🇪🇸', code: 'ES', dialCode: '+34' },
  { name: 'Netherlands', flag: '🇳🇱', code: 'NL', dialCode: '+31' },
  { name: 'Switzerland', flag: '🇨🇭', code: 'CH', dialCode: '+41' },
  { name: 'China', flag: '🇨🇳', code: 'CN', dialCode: '+86' },
  { name: 'South Korea', flag: '🇰🇷', code: 'KR', dialCode: '+82' },
  { name: 'Indonesia', flag: '🇮🇩', code: 'ID', dialCode: '+62' },
  { name: 'Malaysia', flag: '🇲🇾', code: 'MY', dialCode: '+60' },
  { name: 'Philippines', flag: '🇵🇭', code: 'PH', dialCode: '+63' },
  { name: 'Vietnam', flag: '🇻🇳', code: 'VN', dialCode: '+84' },
  { name: 'Thailand', flag: '🇹🇭', code: 'TH', dialCode: '+66' },
  { name: 'Pakistan', flag: '🇵🇰', code: 'PK', dialCode: '+92' },
  { name: 'Bangladesh', flag: '🇧🇩', code: 'BD', dialCode: '+880' },
  { name: 'Sri Lanka', flag: '🇱🇰', code: 'LK', dialCode: '+94' },
  { name: 'Nepal', flag: '🇳🇵', code: 'NP', dialCode: '+977' },
  { name: 'South Africa', flag: '🇿🇦', code: 'ZA', dialCode: '+27' },
  { name: 'Nigeria', flag: '🇳🇬', code: 'NG', dialCode: '+234' },
  { name: 'Egypt', flag: '🇪🇬', code: 'EG', dialCode: '+20' },
];

export const DEFAULT_COUNTRY = COUNTRIES[0]; // India 🇮🇳 +91

interface Props {
  selectedCountry: Country;
  onSelectCountry: (country: Country) => void;
}

export const CountryPickerTrigger: React.FC<Props> = ({ selectedCountry, onSelectCountry }) => {
  const theme = useThemeStore((state) => state.theme);
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCountries = COUNTRIES.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.dialCode.includes(searchQuery) ||
      c.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <TouchableOpacity
        style={[
          styles.triggerBtn,
          { backgroundColor: theme.colors.inputBg, borderColor: theme.colors.border },
        ]}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.flagText}>{selectedCountry.flag}</Text>
        <Text style={[styles.dialCodeText, { color: theme.colors.text }]}>
          {selectedCountry.dialCode}
        </Text>
        <ChevronDown size={16} color={theme.colors.textSecondary} style={{ marginLeft: 4 }} />
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent={true} onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
            <View style={styles.headerRow}>
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Select Country</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X size={22} color={theme.colors.text} />
              </TouchableOpacity>
            </View>

            {/* Search Input */}
            <View style={[styles.searchBox, { backgroundColor: theme.colors.inputBg }]}>
              <Search size={18} color={theme.colors.textSecondary} style={{ marginRight: 8 }} />
              <TextInput
                style={[styles.searchInput, { color: theme.colors.text }]}
                placeholder="Search country or code..."
                placeholderTextColor={theme.colors.textSecondary}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            {/* Country List */}
            <FlatList
              data={filteredCountries}
              keyExtractor={(item) => item.code}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.countryItem, { borderBottomColor: theme.colors.border }]}
                  onPress={() => {
                    onSelectCountry(item);
                    setModalVisible(false);
                    setSearchQuery('');
                  }}
                >
                  <Text style={styles.itemFlag}>{item.flag}</Text>
                  <Text style={[styles.itemName, { color: theme.colors.text }]}>{item.name}</Text>
                  <Text style={[styles.itemDial, { color: theme.colors.primary }]}>{item.dialCode}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  triggerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginRight: 8,
  },
  flagText: {
    fontSize: 20,
    marginRight: 6,
  },
  dialCodeText: {
    fontSize: 15,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    height: '75%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
  countryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  itemFlag: {
    fontSize: 22,
    marginRight: 14,
  },
  itemName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
  },
  itemDial: {
    fontSize: 15,
    fontWeight: '600',
  },
});
