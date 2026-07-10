# Design Document: Expense & Budget Visualizer

## Overview

The Expense & Budget Visualizer is a lightweight, client-side web application that enables users to track daily expenses and visualize spending patterns by category. Built with vanilla JavaScript and leveraging browser LocalStorage, this tool provides real-time balance updates and interactive charts without requiring a backend server. The application delivers a minimal, intuitive interface focused on quick data entry and meaningful financial insights through visual representation.

## Architecture

```mermaid
graph TD
    A[User Interface] --> B[Input Form Component]
    A --> C[Transaction List Component]
    A --> D[Balance Display Component]
    A --> E[Chart Component]
    
    B --> F[State Manager/DataStore]
    C --> F
    D --> F
    E --> F
    
    F --> G[LocalStorage API]
    G --> H[Browser Storage]
    
    E --> I[Chart.js Library]
    I --> E
```

## System Components

### 1. **Input Form Component**

**Purpose**: Captures new expense transactions from the user

**Responsibilities**:
- Collect Item Name, Amount, and Category inputs
- Validate all fields before submission
- Clear form after successful submission
- Prevent duplicate or invalid submissions

**Interface**:
```javascript
// Form structure
FormComponent {
  elements: {
    itemNameInput: HTMLInputElement,
    amountInput: HTMLInputElement,
    categorySelect: HTMLSelectElement,
    submitButton: HTMLButtonElement
  },
  
  methods: {
    validateForm(): boolean,
    getFormData(): TransactionData,
    clearForm(): void,
    resetToDefault(): void
  }
}
```

### 2. **Transaction List Component**

**Purpose**: Displays all recorded transactions with delete capability

**Responsibilities**:
- Render list of all transactions
- Provide delete button for each transaction
- Update list when transactions are added or removed
- Maintain scrollable view for large lists

**Interface**:
```javascript
TransactionListComponent {
  properties: {
    transactions: Array<Transaction>,
    containerElement: HTMLElement
  },
  
  methods: {
    render(transactions: Array<Transaction>): void,
    addTransaction(transaction: Transaction): void,
    removeTransaction(id: string): void,
    updateDisplay(): void
  }
}
```

### 3. **Balance Display Component**

**Purpose**: Shows current total balance and spending summary

**Responsibilities**:
- Calculate and display total spending
- Update in real-time on data changes
- Format currency display (e.g., $ prefix, 2 decimal places)
- Show clear balance status

**Interface**:
```javascript
BalanceComponent {
  properties: {
    totalAmount: number,
    displayElement: HTMLElement
  },
  
  methods: {
    calculateTotal(transactions: Array<Transaction>): number,
    updateDisplay(total: number): void,
    formatCurrency(amount: number): string
  }
}
```

### 4. **Chart Component (Pie Chart)**

**Purpose**: Visualizes spending distribution across categories

**Responsibilities**:
- Initialize Chart.js pie chart instance
- Calculate category totals from transactions
- Update chart on data changes
- Maintain responsive sizing
- Handle chart animation and interactivity

**Interface**:
```javascript
ChartComponent {
  properties: {
    chartElement: HTMLCanvasElement,
    chartInstance: Chart,
    chartData: ChartDataset
  },
  
  methods: {
    initChart(): void,
    calculateCategoryTotals(transactions: Array<Transaction>): Object,
    updateChart(categoryData: Object): void,
    destroy(): void
  }
}
```

### 5. **State Manager (DataStore)**

**Purpose**: Central hub for application state and persistence

**Responsibilities**:
- Maintain single source of truth for all transactions
- Handle LocalStorage read/write operations
- Notify components of state changes
- Manage transaction lifecycle (add, delete, retrieve)

**Interface**:
```javascript
DataStore {
  properties: {
    transactions: Array<Transaction>,
    storageKey: string = 'expenses_data'
  },
  
  methods: {
    addTransaction(transaction: Transaction): void,
    removeTransaction(id: string): void,
    getTransactions(): Array<Transaction>,
    saveToPersistence(): void,
    loadFromPersistence(): Array<Transaction>,
    clearAllTransactions(): void,
    notifyObservers(): void,
    subscribe(callback: Function): void
  }
}
```

## Data Model

### Transaction Object

```javascript
interface Transaction {
  id: string,              // Unique identifier (UUID v4 or timestamp-based)
  name: string,            // Item/expense description (1-100 chars)
  amount: number,          // Transaction amount in dollars (>= 0.01)
  category: string,        // One of: 'Food', 'Transport', 'Fun'
  timestamp: number        // Unix timestamp (milliseconds)
}
```

### LocalStorage Schema

```javascript
// Storage Key: 'expenses_data'
// Storage Structure (JSON):
{
  "expenses": [
    {
      "id": "tx_1720123456789",
      "name": "Lunch at cafe",
      "amount": 12.50,
      "category": "Food",
      "timestamp": 1720123456789
    },
    {
      "id": "tx_1720123500000",
      "name": "Uber ride",
      "amount": 8.75,
      "category": "Transport",
      "timestamp": 1720123500000
    }
  ],
  "version": "1.0"
}
```

### Category Configuration

```javascript
CATEGORIES = {
  'Food': {
    label: 'Food',
    color: '#FF6B6B',
    icon: '🍔'
  },
  'Transport': {
    label: 'Transport',
    color: '#4ECDC4',
    icon: '🚗'
  },
  'Fun': {
    label: 'Fun',
    color: '#FFE66D',
    icon: '🎮'
  }
}
```

## User Interaction Flow

```mermaid
sequenceDiagram
    participant User
    participant Form
    participant DataStore
    participant List
    participant Balance
    participant Chart
    participant Storage

    User->>Form: Enters expense data
    Form->>Form: Validates inputs
    alt Validation fails
        Form->>User: Shows error message
    else Validation passes
        Form->>DataStore: addTransaction(data)
        DataStore->>Storage: saveToPersistence()
        DataStore->>List: Update list
        DataStore->>Balance: Calculate new total
        DataStore->>Chart: Recalculate categories
        List->>User: Display new transaction
        Balance->>User: Show updated total
        Chart->>User: Animate chart update
        Form->>Form: clearForm()
    end

    User->>List: Clicks delete button
    List->>DataStore: removeTransaction(id)
    DataStore->>Storage: saveToPersistence()
    DataStore->>Balance: Recalculate total
    DataStore->>Chart: Recalculate categories
    List->>User: Remove from display
    Balance->>User: Update total
    Chart->>User: Animate chart update

    User->>Chart: Hovers over pie slice
    Chart->>User: Shows category total tooltip
```

## Application Workflow

### Page Load Sequence

```
1. Initialize DataStore
   ├─ Load transactions from LocalStorage
   └─ Initialize observer callbacks
2. Initialize UI Components
   ├─ Mount FormComponent
   ├─ Mount TransactionListComponent
   ├─ Mount BalanceComponent
   └─ Mount ChartComponent
3. Render Initial State
   ├─ Display transactions list
   ├─ Calculate and show balance
   ├─ Initialize pie chart with current data
   └─ Attach event listeners
4. Ready for User Interaction
```

### Add Transaction Flow

```
1. User fills form and submits
2. Form validation runs
3. If invalid: show error message, return
4. If valid:
   ├─ Create Transaction object with unique ID and timestamp
   ├─ Add to DataStore
   ├─ DataStore saves to LocalStorage
   ├─ DataStore notifies all observers
   ├─ Components update simultaneously:
   │  ├─ TransactionList appends new row
   │  ├─ Balance recalculates total
   │  └─ Chart animates to new distribution
   └─ Form clears for next entry
```

### Delete Transaction Flow

```
1. User clicks delete button on transaction
2. List captures transaction ID
3. Send removal request to DataStore
4. DataStore removes from memory
5. DataStore saves to LocalStorage
6. DataStore notifies all observers
7. All components update:
   ├─ TransactionList removes row
   ├─ Balance recalculates total
   └─ Chart animates to new distribution
```

## Chart Library Selection & Integration

### Selected Library: Chart.js

**Why Chart.js**:
- Lightweight (~11KB minified)
- No dependencies required
- Excellent documentation and community support
- Simple API for pie chart implementation
- Built-in animations and responsiveness
- Good browser compatibility (IE8+)
- Easy color customization

**Integration Approach**:

```javascript
// Chart.js initialization
class ChartComponent {
  constructor(canvasElement) {
    this.canvas = canvasElement;
    this.chartInstance = null;
  }
  
  initChart() {
    // Create Chart.js pie chart instance
    this.chartInstance = new Chart(this.canvas, {
      type: 'pie',
      data: {
        labels: ['Food', 'Transport', 'Fun'],
        datasets: [{
          data: [0, 0, 0],  // Updated dynamically
          backgroundColor: ['#FF6B6B', '#4ECDC4', '#FFE66D']
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            position: 'bottom'
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                return context.label + ': $' + context.parsed.toFixed(2);
              }
            }
          }
        }
      }
    });
  }
  
  updateChart(categoryTotals) {
    if (this.chartInstance) {
      this.chartInstance.data.datasets[0].data = [
        categoryTotals.Food || 0,
        categoryTotals.Transport || 0,
        categoryTotals.Fun || 0
      ];
      this.chartInstance.update();
    }
  }
}
```

**Resource Loading**:
```html
<!-- Include Chart.js from CDN -->
<script src="https://cdn.jsdelivr.net/npm/chart.js@3.9.1/dist/chart.min.js"></script>
```

## Error Handling

### Form Validation Errors

**Scenario**: User submits form with empty fields
- Display inline error message below affected field
- Highlight field with red border
- Prevent submission
- Clear error on field focus

**Scenario**: User enters invalid amount (negative, non-numeric, or zero)
- Show error: "Amount must be a positive number"
- Keep form data intact for correction
- Disable submit button until corrected

### LocalStorage Errors

**Scenario**: LocalStorage is full or disabled
- Gracefully degrade to session storage
- Show warning banner: "Your data may not persist after browser close"
- Continue operation normally
- Log error to console for debugging

**Scenario**: Data corruption in LocalStorage
- Detect on load via version check
- Clear corrupted data
- Show message: "Previous data was corrupted and cleared"
- Start fresh with empty transaction list

## File Structure

```
project-root/
├── index.html          # Main HTML entry point
├── css/
│   └── styles.css      # Single CSS file (all styles)
├── js/
│   └── app.js          # Single JavaScript file (all logic)
├── lib/
│   └── chart.min.js    # Chart.js library (optional, can use CDN)
└── assets/
    └── favicon.ico     # Application icon
```

## HTML Structure

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Expense & Budget Visualizer</title>
  <link rel="stylesheet" href="css/styles.css">
</head>
<body>
  <div class="container">
    <!-- Header Section -->
    <header class="header">
      <h1>💰 Expense & Budget Visualizer</h1>
    </header>

    <!-- Balance Section -->
    <section class="balance-section">
      <div class="balance-display">
        <h2>Total Spent</h2>
        <p class="balance-amount">$0.00</p>
      </div>
    </section>

    <!-- Main Content Grid -->
    <div class="content-grid">
      <!-- Left: Form and List -->
      <div class="left-section">
        <!-- Input Form -->
        <form class="input-form" id="expenseForm">
          <h3>Add Expense</h3>
          <div class="form-group">
            <label for="itemName">Item Name</label>
            <input type="text" id="itemName" placeholder="e.g., Coffee" required>
          </div>
          <div class="form-group">
            <label for="amount">Amount ($)</label>
            <input type="number" id="amount" placeholder="0.00" step="0.01" required>
          </div>
          <div class="form-group">
            <label for="category">Category</label>
            <select id="category" required>
              <option value="">Select category</option>
              <option value="Food">Food</option>
              <option value="Transport">Transport</option>
              <option value="Fun">Fun</option>
            </select>
          </div>
          <button type="submit" class="submit-btn">Add Expense</button>
        </form>

        <!-- Transaction List -->
        <section class="transaction-list-section">
          <h3>Transactions</h3>
          <div class="transaction-list" id="transactionList">
            <!-- Dynamically populated -->
          </div>
        </section>
      </div>

      <!-- Right: Chart -->
      <div class="right-section">
        <h3>Spending by Category</h3>
        <canvas id="expenseChart"></canvas>
      </div>
    </div>
  </div>

  <script src="https://cdn.jsdelivr.net/npm/chart.js@3.9.1/dist/chart.min.js"></script>
  <script src="js/app.js"></script>
</body>
</html>
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Input Text Length Validation

*For any* text input string, if its length exceeds 100 characters, the Form SHALL reject it during validation.

**Validates: Requirements 1.2**

### Property 2: Amount Numeric Validation

*For any* amount value entered by the User, the Form SHALL accept it only if it is a positive number with at most two decimal places.

**Validates: Requirements 1.3**

### Property 3: Whitespace String Rejection

*For any* string composed entirely of whitespace characters, the Form SHALL prevent submission and display an error message.

**Validates: Requirements 1.6**

### Property 4: Transaction ID Uniqueness

*For all* transactions created in a session, each transaction SHALL have a unique identifier, and no two transactions can share the same ID.

**Validates: Requirements 2.1, 24.1**

### Property 5: Form Clearing After Submission

*For any* form state before submission, after a successful transaction submission, all form input fields SHALL be empty and contain no data from the previous entry.

**Validates: Requirements 3.1, 27.1**

### Property 6: Total Balance Calculation Accuracy

*For any* set of transactions currently in the DataStore, the displayed Total_Balance SHALL equal the sum of all transaction amounts.

**Validates: Requirements 6.1, 25.1, 25.4**

### Property 7: Balance Update on Transaction Addition

*For any* transaction with amount X added to the DataStore, the Total_Balance SHALL increase by exactly X.

**Validates: Requirements 6.3**

### Property 8: Balance Update on Transaction Deletion

*For any* transaction with amount X deleted from the DataStore, the Total_Balance SHALL decrease by exactly X.

**Validates: Requirements 6.4**

### Property 9: Category Total Calculation Accuracy

*For any* category (Food, Transport, or Fun), the category total displayed in the chart SHALL equal the sum of all transaction amounts where the transaction's category matches that category.

**Validates: Requirements 9.1, 26.1**

### Property 10: Chart Update on Transaction Addition

*For any* transaction added to the DataStore, the Chart SHALL recalculate the pie chart data and update all affected category totals.

**Validates: Requirements 8.2**

### Property 11: Data Persistence Round-Trip

*For any* valid transaction object, if it is added to the DataStore and the page is refreshed, loading the data from LocalStorage SHALL produce an equivalent transaction object.

**Validates: Requirements 10.2, 11.2**

### Property 12: Serialization Round-Trip

*For any* transaction object, serializing it to JSON and then deserializing it SHALL produce an object equivalent to the original.

**Validates: Requirements 15.3**

### Property 13: Empty Category Display

*For any* category with zero transactions, the Chart SHALL display that category with a total of $0.00.

**Validates: Requirements 26.4**

### Property 14: Transaction Deletion Removes Entry

*For any* transaction in the list, when the delete button is clicked, that transaction SHALL be removed from the DataStore and from the displayed transaction list.

**Validates: Requirements 5.1**

## Non-Functional Requirements Coverage

### Performance
- **Initial Load**: < 500ms to full interactivity
- **Form Submission**: < 100ms from submit to list update
- **Chart Update**: < 200ms animation duration
- **Delete Action**: < 50ms from click to removal

### Responsiveness
- Tested breakpoints: mobile (320px), tablet (768px), desktop (1024px+)
- Flexible layout using CSS Grid and Flexbox
- Touch-friendly button sizes (minimum 44x44px)
- Optimized for both portrait and landscape orientations

### Browser Compatibility
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Graceful degradation for older browsers

### Accessibility
- Semantic HTML elements
- ARIA labels for form inputs
- Color contrast ratio minimum 4.5:1
- Keyboard navigation support (Tab, Enter)
- Screen reader friendly

### User Experience
- Visual feedback on interactions (hover states, button press effects)
- Clear error messages with inline validation
- Smooth transitions and animations
- Intuitive category icons and color coding
- No jargon in UI labels and messages

## Implementation Phases

### Phase 1: Core Functionality
1. Implement DataStore with LocalStorage integration
2. Create Form component with validation
3. Create Transaction List display
4. Create Balance display component

### Phase 2: Visualization
1. Integrate Chart.js library
2. Implement Chart component
3. Wire chart updates to DataStore

### Phase 3: Polish & Testing
1. Add animations and transitions
2. Comprehensive error handling
3. Cross-browser testing
4. Performance optimization

## Dependencies

- **Chart.js**: v3.9.1+ (via CDN or local file)
- **Modern Browser APIs**: 
  - localStorage API
  - DOM API
  - Canvas API
- **No Backend**: Fully client-side application

## Deployment

- Static file hosting (GitHub Pages, Vercel, Netlify)
- Can be packaged as browser extension
- Works offline after initial load
- No environment configuration needed
