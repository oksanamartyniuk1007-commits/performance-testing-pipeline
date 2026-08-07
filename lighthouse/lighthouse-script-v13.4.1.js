const puppeteer = require('puppeteer');
const fs = require('fs');

const CONFIG = {
  baseUrl: 'http://localhost',
  debuggingPort: 9222,
  reportName: 'lighthouse-flow-report-v13.4.1.html',
  protocolTimeout: 300000,
  actionTimeout: 15000,
  selectorTimeout: 15000
};

const TEST_CUSTOMER = {
  fullName: 'John Doe',
  address: '123 Main Street',
  postalCode: '01001',
  city: 'Kyiv',
  countryCode: 'UA',
  phone: '+380501234567',
  email: 'test@example.com'
};

const SELECTORS = {
  menu: {
    tablesTab: 'li.page-item-13 > a',
    cartTab: 'li.page-item-32 > a'
  },
  products: {
    firstProductCard: '.product-118 a img',
    addToCartBtn: '#reg_add_118 button'
  },
  cartForm: {
    formContainer: '#shopping-cart-submit-container',
    fullName: '#shopping-cart-submit-container form input[name="fullname"], #shopping-cart-submit-container form div:nth-child(6) > div:nth-child(3) input',
    address: '#shopping-cart-submit-container form div:nth-child(6) > div:nth-child(4) input',
    postalCode: '#shopping-cart-submit-container form div:nth-child(6) > div:nth-child(5) input',
    city: '#shopping-cart-submit-container form div:nth-child(6) > div:nth-child(6) input',
    countryDropdown: '#shopping-cart-submit-container form select',
    phone: '#shopping-cart-submit-container form div:nth-child(6) > div:nth-child(9) input',
    email: '#shopping-cart-submit-container form .email input, #shopping-cart-submit-container form div.email input',
    placeOrderBtn: '#shopping-cart-submit-container form .cart_button input, #shopping-cart-submit-container form input[type="submit"]'
  }
};

async function waitForSelector(page, selector, timeout = CONFIG.selectorTimeout) {
  await page.waitForSelector(selector, { visible: true, timeout });
}

async function waitTillHTMLRendered(page, timeout = 30000) {
  const checkDelay = 500;
  let lastLength = 0;
  let stableChecks = 0;
  const start = Date.now();

  while (Date.now() - start < timeout) {
    const html = await page.content();
    const currentLength = html.length;

    if (currentLength === lastLength) {
      stableChecks++;
      if (stableChecks >= 3) return;
    } else {
      stableChecks = 0;
      lastLength = currentLength;
    }

    await new Promise(resolve => setTimeout(resolve, checkDelay));
  }
}

async function clickViaLocator(page, selector, timeout = CONFIG.actionTimeout) {
  await waitForSelector(page, selector, timeout);
  await page.locator(selector).setTimeout(timeout).click();
}

async function fillViaLocator(page, selector, text, timeout = CONFIG.actionTimeout) {
  await waitForSelector(page, selector, timeout);
  await page.locator(selector).setTimeout(timeout).fill(text);
}

async function selectViaLocator(page, selector, value, timeout = CONFIG.actionTimeout) {
  await waitForSelector(page, selector, timeout);
  await page.locator(selector).setTimeout(timeout).fill(value);
}

async function safeNavigationWait(page) {
  await page.waitForNavigation({ waitUntil: 'networkidle2' }).catch(() => {});
  await waitTillHTMLRendered(page);
}

async function fillCheckoutForm(page, customerData) {
  await fillViaLocator(page, SELECTORS.cartForm.fullName, customerData.fullName);
  await fillViaLocator(page, SELECTORS.cartForm.address, customerData.address);
  await fillViaLocator(page, SELECTORS.cartForm.postalCode, customerData.postalCode);
  await fillViaLocator(page, SELECTORS.cartForm.city, customerData.city);
  await selectViaLocator(page, SELECTORS.cartForm.countryDropdown, customerData.countryCode);
  await fillViaLocator(page, SELECTORS.cartForm.phone, customerData.phone);
  await fillViaLocator(page, SELECTORS.cartForm.email, customerData.email);
}

async function runLighthouseFlow() {
  const { startFlow } = await import('lighthouse');
  const desktopConfig = (await import('lighthouse/core/config/desktop-config.js')).default;

  const browser = await puppeteer.launch({
    headless: false,
    defaultViewport: null,
    protocolTimeout: CONFIG.protocolTimeout,
    args: [
      `--remote-debugging-port=${CONFIG.debuggingPort}`,
      '--start-maximized'
    ],
  });

  const pages = await browser.pages();
  const page = pages[0];

  const flow = await startFlow(page, {
    name: 'Performance Testing Essentials - Desktop User Flow',
    config: desktopConfig,
    configContext: {
      settingsOverrides: {
        onlyCategories: ['performance']
      }
    },
  });

  // 1. Open home page
  await flow.navigate(CONFIG.baseUrl, { name: '1. Load Home Page' });
  await waitTillHTMLRendered(page);

  // 2. Navigate to "Tables" tab
  await flow.startTimespan({ name: '2. Navigate to Tables Tab' });
  await clickViaLocator(page, SELECTORS.menu.tablesTab);
  await safeNavigationWait(page);
  await flow.endTimespan();

  // 3. Open product card
  await flow.startTimespan({ name: '3. Open Product Card' });
  await clickViaLocator(page, SELECTORS.products.firstProductCard);
  await safeNavigationWait(page);
  await flow.endTimespan();

  // 4. Add product to cart
  await flow.startTimespan({ name: '4. Add to Cart' });
  await clickViaLocator(page, SELECTORS.products.addToCartBtn);
  await page.waitForNetworkIdle({ idleTime: 500 }).catch(() => {});
  await flow.endTimespan();

  // 5. Open cart page
  await flow.startTimespan({ name: '5. Open Cart Page' });
  await clickViaLocator(page, SELECTORS.menu.cartTab);
  await safeNavigationWait(page);
  await flow.endTimespan();

  // 6. Fill checkout form and place order
  await flow.startTimespan({ name: '6. Fill Checkout Form & Place Order' });
  await waitForSelector(page, SELECTORS.cartForm.formContainer);
  await fillCheckoutForm(page, TEST_CUSTOMER);
  await clickViaLocator(page, SELECTORS.cartForm.placeOrderBtn);
  await safeNavigationWait(page);
  await flow.endTimespan();

  const reportHtml = await flow.generateReport();
  fs.writeFileSync(CONFIG.reportName, reportHtml);
  console.log(`Flow report saved to: ${CONFIG.reportName}`);

  await browser.close();
}

runLighthouseFlow().catch(console.error);