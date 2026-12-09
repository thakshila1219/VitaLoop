
import React from 'react';

import {
  View,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import { useLoader } from '../hooks/useLoader';

export default function Loader() {
  const { loading } = useLoader();

  if (!loading) {
    return null;
  }

  return (
    <View style={styles.overlay}>
      <ActivityIndicator size="large" color="#168C70" />
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
  ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
    elevation: 999,
  },
});
