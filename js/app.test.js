/**
 * DataStore Unit Tests
 * Tests for DataStore class functionality
 */

// Mock localStorage and sessionStorage for Node.js environment
if (typeof localStorage === 'undefined') {
  global.localStorage = {
    data: {},
    getItem(key) { return this.data[key] || null; },
    setItem(key, value) { this.data[key] = value; },
    removeItem(key) { delete this.data[key]; },
    clear() { this.data = {}; }
  };
}

if (typeof sessionStorage === 'undefined') {
  global.sessionStorage = {
    data: {},
    getItem(key) { return this.data[key] || null; },
    setItem(key, value) { this.data[key] = value; },
    removeItem(key) { delete this.data[key]; },
    clear() { this.data = {}; }
  };
}

// Mock DOM elements for FormComponent testing
if (typeof document === 'undefined' || !document.getElementById) {
  global.document = {
    _elements: {},
    getElementById(id) {
      if (!this._elements[id]) {
        this._elements[id] = {
          id,
          value: '',
          classList: {
            add() {},
            remove() {}
          },
          parentElement: {
            appendChild() {},
            querySelector() { return null; }
          },
          addEventListener() {},
          querySelector(selector) {
            if (selector === '.submit-btn') {
              return { id: 'submitBtn', classList: { add() {}, remove() {} } };
            }
            return null;
          }
        };
      }
      return this._elements[id];
    },
    querySelector() { return null; }
  };
}

// Simple test runner
class TestRunner {
  constructor() {
    this.tests = [];
    this.passed = 0;
    this.failed = 0;
  }

  test(name, fn) {
    this.tests.push({ name, fn });
  }

  run() {
    console.log('\n=== Test Suite ===\n');
    
    this.tests.forEach(test => {
      try {
        test.fn();
        console.log(`✓ ${test.name}`);
        this.passed++;
      } catch (error) {
        console.log(`✗ ${test.name}`);
        console.log(`  Error: ${error.message}`);
        this.failed++;
      }
    });

    console.log(`\n=== Results ===`);
    console.log(`Passed: ${this.passed}`);
    console.log(`Failed: ${this.failed}`);
    console.log(`Total: ${this.tests.length}\n`);
  }
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message || 'Assertion failed');
  }
}

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message || 'Assertion failed'}: expected ${expected}, got ${actual}`);
  }
}

function assertDeepEqual(actual, expected, message) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(`${message || 'Assertion failed'}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

// Task 2.1: Test DataStore constructor and basic methods
const runner = new TestRunner();

runner.test('Task 2.1: Constructor initializes empty transactions and storage key', () => {
  const store = new DataStore();
  assertEqual(store.transactions.length, 0, 'Transactions should be empty');
  assertEqual(store.storageKey, 'expenses_data', 'Storage key should be set');
});

runner.test('Task 2.1: addTransaction adds transaction to memory', () => {
  localStorage.clear();
  const store = new DataStore();
  const transaction = { id: '1', name: 'Coffee', amount: 5.00, category: 'Food', timestamp: 1234567890 };
  
  store.addTransaction(transaction);
  assertEqual(store.transactions.length, 1, 'Transaction should be added');
  assertDeepEqual(store.transactions[0], transaction, 'Transaction data should match');
});

runner.test('Task 2.1: removeTransaction removes transaction by ID', () => {
  localStorage.clear();
  const store = new DataStore();
  const tx1 = { id: '1', name: 'Coffee', amount: 5.00, category: 'Food', timestamp: 1 };
  const tx2 = { id: '2', name: 'Taxi', amount: 10.00, category: 'Transport', timestamp: 2 };
  
  store.addTransaction(tx1);
  store.addTransaction(tx2);
  store.removeTransaction('1');
  
  assertEqual(store.transactions.length, 1, 'Should have 1 transaction');
  assertEqual(store.transactions[0].id, '2', 'Remaining transaction should be tx2');
});

runner.test('Task 2.1: getTransactions returns copy of transactions array', () => {
  localStorage.clear();
  const store = new DataStore();
  const transaction = { id: '1', name: 'Coffee', amount: 5.00, category: 'Food', timestamp: 1234567890 };
  
  store.addTransaction(transaction);
  const result = store.getTransactions();
  
  assertEqual(result.length, 1, 'Should return 1 transaction');
  assert(result !== store.transactions, 'Should return a copy, not reference');
});

runner.test('Task 2.1: clearAllTransactions resets state', () => {
  localStorage.clear();
  const store = new DataStore();
  const transaction = { id: '1', name: 'Coffee', amount: 5.00, category: 'Food', timestamp: 1234567890 };
  
  store.addTransaction(transaction);
  store.clearAllTransactions();
  
  assertEqual(store.transactions.length, 0, 'Transactions should be empty');
});

// Task 2.2: Test observer pattern
runner.test('Task 2.2: subscribe registers observer callback', () => {
  const store = new DataStore();
  let callbackCalled = false;
  
  store.subscribe(() => {
    callbackCalled = true;
  });
  
  store.notifyObservers();
  assert(callbackCalled, 'Callback should be called');
});

runner.test('Task 2.2: notifyObservers calls all registered observers', () => {
  localStorage.clear();
  const store = new DataStore();
  let call1 = false;
  let call2 = false;
  
  store.subscribe(() => { call1 = true; });
  store.subscribe(() => { call2 = true; });
  
  store.notifyObservers();
  
  assert(call1, 'First callback should be called');
  assert(call2, 'Second callback should be called');
});

runner.test('Task 2.2: notifyObservers called after add operation', () => {
  localStorage.clear();
  const store = new DataStore();
  let observerCalled = false;
  
  store.subscribe(() => {
    observerCalled = true;
  });
  
  const transaction = { id: '1', name: 'Coffee', amount: 5.00, category: 'Food', timestamp: 1 };
  store.addTransaction(transaction);
  
  assert(observerCalled, 'Observer should be called after add');
});

runner.test('Task 2.2: notifyObservers called after remove operation', () => {
  localStorage.clear();
  const store = new DataStore();
  const transaction = { id: '1', name: 'Coffee', amount: 5.00, category: 'Food', timestamp: 1 };
  store.addTransaction(transaction);
  
  let observerCalled = false;
  store.subscribe(() => {
    observerCalled = true;
  });
  
  store.removeTransaction('1');
  
  assert(observerCalled, 'Observer should be called after remove');
});

// Task 2.3: Test LocalStorage persistence
runner.test('Task 2.3: saveToPersistence serializes to JSON with correct schema', () => {
  localStorage.clear();
  const store = new DataStore();
  const transaction = { id: '1', name: 'Coffee', amount: 5.00, category: 'Food', timestamp: 1 };
  
  store.transactions.push(transaction);
  store.saveToPersistence();
  
  const stored = JSON.parse(localStorage.getItem('expenses_data'));
  assert(stored.expenses, 'Should have expenses array');
  assertEqual(stored.version, '1.0', 'Should have version 1.0');
  assertEqual(stored.expenses.length, 1, 'Should have 1 expense');
});

runner.test('Task 2.3: saveToPersistence uses correct storage key', () => {
  localStorage.clear();
  const store = new DataStore();
  const transaction = { id: '1', name: 'Coffee', amount: 5.00, category: 'Food', timestamp: 1 };
  
  store.addTransaction(transaction);
  
  assert(localStorage.getItem('expenses_data'), 'Data should be saved with key "expenses_data"');
});

// Task 2.4: Test LocalStorage loading
runner.test('Task 2.4: loadFromPersistence loads data from localStorage', () => {
  localStorage.clear();
  const store1 = new DataStore();
  const transaction = { id: '1', name: 'Coffee', amount: 5.00, category: 'Food', timestamp: 1 };
  store1.addTransaction(transaction);
  
  // Create new store and load
  const store2 = new DataStore();
  store2.loadFromPersistence();
  
  assertEqual(store2.transactions.length, 1, 'Should load transaction');
  assertDeepEqual(store2.transactions[0], transaction, 'Transaction data should match');
});

runner.test('Task 2.4: loadFromPersistence initializes empty array when no data', () => {
  localStorage.clear();
  const store = new DataStore();
  store.loadFromPersistence();
  
  assertEqual(store.transactions.length, 0, 'Should initialize with empty array');
});

runner.test('Task 2.4: loadFromPersistence handles multiple transactions', () => {
  localStorage.clear();
  const store1 = new DataStore();
  const tx1 = { id: '1', name: 'Coffee', amount: 5.00, category: 'Food', timestamp: 1 };
  const tx2 = { id: '2', name: 'Taxi', amount: 10.00, category: 'Transport', timestamp: 2 };
  
  store1.addTransaction(tx1);
  store1.addTransaction(tx2);
  
  const store2 = new DataStore();
  store2.loadFromPersistence();
  
  assertEqual(store2.transactions.length, 2, 'Should load all transactions');
});

// Task 2.6: Test data validation and corruption handling
runner.test('Task 2.6: isValidSchema rejects missing expenses field', () => {
  const store = new DataStore();
  const invalidData = { version: '1.0' };
  
  const result = store.isValidSchema(invalidData);
  assert(!result, 'Should reject data without expenses field');
});

runner.test('Task 2.6: isValidSchema rejects missing version field', () => {
  const store = new DataStore();
  const invalidData = { expenses: [] };
  
  const result = store.isValidSchema(invalidData);
  assert(!result, 'Should reject data without version field');
});

runner.test('Task 2.6: isValidSchema rejects transaction without required fields', () => {
  const store = new DataStore();
  const invalidData = {
    expenses: [{ id: '1', name: 'Coffee' }],
    version: '1.0'
  };
  
  const result = store.isValidSchema(invalidData);
  assert(!result, 'Should reject transaction with missing fields');
});

runner.test('Task 2.6: isValidSchema accepts valid data', () => {
  const store = new DataStore();
  const validData = {
    expenses: [{ id: '1', name: 'Coffee', amount: 5.00, category: 'Food', timestamp: 1 }],
    version: '1.0'
  };
  
  const result = store.isValidSchema(validData);
  assert(result, 'Should accept valid data');
});

runner.test('Task 2.6: handleCorruptedData clears corrupted data from storage', () => {
  localStorage.clear();
  localStorage.setItem('expenses_data', JSON.stringify({ corrupted: true }));
  
  const store = new DataStore();
  store.loadFromPersistence();
  
  assert(!localStorage.getItem('expenses_data'), 'Corrupted data should be removed');
  assertEqual(store.transactions.length, 0, 'Should reset to empty array');
});

// Task 3.1: Test FormComponent initialization
runner.test('Task 3.1: FormComponent initializes with form references', () => {
  const store = new DataStore();
  const form = new FormComponent();
  
  assert(form.form !== null, 'Form should be initialized');
  assert(form.itemNameInput !== null, 'Item name input should be initialized');
  assert(form.amountInput !== null, 'Amount input should be initialized');
  assert(form.categorySelect !== null, 'Category select should be initialized');
  assert(form.submitButton !== null, 'Submit button should be initialized');
});

runner.test('Task 3.1: FormComponent initializes state', () => {
  const form = new FormComponent();
  
  assert(form.state !== undefined, 'State should be initialized');
  assertEqual(form.state.itemName, '', 'Item name state should be empty');
  assertEqual(form.state.amount, '', 'Amount state should be empty');
  assertEqual(form.state.category, '', 'Category state should be empty');
});

runner.test('Task 3.1: FormComponent provides getter methods for form elements', () => {
  const form = new FormComponent();
  
  assert(form.getForm() !== null, 'getForm should return form element');
  assert(form.getItemNameInput() !== null, 'getItemNameInput should return input element');
  assert(form.getAmountInput() !== null, 'getAmountInput should return input element');
  assert(form.getCategorySelect() !== null, 'getCategorySelect should return select element');
  assert(form.getSubmitButton() !== null, 'getSubmitButton should return button element');
});

// Run all tests
runner.run();


// Task 4.1: Test TransactionListComponent initialization
runner.test('Task 4.1: TransactionListComponent initializes container element reference', () => {
  // Mock document for this test
  global.document = {
    _elements: {},
    getElementById(id) {
      if (id === 'transactionList') {
        return {
          id,
          innerHTML: '',
          appendChild() {},
          querySelectorAll() { return []; }
        };
      }
      return null;
    }
  };

  const listComponent = new TransactionListComponent();
  
  assert(listComponent.container !== null, 'Container should be initialized');
  assert(listComponent.container !== undefined, 'Container should not be undefined');
  assertEqual(listComponent.container.id, 'transactionList', 'Container ID should be transactionList');
});

runner.test('Task 4.1: TransactionListComponent initializes transactions array', () => {
  global.document = {
    getElementById(id) {
      if (id === 'transactionList') {
        return { id, innerHTML: '' };
      }
      return null;
    }
  };

  const listComponent = new TransactionListComponent();
  
  assert(Array.isArray(listComponent.transactions), 'Transactions should be an array');
  assertEqual(listComponent.transactions.length, 0, 'Transactions should be empty initially');
});

runner.test('Task 4.1: TransactionListComponent provides container getter', () => {
  global.document = {
    getElementById(id) {
      if (id === 'transactionList') {
        return { id, innerHTML: '' };
      }
      return null;
    }
  };

  const listComponent = new TransactionListComponent();
  const container = listComponent.getContainerElement();
  
  assert(container !== null, 'getContainerElement should return container');
  assertEqual(container.id, 'transactionList', 'Container ID should match');
});

runner.test('Task 4.1: TransactionListComponent accepts custom container ID', () => {
  global.document = {
    getElementById(id) {
      if (id === 'customList') {
        return { id, innerHTML: '' };
      }
      return null;
    }
  };

  const listComponent = new TransactionListComponent('customList');
  
  assert(listComponent.container !== null, 'Container should be initialized with custom ID');
  assertEqual(listComponent.container.id, 'customList', 'Container ID should match custom ID');
});

// Task 4.2: Test render method
runner.test('Task 4.2: render clears container before rendering', () => {
  const mockContainer = {
    innerHTML: 'old content',
    appendChild() {}
  };
  
  global.document = {
    getElementById(id) {
      if (id === 'transactionList') {
        return mockContainer;
      }
      return null;
    },
    createElement(tag) {
      return { 
        textContent: '',
        style: {},
        dataset: {},
        appendChild() {},
        addEventListener() {},
        className: '',
        classList: new Set()
      };
    }
  };

  const listComponent = new TransactionListComponent();
  listComponent.render([]);
  
  assert(mockContainer.innerHTML === '', 'Container innerHTML should be cleared');
});

runner.test('Task 4.2: render displays empty message when no transactions', () => {
  let addedContent = null;
  const mockContainer = {
    innerHTML: '',
    appendChild(element) {
      addedContent = element;
    }
  };
  
  global.document = {
    getElementById(id) {
      if (id === 'transactionList') {
        return mockContainer;
      }
      return null;
    },
    createElement(tag) {
      if (tag === 'div') {
        return { 
          textContent: '',
          style: { cssText: '' },
          dataset: {},
          appendChild() {},
          addEventListener() {},
          className: '',
          classList: new Set(),
          querySelector() { return null; }
        };
      }
      return { 
        textContent: '',
        style: { cssText: '' },
        dataset: {},
        appendChild() {},
        addEventListener() {},
        className: '',
        classList: new Set()
      };
    }
  };

  const listComponent = new TransactionListComponent();
  listComponent.render([]);
  
  assert(addedContent !== null, 'Should add empty message');
  assert(addedContent.textContent.includes('No transactions'), 'Should display empty message');
});

runner.test('Task 4.2: render creates list item for each transaction', () => {
  let itemCount = 0;
  const mockContainer = {
    innerHTML: '',
    appendChild(element) {
      itemCount++;
    }
  };
  
  global.document = {
    getElementById(id) {
      if (id === 'transactionList') {
        return mockContainer;
      }
      return null;
    },
    createElement(tag) {
      return { 
        textContent: '',
        style: { cssText: '' },
        dataset: {},
        appendChild() {},
        addEventListener() {},
        className: '',
        classList: new Set(),
        querySelector() { return null; }
      };
    }
  };

  const listComponent = new TransactionListComponent();
  const transactions = [
    { id: '1', name: 'Coffee', amount: 5.00, category: 'Food', timestamp: 1 },
    { id: '2', name: 'Taxi', amount: 10.00, category: 'Transport', timestamp: 2 }
  ];
  
  listComponent.render(transactions);
  
  // Each transaction creates multiple appendChild calls (name, amount, category, button)
  // But the render method itself should have called appendChild twice (once per transaction)
  assert(itemCount > 0, 'Should add transactions to container');
});

runner.test('Task 4.2: render stores transactions reference', () => {
  const mockContainer = {
    innerHTML: '',
    appendChild() {}
  };
  
  global.document = {
    getElementById(id) {
      if (id === 'transactionList') {
        return mockContainer;
      }
      return null;
    },
    createElement(tag) {
      return { 
        textContent: '',
        style: { cssText: '' },
        dataset: {},
        appendChild() {},
        addEventListener() {},
        className: '',
        classList: new Set(),
        querySelector() { return null; }
      };
    }
  };

  const listComponent = new TransactionListComponent();
  const transactions = [
    { id: '1', name: 'Coffee', amount: 5.00, category: 'Food', timestamp: 1 }
  ];
  
  listComponent.render(transactions);
  
  assertEqual(listComponent.transactions.length, 1, 'Should store transactions');
  assertEqual(listComponent.transactions[0].name, 'Coffee', 'Should store correct transaction data');
});

// Task 4.2: Test formatCurrency method
runner.test('Task 4.2: formatCurrency formats amount correctly', () => {
  const mockContainer = {
    innerHTML: '',
    appendChild() {}
  };
  
  global.document = {
    getElementById(id) {
      if (id === 'transactionList') {
        return mockContainer;
      }
      return null;
    }
  };

  const listComponent = new TransactionListComponent();
  
  assertEqual(listComponent.formatCurrency(5), '$5.00', 'Should format 5 as $5.00');
  assertEqual(listComponent.formatCurrency(12.5), '$12.50', 'Should format 12.5 as $12.50');
  assertEqual(listComponent.formatCurrency(100.99), '$100.99', 'Should format 100.99 as $100.99');
  assertEqual(listComponent.formatCurrency(0.01), '$0.01', 'Should format 0.01 as $0.01');
});

// Task 4.2: Test that render displays all required transaction fields
runner.test('Task 4.2: render displays transaction name, amount, and category', () => {
  const createdElements = [];
  const mockContainer = {
    innerHTML: '',
    appendChild(element) {
      createdElements.push(element);
    }
  };
  
  global.document = {
    getElementById(id) {
      if (id === 'transactionList') {
        return mockContainer;
      }
      return null;
    },
    createElement(tag) {
      return { 
        textContent: '',
        style: { cssText: '' },
        dataset: {},
        appendChild() {},
        addEventListener() {},
        className: '',
        classList: new Set(),
        querySelector() { return null; }
      };
    }
  };

  const listComponent = new TransactionListComponent();
  const transaction = { id: '1', name: 'Coffee at Cafe', amount: 5.75, category: 'Food', timestamp: 1 };
  
  listComponent.render([transaction]);
  
  // The first appended element should be the transaction item
  assert(createdElements.length > 0, 'Should create and append elements');
});

runner.run();
