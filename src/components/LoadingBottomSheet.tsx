import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';


export default function LoadingBottomSheet() {
  return (
     
    <View style={styles.cardWrapper}>
      <View style={styles.cutoutTopMail} />
      <View style={styles.topNotch} />

      <View style={styles.priceCard}>
        <View style={styles.cutoutTop} />
        <View style={styles.cutoutBottom} />
        <Text style={styles.headingText}>Loading Details</Text>
        <ActivityIndicator size="large" color="#000000" />

        <View></View>
      </View>
    </View>
    
  );
}

const styles = StyleSheet.create({
  gif: { width: 200, height: 200 },
  headingText: {
    fontFamily: 'PlusJakartaSans-Bold', // Or 'PlusJakartaSans' if bold is handled by fontWeight
    fontWeight: '700',                  // Optional if the font file handles weight
    fontSize: 34,
    lineHeight: 34,                     // 100% of font size
    letterSpacing: 0,
    textAlign: 'center',
    textTransform: 'capitalize',
  },
  priceCard: {
    backgroundColor: '#ffec89',
    marginVertical:70,
    marginHorizontal:20,
    borderRadius: 30,
    padding: 30,
    position: 'relative',
    overflow: 'hidden',
  },
  cutoutBottom: {
    position: 'absolute',
    bottom: 0,
    left: '45%',
    width: 120,
    height: 25,
    backgroundColor: '#1c1c1e',
    borderTopLeftRadius: 999,
    borderTopRightRadius: 999,
    transform: [{ translateX: -24 }, { translateY: 12 }],
    zIndex: 10,
  },
  cutoutTop: {
    position: 'absolute',
    top: 0,
    left: '45%',
    width: 120,
    height: 25,
    backgroundColor: '#1c1c1e',
    borderBottomLeftRadius: 999,
    borderBottomRightRadius: 999,
    transform: [{ translateX: -24 }, { translateY: -12 }],
    zIndex: 10,
  },
  cardWrapper: {
    backgroundColor: '#1c1c1e',
    borderRadius: 40,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    padding: 16,
    width: '100%',
    position: 'relative',
  },
  topNotch: {
    position: 'absolute',
    top: 12,
    left: '53%',
    width: 96,
    height: 15,
    backgroundColor: '#fff',
    borderRadius: 999,
    opacity: 0.3,
    transform: [{ translateX: -48 }, { translateY: -5 }],
  },
  cutoutTopMail: {
    position: 'absolute',
    top: 10,
    left: '45%',
    width: 160,
    height: 15,
    backgroundColor: '#fff',
    borderBottomLeftRadius: 440,
    borderBottomRightRadius: 440,
    transform: [{ translateX: -50 }, { translateY: -12 }],
    zIndex: 10,
  },
  
});
