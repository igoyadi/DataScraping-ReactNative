// @ts-nocheck
import React, { useState, useRef, useMemo, useEffect,useCallback } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Dimensions,
  Pressable,
  Modal,
  Alert,
  BackHandler,
} from 'react-native';
import WebView from 'react-native-webview';
import { savePrice, fetchPrice } from '../service/priceService';
import BottomSheetDisplay from './BottomSheetDisplay';
import LoadingBottomSheet from './LoadingBottomSheet';
const windowWidth = Dimensions.get('window').width;
const itemsPerRow = 4;
const circleSize = windowWidth * 0.2; // 20% of screen width

const EcomTile = ({ merchant, onPress }) => {
  const { name = '', categories = [], logoUrl = '' } = merchant;

  const [expanded, setExpanded] = useState(false);
  const [webUri, setWebUri] = useState(null);
  const [isProductPg, setsProductPg] = useState(false);
  const [bottomSheetData, setBottomSheetData] = useState(null);
  const [lastMessageHash, setLastMessageHash] = useState(null);
  const canGoBackRef = useRef(false);
  const webViewRef = useRef(null);
  const lastInjectedUrlRef = useRef(null);

  const categoriesWithMore = useMemo(() => {
    const cats = [...categories];
    if (!cats.some(c => c.title === 'More')) {
      cats.push({
        title: 'More',
        imageUrl: 'https://img.icons8.com/fluency/96/000000/more.png',
      });
    }
    return cats;
  }, [categories]);

  const visibleCategories = expanded
    ? categoriesWithMore
    : categoriesWithMore.slice(0, 7);

  const rows = useMemo(() => {
    const result = [];
    for (let i = 0; i < visibleCategories.length; i += itemsPerRow) {
      result.push(visibleCategories.slice(i, i + itemsPerRow));
    }
    return result;
  }, [visibleCategories]);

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
  

  useEffect(() => {
    if (!webUri || !webViewRef.current) return;

    const injectScript = () => {
      if (webUri.includes('/p/itm') && webUri !== lastInjectedUrlRef.current) {
        lastInjectedUrlRef.current = webUri;
        webViewRef.current.injectJavaScript(injectedScraper);
      }
    };

    injectScript();
  }, [webUri]);
  const onBackPress = () => {
    if (canGoBackRef.current && webViewRef.current) {
      webViewRef.current.goBack();
      setsProductPg(false);
    } else {
      setWebUri(null);
      setBottomSheetData(null);
      setsProductPg(false); 
    }
    return true;
  };
  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => backHandler.remove();
  }, []);
  const handleCloseWebView = () => {
    setWebUri(null);
    setBottomSheetData(null);
    setsProductPg(false);
  };


  return (
    <View style={styles.container}>
      <Pressable onPress={onPress}>
        <View style={styles.headerRow}>
          <Image source={{ uri: logoUrl }} style={styles.logo} />
          <Text style={styles.headerText}>Buy on {name}</Text>
        </View>
      </Pressable>

      {rows.map((row, rowIdx) => (
        <View
          key={`row-${rowIdx}`}
          style={[
            styles.row,
            { justifyContent: row.length < 3 ? 'flex-start' : 'space-between' },
          ]}
        >
          {row.map((cat, idx) => (
            <Pressable
              key={`cat-${idx}`}
              style={styles.circle}
              onPress={() => {
                setLastMessageHash(null);
                setBottomSheetData(null);
                setsProductPg(false);
                setWebUri(cat.productPageUrl);
              }}
            >
              <Image
                source={{ uri: cat.imageUrl }}
                style={styles.categoryImage}
              />
              <Text style={styles.categoryTitle}>{cat.title}</Text>
            </Pressable>
          ))}
        </View>
      ))}

      {categoriesWithMore.length > 7 && (
        <Pressable
          onPress={() => setExpanded(!expanded)}
          style={styles.viewMoreBtn}
        >
          <Text style={styles.viewMoreText}>
            {expanded ? 'View less' : 'View more'}
          </Text>
        </Pressable>
      )}

      {/* WebView Modal */}
      <Modal
        visible={!!webUri}
        animationType="slide"
        onRequestClose={() => {
          onBackPress()
        }}
      >
        <View style={{ flex: 1 }}>
          <Pressable style={styles.closeBtn} onPress={handleCloseWebView}>
            <Text style={styles.closeText}>✕</Text>
          </Pressable>
          {webUri && (
            <WebView
              ref={webViewRef}
              source={{ uri: webUri }}
              startInLoadingState
              onMessage={handleScrapedMessage}
              onNavigationStateChange={({ url, canGoBack }) => {
                
                canGoBackRef.current = canGoBack;

                if (
                  url.includes('/p/itm') &&
                  url !== lastInjectedUrlRef.current
                ) {
                  lastInjectedUrlRef.current = url;
                  webViewRef.current?.injectJavaScript(injectedScraper);
                }
                if(!url.includes('/p/itm')){
                  setsProductPg(false);
                }
              }}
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

export default React.memo(EcomTile);

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  logo: {
    height: 30,
    width: 30,
    borderRadius: 40,
  },
  headerText: {
    marginLeft: 10,
    fontSize: 16,
    fontWeight: '700',
    color: '#212121',
  },
  row: {
    flexDirection: 'row',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  circle: {
    width: circleSize,
    alignItems: 'center',
  },
  categoryImage: {
    width: circleSize * 0.8,
    height: circleSize * 0.8,
    borderRadius: circleSize * 0.4,
    backgroundColor: '#FFF',
  },
  categoryTitle: {
    marginTop: 6,
    fontSize: 12,
    color: '#616161',
    textAlign: 'center',
    textTransform: 'capitalize',
  },
  viewMoreBtn: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  viewMoreText: {
    color: '#6C33DB',
    fontSize: 14,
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
