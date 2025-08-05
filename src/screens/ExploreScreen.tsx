// @ts-nocheck
import React, { useState,useCallback ,useRef,useEffect} from 'react';
import {
  SectionList,
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  BackHandler,
  Alert
} from 'react-native';
import WebView from 'react-native-webview';
import Background from '../components/Background';
import SearchBar from '../components/SearchBar';
import EcomTile from '../components/EcomTile';
import LatestPurchasesTile from '../components/LatestPurchasesTile';
import LoadingBottomSheet from '../components/LoadingBottomSheet';
import { savePrice, fetchPrice } from '../service/priceService';
import BottomSheetDisplay from '../components/BottomSheetDisplay';
// ---------- mock data ---------- //
const MOCK_MERCHANTS = [
  {
    id: 'flipkart',
    name: 'Flipkart',
    logoUrl:
      'https://www.citypng.com/public/uploads/preview/hd-flipkart-round-logo-icon-transparent-png-701751694966204grvmunpzzf.png',
    websiteUrl: 'https://www.flipkart.com',
    categories: [
      {
        title: 'Mobiles',
        imageUrl: 'https://img.icons8.com/fluency/96/iphone-x.png',
        productPageUrl: 'https://www.flipkart.com/mobile-phones-store',
      },
      {
        title: 'Fashion',
        imageUrl:
          'https://photo-cdn2.icons8.com/5-TM0TBn2MG_IrbA7Pn5I9ZbCV2t8i-WmyZNh6m3nKE/rs:fit:576:385/czM6Ly9pY29uczgu/bW9vc2UtcHJvZC5h/c3NldHMvYXNzZXRz/L3NhdGEvb3JpZ2lu/YWwvNzkzLzhhMTIw/Mjg5LWIyMmItNGI1/Yy05ZWQzLWZlZDVh/YzE0MDRjZC5qcGc.webp',
        productPageUrl: 'https://www.flipkart.com/clothing/pr?sid=2oq',
      },
      {
        title: 'Electronics',
        imageUrl: 'https://img.icons8.com/fluency/96/000000/laptop.png',
        productPageUrl:
          'https://www.flipkart.com/flipkart-electronics-new-store',
      },
      {
        title: 'Home',
        imageUrl: 'https://img.icons8.com/fluency/96/000000/sofa.png',
        productPageUrl: 'https://www.flipkart.com/furniture-store',
      },
      {
        title: 'Beauty',
        imageUrl:
          'https://photo-cdn2.icons8.com/4vvSfsIqLqnZk9FRQx-5gU4hNZ8PMElu0ufJB63oEQY/rs:fit:576:385/czM6Ly9pY29uczgu/bW9vc2UtcHJvZC5h/c3NldHMvYXNzZXRz/L3NhdGEvb3JpZ2lu/YWwvNDMyL2MwZDhi/NWI5LTFmZmItNGNh/Yy05YTg0LTY3NGRi/ZjQxZTFkYS5qcGc.webp',
        productPageUrl:
          'https://www.flipkart.com/beauty-and-personal-care/pr?sid=t06',
      },
      {
        title: 'Toys',
        imageUrl: 'https://img.icons8.com/fluency/96/000000/teddy-bear.png',
        productPageUrl: 'https://www.flipkart.com/toys-online-store',
      },
    ],
  },
];

const MOCK_PRODUCTS = [
  {
    id: 1,
    title: 'iPhone 14',
    imageUrl: 'https://m.media-amazon.com/images/I/61BGE6iu4AL._AC_UY218_.jpg',
    price: 79999,
    productPageUrl:
      'https://www.flipkart.com/apple-iphone-14-starlight-128-gb/p/itm3485a56f6e676?pid=MOBGHWFHABH3G73H',
  },
  {
    id: 2,
    title: 'Nike Sneakers',
    imageUrl:
      'https://static.nike.com/a/images/t_PDP_936_v1/f_auto,q_auto:eco/44f222ab-96b6-43b9-82e7-9a1bd888611d/NIKE+COURT+VISION+LO.png',
    price: 4599,
    productPageUrl:
      'https://www.flipkart.com/nike-blazer-low-platform-sneakers-women/p/itm23e5c1871e94d?pid=SHOGTHZ23WDFHHYM',
  },
  {
    id: 3,
    title: 'Dell Laptop',
    imageUrl:
      'https://5.imimg.com/data5/ND/GA/MY-44419499/dell-mini-laptop.jpg',
    price: 55999,
    productPageUrl:
      'https://www.flipkart.com/dell-latitude-3440-2024-intel-core-i3-12th-gen-1215u-8-gb-512-gb-ssd-windows-11-pro-business-laptop/p/itm7f265faf0871e?pid=COMH5G3F8BGPNY9N',
  },
  {
    id: 4,
    title: 'Wrist Watch',
    imageUrl:
      'https://www.vaerwatches.com/cdn/shop/files/38-wristWrist-Shot-Lime.jpg?v=1712715073&width=600',
    price: 2499,
    productPageUrl:
      'https://www.flipkart.com/lorenz-mk-4087r-date-dial-analog-watch-blue-magnetic-lock-strap-men/p/itm50682d1116646?pid=WATGZDGQF8GYFA5Y',
  },
];

const ExploreScreen = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState(MOCK_PRODUCTS);
  const [webUri, setWebUri] = useState(null);
  const [bottomSheetData, setBottomSheetData] = useState(null);
  const [isProductPg, setsProductPg] = useState(false);
  const [lastMessageHash, setLastMessageHash] = useState(null);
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
const handleWebViewNavigationChange = useCallback(({ url, canGoBack }) => {
  canGoBackRef.current = canGoBack;
  const isProductPage = url.includes('/p/itm');
  if (isProductPage && url !== lastInjectedUrlRef.current) {
    lastInjectedUrlRef.current = url;
    webViewRef.current?.injectJavaScript(injectedScraper);
  }
}, [injectedScraper]);
const handleCloseWebView = () => {
  setWebUri(null);
  setBottomSheetData(null);
  setsProductPg(false);
};

  const onSubmitSearch = () => {
    setWebUri('https://www.flipkart.com/search?q=' + searchQuery);
    setSearchQuery('');
  };
  const handleMerchantPress = useCallback((url) => {
    setWebUri(url);
  }, []);

  const handleRemoveProduct = useCallback((id) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  }, []);
  const sections = [
    { title: 'Merchants', data: MOCK_MERCHANTS },
    { title: 'Latest Purchases', data: products.length ? [products] : [] },
  ];
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      onBackPress,
    );
    return () => backHandler.remove();
  }, []);

 
  return (
    <Background>
      <SectionList
        initialNumToRender={5}
        windowSize={5}
        sections={sections}
        keyExtractor={(item, index) =>
          Array.isArray(item)
            ? 'product-group'
            : item?.id?.toString() || `item-${index}`
        }
        renderItem={({ item, section }) => {
          if (section.title === 'Merchants') {
            return (
              <EcomTile
                merchant={item}
                onPress={() => handleMerchantPress(item.websiteUrl)}
              />
            );
          }

          if (section.title === 'Latest Purchases') {
            return (
              <LatestPurchasesTile
                products={item}
                onRemove={handleRemoveProduct}
              />
            );
          }

          return null;
        }}
        ListHeaderComponent={
          <>
            <HeaderSection />
            <SearchBar
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmit={onSubmitSearch}
              placeholder="Search products, categories, ..."
            />
          </>
        }
        contentContainerStyle={{ paddingBottom: 32 }}
      />

      {/* WebView modal */}
      <Modal visible={!!webUri} animationType="slide" onRequestClose={() => {
          onBackPress()
        }}>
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
    </Background>
  );
};

export default ExploreScreen;

// ---------------- internal components ---------------- //
const HeaderSection = () => {
  return (
    <View style={headerStyles.container}>
      <Text style={headerStyles.welcomeText}>Welcome!</Text>
    </View>
  );
};

const headerStyles = StyleSheet.create({
  container: {
    marginTop: 20,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#212121',
  },
  walletBtn: {
    height: 36,
    width: 36,
    borderRadius: 18,
    backgroundColor: '#F1F1F1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  walletText: {
    fontSize: 18,
    fontWeight: '700',
  },
});

const styles = StyleSheet.create({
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
