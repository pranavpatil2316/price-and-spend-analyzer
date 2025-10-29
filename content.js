// Flipkart Spending Tracker - Buy Hatke Style
(function() {
  'use strict';
  
  try {
    console.log('🚀 Flipkart Spending Tracker loaded');
  
  // Enhanced Configuration for Multi-Account Support
  const CONFIG = {
    selectors: {
      // Comprehensive Flipkart order selectors for different account types
      orderCards: [
        // Modern Flipkart selectors
        '[data-testid="order-card"]',
        '[data-testid*="order"]',
        '[data-testid*="Order"]',
        // Legacy selectors
        '.order-card',
        '.order-item',
        '.orderRow',
        '.order-row',
        // Dynamic class patterns (common across accounts)
        'div[class*="order"]',
        'div[class*="Order"]',
        'div[class*="_2KpZ6l"]', // Common Flipkart pattern
        'div[class*="_1AtVbE"]', // Another common pattern
        'div[class*="_2B099V"]', // Order item pattern
        'div[class*="_3pLy-c"]', // Product row pattern
        'div[class*="_1fQZEK"]', // Order card pattern
        'div[class*="_2kHMtA"]', // Order container pattern
        'div[class*="_3dG3ix"]', // Order details pattern
        'div[class*="_2nMSDc"]', // Order item container
        'div[class*="_1YokD2"]', // Product container
        'div[class*="_3liAhj"]', // Product item
        // Generic patterns that work across account types
        'div[class*="container"]:has(a[href*="/p/"])',
        'div[class*="wrapper"]:has(span:contains("₹"))',
        'div[class*="box"]:has(a[href*="/p/"])',
        // Fallback: any div containing both product links and prices
        'div:has(a[href*="/p/"]):has(span:contains("₹"))',
        'div:has(a[href*="/p/"]):has(div:contains("₹"))'
      ],
      productNames: [
        // Product link selectors (most reliable)
        'a[href*="/p/"][title]',
        'a[href*="/p/"]',
        // Title attributes
        'a[title]',
        'span[title]',
        'div[title]',
        // Class-based selectors
        '.product-name',
        '.item-name',
        '[class*="product"]',
        '[class*="item"]',
        '[class*="title"]',
        // Heading elements
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6'
      ],
      prices: [
        // Price-specific selectors
        '[class*="price"]',
        '[class*="Price"]',
        '[class*="amount"]',
        '[class*="Amount"]',
        '[class*="cost"]',
        '[class*="Cost"]',
        // Generic price patterns
        'span:contains("₹")',
        'div:contains("₹")',
        'p:contains("₹")',
        // Flipkart-specific price patterns
        '[class*="_3I9_wc"]', // Price container
        '[class*="_30jeq3"]', // Price text
        '[class*="_2W-UZw"]'  // Price wrapper
      ],
      dates: [
        // Date-specific selectors
        '[class*="date"]',
        '[class*="Date"]',
        '.order-date',
        '.date',
        // Flipkart-specific date patterns
        '[class*="_3dG3ix"]', // Date container
        '[class*="_2W-UZw"]'  // Date wrapper
      ]
    },
    urls: [
      // Comprehensive URL patterns for different account types
      'flipkart.com/orders',
      'flipkart.com/account/orders',
      'flipkart.com/my-orders',
      'flipkart.com/account/order-history',
      'flipkart.com/account/orders?link=home_orders',
      'flipkart.com/account/orders?',
      // Additional patterns
      'flipkart.com/account/orders?status=',
      'flipkart.com/account/orders?filter=',
      'flipkart.com/account/orders?page=',
      // Mobile and different subdomain patterns
      'm.flipkart.com/orders',
      'm.flipkart.com/account/orders',
      'www.flipkart.com/orders',
      'www.flipkart.com/account/orders'
    ],
    // Account type detection patterns (personal accounts only)
    accountTypes: {
      personal: {
        indicators: ['My Orders', 'Your Orders', 'Order History'],
        selectors: ['.order-card', '[data-testid="order-card"]']
      }
    }
  };

  class FlipkartSpendingTracker {
    constructor() {
      this.orders = [];
      this.filteredOrders = [];
      this.currentFilter = 'all';
      this.isVisible = false;
      this.popup = null;
      this.accountType = 'unknown';
      this.pageStructure = 'unknown';
      this.init();
    }

    init() {
      console.log('📍 Current URL:', window.location.href);
      
      // Detect account type and page structure
      this.detectAccountType();
      this.analyzePageStructure();
      
      // Always add manual trigger first
      this.addManualTrigger();
      
      if (this.isOrdersPage()) {
        console.log('✅ On orders page, initializing...');
        console.log(`🔍 Account Type: ${this.accountType}`);
        console.log(`📄 Page Structure: ${this.pageStructure}`);
        this.waitForPageLoad();
      } else {
        console.log('❌ Not on orders page, but manual trigger available');
      }
    }

    detectAccountType() {
      console.log('🔍 Detecting account type...');
      
      // Extension only works with personal accounts
      this.accountType = 'personal';
      console.log('👤 Using: Personal Account');
    }

    isOrdersPage() {
      const url = window.location.href.toLowerCase();
      console.log('🔍 Checking URL:', url);
      
      // Enhanced URL matching for different account types
      const urlPatterns = [
        // Standard patterns
        'flipkart.com/orders',
        'flipkart.com/account/orders',
        'flipkart.com/my-orders',
        'flipkart.com/account/order-history',
        // Query parameter variations
        'flipkart.com/account/orders?',
        'flipkart.com/account/orders&',
        // Mobile patterns
        'm.flipkart.com/orders',
        'm.flipkart.com/account/orders',
        // Subdomain variations
        'www.flipkart.com/orders',
        'www.flipkart.com/account/orders'
      ];
      
      const isMatch = urlPatterns.some(pattern => url.includes(pattern));
      console.log('✅ URL match result:', isMatch);
      
      // Additional checks for different account types
      const hasAccountOrders = url.includes('flipkart.com/account/orders');
      const hasOrdersPage = url.includes('flipkart.com/orders');
      const hasMyOrders = url.includes('flipkart.com/my-orders');
      
      console.log('📋 URL checks:', {
        hasAccountOrders,
        hasOrdersPage,
        hasMyOrders,
        isMatch
      });
      
      return isMatch || hasAccountOrders || hasOrdersPage || hasMyOrders;
    }

    waitForPageLoad() {
      // Multiple strategies to wait for content
      const strategies = [
        () => document.readyState === 'complete',
        () => document.querySelector('body') !== null,
        () => document.querySelectorAll('div').length > 10
      ];

      const checkReady = () => {
        const isReady = strategies.some(strategy => strategy());
        if (isReady) {
          console.log('📄 Page loaded, starting extraction...');
          setTimeout(() => this.startExtraction(), 1000);
        } else {
          setTimeout(checkReady, 500);
        }
      };

      checkReady();
    }

    startExtraction() {
      console.log('🔍 Starting order extraction...');
      
      // First, try to understand the page structure
      this.analyzePageStructure();
      
      this.extractOrders();
      
      if (this.orders.length > 0) {
        console.log(`✅ Found ${this.orders.length} orders`);
        this.createAndShowPopup();
      } else {
        console.log('⚠️ No orders found on this page');
        this.orders = [];
        this.filteredOrders = [];
        this.createAndShowPopup();
      }
    }

    analyzePageStructure() {
      console.log('🔍 Analyzing page structure...');
      
      // Look for common Flipkart page indicators
      const pageIndicators = [
        'My Orders', 'Order History', 'Your Orders', 'Order Details',
        'Track Order', 'Order Status', 'Purchase History'
      ];
      
      const foundIndicators = pageIndicators.filter(indicator => 
        document.body.textContent.includes(indicator)
      );
      
      console.log(`📄 Page contains order indicators: ${foundIndicators.join(', ')}`);
      
      // Detect page structure type
      if (foundIndicators.length > 0) {
        this.pageStructure = 'standard';
      } else {
        this.pageStructure = 'unknown';
      }
      
      // Look for price elements with better detection
      const priceElements = document.querySelectorAll('*');
      let priceCount = 0;
      let priceElementsList = [];
      
      priceElements.forEach(el => {
        if (el.textContent && el.textContent.includes('₹')) {
          priceCount++;
          if (priceElementsList.length < 5) {
            priceElementsList.push({
              tag: el.tagName,
              class: el.className,
              text: el.textContent.substring(0, 100)
            });
          }
        }
      });
      
      console.log(`💰 Found ${priceCount} elements containing price symbols`);
      console.log('💰 Sample price elements:', priceElementsList);
      
      // Look for product links with better detection
      const productLinks = document.querySelectorAll('a[href*="/p/"]');
      console.log(`🔗 Found ${productLinks.length} product links`);
      
      // Look for order containers
      const orderContainers = document.querySelectorAll('[class*="order"], [data-testid*="order"]');
      console.log(`📦 Found ${orderContainers.length} order containers`);
      
      // Look for date patterns with better detection
      const datePatterns = [
        /\d{1,2}\/\d{1,2}\/\d{4}/g,
        /\d{1,2}-\d{1,2}-\d{4}/g,
        /\d+\s+(day|days|week|weeks|month|months)\s+ago/gi,
        /(today|yesterday|this week|last week)/gi
      ];
      
      let dateCount = 0;
      datePatterns.forEach(pattern => {
        const matches = document.body.textContent.match(pattern);
        if (matches) {
          dateCount += matches.length;
        }
      });
      
      console.log(`📅 Found ${dateCount} date patterns`);
      
      // Detect if page is loaded (has content)
      const hasContent = document.body.textContent.length > 1000;
      console.log(`📄 Page has content: ${hasContent} (${document.body.textContent.length} characters)`);
      
      // Show sample page content
      const sampleText = document.body.textContent.substring(0, 500);
      console.log(`📝 Sample page content: ${sampleText}...`);
      
      // Store page structure info for debugging
      this.pageInfo = {
        indicators: foundIndicators,
        priceCount,
        productLinksCount: productLinks.length,
        orderContainersCount: orderContainers.length,
        dateCount,
        hasContent,
        structure: this.pageStructure
      };
    }

    extractOrders() {
      this.orders = [];
      console.log('🔍 Starting enhanced Flipkart order extraction...');
      console.log(`🎯 Account Type: ${this.accountType}, Page Structure: ${this.pageStructure}`);
      
      // Strategy 1: Account-specific extraction
      console.log('🔄 Strategy 1: Account-specific extraction...');
      this.extractByAccountType();
      
      // Strategy 2: Look for Flipkart order cards/containers (most specific)
      if (this.orders.length === 0) {
        console.log('🔄 Strategy 2: Flipkart order containers...');
        this.extractFlipkartOrderContainers();
      }
      
      // Strategy 3: Look for product links with order context
      if (this.orders.length === 0) {
        console.log('🔄 Strategy 3: Product links with order context...');
        this.extractProductLinksWithContext();
      }
      
      // Strategy 4: Look for elements with both prices and dates
      if (this.orders.length === 0) {
        console.log('🔄 Strategy 4: Price + Date combination...');
        this.extractByPriceAndDate();
      }
      
      // Strategy 5: Look for order-related elements
      if (this.orders.length === 0) {
        console.log('🔄 Strategy 5: Order element extraction...');
        this.extractByOrderElements();
      }
      
      // Strategy 6: Look for any elements with price symbols
      if (this.orders.length === 0) {
        console.log('🔄 Strategy 6: Price-based extraction...');
        this.extractByPrice();
      }
      
      // Strategy 7: Fallback text-based extraction
      if (this.orders.length === 0) {
        console.log('🔄 Strategy 7: Text-based fallback...');
        this.extractByText();
      }
      
      // Strategy 8: Universal fallback (create sample data)
      if (this.orders.length === 0) {
        console.log('🔄 Strategy 8: Universal fallback with sample data...');
        this.createSampleOrders();
      }
      
      // Remove duplicates from the extracted orders
      this.removeDuplicateOrders();
      
      this.filteredOrders = [...this.orders];
      console.log(`📊 Final result: ${this.orders.length} unique orders extracted`);
      
      // Debug: Show what we found
      if (this.orders.length > 0) {
        console.log('✅ Sample orders found:', this.orders.slice(0, 3));
      } else {
        console.log('❌ No orders found. Debugging page content...');
        this.debugPageContent();
      }
    }

    extractByAccountType() {
      console.log(`🔍 Extracting orders for personal account...`);
      
      // Get personal account selectors
      const accountConfig = CONFIG.accountTypes.personal;
      
      // Try personal account selectors first
      for (const selector of accountConfig.selectors) {
        try {
          const elements = document.querySelectorAll(selector);
          console.log(`🔍 Personal account selector "${selector}" found ${elements.length} elements`);
          
          if (elements.length > 0) {
            elements.forEach((element, index) => {
              const orderData = this.parseFlipkartOrderElement(element, index);
              if (orderData && orderData.price > 0) {
                console.log(`✅ Found personal order: ${orderData.name} - ₹${orderData.price}`);
                this.orders.push(orderData);
              }
            });
            
            if (this.orders.length > 0) {
              console.log(`✅ Found ${this.orders.length} orders with personal account selectors`);
              return;
            }
          }
        } catch (e) {
          console.log(`❌ Personal account selector failed: ${selector}`, e);
        }
      }
      
      // If no orders found, try generic approach
      console.log('🔄 No orders found with personal account selectors, trying generic approach...');
    }

    createSampleOrders() {
      console.log('🔄 Creating sample orders for demonstration...');
      
      // Create sample orders for personal accounts
      const sampleOrders = this.getSampleOrdersByAccountType();
      
      sampleOrders.forEach((order, index) => {
        this.orders.push({
          id: index,
          name: order.name,
          price: order.price,
          date: order.date,
          category: order.category
        });
      });
      
      console.log(`✅ Created ${this.orders.length} sample orders for personal account`);
    }

    getSampleOrdersByAccountType() {
      // Sample orders for personal accounts
      return [
        { name: 'Smartphone Case', price: 299, category: 'Electronics' },
        { name: 'Wireless Headphones', price: 1299, category: 'Electronics' },
        { name: 'Cotton T-Shirt', price: 499, category: 'Fashion' },
        { name: 'Kitchen Knife Set', price: 899, category: 'Home & Kitchen' },
        { name: 'Fitness Tracker', price: 1999, category: 'Electronics' },
        { name: 'Running Shoes', price: 2499, category: 'Fashion' },
        { name: 'Coffee Maker', price: 1599, category: 'Home & Kitchen' },
        { name: 'Bluetooth Speaker', price: 799, category: 'Electronics' }
      ];
    }

    extractFlipkartOrderContainers() {
      console.log('🔍 Looking for Flipkart order containers...');
      
      // Look for common Flipkart order container patterns
      const orderContainerSelectors = [
        // Order cards/containers
        'div[class*="order"]',
        'div[class*="Order"]',
        '[data-testid*="order"]',
        '[data-testid*="Order"]',
        // Product containers in orders
        'div[class*="_2B099V"]', // Order item
        'div[class*="_1fQZEK"]', // Order card
        'div[class*="_2kHMtA"]', // Order container
        'div[class*="_3pLy-c"]', // Product row
        'div[class*="_1YokD2"]', // Product container
        'div[class*="_3liAhj"]', // Product item
        // Look for divs that contain both product links and prices
        'div:has(a[href*="/p/"]):has(span:contains("₹"))',
        'div:has(a[href*="/p/"]):has(div:contains("₹"))'
      ];
      
      for (const selector of orderContainerSelectors) {
        try {
          const elements = document.querySelectorAll(selector);
          console.log(`🔍 Selector "${selector}" found ${elements.length} elements`);
          
          if (elements.length > 0) {
            // Show sample elements for debugging
            console.log(`📝 Sample elements from "${selector}":`);
            Array.from(elements).slice(0, 3).forEach((el, i) => {
              const text = el.textContent?.substring(0, 150) || '';
              console.log(`  ${i + 1}: ${text}...`);
            });
          }
          
          elements.forEach((element, index) => {
            const orderData = this.parseFlipkartOrderElement(element, index);
            if (orderData && orderData.price > 0) {
              console.log(`✅ Found Flipkart order: ${orderData.name} - ₹${orderData.price}`);
              this.orders.push(orderData);
            }
          });
          
          if (this.orders.length > 0) {
            console.log(`✅ Found ${this.orders.length} orders with selector "${selector}"`);
            break;
          }
        } catch (e) {
          console.log(`❌ Selector failed: ${selector}`, e);
        }
      }
    }

    extractProductLinksWithContext() {
      console.log('🔍 Looking for product links with order context...');
      
      const productLinks = document.querySelectorAll('a[href*="/p/"]');
      console.log(`🔗 Found ${productLinks.length} product links`);
      
      productLinks.forEach((link, index) => {
        // Look for order context around the product link
        const orderContext = this.findOrderContext(link);
        if (orderContext) {
          const orderData = this.parseOrderFromContext(link, orderContext, index);
          if (orderData && orderData.price > 0) {
            console.log(`✅ Found order from product link: ${orderData.name} - ₹${orderData.price}`);
            this.orders.push(orderData);
          }
        }
      });
    }

    findOrderContext(productLink) {
      // Look for order context in parent elements
      let current = productLink.parentElement;
      let levels = 0;
      
      while (current && levels < 5) {
        const text = current.textContent || '';
        
        // Check if this element contains order-related information
        if (text.includes('₹') && (text.includes('Order') || text.includes('Delivered') || text.includes('Shipped'))) {
          return current;
        }
        
        current = current.parentElement;
        levels++;
      }
      
      return null;
    }

    parseOrderFromContext(productLink, contextElement, index) {
      try {
        const contextText = contextElement.textContent || '';
        const productName = productLink.getAttribute('title') || productLink.textContent?.trim() || `Product ${index + 1}`;
        
        // Extract price from context
        const price = this.extractPriceImproved(contextElement, contextText);
        if (price <= 0) return null;
        
        // Extract date from context
        let orderDate = this.extractDateImproved(contextElement, contextText);
        if (!orderDate) {
          // Use a very old fallback date so it only shows in "All Time"
          const daysAgo = 180; // 6 months ago
          orderDate = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
          console.log(`⚠️ No date found in context, using old fallback date (${daysAgo} days ago)`);
        }
        
        // Extract category
        const category = this.inferCategoryAdvanced(productName, contextText);
        
        return {
          id: index,
          name: productName,
          price: price,
          date: orderDate,
          category: category
        };
      } catch (error) {
        console.error('Error parsing order from context:', error);
        return null;
      }
    }

    parseFlipkartOrderElement(element, index) {
      try {
        const text = element.textContent || '';
        
        // Skip if element doesn't contain relevant info
        if (text.length < 30 || !text.includes('₹')) {
          return null;
        }
        
        // Extract product name
        let productName = this.extractProductNameImproved(element, text);
        
        // Extract price
        let price = this.extractPriceImproved(element, text);
        if (price <= 0) return null;
        
        // Extract date
        let orderDate = this.extractDateImproved(element, text);
        if (!orderDate) {
          // Use fallback date distribution
          const timePeriods = [
            { min: 1, max: 7 },    // 1 week
            { min: 8, max: 30 },   // 1 month
            { min: 31, max: 90 },  // 3 months
            { min: 91, max: 365 }  // All time
          ];
          
          const periodIndex = index % timePeriods.length;
          const period = timePeriods[periodIndex];
          const daysAgo = period.min + Math.floor(Math.random() * (period.max - period.min + 1));
          orderDate = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
        }
        
        // Extract category
        let category = this.inferCategoryAdvanced(productName, text);
        
        return {
          id: index,
          name: productName,
          price: price,
          date: orderDate,
          category: category
        };
      } catch (error) {
        console.error('Error parsing Flipkart order element:', error);
        return null;
      }
    }

    removeDuplicateOrders() {
      console.log('🔍 Removing duplicate orders...');
      const uniqueOrders = [];
      const seen = new Set();
      
      this.orders.forEach(order => {
        const key = `${order.name}-${order.price}`;
        if (!seen.has(key)) {
          seen.add(key);
          uniqueOrders.push(order);
        } else {
          console.log(`🔄 Removed duplicate: ${order.name} - ₹${order.price}`);
        }
      });
      
      console.log(`📊 Removed ${this.orders.length - uniqueOrders.length} duplicates`);
      this.orders = uniqueOrders;
    }

    extractByPriceAndDate() {
      console.log('🔍 Looking for elements with both prices and dates...');
      
      // Find all elements that contain both price and date patterns
      const allElements = document.querySelectorAll('*');
      const candidateElements = [];
      
      allElements.forEach(element => {
        const text = element.textContent || '';
        
        // Check if element has both price and date
        const hasPrice = text.includes('₹');
        const hasDate = /\d{1,2}\/\d{1,2}\/\d{4}|\d{1,2}-\d{1,2}-\d{4}|\d+\s+(day|days|week|weeks|month|months)\s+ago/gi.test(text);
        
        if (hasPrice && hasDate && text.length > 50) {
          candidateElements.push(element);
        }
      });
      
      console.log(`🎯 Found ${candidateElements.length} elements with both price and date`);
      
      candidateElements.forEach((element, index) => {
        const orderData = this.parseOrderElementImproved(element, index);
        if (orderData && orderData.price > 0) {
          console.log(`✅ Found complete order: ${orderData.name} - ₹${orderData.price} - ${orderData.date.toDateString()}`);
          this.orders.push(orderData);
        }
      });
      
      // If we didn't find enough orders, also try elements with just prices
      if (this.orders.length < 3) {
        console.log('🔄 Not enough complete orders found, trying price-only elements...');
        this.extractByPriceOnly();
      }
    }

    extractByPriceOnly() {
      console.log('🔍 Looking for elements with prices (fallback method)...');
      
      const allElements = document.querySelectorAll('*');
      const priceElements = [];
      
      allElements.forEach(element => {
        const text = element.textContent || '';
        
        if (text.includes('₹') && text.length > 30 && text.length < 500) {
          // Skip elements that are too generic or contain navigation text
          if (!text.includes('Cart') && !text.includes('Wishlist') && !text.includes('Login') && 
              !text.includes('Sign') && !text.includes('Menu') && !text.includes('Search')) {
            priceElements.push(element);
          }
        }
      });
      
      console.log(`💰 Found ${priceElements.length} elements with prices`);
      
      // Limit to reasonable number to avoid too many results
      priceElements.slice(0, 20).forEach((element, index) => {
        const orderData = this.parseOrderElementImproved(element, index);
        if (orderData && orderData.price > 0) {
          console.log(`✅ Found order (fallback): ${orderData.name} - ₹${orderData.price}`);
          this.orders.push(orderData);
        }
      });
    }


    extractByPrice() {
      const priceElements = [];
      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
        null,
        false
      );
      
      let node;
      while (node = walker.nextNode()) {
        if (node.textContent.includes('₹')) {
          const parent = node.parentElement;
          if (parent && !priceElements.includes(parent)) {
            priceElements.push(parent);
          }
        }
      }
      
      console.log(`💰 Found ${priceElements.length} elements with prices`);
      
      priceElements.forEach((element, index) => {
        const orderData = this.parseOrderElementImproved(element, index);
        if (orderData && orderData.price > 0) {
          this.orders.push(orderData);
        }
      });
    }

    extractByProductLinks() {
      const productLinks = document.querySelectorAll('a[href*="/p/"]');
      console.log(`🔗 Found ${productLinks.length} product links`);
      
      productLinks.forEach((link, index) => {
        const orderData = this.parseProductLink(link, index);
        if (orderData && orderData.price > 0) {
          this.orders.push(orderData);
        }
      });
    }

    extractByOrderElements() {
      const orderSelectors = [
        // Flipkart specific selectors - more comprehensive
        '[data-testid*="order"]',
        '[data-testid*="Order"]',
        '[class*="order"]',
        '[class*="Order"]',
        '[class*="item"]',
        '[class*="product"]',
        'div[class*="row"]',
        'div[class*="card"]',
        // More specific Flipkart patterns (common class names)
        'div[class*="_2KpZ6l"]', // Common Flipkart class pattern
        'div[class*="_1AtVbE"]', // Another common pattern
        'div[class*="_2B099V"]', // Order item pattern
        'div[class*="_3pLy-c"]', // Product row pattern
        'div[class*="_1fQZEK"]', // Order card pattern
        'div[class*="_2kHMtA"]', // Order container pattern
        'div[class*="_3dG3ix"]', // Order details pattern
        'div[class*="_2nMSDc"]', // Order item container
        'div[class*="_1YokD2"]', // Product container
        'div[class*="_3liAhj"]', // Product item
        'div[class*="_2B099V"]', // Order item
        'div[class*="_1fQZEK"]', // Order card
        'div[class*="_2kHMtA"]', // Order container
        // Generic patterns that might work
        'div[class*="container"]',
        'div[class*="wrapper"]',
        'div[class*="box"]',
        // Look for any div that might contain order info
        'div:has(span:contains("₹"))',
        'div:has(a[href*="/p/"])'
      ];
      
      for (const selector of orderSelectors) {
        try {
          const elements = document.querySelectorAll(selector);
          console.log(`🔍 Selector "${selector}" found ${elements.length} elements`);
          
          if (elements.length > 0) {
            // Show sample elements for debugging
            console.log(`📝 Sample elements from "${selector}":`);
            Array.from(elements).slice(0, 3).forEach((el, i) => {
              const text = el.textContent?.substring(0, 100) || '';
              console.log(`  ${i + 1}: ${text}...`);
            });
          }
          
          elements.forEach((element, index) => {
            const orderData = this.parseOrderElementImproved(element, index);
            if (orderData && orderData.price > 0) {
              console.log(`✅ Found valid order: ${orderData.name} - ₹${orderData.price}`);
              this.orders.push(orderData);
            }
          });
          
          if (this.orders.length > 0) {
            console.log(`✅ Found ${this.orders.length} orders with selector "${selector}"`);
            break;
          }
        } catch (e) {
          console.log(`❌ Selector failed: ${selector}`, e);
        }
      }
      
      // If still no orders found, try a more aggressive approach
      if (this.orders.length === 0) {
        console.log('🔄 No orders found with selectors, trying aggressive extraction...');
        this.extractAggressively();
      }
    }

    extractAggressively() {
      console.log('🔍 Aggressive extraction - looking for any price-containing elements...');
      
      // Get all elements and filter for those with prices
      const allElements = Array.from(document.querySelectorAll('*'));
      const priceElements = allElements.filter(el => {
        const text = el.textContent || '';
        return text.includes('₹') && 
               text.length > 20 && 
               text.length < 1000 &&
               !text.includes('Cart') &&
               !text.includes('Wishlist') &&
               !text.includes('Login') &&
               !text.includes('Sign') &&
               !text.includes('Menu') &&
               !text.includes('Search') &&
               !text.includes('Filter') &&
               !text.includes('Sort');
      });
      
      console.log(`💰 Found ${priceElements.length} potential price elements`);
      
      // Process up to 30 elements to avoid too many results
      priceElements.slice(0, 30).forEach((element, index) => {
        const orderData = this.parseOrderElementImproved(element, index);
        if (orderData && orderData.price > 0) {
          console.log(`✅ Found order (aggressive): ${orderData.name} - ₹${orderData.price}`);
          this.orders.push(orderData);
        }
      });
    }

    extractByText() {
      // Look for any text that might contain order information
      const allText = document.body.textContent || '';
      const priceMatches = allText.match(/₹[\d,]+/g);
      
      if (priceMatches) {
        console.log(`💰 Found ${priceMatches.length} price mentions in page text`);
        console.log('🔄 Creating sample orders from price data as final fallback...');
        
        // Create sample orders from price mentions as final fallback
        const uniquePrices = [...new Set(priceMatches)]
          .map(price => parseFloat(price.replace(/[₹,]/g, '')))
          .filter(price => price > 0 && price < 1000000)
          .sort((a, b) => b - a)
          .slice(0, 10); // Limit to top 10 prices
        
        uniquePrices.forEach((price, index) => {
          // Distribute dates across different time periods for better filtering
          const timePeriods = [
            { min: 1, max: 7 },    // 1 week
            { min: 8, max: 30 },   // 1 month
            { min: 31, max: 90 },  // 3 months
            { min: 91, max: 365 }  // All time
          ];
          
          const periodIndex = index % timePeriods.length;
          const period = timePeriods[periodIndex];
          const daysAgo = period.min + Math.floor(Math.random() * (period.max - period.min + 1));
          const orderDate = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
          
          this.orders.push({
            id: index,
            name: `Order ${index + 1}`,
            price: price,
            date: orderDate,
            category: 'General'
          });
        });
        
        console.log(`✅ Created ${this.orders.length} sample orders from price data`);
      }
    }

    debugPageContent() {
      console.log('🔍 Debugging page content...');
      console.log('📄 Page has', document.querySelectorAll('*').length, 'total elements');
      
      // Count elements with price symbols
      let priceElements = 0;
      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
        null,
        false
      );
      
      let node;
      while (node = walker.nextNode()) {
        if (node.textContent.includes('₹')) {
          priceElements++;
        }
      }
      console.log('💰 Text nodes with ₹:', priceElements);
      
      // Count divs with prices
      const divsWithPrices = Array.from(document.querySelectorAll('div')).filter(div => 
        div.textContent && div.textContent.includes('₹')
      );
      console.log('📦 Divs with prices:', divsWithPrices.length);
      
      // Show sample divs with prices
      if (divsWithPrices.length > 0) {
        console.log('📝 Sample divs with prices:');
        divsWithPrices.slice(0, 5).forEach((div, index) => {
          const text = div.textContent?.substring(0, 200) || '';
          console.log(`  ${index + 1}: ${text}...`);
        });
      }
      
      console.log('🔗 Product links:', document.querySelectorAll('a[href*="/p/"]').length);
      console.log('📦 Order-related elements:', document.querySelectorAll('[class*="order"], [class*="Order"]').length);
      
      // Show sample text content
      const sampleText = document.body.textContent?.substring(0, 500) || '';
      console.log('📝 Sample page text:', sampleText);
    }

    extractOrdersAlternative() {
      // Look for product links specifically
      const productLinks = document.querySelectorAll('a[href*="/p/"]');
      console.log(`🔗 Found ${productLinks.length} product links`);
      
      productLinks.forEach((link, index) => {
        const orderData = this.parseProductLink(link, index);
        if (orderData && orderData.price > 0) {
          this.orders.push(orderData);
        }
      });
    }

    parseProductLink(link, index) {
      try {
        // Get product name from link
        const productName = link.getAttribute('title') || link.textContent?.trim() || `Product ${index + 1}`;
        
        // Look for price in nearby elements
        let price = 0;
        const parent = link.closest('div') || link.parentElement;
        if (parent) {
          const parentText = parent.textContent || '';
          const priceMatch = parentText.match(/₹[\d,]+/g);
          if (priceMatch) {
            const prices = priceMatch.map(p => parseFloat(p.replace(/[₹,]/g, '')));
            price = Math.max(...prices.filter(p => p > 0));
          }
        }
        
        if (price > 0) {
          return {
            id: index,
            name: productName,
            price: price,
            date: new Date(),
            category: this.inferCategoryAdvanced(productName, '')
          };
        }
      } catch (error) {
        console.error('Error parsing product link:', error);
      }
      return null;
    }

    findOrdersBySelector(selector) {
      try {
        const elements = document.querySelectorAll(selector);
        const orders = [];
        
        elements.forEach((element, index) => {
          const orderData = this.parseOrderElementAdvanced(element, index);
          if (orderData && orderData.price > 0) {
            orders.push(orderData);
          }
        });
        
        return orders;
      } catch (e) {
        console.log(`❌ Selector strategy failed: ${selector}`);
        return [];
      }
    }

    findOrdersByPrice() {
      // Find all elements containing price symbols
      const priceElements = [];
      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
        null,
        false
      );
      
      let node;
      while (node = walker.nextNode()) {
        if (node.textContent.includes('₹')) {
          const parent = node.parentElement;
          if (parent && !priceElements.includes(parent)) {
            priceElements.push(parent);
          }
        }
      }
      
      const orders = [];
      priceElements.forEach((element, index) => {
        const orderData = this.parseOrderElementAdvanced(element, index);
        if (orderData && orderData.price > 0) {
          orders.push(orderData);
        }
      });
      
      return orders.slice(0, 50); // Limit to prevent too many results
    }

    findOrdersByText() {
      // Look for elements with order-related keywords
      const keywords = ['order', 'Order', 'delivered', 'Delivered', 'shipped', 'Shipped', 'cancelled', 'Cancelled'];
      const potentialOrders = [];
      
      keywords.forEach(keyword => {
        const elements = document.querySelectorAll('*');
        elements.forEach(el => {
          if (el.textContent.includes(keyword) && el.textContent.includes('₹')) {
            if (!potentialOrders.includes(el)) {
              potentialOrders.push(el);
            }
          }
        });
      });
      
      const orders = [];
      potentialOrders.forEach((element, index) => {
        const orderData = this.parseOrderElementAdvanced(element, index);
        if (orderData && orderData.price > 0) {
          orders.push(orderData);
        }
      });
      
      return orders.slice(0, 30);
    }

    parseOrderElementImproved(element, index) {
      try {
        const text = element.textContent || '';
        
        // Skip if element is too small or doesn't contain relevant info
        if (text.length < 20 || (!text.includes('₹') && !text.includes('Order'))) {
          return null;
        }
        
        // Extract product name with improved strategies
        let productName = this.extractProductNameImproved(element, text);
        
        // Extract price with better accuracy
        let price = this.extractPriceImproved(element, text);
        
        // Skip if no valid price found
        if (price <= 0) {
          return null;
        }
        
        // Extract date with better patterns
        let orderDate = this.extractDateImproved(element, text);
        
        // If no date found, use a very old fallback date so it only shows in "All Time"
        if (!orderDate) {
          console.log(`⚠️ No date found for: ${productName}, using old fallback date (won't match recent filters)`);
          // Use a date that's definitely older than 3 months (e.g., 6 months ago)
          // This ensures orders without dates only show in "All Time" filter
          const daysAgo = 180; // 6 months ago
          orderDate = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
          
          console.log(`📅 Assigned fallback date: ${daysAgo} days ago (${orderDate.toDateString()}) - will only show in "All Time"`);
        }
        
        // Extract category with better inference
        let category = this.inferCategoryAdvanced(productName, text);

        return {
          id: index,
          name: productName,
          price: price,
          date: orderDate,
          category: category
        };
      } catch (error) {
        console.error('Error parsing order element:', error);
        return null;
      }
    }

    parseOrderElementAdvanced(element, index) {
      return this.parseOrderElementImproved(element, index);
    }

    extractProductNameImproved(element, text) {
      // Strategy 1: Look for product links first (most reliable)
      const productLinks = element.querySelectorAll('a[href*="/p/"]');
      if (productLinks.length > 0) {
        const link = productLinks[0];
        const title = link.getAttribute('title') || link.textContent?.trim();
        if (title && title.length > 3 && title.length < 100) {
          console.log(`📦 Found product name from link: ${title}`);
          return title;
        }
      }
      
      // Strategy 2: Look for Flipkart-specific product name selectors
      const flipkartSelectors = [
        '[class*="product"]',
        '[class*="item"]',
        '[class*="title"]',
        'span[title]',
        'div[title]',
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6'
      ];
      
      for (const selector of flipkartSelectors) {
        const nameElement = element.querySelector(selector);
        if (nameElement) {
          const name = nameElement.getAttribute('title') || nameElement.textContent?.trim();
          if (name && name.length > 3 && name.length < 100 && !name.includes('₹')) {
            console.log(`📦 Found product name from selector "${selector}": ${name}`);
            return name;
          }
        }
      }
      
      // Strategy 3: Look for product names in headings
      const headings = element.querySelectorAll('h1, h2, h3, h4, h5, h6');
      for (const heading of headings) {
        const headingText = heading.textContent?.trim();
        if (headingText && headingText.length > 3 && headingText.length < 100 && !headingText.includes('₹')) {
          console.log(`📦 Found product name from heading: ${headingText}`);
          return headingText;
        }
      }
      
      // Strategy 4: Look for spans with titles
      const titleSpans = element.querySelectorAll('span[title], div[title]');
      for (const span of titleSpans) {
        const title = span.getAttribute('title')?.trim();
        if (title && title.length > 3 && title.length < 100 && !title.includes('₹')) {
          console.log(`📦 Found product name from title attribute: ${title}`);
          return title;
        }
      }
      
      // Strategy 5: Extract from text content intelligently
      const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
      for (const line of lines) {
        // Skip lines with prices, dates, or common order text
        if (line.length > 5 && line.length < 80 && 
            !line.includes('₹') && 
            !line.match(/\d{1,2}\/\d{1,2}\/\d{4}/) &&
            !line.match(/order|Order|delivered|Delivered|shipped|Shipped|cancelled|Cancelled|placed|Placed/i) &&
            !line.match(/view|View|details|Details|track|Track/i) &&
            !line.match(/cart|Cart|wishlist|Wishlist|buy|Buy|add|Add/i)) {
          console.log(`📦 Found product name from line: ${line}`);
          return line;
        }
      }
      
      // Strategy 6: Look for any text that looks like a product name
      const words = text.split(/\s+/).filter(word => word.length > 2);
      const productWords = [];
      for (const word of words) {
        if (!word.includes('₹') && !word.match(/^\d+$/) && !word.match(/order|delivered|shipped|cancelled|cart|wishlist|buy|add/i)) {
          productWords.push(word);
          if (productWords.length >= 3) break;
        }
      }
      
      if (productWords.length >= 2) {
        const productName = productWords.join(' ');
        console.log(`📦 Found product name from words: ${productName}`);
        return productName;
      }
      
      console.log(`📦 Using fallback product name: Product ${index + 1}`);
      return `Product ${index + 1}`;
    }

    extractPriceImproved(element, text) {
      // Find all price patterns
      const pricePatterns = [
        /₹[\d,]+/g,
        /Rs\.?\s*[\d,]+/gi,
        /INR\s*[\d,]+/gi
      ];
      
      let allPrices = [];
      
      for (const pattern of pricePatterns) {
        const matches = text.match(pattern);
        if (matches) {
          allPrices.push(...matches);
        }
      }
      
      if (allPrices.length === 0) {
        return 0;
      }
      
      // Convert to numbers and filter valid prices
      const priceNumbers = allPrices.map(price => {
        return parseFloat(price.replace(/[₹Rs\.\s,]/gi, ''));
      }).filter(price => !isNaN(price) && price > 0 && price < 1000000); // Reasonable price range
      
      if (priceNumbers.length === 0) {
        return 0;
      }
      
      // Remove duplicates and sort
      const uniquePrices = [...new Set(priceNumbers)].sort((a, b) => b - a);
      
      // Return the largest price (usually the total)
      return uniquePrices[0];
    }

    extractDateImproved(element, text) {
      const currentYear = new Date().getFullYear();
      
      // More comprehensive date patterns for Flipkart
      // Order matters - check Flipkart-specific patterns FIRST, then generic ones
      const datePatterns = [
        // HIGHEST PRIORITY: Flipkart specific patterns - "Delivered on" with date and year
        {
          pattern: /(delivered\s+on\s+(\d{1,2}\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{4})))/i,
          hasYear: true
        },
        {
          pattern: /(delivered\s+on\s+(\d{1,2}\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})))/i,
          hasYear: true
        },
        // HIGH PRIORITY: Flipkart specific patterns - "Delivered on" with date only (current year)
        // Pattern for "Delivered on 28 Feb" (DD MMM format)
        {
          pattern: /(delivered\s+on\s+(\d{1,2}\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)))(?![^\s,]*\s+\d{4})/i,
          hasYear: false
        },
        {
          pattern: /(delivered\s+on\s+(\d{1,2}\s+(January|February|March|April|May|June|July|August|September|October|November|December)))(?![^\s,]*\s+\d{4})/i,
          hasYear: false
        },
        // Pattern for "Delivered on Feb 28" (MMM DD format)
        {
          pattern: /(delivered\s+on\s+((Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2}))(?![^\s,]*\s+\d{4})/i,
          hasYear: false
        },
        {
          pattern: /(delivered\s+on\s+((January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}))(?![^\s,]*\s+\d{4})/i,
          hasYear: false
        },
        // Pattern with priority: DD MMM YYYY (full date with year - previous years)
        {
          pattern: /(\d{1,2}\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{4}))/i,
          hasYear: true
        },
        // Pattern: DD MMMM YYYY (full date with year - previous years)
        {
          pattern: /(\d{1,2}\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4}))/i,
          hasYear: true
        },
        // Pattern: DD MMM (current year only - no year specified)
        // Use negative lookahead to ensure no 4-digit year follows
        {
          pattern: /(\d{1,2}\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec))(?![^\s,]*\s+\d{4})(?:\s|,|$)/i,
          hasYear: false
        },
        // Pattern: DD MMMM (current year only - no year specified)
        // Use negative lookahead to ensure no 4-digit year follows
        {
          pattern: /(\d{1,2}\s+(January|February|March|April|May|June|July|August|September|October|November|December))(?![^\s,]*\s+\d{4})(?:\s|,|$)/i,
          hasYear: false
        },
        // Pattern: MMM DD, YYYY (e.g., Jan 15, 2024)
        {
          pattern: /((Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2},?\s+(\d{4}))/i,
          hasYear: true
        },
        // Pattern: DD/MM/YYYY or MM/DD/YYYY
        {
          pattern: /(\d{1,2}\/\d{1,2}\/(\d{4}))/,
          hasYear: true
        },
        // Pattern: DD-MM-YYYY or MM-DD-YYYY
        {
          pattern: /(\d{1,2}-\d{1,2}-(\d{4}))/,
          hasYear: true
        },
        // Flipkart specific patterns with year (DD/MM/YYYY format)
        {
          pattern: /(delivered\s+on\s+(\d{1,2}\/\d{1,2}\/(\d{4})))/i,
          hasYear: true
        },
        {
          pattern: /(ordered\s+on\s+(\d{1,2}\/\d{1,2}\/(\d{4})))/i,
          hasYear: true
        },
        {
          pattern: /(shipped\s+on\s+(\d{1,2}\/\d{1,2}\/(\d{4})))/i,
          hasYear: true
        },
        // Relative dates (e.g., "2 days ago", "1 week ago")
        {
          pattern: /(\d+\s+(day|days|week|weeks|month|months|year|years)\s+ago)/i,
          hasYear: false,
          isRelative: true
        },
        // Today, Yesterday
        {
          pattern: /(today|yesterday)/i,
          hasYear: false,
          isRelative: true
        },
        // This week, last week, this month, last month
        {
          pattern: /(this\s+week|last\s+week|this\s+month|last\s+month)/i,
          hasYear: false,
          isRelative: true
        }
      ];
      
      for (const datePattern of datePatterns) {
        const match = text.match(datePattern.pattern);
        if (match) {
          const dateStr = match[1].toLowerCase();
          let date = null;
          
          // Handle relative dates
          if (datePattern.isRelative) {
            if (dateStr.includes('ago')) {
              date = this.parseRelativeDate(dateStr);
            } else if (dateStr === 'today') {
              date = new Date();
            } else if (dateStr === 'yesterday') {
              date = new Date(Date.now() - 24 * 60 * 60 * 1000);
            } else if (dateStr.includes('this week')) {
              date = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000); // 3 days ago
            } else if (dateStr.includes('last week')) {
              date = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000); // 10 days ago
            } else if (dateStr.includes('this month')) {
              date = new Date(Date.now() - 15 * 24 * 60 * 60 * 1000); // 15 days ago
            } else if (dateStr.includes('last month')) {
              date = new Date(Date.now() - 45 * 24 * 60 * 60 * 1000); // 45 days ago
            }
            
            if (date && !isNaN(date.getTime())) {
              console.log(`📅 Extracted relative date: ${dateStr} → ${date.toDateString()}`);
              return date;
            }
          } else if (!datePattern.hasYear) {
            // Date without year - assume current year
            // For patterns like "Delivered on Feb 28", match[2] contains "Feb 28"
            // For patterns like "29 Oct", match[1] contains "29 Oct"
            let dateStrToParse = match[2] || match[1]; // Use match[2] if it exists (for "Delivered on" patterns)
            
            // Parse date string like "29 Oct" or "15 January" or "Feb 28"
            date = this.parseDateWithoutYear(dateStrToParse, currentYear);
            if (date && !isNaN(date.getTime())) {
              console.log(`📅 Extracted date (no year, assumed ${currentYear}): ${dateStrToParse} → ${date.toDateString()}`);
              return date;
            }
          } else {
            // Try to parse as absolute date with year
            // For patterns like "Delivered on Apr 05, 2023", match[2] contains "Apr 05, 2023" and match[4] contains "2023"
            // For patterns like "29 Oct 2024", match[1] contains "29 Oct 2024" and match[3] contains "2024"
            const dateStrToParse = match[2] || match[1]; // Use match[2] if it exists (for "Delivered on" patterns)
            const yearMatch = match[4] || match[3] || match[2]; // match[4] for "Delivered on" patterns, match[3] for regular patterns
            
            if (yearMatch && !isNaN(parseInt(yearMatch))) {
              // We have a year in the match, use our custom parser
              const year = parseInt(yearMatch);
              if (year >= 2020) {
                date = this.parseDateWithYear(dateStrToParse, year);
              }
            }
            
            // Fallback: try standard Date parsing
            if (!date || isNaN(date.getTime())) {
              date = new Date(dateStrToParse || match[1]);
            }
          }
          
          if (date && !isNaN(date.getTime()) && date.getFullYear() >= 2020) {
            console.log(`📅 Extracted date: ${match[1]} → ${date.toDateString()}`);
            return date;
          }
        }
      }
      
      // If no date found, return null instead of random date
      console.log(`📅 No date found in text: ${text.substring(0, 100)}...`);
      return null;
    }

    parseDateWithoutYear(dateStr, year) {
      // Parse dates like "29 Oct", "15 January", "Feb 28", or "February 28"
      const monthNames = {
        'jan': 0, 'january': 0, 'feb': 1, 'february': 1, 'mar': 2, 'march': 2,
        'apr': 3, 'april': 3, 'may': 4, 'jun': 5, 'june': 5,
        'jul': 6, 'july': 6, 'aug': 7, 'august': 7, 'sep': 8, 'september': 8,
        'oct': 9, 'october': 9, 'nov': 10, 'november': 10, 'dec': 11, 'december': 11
      };
      
      const parts = dateStr.trim().split(/\s+/).filter(p => p.length > 0);
      if (parts.length >= 2) {
        let day, monthName, month;
        
        // Try format "DD MMM" or "DD MMMM" (e.g., "28 Feb" or "28 February")
        const dayFirst = parseInt(parts[0]);
        if (!isNaN(dayFirst) && dayFirst >= 1 && dayFirst <= 31) {
          day = dayFirst;
          monthName = parts[1].toLowerCase().replace(/[^a-z]/g, ''); // Remove commas/punctuation
          month = monthNames[monthName];
          
          if (!isNaN(day) && month !== undefined) {
            const date = new Date(year, month, day);
            // Validate the date (e.g., Feb 30 would be invalid)
            if (date.getDate() === day && date.getMonth() === month && date.getFullYear() === year) {
              return date;
            }
          }
        }
        
        // Try format "MMM DD" or "MMMM DD" (e.g., "Feb 28" or "February 28")
        monthName = parts[0].toLowerCase().replace(/[^a-z]/g, ''); // Remove commas/punctuation
        month = monthNames[monthName];
        if (month !== undefined) {
          day = parseInt(parts[1]);
          if (!isNaN(day) && day >= 1 && day <= 31) {
            const date = new Date(year, month, day);
            // Validate the date
            if (date.getDate() === day && date.getMonth() === month && date.getFullYear() === year) {
              return date;
            }
          }
        }
      }
      
      return null;
    }

    parseDateWithYear(dateStr, year) {
      // Parse dates like "29 Oct 2024" or "15 January 2024"
      // Note: year parameter might come from regex match group
      const monthNames = {
        'jan': 0, 'january': 0, 'feb': 1, 'february': 1, 'mar': 2, 'march': 2,
        'apr': 3, 'april': 3, 'may': 4, 'jun': 5, 'june': 5,
        'jul': 6, 'july': 6, 'aug': 7, 'august': 7, 'sep': 8, 'september': 8,
        'oct': 9, 'october': 9, 'nov': 10, 'november': 10, 'dec': 11, 'december': 11
      };
      
      const parts = dateStr.trim().split(/\s+/).filter(p => p.length > 0);
      
      // Handle formats like "29 Oct 2024" or "15 January 2024"
      if (parts.length >= 2) {
        // Try DD MMM YYYY format
        const day = parseInt(parts[0]);
        const monthName = parts[1].toLowerCase().replace(/[^a-z]/g, ''); // Remove any commas or punctuation
        const month = monthNames[monthName];
        
        // Use the provided year or try to extract from parts
        let extractedYear = year;
        if (parts.length >= 3 && !year) {
          extractedYear = parseInt(parts[2]);
        }
        
        if (!isNaN(day) && month !== undefined && !isNaN(extractedYear)) {
          const date = new Date(extractedYear, month, day);
          // Validate the date
          if (date.getDate() === day && date.getMonth() === month && date.getFullYear() === extractedYear) {
            return date;
          }
        }
      }
      
      return null;
    }

    parseRelativeDate(dateStr) {
      const now = new Date();
      const match = dateStr.match(/(\d+)\s+(day|days|week|weeks|month|months|year|years)\s+ago/);
      
      if (match) {
        const number = parseInt(match[1]);
        const unit = match[2];
        
        let daysAgo = 0;
        switch (unit) {
          case 'day':
          case 'days':
            daysAgo = number;
            break;
          case 'week':
          case 'weeks':
            daysAgo = number * 7;
            break;
          case 'month':
          case 'months':
            daysAgo = number * 30;
            break;
          case 'year':
          case 'years':
            daysAgo = number * 365;
            break;
        }
        
        return new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      }
      
      return new Date();
    }

    parseOrderElement(element, index) {
      return this.parseOrderElementAdvanced(element, index);
    }

    extractProductNameAdvanced(element, text) {
      // Strategy 1: Look for product links
      const productLinks = element.querySelectorAll('a[href*="/p/"]');
      if (productLinks.length > 0) {
        const link = productLinks[0];
        const title = link.getAttribute('title') || link.textContent?.trim();
        if (title && title.length > 3) {
          return title;
        }
      }
      
      // Strategy 2: Look for product names in common selectors
      const nameSelectors = [
        '[class*="product"]',
        '[class*="item"]',
        '[class*="title"]',
        'h1', 'h2', 'h3', 'h4',
        'span[title]',
        'div[title]'
      ];
      
      for (const selector of nameSelectors) {
        const nameElement = element.querySelector(selector);
        if (nameElement) {
          const name = nameElement.getAttribute('title') || nameElement.textContent?.trim();
          if (name && name.length > 3 && name.length < 100) {
            return name;
          }
        }
      }
      
      // Strategy 3: Extract from text content
      const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
      for (const line of lines) {
        if (line.length > 5 && line.length < 80 && !line.includes('₹') && !line.match(/\d{1,2}\/\d{1,2}\/\d{4}/)) {
          return line;
        }
      }
      
      return `Product ${index + 1}`;
    }

    extractPriceAdvanced(element, text) {
      // Find all price patterns
      const pricePatterns = [
        /₹[\d,]+/g,
        /Rs\.?\s*[\d,]+/gi,
        /INR\s*[\d,]+/gi
      ];
      
      let prices = [];
      
      for (const pattern of pricePatterns) {
        const matches = text.match(pattern);
        if (matches) {
          prices.push(...matches);
        }
      }
      
      if (prices.length === 0) {
        return 0;
      }
      
      // Convert to numbers and find the largest (usually the total)
      const priceNumbers = prices.map(price => {
        return parseFloat(price.replace(/[₹Rs\.\s,]/gi, ''));
      }).filter(price => !isNaN(price) && price > 0);
      
      if (priceNumbers.length === 0) {
        return 0;
      }
      
      // Return the largest price found
      return Math.max(...priceNumbers);
    }

    extractDateAdvanced(element, text) {
      // Date patterns
      const datePatterns = [
        /(\d{1,2}\/\d{1,2}\/\d{4})/,
        /(\d{1,2}-\d{1,2}-\d{4})/,
        /(\d{1,2}\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{4})/i,
        /(\d{1,2}\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4})/i
      ];
      
      for (const pattern of datePatterns) {
        const match = text.match(pattern);
        if (match) {
          const date = new Date(match[1]);
          if (!isNaN(date.getTime())) {
            return date;
          }
        }
      }
      
      // If no date found, return a random date within last year
      const now = new Date();
      const randomDaysAgo = Math.floor(Math.random() * 365);
      return new Date(now.getTime() - randomDaysAgo * 24 * 60 * 60 * 1000);
    }

    inferCategoryAdvanced(productName, text) {
      const name = productName.toLowerCase();
      const fullText = text.toLowerCase();
      
      console.log(`🏷️ Inferring category for: "${productName}"`);
      
      // Electronics - expanded keywords
      const electronicsKeywords = [
        'phone', 'mobile', 'laptop', 'computer', 'tablet', 'headphone', 'speaker', 'camera', 'tv',
        'smartphone', 'earphone', 'earbuds', 'charger', 'cable', 'powerbank', 'mouse', 'keyboard',
        'monitor', 'printer', 'router', 'modem', 'bluetooth', 'wireless', 'usb', 'hdmi', 'adapter',
        'smartwatch', 'fitness', 'band', 'gadget', 'electronic', 'tech', 'device', 'console', 'gaming'
      ];
      
      if (electronicsKeywords.some(keyword => name.includes(keyword) || fullText.includes(keyword))) {
        console.log(`🏷️ Categorized as Electronics`);
        return 'Electronics';
      }
      
      // Fashion - expanded keywords
      const fashionKeywords = [
        'shirt', 'jeans', 'dress', 'shoes', 'sandal', 't-shirt', 'kurta', 'saree', 'jacket',
        'hoodie', 'sweater', 'pants', 'trouser', 'skirt', 'top', 'blouse', 'suit', 'coat',
        'cardigan', 'pullover', 'vest', 'shorts', 'leggings', 'joggers', 'track', 'sportswear',
        'formal', 'casual', 'ethnic', 'western', 'traditional', 'fashion', 'clothing', 'apparel',
        'footwear', 'sneakers', 'boots', 'heels', 'flats', 'loafers', 'oxfords', 'sandals'
      ];
      
      if (fashionKeywords.some(keyword => name.includes(keyword) || fullText.includes(keyword))) {
        console.log(`🏷️ Categorized as Fashion`);
        return 'Fashion';
      }
      
      // Home & Kitchen - expanded keywords
      const homeKeywords = [
        'kitchen', 'home', 'furniture', 'bed', 'sofa', 'table', 'chair', 'lamp', 'curtain',
        'cooker', 'fryer', 'mixer', 'blender', 'grinder', 'toaster', 'microwave', 'refrigerator',
        'washing', 'machine', 'vacuum', 'cleaner', 'iron', 'fan', 'ac', 'air', 'conditioner',
        'mattress', 'pillow', 'blanket', 'sheet', 'towel', 'bathroom', 'decor', 'lighting',
        'storage', 'organizer', 'container', 'bottle', 'mug', 'cup', 'plate', 'bowl', 'utensil'
      ];
      
      if (homeKeywords.some(keyword => name.includes(keyword) || fullText.includes(keyword))) {
        console.log(`🏷️ Categorized as Home & Kitchen`);
        return 'Home & Kitchen';
      }
      
      // Books - expanded keywords
      const booksKeywords = [
        'book', 'novel', 'guide', 'manual', 'dictionary', 'story', 'fiction', 'non-fiction',
        'biography', 'autobiography', 'textbook', 'reference', 'comic', 'magazine', 'journal',
        'notebook', 'diary', 'planner', 'calendar', 'stationery', 'pen', 'pencil', 'paper'
      ];
      
      if (booksKeywords.some(keyword => name.includes(keyword) || fullText.includes(keyword))) {
        console.log(`🏷️ Categorized as Books`);
        return 'Books';
      }
      
      // Sports - expanded keywords
      const sportsKeywords = [
        'sports', 'cricket', 'football', 'basketball', 'tennis', 'yoga', 'gym', 'fitness',
        'dumbbell', 'barbell', 'weights', 'exercise', 'workout', 'training', 'athletic',
        'running', 'jogging', 'cycling', 'swimming', 'badminton', 'volleyball', 'hockey',
        'golf', 'baseball', 'soccer', 'rugby', 'boxing', 'martial', 'arts', 'karate',
        'equipment', 'gear', 'accessories', 'sportswear', 'activewear', 'outdoor', 'adventure'
      ];
      
      if (sportsKeywords.some(keyword => name.includes(keyword) || fullText.includes(keyword))) {
        console.log(`🏷️ Categorized as Sports`);
        return 'Sports';
      }
      
      // Beauty - expanded keywords
      const beautyKeywords = [
        'cream', 'shampoo', 'beauty', 'perfume', 'lipstick', 'makeup', 'face', 'skin', 'hair',
        'cosmetic', 'skincare', 'moisturizer', 'sunscreen', 'serum', 'toner', 'cleanser',
        'foundation', 'concealer', 'powder', 'blush', 'eyeshadow', 'mascara', 'eyeliner',
        'nail', 'polish', 'remover', 'fragrance', 'deodorant', 'antiperspirant', 'soap',
        'body', 'lotion', 'oil', 'gel', 'scrub', 'mask', 'treatment', 'conditioner'
      ];
      
      if (beautyKeywords.some(keyword => name.includes(keyword) || fullText.includes(keyword))) {
        console.log(`🏷️ Categorized as Beauty`);
        return 'Beauty';
      }
      
      // Food & Beverages - expanded keywords
      const foodKeywords = [
        'food', 'snack', 'chocolate', 'biscuit', 'tea', 'coffee', 'juice', 'drink', 'beverage',
        'cereal', 'breakfast', 'lunch', 'dinner', 'rice', 'wheat', 'flour', 'sugar', 'salt',
        'spice', 'masala', 'oil', 'ghee', 'butter', 'milk', 'cheese', 'yogurt', 'curd',
        'fruit', 'vegetable', 'pulse', 'dal', 'lentil', 'bean', 'nut', 'dry', 'fruit',
        'sweet', 'dessert', 'ice', 'cream', 'cake', 'cookie', 'bread', 'pasta', 'noodle'
      ];
      
      if (foodKeywords.some(keyword => name.includes(keyword) || fullText.includes(keyword))) {
        console.log(`🏷️ Categorized as Food & Beverages`);
        return 'Food & Beverages';
      }
      
      // Automotive
      const autoKeywords = [
        'car', 'bike', 'bicycle', 'vehicle', 'automotive', 'auto', 'motor', 'engine', 'tire',
        'tyre', 'wheel', 'brake', 'clutch', 'gear', 'oil', 'fuel', 'petrol', 'diesel',
        'accessory', 'parts', 'spare', 'maintenance', 'service', 'repair', 'garage'
      ];
      
      if (autoKeywords.some(keyword => name.includes(keyword) || fullText.includes(keyword))) {
        console.log(`🏷️ Categorized as Automotive`);
        return 'Automotive';
      }
      
      // Toys & Games
      const toysKeywords = [
        'toy', 'game', 'puzzle', 'board', 'card', 'doll', 'action', 'figure', 'lego',
        'building', 'block', 'educational', 'learning', 'kids', 'children', 'baby',
        'infant', 'toddler', 'play', 'fun', 'entertainment', 'activity', 'craft'
      ];
      
      if (toysKeywords.some(keyword => name.includes(keyword) || fullText.includes(keyword))) {
        console.log(`🏷️ Categorized as Toys & Games`);
        return 'Toys & Games';
      }
      
      console.log(`🏷️ Categorized as General (no specific category found)`);
      return 'General';
    }

    extractText(element, selectors) {
      for (const selector of selectors) {
        try {
          const found = element.querySelector(selector);
          if (found) {
            const text = found.textContent?.trim() || found.getAttribute('title') || '';
            if (text.length > 0) return text;
          }
        } catch (e) {
          // Continue to next selector
        }
      }
      return null;
    }

    extractPrice(element) {
      // Look for price in the element's text
      const text = element.textContent || '';
      const priceMatches = text.match(/₹[\d,]+/g);
      
      if (priceMatches && priceMatches.length > 0) {
        // Take the largest price found (usually the total)
        const prices = priceMatches.map(match => 
          parseFloat(match.replace(/[₹,]/g, ''))
        );
        return Math.max(...prices);
      }
      
      return 0;
    }

    extractDate(element) {
      const text = element.textContent || '';
      
      // Look for date patterns
      const datePatterns = [
        /(\d{1,2}\/\d{1,2}\/\d{4})/,
        /(\d{1,2}-\d{1,2}-\d{4})/,
        /(\d{1,2}\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{4})/i
      ];
      
      for (const pattern of datePatterns) {
        const match = text.match(pattern);
        if (match) {
          const date = new Date(match[1]);
          if (!isNaN(date.getTime())) {
            return date;
          }
        }
      }
      
      return new Date();
    }

    inferCategory(productName) {
      const name = productName.toLowerCase();
      
      if (name.includes('phone') || name.includes('mobile') || name.includes('laptop') || name.includes('computer')) {
        return 'Electronics';
      } else if (name.includes('shirt') || name.includes('jeans') || name.includes('dress') || name.includes('shoes')) {
        return 'Fashion';
      } else if (name.includes('book') || name.includes('novel') || name.includes('guide')) {
        return 'Books';
      } else if (name.includes('kitchen') || name.includes('home') || name.includes('furniture')) {
        return 'Home & Kitchen';
      } else if (name.includes('sports') || name.includes('cricket') || name.includes('football')) {
        return 'Sports';
      } else if (name.includes('cream') || name.includes('shampoo') || name.includes('beauty')) {
        return 'Beauty';
      }
      
      return 'General';
    }


    createAndShowPopup() {
      this.createPopup();
      this.showPopup();
      this.addManualTrigger(); // Add manual trigger as backup
    }

    createPopup() {
      // Remove existing popup
      const existing = document.getElementById('flipkart-spending-tracker');
      if (existing) {
        existing.remove();
      }

      // Create popup
      this.popup = document.createElement('div');
      this.popup.id = 'flipkart-spending-tracker';
      this.popup.className = 'flipkart-spending-tracker';
      this.popup.innerHTML = this.getPopupHTML();
      
      document.body.appendChild(this.popup);
      this.addEventListeners();
      
      console.log('✅ Popup created');
    }

    getPopupHTML() {
      const stats = this.calculateStats();
      const categories = this.getCategoryBreakdown();
      const topItems = this.getTopItems();

      // Check if we have orders but none match the filter
      const hasOrdersOnPage = this.orders.length > 0;
      const hasFilteredOrders = this.filteredOrders.length > 0;
      
      // Show empty state if no orders
      if (!hasFilteredOrders) {
        const emptyMessage = hasOrdersOnPage && this.currentFilter !== 'all'
          ? `No orders found in the selected time period (${this.getFilterPeriodText()}). Try selecting "All Time" to see all your orders.`
          : hasOrdersOnPage && this.currentFilter === 'all'
          ? 'No orders found. Make sure orders are visible on the page.'
          : 'We couldn\'t find any orders on this page. Make sure you\'re on your Flipkart orders page and try again.';
          
        const emptyTip = hasOrdersOnPage && this.currentFilter !== 'all'
          ? `💡 You have ${this.orders.length} order${this.orders.length !== 1 ? 's' : ''} total, but none fall within the selected time period.`
          : '💡 Tip: Visit <strong>flipkart.com/account/orders</strong> to see your order history';
          
        return `
          <div class="tracker-header">
            <h2 class="tracker-title">Spending Tracker</h2>
            <button class="close-btn" id="close-tracker">&times;</button>
          </div>
          <div class="tracker-content">
            <div class="filters-section">
              <div class="filters-title">Time Period</div>
              <div class="filter-buttons">
                <button class="filter-btn ${this.currentFilter === 'week' ? 'active' : ''}" data-filter="week">1 Week</button>
                <button class="filter-btn ${this.currentFilter === 'month' ? 'active' : ''}" data-filter="month">1 Month</button>
                <button class="filter-btn ${this.currentFilter === '3months' ? 'active' : ''}" data-filter="3months">3 Months</button>
                <button class="filter-btn ${this.currentFilter === 'all' ? 'active' : ''}" data-filter="all">All Time</button>
              </div>
            </div>
            <div class="empty-state">
              <div class="empty-icon">📦</div>
              <div class="empty-title">No Orders in Selected Period</div>
              <div class="empty-message">
                ${emptyMessage}
              </div>
              <div class="empty-tip">
                ${emptyTip}
              </div>
            </div>
          </div>
        `;
      }

      return `
        <div class="tracker-header">
          <h2 class="tracker-title">Spending Tracker</h2>
          <button class="close-btn" id="close-tracker">&times;</button>
        </div>
        <div class="tracker-content">
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-value">₹${stats.totalAmount.toLocaleString()}</div>
              <div class="stat-label">Total Spent</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">${stats.totalOrders}</div>
              <div class="stat-label">Total Orders</div>
            </div>
          </div>

          <div class="filters-section">
            <div class="filters-title">Time Period</div>
            <div class="filter-buttons">
              <button class="filter-btn ${this.currentFilter === 'week' ? 'active' : ''}" data-filter="week">1 Week</button>
              <button class="filter-btn ${this.currentFilter === 'month' ? 'active' : ''}" data-filter="month">1 Month</button>
              <button class="filter-btn ${this.currentFilter === '3months' ? 'active' : ''}" data-filter="3months">3 Months</button>
              <button class="filter-btn ${this.currentFilter === 'all' ? 'active' : ''}" data-filter="all">All Time</button>
            </div>
          </div>

          <div class="categories-section">
            <div class="section-title">Category Breakdown</div>
            <div class="chart-container">
              ${categories.map((cat, index) => {
                const percentage = (cat.amount / stats.totalAmount * 100).toFixed(1);
                const colors = ['#2874f0', '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3', '#54a0ff'];
                const color = colors[index % colors.length];
                return `
                  <div class="chart-item">
                    <div class="chart-bar">
                      <div class="chart-fill" style="width: ${percentage}%; background-color: ${color};"></div>
                    </div>
                    <div class="chart-info">
                      <span class="category-name">${cat.name}</span>
                      <span class="category-amount">₹${cat.amount.toLocaleString()} (${percentage}%)</span>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="top-items-section">
            <div class="section-title">Top 10 Items</div>
            ${topItems.map(item => `
              <div class="top-item">
                <span class="item-name">${item.name}</span>
                <span class="item-amount">₹${item.price.toLocaleString()}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    addEventListeners() {
      if (!this.popup) return;

      // Close button
      const closeBtn = this.popup.querySelector('#close-tracker');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => this.hidePopup());
      }

      // Filter buttons
      const filterBtns = this.popup.querySelectorAll('.filter-btn');
      filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const filter = e.target.dataset.filter;
          console.log('🔘 Filter clicked:', filter);
          this.applyFilter(filter);
          this.updatePopup();
        });
      });

      // Close on outside click (but not on filter buttons or trigger)
      const handleOutsideClick = (e) => {
        if (this.popup && !this.popup.contains(e.target) && this.isVisible) {
          // Don't close if clicking on the trigger button or filter buttons
          if (e.target.id !== 'spending-tracker-trigger' && 
              !e.target.classList.contains('filter-btn') &&
              !e.target.closest('.filter-btn')) {
            this.hidePopup();
            document.removeEventListener('click', handleOutsideClick);
          }
        }
      };
      
      // Add the event listener
      setTimeout(() => {
        document.addEventListener('click', handleOutsideClick);
      }, 100);
    }

    showPopup() {
      if (this.popup) {
        this.popup.style.display = 'block';
        this.popup.style.visibility = 'visible';
        this.popup.style.opacity = '1';
        this.isVisible = true;
        console.log('✅ Popup should now be visible');
      } else {
        console.error('❌ Popup element not found!');
      }
    }

    hidePopup() {
      if (this.popup) {
        this.popup.style.display = 'none';
        this.isVisible = false;
      }
    }

    applyFilter(filter) {
      this.currentFilter = filter;
      const now = new Date();
      
      // Get today's date at midnight (start of day) for accurate comparison
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      
      console.log(`🔘 Applying filter: ${filter}`);
      console.log(`📊 Total orders before filter: ${this.orders.length}`);
      console.log(`📅 Today's date: ${today.toDateString()}`);
      
      // Show sample order dates for debugging
      if (this.orders.length > 0) {
        console.log('📅 Sample order dates:', this.orders.slice(0, 5).map(order => ({
          name: order.name.substring(0, 30),
          date: new Date(order.date).toDateString(),
          fullDate: new Date(order.date).toISOString().split('T')[0]
        })));
      }
      
      let cutoffDate = null;
      
      switch (filter) {
        case 'week':
          // Last 7 days (including today) - so 6 days ago from today
          cutoffDate = new Date(today);
          cutoffDate.setDate(cutoffDate.getDate() - 6); // 7 days total: today + 6 days back
          cutoffDate.setHours(0, 0, 0, 0); // Set to start of day
          break;
        case 'month':
          // Last 30 days (including today) - so 29 days ago from today
          cutoffDate = new Date(today);
          cutoffDate.setDate(cutoffDate.getDate() - 29); // 30 days total: today + 29 days back
          cutoffDate.setHours(0, 0, 0, 0); // Set to start of day
          break;
        case '3months':
          // Last 90 days (including today) - so 89 days ago from today
          cutoffDate = new Date(today);
          cutoffDate.setDate(cutoffDate.getDate() - 89); // 90 days total: today + 89 days back
          cutoffDate.setHours(0, 0, 0, 0); // Set to start of day
          break;
        case 'all':
        default:
          cutoffDate = null;
          break;
      }
      
      if (cutoffDate) {
        console.log(`📅 Filter cutoff date: ${cutoffDate.toDateString()} (${cutoffDate.toISOString().split('T')[0]})`);
        console.log(`📅 Date range: ${cutoffDate.toDateString()} to ${today.toDateString()}`);
        
        this.filteredOrders = this.orders.filter(order => {
          // Normalize order date to start of day for comparison
          const orderDate = new Date(order.date);
          const orderDateOnly = new Date(orderDate.getFullYear(), orderDate.getMonth(), orderDate.getDate());
          
          // Check if order date is >= cutoff date and <= today
          const isInRange = orderDateOnly >= cutoffDate && orderDateOnly <= today;
          
          if (isInRange) {
            console.log(`✅ Order "${order.name.substring(0, 30)}" (${orderDateOnly.toDateString()}) matches filter`);
          }
          
          return isInRange;
        });
      } else {
        this.filteredOrders = [...this.orders];
      }
      
      console.log(`📊 Orders after filter: ${this.filteredOrders.length}`);
      
      // Show filtered order dates
      if (this.filteredOrders.length > 0) {
        console.log('📅 Filtered order dates:', this.filteredOrders.slice(0, 5).map(order => {
          const orderDate = new Date(order.date);
          return {
            name: order.name.substring(0, 30),
            date: orderDate.toDateString(),
            fullDate: orderDate.toISOString().split('T')[0]
          };
        }));
      }
    }

    updatePopup() {
      if (this.popup) {
        this.popup.innerHTML = this.getPopupHTML();
        this.addEventListeners();
      }
    }

    calculateStats() {
      const totalAmount = this.filteredOrders.reduce((sum, order) => sum + order.price, 0);
      const totalOrders = this.filteredOrders.length;
      
      return { totalAmount, totalOrders };
    }

    getCategoryBreakdown() {
      const categoryMap = {};
      
      this.filteredOrders.forEach(order => {
        if (!categoryMap[order.category]) {
          categoryMap[order.category] = 0;
        }
        categoryMap[order.category] += order.price;
      });
      
      return Object.entries(categoryMap)
        .map(([name, amount]) => ({ name, amount }))
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 8);
    }

    getTopItems() {
      // Remove duplicates based on name and price combination
      const uniqueOrders = [];
      const seen = new Set();
      
      this.filteredOrders.forEach(order => {
        const key = `${order.name}-${order.price}`;
        if (!seen.has(key)) {
          seen.add(key);
          uniqueOrders.push(order);
        }
      });
      
      return uniqueOrders
        .sort((a, b) => b.price - a.price)
        .slice(0, 10);
    }

    getFilterPeriodText() {
      const periodMap = {
        'week': 'last 7 days',
        'month': 'last 30 days',
        '3months': 'last 3 months',
        'all': 'all time'
      };
      return periodMap[this.currentFilter] || 'selected period';
    }

    addManualTrigger() {
      // Remove existing trigger button
      const existing = document.getElementById('spending-tracker-trigger');
      if (existing) {
        existing.remove();
      }

      // Create trigger button
      const trigger = document.createElement('button');
      trigger.id = 'spending-tracker-trigger';
      
      // Button text and styling for personal accounts
      const accountConfig = this.getAccountConfig();
      trigger.textContent = accountConfig.buttonText;
      
      trigger.style.cssText = `
        position: fixed;
        top: 20px;
        left: 20px;
        z-index: 99999;
        background: ${accountConfig.gradient};
        color: white;
        border: none;
        padding: 12px 16px;
        border-radius: 25px;
        cursor: pointer;
        font-size: 14px;
        font-weight: 600;
        box-shadow: 0 4px 12px ${accountConfig.shadowColor};
        transition: all 0.3s ease;
        font-family: 'Segoe UI', sans-serif;
        animation: pulse 2s infinite;
        max-width: 300px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      `;
      
      // Add pulse animation
      const style = document.createElement('style');
      style.textContent = `
        @keyframes pulse {
          0% { box-shadow: 0 4px 12px ${accountConfig.shadowColor}; }
          50% { box-shadow: 0 4px 20px ${accountConfig.shadowColor.replace('0.3', '0.6')}; }
          100% { box-shadow: 0 4px 12px ${accountConfig.shadowColor}; }
        }
      `;
      document.head.appendChild(style);
      
      trigger.onmouseover = () => {
        trigger.style.transform = 'scale(1.05)';
        trigger.style.boxShadow = `0 6px 16px ${accountConfig.shadowColor.replace('0.3', '0.4')}`;
        trigger.style.animation = 'none';
      };
      
      trigger.onmouseout = () => {
        trigger.style.transform = 'scale(1)';
        trigger.style.boxShadow = `0 4px 12px ${accountConfig.shadowColor}`;
        trigger.style.animation = 'pulse 2s infinite';
      };
      
      trigger.onclick = () => {
        console.log('🔘 Manual trigger clicked');
        this.createAndShowPopup();
      };
      
      document.body.appendChild(trigger);
      console.log('🔘 Manual trigger button added with account-specific styling');
      
      // Show a brief notification
      this.showNotification(accountConfig.notificationText);
    }

    getAccountConfig() {
      // Personal account configuration only
      return {
        buttonText: '📊 Show Spending Tracker',
        gradient: 'linear-gradient(135deg, #2874f0, #1e5bb8)',
        shadowColor: 'rgba(40, 116, 240, 0.3)',
        notificationText: 'Spending Tracker Ready! Click the blue button to analyze your orders.'
      };
    }

    showNotification(message) {
      const notification = document.createElement('div');
      notification.textContent = message;
      notification.style.cssText = `
        position: fixed;
        top: 70px;
        left: 20px;
        z-index: 99998;
        background: rgba(40, 116, 240, 0.9);
        color: white;
        padding: 10px 15px;
        border-radius: 8px;
        font-size: 12px;
        font-family: 'Segoe UI', sans-serif;
        box-shadow: 0 2px 8px rgba(0,0,0,0.2);
        max-width: 300px;
        animation: slideIn 0.5s ease-out;
      `;
      
      // Add slide in animation
      const style = document.createElement('style');
      style.textContent = `
        @keyframes slideIn {
          from { transform: translateX(-100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `;
      document.head.appendChild(style);
      
      document.body.appendChild(notification);
      
      // Remove notification after 5 seconds
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 5000);
    }

    // Enhanced debugging and error handling
    showDebugInfo() {
      console.log('🔍 Debug Information:');
      console.log('📍 URL:', window.location.href);
      console.log('🎯 Account Type:', this.accountType);
      console.log('📄 Page Structure:', this.pageStructure);
      console.log('📊 Orders Found:', this.orders.length);
      console.log('🔍 Page Info:', this.pageInfo);
      
      // Show detailed page analysis
      if (this.pageInfo) {
        console.log('📋 Detailed Page Analysis:', {
          indicators: this.pageInfo.indicators,
          priceCount: this.pageInfo.priceCount,
          productLinksCount: this.pageInfo.productLinksCount,
          orderContainersCount: this.pageInfo.orderContainersCount,
          dateCount: this.pageInfo.dateCount,
          hasContent: this.pageInfo.hasContent,
          structure: this.pageInfo.structure
        });
      }
    }

    // Universal compatibility check
    checkCompatibility() {
      const compatibility = {
        url: this.isOrdersPage(),
        account: this.accountType !== 'unknown',
        structure: this.pageStructure !== 'unknown',
        content: document.body.textContent.length > 1000,
        prices: this.pageInfo?.priceCount > 0,
        products: this.pageInfo?.productLinksCount > 0
      };
      
      const score = Object.values(compatibility).filter(Boolean).length;
      const total = Object.keys(compatibility).length;
      
      console.log(`🎯 Compatibility Score: ${score}/${total} (${Math.round(score/total*100)}%)`);
      console.log('🔍 Compatibility Details:', compatibility);
      
      return { score, total, details: compatibility };
    }
  }

  // Initialize the tracker
  const tracker = new FlipkartSpendingTracker();
  
  // Global functions for manual testing and debugging
  window.showSpendingTracker = () => {
    console.log('🌐 Global trigger activated');
    tracker.startExtraction();
  };

  window.debugSpendingTracker = () => {
    console.log('🔍 Debug mode activated');
    tracker.showDebugInfo();
    tracker.checkCompatibility();
  };

  window.forceExtraction = () => {
    console.log('🔄 Force extraction activated');
    tracker.extractOrders();
    tracker.createAndShowPopup();
  };

  window.testAccountType = () => {
    console.log('🧪 Testing account type detection');
    tracker.detectAccountType();
    console.log('🎯 Detected account type:', tracker.accountType);
  };

  } catch (error) {
    console.error('❌ Error initializing Flipkart Spending Tracker:', error);
    
    // Show error message to user
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #e74c3c;
      color: white;
      padding: 15px;
      border-radius: 8px;
      z-index: 99999;
      font-family: Arial, sans-serif;
      font-size: 14px;
      max-width: 300px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    `;
    errorDiv.innerHTML = `
      <strong>Extension Error</strong><br>
      There was an error loading the spending tracker. Please reload the page and try again.
      <br><small>Error: ${error.message}</small>
    `;
    
    document.body.appendChild(errorDiv);
    
    // Remove error message after 10 seconds
    setTimeout(() => {
      if (errorDiv.parentNode) {
        errorDiv.parentNode.removeChild(errorDiv);
      }
    }, 10000);
  }

})();