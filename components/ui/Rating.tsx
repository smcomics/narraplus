import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';

const Rating = ({
  rating,
  starSize = 12,
}: {
  rating: number;
  starSize?: number;
}) => {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 !== 0;

  for (let i = 0; i < 5; i++) {
    if (i < fullStars) {
      stars.push(
        <Ionicons key={i} name="star" size={starSize} color="#FFD700" />
      );
    } else if (i === fullStars && hasHalfStar) {
      stars.push(
        <Ionicons key={i} name="star-half" size={starSize} color="#FFD700" />
      );
    } else {
      stars.push(
        <Ionicons key={i} name="star-outline" size={starSize} color="#FFD700" />
      );
    }
  }
  return <View style={styles.starsContainer}>{stars}</View>;
};

export default Rating;

const styles = StyleSheet.create({
  starsContainer: {
    flexDirection: 'row',
    gap: 2,
  },
});
