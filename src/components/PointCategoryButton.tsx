import React from 'react';
import { StyleSheet, Text, TouchableOpacity, ActivityIndicator, StyleProp, TextStyle } from 'react-native';

import { theme } from '@constants';

/**
 * A point category total (e.g. "Prof 3") that toggles the list of events behind it.
 */
const PointCategoryButton: React.FC<{
  label: string;
  value: React.ReactText;
  loading: boolean;
  selected: boolean;
  valueStyle?: StyleProp<TextStyle>;
  onPress(): void;
}> = ({ label, value, loading, selected, valueStyle, onPress }) => {
  return (
    <TouchableOpacity
      style={[styles.container, selected && styles.containerSelected]}
      activeOpacity={0.6}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ expanded: selected }}
    >
      <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
      {loading ? (
        <ActivityIndicator style={styles.loader} color={theme.COLORS.PRIMARY} />
      ) : (
        <Text style={[styles.value, valueStyle]}>{value}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginRight: 24,
    paddingBottom: 4,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent'
  },
  containerSelected: {
    borderBottomColor: theme.COLORS.PRIMARY
  },
  label: {
    fontFamily: 'OpenSans-SemiBold',
    fontSize: 13,
    textTransform: 'uppercase',
    color: theme.COLORS.GRAY
  },
  labelSelected: {
    color: theme.COLORS.PRIMARY
  },
  value: {
    marginTop: 4,
    fontFamily: 'OpenSans',
    fontSize: 15
  },
  loader: {
    alignSelf: 'flex-start'
  }
});

export default PointCategoryButton;
