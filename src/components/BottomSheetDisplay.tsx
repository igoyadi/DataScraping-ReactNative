import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ImageSourcePropType,
  
} from 'react-native';

type BottomSheetData = {
  flipkartPrice: number;
  wowDealPrice?: string;
  savingsPercentage: number;
  productImgUri: string;
};

type BottomSheetDisplayProps = {
  data: BottomSheetData;
};

const BottomSheetDisplay: React.FC<BottomSheetDisplayProps> = ({ data }) => {
  const [visible, setVisible] = useState(true);
  const [countdown, setCountdown] = useState(120);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          setVisible(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  if (!visible) return null;

  const minutes = Math.floor(countdown / 60);
  const seconds = countdown % 60;
  const parsedWowDealPrice = parseInt(
    data.wowDealPrice?.replace(/[^\d]/g, '') || `${data.flipkartPrice}`,
    10
  );

  return (
    <View style={styles.cardWrapper}>
      <View style={styles.cutoutTopMail} />
      <View style={styles.topNotch} />

      <View style={styles.timer}>
        <Image
          source={require('../../assets/clock.png') as ImageSourcePropType}
          style={styles.clockIcon}
        />
        <Text style={styles.timerText}>
          {`${minutes}m ${seconds < 10 ? '0' : ''}${seconds}s`}
        </Text>
      </View>

      <View style={styles.priceCard}>
        <View style={styles.cutoutTop} />
        <View style={styles.cutoutBottom} />

        <View>
          <View style={styles.priceRow}>
            <Text style={styles.labelText}>Flipkart Price</Text>
            <Text style={styles.priceValue}>
              ₹{data.flipkartPrice.toLocaleString()}
            </Text>
          </View>

          <View style={styles.priceRow}>
            <View>
              <Text style={styles.headingText}>Piepay Price</Text>
              <View style={styles.priceWithBadge}>
                <Text style={styles.highlightPrice}>
                  ₹{parsedWowDealPrice.toLocaleString()}
                </Text>
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>
                    {data.savingsPercentage}%
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.badgeContainer}>
              <Image source={{ uri: data.productImgUri }} style={styles.productImg} />
            </View>
          </View>
        </View>
      </View>

      <View style={styles.buttonWrapper}>
        <TouchableOpacity style={styles.proceedButton}>
          <Text style={styles.proceedText}>Proceed</Text>
          <Text style={styles.arrow}>»»</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default BottomSheetDisplay;


const styles = StyleSheet.create({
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
  timer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    backgroundColor: '#FFEC89',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 15,
    alignSelf: 'flex-end',
    marginBottom: 16,
  },
  clockIcon: {
    width: 15,
    height: 15,
    marginRight: 4,
  },
  timerText: {
    color: 'black',
    fontWeight: '500',
    fontSize: 14,
  },
  priceCard: {
    backgroundColor: '#ffec89',
    borderRadius: 30,
    padding: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  labelText: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'capitalize',
    textAlign: 'center',
  },
  headingText: {
    fontSize: 20,
    fontWeight: '600',
    textTransform: 'capitalize',
    marginTop: 16,
  },
  priceValue: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12,
  },
  highlightPrice: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceWithBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  discountBadge: {
    backgroundColor: '#fff',
    marginLeft: 10,
    borderRadius: 12,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  discountText: {
    fontSize: 14,
    fontWeight: '600',
  },
  badgeContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#3b82f6',
  },
  productImg: {
    width: 56,
    height: 56,
    borderRadius: 12,
  },
  buttonWrapper: {
    marginTop: 24,
  },
  proceedButton: {
    width: '100%',
    padding: 10,
    backgroundColor: '#fff',
    borderRadius: 999,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    gap: 5,
  },
  proceedText: {
    fontSize: 30,
    fontWeight: '600',
    color: 'black',
   
  },
  arrow: {
    backgroundColor: '#FFEC89',
    height:'100%',
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 999,
    color: 'black',
    fontSize: 30,
    fontWeight: '600',
  },
});
