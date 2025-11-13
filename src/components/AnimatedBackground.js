import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';
import { colors } from '../theme/colors';

const { width, height } = Dimensions.get('window');

export default function AnimatedBackground() {
  const bubbles = useRef(
    Array.from({ length: 15 }, () => ({
      x: new Animated.Value(Math.random() * width),
      y: new Animated.Value(height + 50),
      size: new Animated.Value(Math.random() * 40 + 20),
      opacity: new Animated.Value(Math.random() * 0.4 + 0.2),
      duration: Math.random() * 3000 + 4000,
    }))
  ).current;

  useEffect(() => {
    const animations = bubbles.map((bubble, index) => {
      return Animated.loop(
        Animated.sequence([
          Animated.delay(index * 200),
          Animated.timing(bubble.y, {
            toValue: -100,
            duration: bubble.duration,
            useNativeDriver: true,
          }),
          Animated.timing(bubble.y, {
            toValue: height + 50,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      );
    });

    Animated.parallel(animations).start();
  }, []);

  const getBubbleColor = (index) => {
    const colorIndex = index % 3;
    if (colorIndex === 0) return colors.bubble1; // Roxo
    if (colorIndex === 1) return colors.bubble2; // Azul
    return colors.bubble3; // Rosa
  };

  return (
    <View style={styles.container}>
      {bubbles.map((bubble, index) => (
        <Animated.View
          key={index}
          style={[
            styles.bubble,
            {
              left: bubble.x,
              transform: [{ translateY: bubble.y }],
              width: bubble.size,
              height: bubble.size,
              borderRadius: bubble.size,
              backgroundColor: getBubbleColor(index),
              opacity: bubble.opacity,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  bubble: {
    position: 'absolute',
  },
});

