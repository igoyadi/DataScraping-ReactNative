// @ts-nocheck
import React, {
  useState,
  useRef,
  useCallback,
  useMemo,
  useEffect,
} from 'react';
import {
  BackHandler,
  View,
  Text,
  FlatList,
  StyleSheet,
  Modal,
  Pressable,
  Alert,
} from 'react-native';
import WebView from 'react-native-webview';
import ProductTile from './ProductTile';
import { savePrice, fetchPrice } from '../service/priceService';
import BottomSheetDisplay from './BottomSheetDisplay';
import LoadingBottomSheet from './LoadingBottomSheet';

const LatestPurchasesTile = ({ products = [], onRemove = () => {} }) => {
  const [webUri, setWebUri] = useState(null);
  const [lastMessageHash, setLastMessageHash] = useState(null);
  const [bottomSheetData, setBottomSheetData] = useState(null);
  const [isProductPg, setsProductPg] = useState(false);
  const webViewRef = useRef(null);
  const canGoBackRef = useRef(false);
  const lastInjectedUrlRef = useRef(null);

  const injectedScraper = `
  (function() {
    let messageSent = false;
    function getPriceFromText(text) {
      const match = text.match(/₹[\\d,]+/);
      return match ? match[0] : null;
    }
  
    function getScrapedData() {
      const h1El = document.querySelector('h1._1i2djtdx');
      const fullTitle = h1El ? h1El.innerText.trim() : 'No Title Found';
      const productTitle = fullTitle.slice(0, 20);
      let wowDealPrice = 'No Price Found';
      const wowPriceContainers = Array.from(document.querySelectorAll('.css-1rynq56.r-173mn98')); 
      for (const div of wowPriceContainers) {
        const text = div.innerText;
        if (text.includes('₹')) {
          wowDealPrice = getPriceFromText(text);
          break;
        }
      } 
      return {
        productTitle,
        wowDealPrice: wowDealPrice,
      };
    }
    function onLoad(callback) {
      if (document.readyState === 'complete') {
        callback();
      } else {
        window.addEventListener('load', callback);
      }
    }
  
    onLoad(() => {
      const isProductPage = window.location.href.includes('/p/itm');
      if (!isProductPage) return;
  
      let attempts = 0;
      const maxAttempts = 30;
      const interval = 1000;
  
      const tryScrape = () => {
        if (messageSent) return;
  
        const data = getScrapedData();
        const hasData = data.productTitle && (data.wowDealPrice !== 'No Price Found' );
  
        if (hasData || attempts >= maxAttempts) {
          messageSent = true;
          window.ReactNativeWebView?.postMessage(JSON.stringify(data));
        } else {
          attempts++;
          setTimeout(tryScrape, interval);
        }
      };
  
      tryScrape();
    });
  })();
  true;
  `;

  const handleScrapedMessage = useCallback(
    async event => {
      try {
        setsProductPg(true);
        const scrapedData = JSON.parse(event.nativeEvent.data);
        const hash = JSON.stringify(scrapedData);
        if (hash === lastMessageHash) return;

        setLastMessageHash(hash);

        const { productTitle, wowDealPrice } = scrapedData;
        

        if (!productTitle || !wowDealPrice) {
          Alert.alert('Invalid scraped data', 'Missing title or price.');
          return;
        }

   
        await savePrice(productTitle, wowDealPrice);


        const apiData = await fetchPrice(productTitle);

        setBottomSheetData({
          productTitle: productTitle,
          flipkartPrice: apiData.flipkartPrice,
          wowDealPrice: apiData.wowDealPrice,
          savingsPercentage: apiData.savingsPercentage,
          productImgUri: apiData.productImgUri || '', // ensure this exists
        });
      } catch (err) {
        console.error('Error in handleScrapedMessage:', err);
        Alert.alert('Error', err.message || 'Something went wrong');
      }
    },
    [lastMessageHash],
  );

  const handleProductPress = useCallback(url => {
    setWebUri(url);
    lastInjectedUrlRef.current = null;
  }, []);
  const onBackPress = () => {
    if (canGoBackRef.current && webViewRef.current) {
      webViewRef.current.goBack();
      setsProductPg(false);
    } else {
      setWebUri(null);
      setBottomSheetData(null);
      setsProductPg(false); // Reset loading state
    }
    return true;
  };
  const handleCloseWebView = () => {
    setWebUri(null);
    setBottomSheetData(null);
    setsProductPg(false);
  };

  const handleWebViewNavigationChange = useCallback(
    ({ url, canGoBack }) => {
      canGoBackRef.current = canGoBack;

      const isProductPage = url.includes('/p/itm');
      if (isProductPage && url !== lastInjectedUrlRef.current) {
        lastInjectedUrlRef.current = url;
        webViewRef.current?.injectJavaScript(injectedScraper);
      }
      if (!isProductPage) {
        setsProductPg(false);
      }
    },
    [injectedScraper],
  );
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      onBackPress,
    );
    return () => backHandler.remove();
  }, []);

  if (!products.length) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>See what others are buying</Text>
      <FlatList
        horizontal
        data={products}
        keyExtractor={item => item.id.toString()}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <ProductTile
            product={item}
            onPress={() => handleProductPress(item.productPageUrl)}
            onRemove={() => onRemove(item.id)}
          />
        )}
      />

      {/* WebView Modal */}
      <Modal
        visible={!!webUri}
        animationType="slide"
        onRequestClose={() => {
          onBackPress();
        }}
      >
        <View style={styles.modalContainer}>
          <Pressable style={styles.closeBtn} onPress={handleCloseWebView}>
            <Text style={styles.closeText}>✕</Text>
          </Pressable>
          {webUri && (
            <WebView
              ref={webViewRef}
              source={{ uri: webUri }}
              startInLoadingState
              onMessage={handleScrapedMessage}
              onNavigationStateChange={handleWebViewNavigationChange}
            />
          )}
          {isProductPg ? (
            bottomSheetData ? (
              <BottomSheetDisplay
                key={`${bottomSheetData.productTitle}-${Date.now()}`}
                data={bottomSheetData}
              />
            ) : (
              <LoadingBottomSheet />
            )
          ) : null}
        </View>
      </Modal>
    </View>
  );
};

export default LatestPurchasesTile;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F2F2F2',
    paddingVertical: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#212121',
    marginLeft: 16,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  modalContainer: {
    flex: 1,
  },
  closeBtn: {
    position: 'absolute',
    zIndex: 2,
    top: 40,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 16,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    color: '#FFF',
    fontSize: 18,
  },
});
