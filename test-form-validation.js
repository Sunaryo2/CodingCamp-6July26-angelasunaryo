/**
 * FormComponent Validation Tests
 * Tests for form validation and error display
 */

// Mock DOM for FormComponent
class MockElement {
  constructor() {
    this.value = '';
    this.classList = new Set();
    this.textContent = '';
    this.parentElement = new MockElement();
    this.parentElement.appendChild = () => {};
    this.parentElement.querySelector = () => null;
  }

  focus() {}
  addEventListener() {}
  querySelector() {
    return null;
  }
}

class MockForm {
  constructor() {
    this.value = '';
    this.classList = new Set();
    this.textContent = '';
    this.parentElement = new MockElement();
    this.addEventListener = () => {};
    this.querySelector = () => new MockElement();
    this.dispatchEvent = () => {};
  }
}

// Mock document
global.document = {
  getElementById: (id) => {
    const elements = {
      'expenseForm': new MockForm(),
      'itemName': new MockElement(),
      'amount': new MockElement(),
      'category': new MockElement()
    };
    return elements[id] || null;
  },
  createElement: () => new MockElement(),
  querySelector: () => new MockElement()
};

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
    console.log('\n=== FormComponent Validation Test Suite ===\n');
    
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

// Load FormComponent code manually
const FormComponentCode = `
class FormComponent {
  constructor(formId = 'expenseForm') {
    this.form = document.getElementById(formId);
    this.itemNameInput = document.getElementById('itemName');
    this.amountInput = document.getElementById('amount');
    this.categorySelect = document.getElementById('category');
    this.submitButton = this.form ? this.form.querySelector('.submit-btn') : null;
    
    this.errors = {};
    this.errorElements = {};
    
    this.initializeErrorElements();
    this.attachEventListeners();
  }

  initializeErrorElements() {
    const fields = [
      { input: this.itemNameInput, name: 'itemName' },
      { input: this.amountInput, name: 'amount' },
      { input: this.categorySelect, name: 'category' }
    ];

    fields.forEach(field => {
      let errorElement = field.input.parentElement.querySelector('.form-error');
      
      if (!errorElement) {
        errorElement = document.createElement('div');
        errorElement.className = 'form-error';
        field.input.parentElement.appendChild(errorElement);
      }
      
      this.errorElements[field.name] = errorElement;
    });
  }

  attachEventListeners() {
    this.itemNameInput.addEventListener('focus', () => {
      this.clearFieldError('itemName');
    });
    
    this.amountInput.addEventListener('focus', () => {
      this.clearFieldError('amount');
    });
    
    this.categorySelect.addEventListener('focus', () => {
      this.clearFieldError('category');
    });

    this.itemNameInput.addEventListener('input', () => {
      if (this.errors.itemName) {
        this.clearFieldError('itemName');
      }
    });

    this.amountInput.addEventListener('input', () => {
      if (this.errors.amount) {
        this.clearFieldError('amount');
      }
    });

    this.categorySelect.addEventListener('change', () => {
      if (this.errors.category) {
        this.clearFieldError('category');
      }
    });

    if (this.form) {
      this.form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleSubmit();
      });
    }
  }

  validateForm() {
    this.errors = {};

    const itemName = this.itemNameInput.value.trim();
    const amount = this.amountInput.value.trim();
    const category = this.categorySelect.value.trim();

    if (!itemName) {
      this.setFieldError('itemName', 'Item name is required');
    } else if (itemName.length > 100) {
      this.setFieldError('itemName', 'Item name must be 100 characters or less');
    }

    if (!amount) {
      this.setFieldError('amount', 'Amount is required');
    } else if (isNaN(amount)) {
      this.setFieldError('amount', 'Amount must be a valid number');
    } else if (parseFloat(amount) <= 0) {
      if (parseFloat(amount) === 0) {
        this.setFieldError('amount', 'Amount must be greater than zero');
      } else {
        this.setFieldError('amount', 'Amount must be a positive number');
      }
    } else {
      const decimalPart = amount.split('.')[1];
      if (decimalPart && decimalPart.length > 2) {
        this.setFieldError('amount', 'Amount must have at most 2 decimal places');
      }
    }

    if (!category) {
      this.setFieldError('category', 'Category is required');
    }

    return Object.keys(this.errors).length === 0;
  }

  setFieldError(fieldName, message) {
    this.errors[fieldName] = message;

    let input;
    switch (fieldName) {
      case 'itemName':
        input = this.itemNameInput;
        break;
      case 'amount':
        input = this.amountInput;
        break;
      case 'category':
        input = this.categorySelect;
        break;
    }

    if (!input) return;

    input.classList.add('error');

    const errorElement = this.errorElements[fieldName];
    if (errorElement) {
      errorElement.textContent = message;
      errorElement.classList.add('visible');
    }
  }

  clearFieldError(fieldName) {
    delete this.errors[fieldName];

    let input;
    switch (fieldName) {
      case 'itemName':
        input = this.itemNameInput;
        break;
      case 'amount':
        input = this.amountInput;
        break;
      case 'category':
        input = this.categorySelect;
        break;
    }

    if (!input) return;

    input.classList.remove('error');

    const errorElement = this.errorElements[fieldName];
    if (errorElement) {
      errorElement.textContent = '';
      errorElement.classList.remove('visible');
    }
  }

  getFormData() {
    return {
      name: this.itemNameInput.value.trim(),
      amount: parseFloat(this.amountInput.value),
      category: this.categorySelect.value
    };
  }

  clearForm() {
    this.itemNameInput.value = '';
    this.amountInput.value = '';
    this.categorySelect.value = '';
    
    this.errors = {};
    Object.keys(this.errorElements).forEach(fieldName => {
      this.clearFieldError(fieldName);
    });
  }

  setFocus() {
    this.itemNameInput.focus();
  }

  handleSubmit() {
    if (!this.validateForm()) {
      return;
    }

    const formData = this.getFormData();
    const event = new CustomEvent('formSubmit', { detail: formData });
    if (this.form) {
      this.form.dispatchEvent(event);
    }

    this.clearForm();
    this.setFocus();
  }

  onSubmit(callback) {
    if (this.form) {
      this.form.addEventListener('formSubmit', (e) => {
        callback(e.detail);
      });
    }
  }
}
`;

// Evaluate the FormComponent code
eval(FormComponentCode);

// Test suite
const runner = new TestRunner();

// Task 3.2: Validation tests
runner.test('Task 3.2: validateForm rejects empty item name', () => {
  const form = new FormComponent();
  form.itemNameInput.value = '';
  form.amountInput.value = '5.00';
  form.categorySelect.value = 'Food';
  
  const isValid = form.validateForm();
  assert(!isValid, 'Form should be invalid with empty name');
  assert(form.errors.itemName, 'Should have itemName error');
});

runner.test('Task 3.2: validateForm rejects whitespace-only item name', () => {
  const form = new FormComponent();
  form.itemNameInput.value = '   ';
  form.amountInput.value = '5.00';
  form.categorySelect.value = 'Food';
  
  const isValid = form.validateForm();
  assert(!isValid, 'Form should be invalid with whitespace name');
  assert(form.errors.itemName, 'Should have itemName error');
});

runner.test('Task 3.2: validateForm rejects item name over 100 characters', () => {
  const form = new FormComponent();
  form.itemNameInput.value = 'a'.repeat(101);
  form.amountInput.value = '5.00';
  form.categorySelect.value = 'Food';
  
  const isValid = form.validateForm();
  assert(!isValid, 'Form should be invalid with long name');
  assert(form.errors.itemName, 'Should have itemName error');
});

runner.test('Task 3.2: validateForm accepts valid item name (100 chars)', () => {
  const form = new FormComponent();
  form.itemNameInput.value = 'a'.repeat(100);
  form.amountInput.value = '5.00';
  form.categorySelect.value = 'Food';
  
  const isValid = form.validateForm();
  assert(isValid, 'Form should be valid with 100 char name');
});

runner.test('Task 3.2: validateForm rejects empty amount', () => {
  const form = new FormComponent();
  form.itemNameInput.value = 'Coffee';
  form.amountInput.value = '';
  form.categorySelect.value = 'Food';
  
  const isValid = form.validateForm();
  assert(!isValid, 'Form should be invalid with empty amount');
  assert(form.errors.amount, 'Should have amount error');
});

runner.test('Task 3.2: validateForm rejects non-numeric amount', () => {
  const form = new FormComponent();
  form.itemNameInput.value = 'Coffee';
  form.amountInput.value = 'abc';
  form.categorySelect.value = 'Food';
  
  const isValid = form.validateForm();
  assert(!isValid, 'Form should be invalid with non-numeric amount');
  assert(form.errors.amount && form.errors.amount.includes('valid number'), 'Should have correct error message');
});

runner.test('Task 3.2: validateForm rejects zero amount', () => {
  const form = new FormComponent();
  form.itemNameInput.value = 'Coffee';
  form.amountInput.value = '0';
  form.categorySelect.value = 'Food';
  
  const isValid = form.validateForm();
  assert(!isValid, 'Form should be invalid with zero amount');
  assert(form.errors.amount && form.errors.amount.includes('greater than zero'), 'Should have correct error message');
});

runner.test('Task 3.2: validateForm rejects negative amount', () => {
  const form = new FormComponent();
  form.itemNameInput.value = 'Coffee';
  form.amountInput.value = '-5.00';
  form.categorySelect.value = 'Food';
  
  const isValid = form.validateForm();
  assert(!isValid, 'Form should be invalid with negative amount');
  assert(form.errors.amount && form.errors.amount.includes('positive'), 'Should have correct error message');
});

runner.test('Task 3.2: validateForm accepts valid positive amount', () => {
  const form = new FormComponent();
  form.itemNameInput.value = 'Coffee';
  form.amountInput.value = '5.50';
  form.categorySelect.value = 'Food';
  
  const isValid = form.validateForm();
  assert(isValid, 'Form should be valid with positive amount');
});

runner.test('Task 3.2: validateForm rejects empty category', () => {
  const form = new FormComponent();
  form.itemNameInput.value = 'Coffee';
  form.amountInput.value = '5.00';
  form.categorySelect.value = '';
  
  const isValid = form.validateForm();
  assert(!isValid, 'Form should be invalid with empty category');
  assert(form.errors.category, 'Should have category error');
});

runner.test('Task 3.2: validateForm accepts all valid fields', () => {
  const form = new FormComponent();
  form.itemNameInput.value = 'Coffee at Cafe';
  form.amountInput.value = '5.75';
  form.categorySelect.value = 'Food';
  
  const isValid = form.validateForm();
  assert(isValid, 'Form should be valid with all correct fields');
  assert(Object.keys(form.errors).length === 0, 'Should have no errors');
});

// Task 3.4: Error display tests
runner.test('Task 3.4: setFieldError adds error class to input', () => {
  const form = new FormComponent();
  form.setFieldError('amount', 'Test error');
  
  assert(form.amountInput.classList.contains('error'), 'Input should have error class');
});

runner.test('Task 3.4: setFieldError displays error message', () => {
  const form = new FormComponent();
  form.setFieldError('amount', 'Amount must be positive');
  
  const errorElement = form.errorElements['amount'];
  assert(errorElement.textContent === 'Amount must be positive', 'Error message should be displayed');
});

runner.test('Task 3.4: setFieldError makes error visible', () => {
  const form = new FormComponent();
  form.setFieldError('amount', 'Test error');
  
  const errorElement = form.errorElements['amount'];
  assert(errorElement.classList.contains('visible'), 'Error element should have visible class');
});

runner.test('Task 3.4: clearFieldError removes error class', () => {
  const form = new FormComponent();
  form.setFieldError('amount', 'Test error');
  form.clearFieldError('amount');
  
  assert(!form.amountInput.classList.contains('error'), 'Error class should be removed');
});

runner.test('Task 3.4: clearFieldError clears error message', () => {
  const form = new FormComponent();
  form.setFieldError('amount', 'Test error');
  form.clearFieldError('amount');
  
  const errorElement = form.errorElements['amount'];
  assert(errorElement.textContent === '', 'Error message should be cleared');
});

runner.test('Task 3.4: clearFieldError hides error element', () => {
  const form = new FormComponent();
  form.setFieldError('amount', 'Test error');
  form.clearFieldError('amount');
  
  const errorElement = form.errorElements['amount'];
  assert(!errorElement.classList.contains('visible'), 'Error element should not have visible class');
});

// Task 3.3: Form clearing tests
runner.test('Task 3.3: clearForm resets all input values', () => {
  const form = new FormComponent();
  form.itemNameInput.value = 'Coffee';
  form.amountInput.value = '5.00';
  form.categorySelect.value = 'Food';
  
  form.clearForm();
  
  assert(form.itemNameInput.value === '', 'Item name should be empty');
  assert(form.amountInput.value === '', 'Amount should be empty');
  assert(form.categorySelect.value === '', 'Category should be empty');
});

runner.test('Task 3.3: clearForm clears all errors', () => {
  const form = new FormComponent();
  form.setFieldError('itemName', 'Error 1');
  form.setFieldError('amount', 'Error 2');
  form.setFieldError('category', 'Error 3');
  
  form.clearForm();
  
  assert(Object.keys(form.errors).length === 0, 'All errors should be cleared');
  assert(!form.itemNameInput.classList.contains('error'), 'itemName should not have error class');
  assert(!form.amountInput.classList.contains('error'), 'amount should not have error class');
  assert(!form.categorySelect.classList.contains('error'), 'category should not have error class');
});

// Task 3.3: Form data retrieval
runner.test('Task 3.3: getFormData returns correct object', () => {
  const form = new FormComponent();
  form.itemNameInput.value = 'Coffee';
  form.amountInput.value = '5.50';
  form.categorySelect.value = 'Food';
  
  const data = form.getFormData();
  
  assert(data.name === 'Coffee', 'Name should be Coffee');
  assert(data.amount === 5.50, 'Amount should be 5.50');
  assert(data.category === 'Food', 'Category should be Food');
});

// Run all tests
runner.run();
