import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { DimensionValue } from 'react-native';

export const SkeletonBox = ({
  width,
  height,
  borderRadius = 8,
  style,
}: {
  width: DimensionValue;
  height: DimensionValue;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}) => {
  return (
    <View style={[styles.skeleton, { width, height, borderRadius }, style]} />
  );
};

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },
});
