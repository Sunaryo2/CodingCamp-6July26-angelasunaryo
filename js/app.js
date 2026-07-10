/**
 * Expense & Budget Visualizer
 * Main application entry point
 * 
 * This file initializes the application on page load.
 * It coordinates the setup of all components:
 * - DataStore (state management)
 * - Form Component (transaction input)
 * - Transaction List Component (transaction display)
 * - Balance Display Component (total spending display)
 * - Chart Component (category visualization)
 */

/**
 * DataStore - Central state management and persistence layer
 * 
 * Responsibilities:
 * - Manage in-memory transaction state
 * - Handle LocalStorage persistence
 * - Notify observers of state changes
 * - Validate and recover from corrupted data
 * 
 * Requirements: 2.1-2.6, 10.1-10.6, 11.1-11.3, 13.1-13.5, 14.1-14.5
 */
class DataStore {
  constructor() {
    // Task 2.1: Initialize with empty transactions array and storage key constant
    this.transactions = [];
    this.storageKey = 'expenses_data';
    
    // Task 2.2: Initialize observer callbacks array
    this.observers = [];
    
    // Track if session storage is being used as fallback
    this.useSessionStorage = false;
  }

  /**
   * Task 2.1: Add transaction to memory
   * Creates a transaction object and stores it in memory
   * 
   * @param {Object} transaction - Transaction object with name, amount, category
   * Requirement: 2.1, 2.2, 2.3
   */
  addTransaction(transaction) {
    this.transactions.push(transaction);
    this.saveToPersistence();
    this.notifyObservers();
  }

  /**
   * Task 2.1: Remove transaction by ID
   * Finds and removes a transaction from the in-memory list
   * 
   * @param {string} id - Unique identifier of transaction to remove
   * Requirement: 2.1, 2.2
   */
  removeTransaction(id) {
    this.transactions = this.transactions.filter(tx => tx.id !== id);
    this.saveToPersistence();
    this.notifyObservers();
  }

  /**
   * Task 2.1: Get current transactions
   * Returns a copy of the transactions array
   * 
   * @returns {Array<Object>} Array of transaction objects
   * Requirement: 2.1
   */
  getTransactions() {
    return [...this.transactions];
  }

  /**
   * Task 2.1: Clear all transactions
   * Resets the DataStore to empty state (used for testing/reset)
   * 
   * Requirement: 2.1
   */
  clearAllTransactions() {
    this.transactions = [];
    this.saveToPersistence();
    this.notifyObservers();
  }

  /**
   * Task 2.2: Subscribe to state changes
   * Registers a callback function to be notified when state changes
   * 
   * @param {Function} callback - Function to call when state changes
   * Requirement: 2.5
   */
  subscribe(callback) {
    this.observers.push(callback);
  }

  /**
   * Task 2.2: Notify all observers
   * Called whenever state changes to alert all subscribed components
   * 
   * Requirement: 2.5
   */
  notifyObservers() {
    this.observers.forEach(callback => {
      callback(this.transactions);
    });
  }

  /**
   * Task 2.3: Save transactions to LocalStorage
   * Serializes transactions to JSON and saves with version
   * Uses schema: { expenses: [...], version: "1.0" }
   * 
   * Requirement: 10.1, 10.2, 10.5, 10.6
   */
  saveToPersistence() {
    try {
      const data = {
        expenses: this.transactions,
        version: '1.0'
      };
      const json = JSON.stringify(data);
      
      // Try LocalStorage first
      if (!this.useSessionStorage) {
        localStorage.setItem(this.storageKey, json);
      } else {
        // Use session storage if LocalStorage is unavailable
        sessionStorage.setItem(this.storageKey, json);
      }
    } catch (error) {
      // Task 2.5: Error handling for LocalStorage
      console.error('Error saving to persistence:', error);
      this.handleStorageError(error);
    }
  }

  /**
   * Task 2.4: Load transactions from LocalStorage on startup
   * Checks LocalStorage for existing data and loads into memory
   * Handles empty storage by initializing with empty array
   * 
   * Requirement: 11.1, 11.2, 11.3
   */
  loadFromPersistence() {
    try {
      // Try to load from LocalStorage first
      let data = localStorage.getItem(this.storageKey);
      
      // If not found, try session storage
      if (!data) {
        data = sessionStorage.getItem(this.storageKey);
        if (data) {
          this.useSessionStorage = true;
        }
      }
      
      // If no data exists, initialize with empty array
      if (!data) {
        this.transactions = [];
        return;
      }
      
      // Parse the stored data
      const parsed = JSON.parse(data);
      
      // Task 2.6: Validate data structure
      if (!this.isValidSchema(parsed)) {
        this.handleCorruptedData(parsed);
        return;
      }
      
      // Load transactions into memory
      this.transactions = parsed.expenses || [];
      
    } catch (error) {
      // Task 2.6: Handle corruption
      console.error('Error loading from persistence:', error);
      this.handleCorruptedData(null);
    }
  }

  /**
   * Task 2.6: Validate that loaded data matches expected schema
   * Checks for required fields and correct structure
   * 
   * @param {Object} data - Parsed data from storage
   * @returns {boolean} True if valid, false if corrupted
   * Requirement: 14.1
   */
  isValidSchema(data) {
    if (!data || typeof data !== 'object') {
      return false;
    }
    
    if (!Array.isArray(data.expenses)) {
      return false;
    }
    
    if (data.version !== '1.0') {
      return false;
    }
    
    // Validate each transaction has required fields
    return data.expenses.every(tx => {
      return tx.id && 
             tx.name && 
             typeof tx.amount === 'number' && 
             tx.category && 
             typeof tx.timestamp === 'number';
    });
  }

  /**
   * Task 2.6: Handle corrupted data
   * Clears corrupted data from storage and resets to empty state
   * Displays message and logs details for debugging
   * 
   * @param {Object} corruptedData - The data that failed validation
   * Requirement: 14.2, 14.3, 14.4, 14.5
   */
  handleCorruptedData(corruptedData) {
    console.error('Data corruption detected. Clearing corrupted data.', corruptedData);
    
    // Clear corrupted data from both storage locations
    try {
      localStorage.removeItem(this.storageKey);
      sessionStorage.removeItem(this.storageKey);
    } catch (error) {
      console.error('Error clearing corrupted data:', error);
    }
    
    // Reset to empty state
    this.transactions = [];
    
    // Display message to user
    this.displayCorruptionMessage();
  }

  /**
   * Task 2.6: Display corruption message to user
   * Shows a banner indicating data was corrupted and cleared
   * 
   * Requirement: 14.3
   */
  displayCorruptionMessage() {
    // Check if message already exists
    if (document.getElementById('corruptionMessage')) {
      return;
    }
    
    const message = document.createElement('div');
    message.id = 'corruptionMessage';
    message.className = 'warning-banner';
    message.textContent = 'Previous data was corrupted and cleared';
    message.style.cssText = `
      background-color: #f8d7da;
      border: 1px solid #f5c6cb;
      color: #721c24;
      padding: 12px 20px;
      margin-bottom: 20px;
      border-radius: 4px;
      font-weight: 500;
    `;
    
    const container = document.querySelector('.container');
    if (container) {
      container.insertBefore(message, container.firstChild);
      
      // Remove message after 5 seconds
      setTimeout(() => {
        if (message.parentNode) {
          message.parentNode.removeChild(message);
        }
      }, 5000);
    }
  }

  /**
   * Task 2.5: Handle storage errors
   * Wraps LocalStorage access in try-catch and displays warning
   * Attempts fallback to session storage
   * 
   * @param {Error} error - The error that occurred
   * Requirement: 13.1, 13.2, 13.3, 13.4, 13.5
   */
  handleStorageError(error) {
    console.error('Storage error:', error);
    
    // Check if error is due to quota exceeded
    const isQuotaExceeded = 
      error.name === 'QuotaExceededError' ||
      error.code === 22 ||
      (error.name === 'NS_ERROR_DOM_QUOTA_REACHED');
    
    // Switch to session storage as fallback
    if (!this.useSessionStorage) {
      this.useSessionStorage = true;
      try {
        const data = {
          expenses: this.transactions,
          version: '1.0'
        };
        sessionStorage.setItem(this.storageKey, JSON.stringify(data));
      } catch (sessionError) {
        console.error('Session storage also failed:', sessionError);
      }
    }
    
    // Display warning banner
    this.displayStorageWarning();
  }

  /**
   * Task 2.5: Display storage warning banner
   * Shows message if LocalStorage is unavailable or full
   * 
   * Requirement: 13.2
   */
  displayStorageWarning() {
    // Check if warning already exists
    if (document.getElementById('storageWarning')) {
      return;
    }
    
    const warning = document.createElement('div');
    warning.id = 'storageWarning';
    warning.className = 'warning-banner';
    warning.textContent = 'Your data may not persist after browser close';
    warning.style.cssText = `
      background-color: #fff3cd;
      border: 1px solid #ffeeba;
      color: #856404;
      padding: 12px 20px;
      margin-bottom: 20px;
      border-radius: 4px;
      font-weight: 500;
    `;
    
    const container = document.querySelector('.container');
    if (container) {
      container.insertBefore(warning, container.firstChild);
    }
  }
}


/**
 * FormComponent - Captures and manages expense input form
 * 
 * Responsibilities:
 * - Capture references to HTML form, inputs, and submit button
 * - Initialize form state
 * - Validate all form fields before submission
 * - Provide interface for form element access
 * - Manage form clearing and focus
 * - Display validation error messages
 * 
 * Requirements: 1.1-1.7, 3.1-3.4, 12.1-12.6, 17.3-17.4, 31.1-31.4
 */
class FormComponent {
  /**
   * Task 3.1: Constructor initializes form references
   * Captures references to all HTML form elements
   * 
   * @param {string} formId - ID of the form element (default: 'expenseForm')
   * Requirement: 1.1, 3.1
   */
  constructor(formId = 'expenseForm') {
    // Task 3.1: Capture references to HTML form elements
    this.form = document.getElementById(formId);
    this.itemNameInput = document.getElementById('itemName');
    this.amountInput = document.getElementById('amount');
    this.categorySelect = document.getElementById('category');
    this.submitButton = this.form ? this.form.querySelector('.submit-btn') : null;
    
    // Task 3.2: Initialize error tracking
    this.errors = {};
    this.errorMessages = {};
    
    // Task 3.1: Initialize form state
    this.initializeFormState();
    
    // Task 3.4: Attach focus listeners for clearing errors
    this.attachFocusListeners();
  }

  /**
   * Task 3.1: Initialize form state
   * Sets up initial form configuration and validates element references
   * 
   * Requirement: 3.1
   */
  initializeFormState() {
    // Validate that all required form elements are present
    if (!this.form || !this.itemNameInput || !this.amountInput || 
        !this.categorySelect || !this.submitButton) {
      console.error('FormComponent: Required form elements not found in DOM');
      return;
    }
    
    // Initialize form state tracking
    this.state = {
      itemName: '',
      amount: '',
      category: ''
    };
    
    // Ensure form starts in clean state
    this.itemNameInput.value = '';
    this.amountInput.value = '';
    this.categorySelect.value = '';
    
    console.log('FormComponent initialized successfully');
  }

  /**
   * Task 3.2: Validate all form fields
   * Checks item name, amount, and category for correctness
   * 
   * @returns {boolean} True if all fields valid, false otherwise
   * Requirements: 1.2-1.7, 12.1-12.5
   */
  validateForm() {
    // Reset errors
    this.errors = {};
    this.errorMessages = {};
    
    // Validate item name
    this.validateItemName();
    
    // Validate amount
    this.validateAmount();
    
    // Validate category
    this.validateCategory();
    
    // Return true only if no errors were found
    return Object.keys(this.errors).length === 0;
  }

  /**
   * Task 3.2: Validate item name field
   * Requirements: 1.2, 1.6, 12.1, 12.5
   * - Not empty
   * - Not only whitespace
   * - Max 100 characters
   */
  validateItemName() {
    const value = this.itemNameInput.value;
    
    // Check if empty or only whitespace (Requirement 1.6, 12.1)
    if (!value || value.trim() === '') {
      this.errors.itemName = true;
      this.errorMessages.itemName = 'Item name is required';
      this.highlightField(this.itemNameInput);
      return;
    }
    
    // Check max length of 100 characters (Requirement 1.2)
    if (value.length > 100) {
      this.errors.itemName = true;
      this.errorMessages.itemName = 'Item name must not exceed 100 characters';
      this.highlightField(this.itemNameInput);
      return;
    }
    
    // Clear error state if validation passes
    this.clearFieldHighlight(this.itemNameInput);
  }

  /**
   * Task 3.2: Validate amount field
   * Requirements: 1.3, 1.5, 12.2, 12.3, 12.4, 12.5
   * - Positive number (> 0)
   * - Not zero
   * - Max 2 decimal places
   * - Valid number format
   */
  validateAmount() {
    const value = this.amountInput.value;
    
    // Check if empty
    if (value === '' || value === null) {
      this.errors.amount = true;
      this.errorMessages.amount = 'Amount is required';
      this.highlightField(this.amountInput);
      return;
    }
    
    // Convert to number
    const amount = parseFloat(value);
    
    // Check if valid number (Requirement 12.4)
    if (isNaN(amount)) {
      this.errors.amount = true;
      this.errorMessages.amount = 'Amount must be a valid number';
      this.highlightField(this.amountInput);
      return;
    }
    
    // Check if positive (Requirement 1.3, 1.5, 12.2)
    if (amount <= 0) {
      this.errors.amount = true;
      if (amount === 0) {
        this.errorMessages.amount = 'Amount must be greater than zero';
      } else {
        this.errorMessages.amount = 'Amount must be a positive number';
      }
      this.highlightField(this.amountInput);
      return;
    }
    
    // Check for max 2 decimal places (Requirement 1.3)
    const decimalPart = value.split('.')[1];
    if (decimalPart && decimalPart.length > 2) {
      this.errors.amount = true;
      this.errorMessages.amount = 'Amount must have at most 2 decimal places';
      this.highlightField(this.amountInput);
      return;
    }
    
    // Clear error state if validation passes
    this.clearFieldHighlight(this.amountInput);
  }

  /**
   * Task 3.2: Validate category field
   * Requirements: 1.4, 1.7, 12.1, 12.5
   * - Option must be selected (not empty string)
   */
  validateCategory() {
    const value = this.categorySelect.value;
    
    // Check if a category is selected (Requirement 1.4, 1.7)
    if (!value || value === '') {
      this.errors.category = true;
      this.errorMessages.category = 'Please select a category';
      this.highlightField(this.categorySelect);
      return;
    }
    
    // Clear error state if validation passes
    this.clearFieldHighlight(this.categorySelect);
  }

  /**
   * Task 3.4: Highlight field with red border on error
   * Requirements: 12.5, 17.4
   * 
   * @param {HTMLElement} field - The form field to highlight
   */
  highlightField(field) {
    if (field && !field.classList.contains('error')) {
      field.classList.add('error');
    }
  }

  /**
   * Task 3.4: Clear field highlight and error message
   * Requirements: 12.5, 12.6
   * 
   * @param {HTMLElement} field - The form field to clear
   */
  clearFieldHighlight(field) {
    if (field && field.classList.contains('error')) {
      field.classList.remove('error');
    }
  }

  /**
   * Task 3.4: Attach focus listeners to clear errors on field focus
   * Requirements: 12.6
   */
  attachFocusListeners() {
    if (!this.itemNameInput || !this.amountInput || !this.categorySelect) {
      return;
    }
    
    [this.itemNameInput, this.amountInput, this.categorySelect].forEach(field => {
      field.addEventListener('focus', () => {
        this.clearFieldHighlight(field);
      });
    });
  }

  /**
   * Task 3.3: Get form data
   * Returns object with name, amount, category from form
   * 
   * @returns {Object} Object with properties: { name, amount, category }
   * Requirements: 3.3
   */
  getFormData() {
    return {
      name: this.itemNameInput.value.trim(),
      amount: parseFloat(this.amountInput.value),
      category: this.categorySelect.value
    };
  }

  /**
   * Task 3.3: Clear form fields
   * Resets all input fields to empty state
   * 
   * Requirements: 3.1, 3.3, 27.1, 27.2, 27.3
   */
  clearForm() {
    this.itemNameInput.value = '';
    this.amountInput.value = '';
    this.categorySelect.value = '';
    
    // Clear any error highlights
    this.errors = {};
    this.errorMessages = {};
    this.clearFieldHighlight(this.itemNameInput);
    this.clearFieldHighlight(this.amountInput);
    this.clearFieldHighlight(this.categorySelect);
  }

  /**
   * Task 3.3: Set focus to item name field
   * Requirements: 3.2, 31.1
   */
  setFocus() {
    if (this.itemNameInput) {
      this.itemNameInput.focus();
    }
  }

  /**
   * Get reference to the form element
   * 
   * @returns {HTMLElement} The form element
   */
  getForm() {
    return this.form;
  }

  /**
   * Generate unique transaction ID
   * Creates a unique identifier for a new transaction
   * Uses timestamp-based approach: 'tx_' + timestamp
   * 
   * @returns {string} Unique transaction ID
   * Requirement: 2.1
   */
  generateTransactionId() {
    return 'tx_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }
}

/**
 * TransactionListComponent - Displays and manages transaction list display
 * 
 * Responsibilities:
 * - Render transactions in the DOM
 * - Add new transactions to display
 * - Remove transactions from display
 * - Manage 'no transactions' placeholder message visibility
 * - Subscribe to DataStore updates
 * - Update display on state changes
 * 
 * Requirements: 4.1-4.6, 5.1, 5.4, 23.2
 */
class TransactionListComponent {
  /**
   * Task 4.1: Constructor initializes transaction list container
   * Captures reference to the transaction list HTML element
   * 
   * @param {string} containerId - ID of the transaction list container (default: 'transactionList')
   * Requirement: 4.1
   */
  constructor(containerId = 'transactionList') {
    // Task 4.1: Capture reference to container element
    this.container = document.getElementById(containerId);
    
    // Validate that container element exists
    if (!this.container) {
      console.error('TransactionListComponent: Container element not found in DOM');
      return;
    }
    
    // Task 4.1: Initialize with empty list
    this.transactions = [];
    
    // Track the 'no transactions' message element for visibility control
    this.noTransactionsElement = null;
    
    console.log('TransactionListComponent initialized successfully');
  }

  /**
   * Task 4.2: Render transactions as list items
   * Creates HTML list items for each transaction with name, amount, category, delete button
   * 
   * @param {Array<Object>} transactions - Array of transaction objects to render
   * Requirements: 4.1, 4.4
   */
  render(transactions) {
    // Task 4.2: Store transactions reference
    this.transactions = transactions || [];
    
    // Task 4.2: Clear the container first
    if (!this.container) {
      return;
    }
    
    this.container.innerHTML = '';
    this.noTransactionsElement = null;
    
    // Task 4.2: Display 'no transactions' message if list is empty
    if (this.transactions.length === 0) {
      const emptyMessage = document.createElement('div');
      emptyMessage.className = 'no-transactions-message';
      emptyMessage.textContent = 'No transactions yet. Add one to get started!';
      emptyMessage.style.cssText = `
        padding: 20px;
        text-align: center;
        color: #999;
        font-style: italic;
      `;
      this.container.appendChild(emptyMessage);
      this.noTransactionsElement = emptyMessage;
      return;
    }
    
    // Task 4.2: Create list items for each transaction
    this.transactions.forEach(transaction => {
      const listItem = this.createTransactionListItem(transaction);
      this.container.appendChild(listItem);
    });
  }

  /**
   * Task 4.2: Create a single transaction list item element
   * Creates an HTML element representing one transaction with all details
   * 
   * @param {Object} transaction - Transaction object with id, name, amount, category
   * @returns {HTMLElement} The list item element
   * @private
   * 
   * Requirements: 4.4
   */
  createTransactionListItem(transaction) {
    // Create container for transaction item
    const listItem = document.createElement('div');
    listItem.className = 'transaction-item';
    listItem.dataset.transactionId = transaction.id;
    listItem.style.cssText = `
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px;
      border-bottom: 1px solid #eee;
      gap: 12px;
    `;
    
    // Create transaction details container
    const detailsContainer = document.createElement('div');
    detailsContainer.className = 'transaction-details';
    detailsContainer.style.cssText = `
      display: flex;
      flex-direction: column;
      flex: 1;
      gap: 4px;
    `;
    
    // Create transaction name and amount row
    const nameAmountRow = document.createElement('div');
    nameAmountRow.style.cssText = `
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
    `;
    
    // Task 4.2: Display item name
    const nameElement = document.createElement('span');
    nameElement.className = 'transaction-name';
    nameElement.textContent = transaction.name;
    nameElement.style.cssText = `
      font-weight: 500;
      flex: 1;
      word-break: break-word;
    `;
    
    // Task 4.2: Display amount in currency format
    const amountElement = document.createElement('span');
    amountElement.className = 'transaction-amount';
    amountElement.textContent = this.formatCurrency(transaction.amount);
    amountElement.style.cssText = `
      font-weight: 600;
      color: #333;
      white-space: nowrap;
    `;
    
    nameAmountRow.appendChild(nameElement);
    nameAmountRow.appendChild(amountElement);
    detailsContainer.appendChild(nameAmountRow);
    
    // Task 4.2: Display category
    const categoryElement = document.createElement('span');
    categoryElement.className = 'transaction-category';
    categoryElement.textContent = 'Category: ' + transaction.category;
    categoryElement.style.cssText = `
      font-size: 0.85em;
      color: #666;
    `;
    detailsContainer.appendChild(categoryElement);
    
    listItem.appendChild(detailsContainer);
    
    // Task 4.2: Create delete button
    const deleteButton = document.createElement('button');
    deleteButton.className = 'delete-btn';
    deleteButton.textContent = 'Delete';
    deleteButton.dataset.transactionId = transaction.id;
    deleteButton.style.cssText = `
      padding: 6px 12px;
      background-color: #ff4757;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.9em;
      white-space: nowrap;
      transition: background-color 0.2s ease;
    `;
    
    // Add hover effect to delete button
    deleteButton.addEventListener('mouseover', () => {
      deleteButton.style.backgroundColor = '#ff3838';
    });
    deleteButton.addEventListener('mouseout', () => {
      deleteButton.style.backgroundColor = '#ff4757';
    });
    
    listItem.appendChild(deleteButton);
    
    return listItem;
  }

  /**
   * Task 4.2: Format amount as currency
   * Converts a number to currency format (e.g., $12.50)
   * 
   * @param {number} amount - The amount to format
   * @returns {string} Formatted currency string
   * @private
   * 
   * Requirement: 4.4
   */
  formatCurrency(amount) {
    return '$' + parseFloat(amount).toFixed(2);
  }

  /**
   * Task 4.3: Add transaction to display
   * Appends a new transaction to the list
   * Hides 'no transactions' message when first transaction is added
   * 
   * @param {Object} transaction - Transaction object to add
   * 
   * Requirements: 4.2, 4.5, 4.6
   */
  addTransaction(transaction) {
    // Add to local transactions array
    this.transactions.push(transaction);
    
    // If this is the first transaction, remove the 'no transactions' message
    if (this.transactions.length === 1) {
      this.container.innerHTML = '';
      this.noTransactionsElement = null;
    }
    
    // Create and append the new transaction item
    const listItem = this.createTransactionListItem(transaction);
    this.container.appendChild(listItem);
    
    // Attach delete button listener
    const deleteBtn = listItem.querySelector('.delete-btn');
    if (deleteBtn) {
      this.attachDeleteListener(deleteBtn);
    }
    
    console.log(`Transaction added to display: ${transaction.id}`);
  }

  /**
   * Task 4.3: Remove transaction from display
   * Removes a transaction from the list by ID
   * Shows 'no transactions' message when list becomes empty
   * 
   * @param {string} id - Unique identifier of transaction to remove
   * 
   * Requirements: 4.2, 4.5, 4.6
   */
  removeTransaction(id) {
    // Remove from local transactions array
    this.transactions = this.transactions.filter(tx => tx.id !== id);
    
    // Remove the item from DOM
    const element = this.container.querySelector(`[data-transaction-id="${id}"]`);
    if (element) {
      element.remove();
    }
    
    // If no transactions left, show empty message
    if (this.transactions.length === 0) {
      this.container.innerHTML = '';
      this.noTransactionsElement = null;
      const emptyMessage = document.createElement('div');
      emptyMessage.className = 'no-transactions-message';
      emptyMessage.textContent = 'No transactions yet. Add one to get started!';
      emptyMessage.style.cssText = `
        padding: 20px;
        text-align: center;
        color: #999;
        font-style: italic;
      `;
      this.container.appendChild(emptyMessage);
      this.noTransactionsElement = emptyMessage;
    }
    
    console.log(`Transaction removed from display: ${id}`);
  }

  /**
   * Task 4.4: Attach delete button event listener
   * Captures transaction ID and calls delete handler
   * 
   * @param {HTMLElement} deleteButton - The delete button element
   * @private
   * 
   * Requirements: 5.1, 23.2
   */
  attachDeleteListener(deleteButton) {
    if (!deleteButton) {
      return;
    }
    
    deleteButton.addEventListener('click', (e) => {
      e.preventDefault();
      
      const transactionId = deleteButton.dataset.transactionId;
      
      // Call DataStore to remove transaction
      if (window.dataStore) {
        window.dataStore.removeTransaction(transactionId);
      }
    });
  }

  /**
   * Task 4.5: Update display from DataStore
   * Called when DataStore notifies of state changes
   * 
   * @param {Array<Object>} transactions - Updated transactions array from DataStore
   * 
   * Requirements: 4.2, 4.6
   */
  updateDisplay(transactions) {
    // Re-render the list with updated transactions
    this.render(transactions);
    
    // Attach delete listeners to all delete buttons
    const deleteButtons = this.container.querySelectorAll('.delete-btn');
    deleteButtons.forEach(btn => {
      this.attachDeleteListener(btn);
    });
  }

  /**
   * Get transaction list container reference
   * 
   * @returns {HTMLElement} The container element
   */
  getContainer() {
    return this.container;
  }

  /**
   * Get current transactions array
   * 
   * @returns {Array<Object>} Current transactions
   */
  getTransactions() {
    return [...this.transactions];
  }
}

/**
 * Helper function to attach form submission listener
 * Handles form submission, validation, and DataStore update
 */
function attachFormSubmissionListener(formComponent, dataStore, transactionList) {
  const form = formComponent.getForm();
  
  if (!form) {
    console.error('Form element not found');
    return;
  }
  
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Validate form
    if (!formComponent.validateForm()) {
      console.log('Form validation failed');
      return;
    }
    
    // Get form data
    const formData = formComponent.getFormData();
    
    // Task 3.5: Create Transaction object with unique ID and timestamp
    const transaction = {
      id: formComponent.generateTransactionId(),
      name: formData.name,
      amount: formData.amount,
      category: formData.category,
      timestamp: Date.now()
    };
    
    // Add to DataStore
    dataStore.addTransaction(transaction);
    
    // Clear form and reset focus
    formComponent.clearForm();
    formComponent.setFocus();
    
    console.log('Transaction added:', transaction);
  });
}

/**
 * Initialize application on DOM ready
 * Sets up the complete expense tracking system
 */
document.addEventListener('DOMContentLoaded', function() {
  // Initialize DataStore and load persisted data
  const dataStore = new DataStore();
  dataStore.loadFromPersistence();
  
  // Task 3.1: Initialize FormComponent
  const formComponent = new FormComponent();
  
  // Task 4.1: Initialize TransactionListComponent
  const transactionListComponent = new TransactionListComponent();
  
  // Task 4.2: Initial render with current transactions
  transactionListComponent.render(dataStore.getTransactions());
  
  // Task 4.5: Subscribe TransactionList to DataStore updates
  dataStore.subscribe((transactions) => {
    transactionListComponent.updateDisplay(transactions);
  });
  
  // Attach delete listeners to initial delete buttons
  const deleteButtons = transactionListComponent.getContainer().querySelectorAll('.delete-btn');
  deleteButtons.forEach(btn => {
    transactionListComponent.attachDeleteListener(btn);
  });
  
  // Attach form submission listener
  attachFormSubmissionListener(formComponent, dataStore, transactionListComponent);
  
  // Make components globally accessible for debugging and other components
  window.dataStore = dataStore;
  window.formComponent = formComponent;
  window.transactionListComponent = transactionListComponent;
  
  console.log('Expense & Budget Visualizer initialized');
  console.log('Loaded transactions:', dataStore.getTransactions());
  console.log('DataStore available at window.dataStore');
  console.log('FormComponent available at window.formComponent');
  console.log('TransactionListComponent available at window.transactionListComponent');
});



