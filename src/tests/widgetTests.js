// Comprehensive widget functionality tests
import { validateWidget, sanitizeWidget } from '../utils/widgetValidation';
import { widgetPersistence } from '../utils/widgetPersistence';

// Test data for different widget types
const TEST_WIDGETS = {
  chart: {
    id: 'test-chart-1',
    type: 'chart',
    x: 100,
    y: 100,
    width: 400,
    height: 300,
    chartTitle: 'Test Bar Chart',
    chartData: JSON.stringify({
      labels: ['Jan', 'Feb', 'Mar', 'Apr'],
      datasets: [{
        label: 'Sales',
        data: [100, 200, 150, 300],
        backgroundColor: 'rgba(59, 130, 246, 0.6)',
        borderColor: '#3B82F6'
      }]
    })
  },
  
  lineChart: {
    id: 'test-line-1',
    type: 'lineChart',
    x: 200,
    y: 200,
    width: 400,
    height: 300,
    chartTitle: 'Test Line Chart',
    chartData: JSON.stringify({
      labels: ['Q1', 'Q2', 'Q3', 'Q4'],
      datasets: [{
        label: 'Revenue',
        data: [1000, 1500, 1200, 1800],
        borderColor: '#10B981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4
      }]
    })
  },
  
  pieChart: {
    id: 'test-pie-1',
    type: 'pieChart',
    x: 300,
    y: 300,
    width: 350,
    height: 350,
    chartTitle: 'Test Pie Chart',
    chartData: JSON.stringify({
      labels: ['Desktop', 'Mobile', 'Tablet'],
      datasets: [{
        data: [65, 25, 10],
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(234, 179, 8, 0.8)'
        ]
      }]
    })
  },
  
  areaChart: {
    id: 'test-area-1',
    type: 'areaChart',
    x: 400,
    y: 400,
    width: 400,
    height: 300,
    title: 'Test Area Chart',
    chartData: JSON.stringify([
      { name: 'Jan', value: 400 },
      { name: 'Feb', value: 300 },
      { name: 'Mar', value: 200 },
      { name: 'Apr', value: 278 }
    ])
  },
  
  text: {
    id: 'test-text-1',
    type: 'text',
    x: 50,
    y: 50,
    width: 300,
    height: 150,
    content: 'This is a test text widget with some sample content.',
    fontSize: 14,
    fontFamily: 'Inter',
    textAlign: 'left'
  },
  
  heading: {
    id: 'test-heading-1',
    type: 'heading',
    x: 60,
    y: 60,
    width: 250,
    height: 80,
    content: 'Test Heading Widget',
    fontSize: 24,
    fontWeight: 'bold'
  },
  
  image: {
    id: 'test-image-1',
    type: 'image',
    x: 150,
    y: 150,
    width: 300,
    height: 200,
    imageUrl: 'https://via.placeholder.com/300x200/3B82F6/FFFFFF?text=Test+Image',
    altText: 'Test image widget',
    objectFit: 'cover'
  },
  
  counter: {
    id: 'test-counter-1',
    type: 'counter',
    x: 250,
    y: 250,
    width: 200,
    height: 150,
    value: 42,
    min: 0,
    max: 100,
    step: 1,
    title: 'Test Counter',
    prefix: '$',
    suffix: 'K'
  },
  
  progress: {
    id: 'test-progress-1',
    type: 'progress',
    x: 350,
    y: 350,
    width: 300,
    height: 100,
    value: 75,
    maxValue: 100,
    title: 'Test Progress Bar',
    color: '#10B981'
  },
  
  toggle: {
    id: 'test-toggle-1',
    type: 'toggle',
    x: 450,
    y: 450,
    width: 150,
    height: 80,
    value: true,
    label: 'Test Toggle',
    onColor: '#10B981',
    offColor: '#EF4444'
  },
  
  slider: {
    id: 'test-slider-1',
    type: 'slider',
    x: 500,
    y: 500,
    width: 250,
    height: 100,
    value: 50,
    min: 0,
    max: 100,
    step: 5,
    label: 'Test Slider'
  }
};

// Widget validation tests
export function runValidationTests() {
  const results = {
    passed: 0,
    failed: 0,
    errors: []
  };

  console.log('🧪 Running Widget Validation Tests...');

  Object.entries(TEST_WIDGETS).forEach(([type, widget]) => {
    try {
      const validation = validateWidget(widget);
      
      if (validation.isValid) {
        console.log(`✅ ${type} widget validation: PASSED`);
        results.passed++;
      } else {
        console.error(`❌ ${type} widget validation: FAILED`, validation.errors);
        results.failed++;
        results.errors.push({ type, errors: validation.errors });
      }
    } catch (error) {
      console.error(`💥 ${type} widget validation: ERROR`, error);
      results.failed++;
      results.errors.push({ type, error: error.message });
    }
  });

  return results;
}

// Widget sanitization tests
export function runSanitizationTests() {
  const results = {
    passed: 0,
    failed: 0,
    errors: []
  };

  console.log('🧪 Running Widget Sanitization Tests...');

  // Test with invalid data
  const invalidWidgets = {
    chartWithStringNumbers: {
      ...TEST_WIDGETS.chart,
      x: '100',
      y: '100',
      width: '400',
      height: '300'
    },
    textWithTooLongContent: {
      ...TEST_WIDGETS.text,
      content: 'a'.repeat(6000) // Exceeds max length
    },
    counterWithNegativeValue: {
      ...TEST_WIDGETS.counter,
      value: -10,
      min: 0
    }
  };

  Object.entries(invalidWidgets).forEach(([testName, widget]) => {
    try {
      const sanitized = sanitizeWidget(widget);
      
      // Check if sanitization worked
      const validation = validateWidget(sanitized);
      
      if (validation.isValid) {
        console.log(`✅ ${testName} sanitization: PASSED`);
        results.passed++;
      } else {
        console.error(`❌ ${testName} sanitization: FAILED`, validation.errors);
        results.failed++;
        results.errors.push({ testName, errors: validation.errors });
      }
    } catch (error) {
      console.error(`💥 ${testName} sanitization: ERROR`, error);
      results.failed++;
      results.errors.push({ testName, error: error.message });
    }
  });

  return results;
}

// Widget persistence tests
export function runPersistenceTests() {
  const results = {
    passed: 0,
    failed: 0,
    errors: []
  };

  console.log('🧪 Running Widget Persistence Tests...');

  try {
    // Test saving widgets
    const testWidgets = Object.values(TEST_WIDGETS);
    const saveResult = widgetPersistence.saveAllWidgetStates(testWidgets);
    
    if (saveResult) {
      console.log('✅ Widget save: PASSED');
      results.passed++;
    } else {
      console.error('❌ Widget save: FAILED');
      results.failed++;
      results.errors.push({ test: 'save', error: 'Save operation failed' });
    }

    // Test loading widgets
    const loadedWidgets = widgetPersistence.loadWidgetStates();
    
    if (loadedWidgets && Object.keys(loadedWidgets).length > 0) {
      console.log('✅ Widget load: PASSED');
      results.passed++;
    } else {
      console.error('❌ Widget load: FAILED');
      results.failed++;
      results.errors.push({ test: 'load', error: 'Load operation failed' });
    }

    // Test individual widget operations
    const testWidget = TEST_WIDGETS.text;
    widgetPersistence.saveWidgetStateImmediate(testWidget.id, testWidget);
    
    const loaded = widgetPersistence.loadWidgetStates();
    if (loaded[testWidget.id]) {
      console.log('✅ Individual widget save/load: PASSED');
      results.passed++;
    } else {
      console.error('❌ Individual widget save/load: FAILED');
      results.failed++;
      results.errors.push({ test: 'individual', error: 'Individual operation failed' });
    }

    // Test widget deletion
    widgetPersistence.deleteWidgetState(testWidget.id);
    const afterDelete = widgetPersistence.loadWidgetStates();
    
    if (!afterDelete[testWidget.id]) {
      console.log('✅ Widget deletion: PASSED');
      results.passed++;
    } else {
      console.error('❌ Widget deletion: FAILED');
      results.failed++;
      results.errors.push({ test: 'deletion', error: 'Deletion operation failed' });
    }

  } catch (error) {
    console.error('💥 Persistence test: ERROR', error);
    results.failed++;
    results.errors.push({ test: 'persistence', error: error.message });
  }

  return results;
}

// Chart data processing tests
export function runChartDataTests() {
  const results = {
    passed: 0,
    failed: 0,
    errors: []
  };

  console.log('🧪 Running Chart Data Processing Tests...');

  const chartTests = [
    {
      name: 'Valid bar chart data',
      data: TEST_WIDGETS.chart.chartData,
      shouldPass: true
    },
    {
      name: 'Valid line chart data',
      data: TEST_WIDGETS.lineChart.chartData,
      shouldPass: true
    },
    {
      name: 'Valid pie chart data',
      data: TEST_WIDGETS.pieChart.chartData,
      shouldPass: true
    },
    {
      name: 'Valid area chart data',
      data: TEST_WIDGETS.areaChart.chartData,
      shouldPass: true
    },
    {
      name: 'Invalid JSON',
      data: 'invalid json {',
      shouldPass: false
    },
    {
      name: 'Missing labels',
      data: JSON.stringify({ datasets: [{ data: [1, 2, 3] }] }),
      shouldPass: false
    },
    {
      name: 'Missing datasets',
      data: JSON.stringify({ labels: ['A', 'B', 'C'] }),
      shouldPass: false
    }
  ];

  chartTests.forEach(test => {
    try {
      const widget = { type: 'chart', chartData: test.data };
      const validation = validateWidget(widget);
      const hasChartDataError = validation.errors.chartData;
      
      if (test.shouldPass && !hasChartDataError) {
        console.log(`✅ ${test.name}: PASSED`);
        results.passed++;
      } else if (!test.shouldPass && hasChartDataError) {
        console.log(`✅ ${test.name}: PASSED (correctly failed)`);
        results.passed++;
      } else {
        console.error(`❌ ${test.name}: FAILED`);
        results.failed++;
        results.errors.push({ test: test.name, error: 'Unexpected validation result' });
      }
    } catch (error) {
      console.error(`💥 ${test.name}: ERROR`, error);
      results.failed++;
      results.errors.push({ test: test.name, error: error.message });
    }
  });

  return results;
}

// Widget rendering simulation tests
export function runRenderingTests() {
  const results = {
    passed: 0,
    failed: 0,
    errors: []
  };

  console.log('🧪 Running Widget Rendering Simulation Tests...');

  Object.entries(TEST_WIDGETS).forEach(([type, widget]) => {
    try {
      // Simulate widget rendering by checking required properties
      const requiredProps = {
        chart: ['chartData', 'chartTitle'],
        lineChart: ['chartData', 'chartTitle'],
        pieChart: ['chartData', 'chartTitle'],
        areaChart: ['chartData'],
        text: ['content'],
        heading: ['content'],
        image: ['imageUrl'],
        counter: ['value', 'title'],
        progress: ['value', 'maxValue'],
        toggle: ['value'],
        slider: ['value', 'min', 'max']
      };

      const props = requiredProps[type] || [];
      const hasAllProps = props.every(prop => widget[prop] !== undefined);

      if (hasAllProps) {
        console.log(`✅ ${type} rendering simulation: PASSED`);
        results.passed++;
      } else {
        const missingProps = props.filter(prop => widget[prop] === undefined);
        console.error(`❌ ${type} rendering simulation: FAILED - Missing props: ${missingProps.join(', ')}`);
        results.failed++;
        results.errors.push({ type, error: `Missing props: ${missingProps.join(', ')}` });
      }
    } catch (error) {
      console.error(`💥 ${type} rendering simulation: ERROR`, error);
      results.failed++;
      results.errors.push({ type, error: error.message });
    }
  });

  return results;
}

// Performance tests
export function runPerformanceTests() {
  const results = {
    passed: 0,
    failed: 0,
    errors: [],
    metrics: {}
  };

  console.log('🧪 Running Performance Tests...');

  try {
    // Test widget validation performance
    const startTime = performance.now();
    const widgets = Object.values(TEST_WIDGETS);
    
    for (let i = 0; i < 1000; i++) {
      widgets.forEach(widget => validateWidget(widget));
    }
    
    const validationTime = performance.now() - startTime;
    results.metrics.validationTime = validationTime;

    if (validationTime < 1000) { // Should complete 1000 validations in under 1 second
      console.log(`✅ Validation performance: PASSED (${validationTime.toFixed(2)}ms)`);
      results.passed++;
    } else {
      console.error(`❌ Validation performance: FAILED (${validationTime.toFixed(2)}ms > 1000ms)`);
      results.failed++;
      results.errors.push({ test: 'validation-performance', error: 'Too slow' });
    }

    // Test sanitization performance
    const sanitizeStart = performance.now();
    
    for (let i = 0; i < 1000; i++) {
      widgets.forEach(widget => sanitizeWidget(widget));
    }
    
    const sanitizeTime = performance.now() - sanitizeStart;
    results.metrics.sanitizeTime = sanitizeTime;

    if (sanitizeTime < 1000) {
      console.log(`✅ Sanitization performance: PASSED (${sanitizeTime.toFixed(2)}ms)`);
      results.passed++;
    } else {
      console.error(`❌ Sanitization performance: FAILED (${sanitizeTime.toFixed(2)}ms > 1000ms)`);
      results.failed++;
      results.errors.push({ test: 'sanitization-performance', error: 'Too slow' });
    }

  } catch (error) {
    console.error('💥 Performance test: ERROR', error);
    results.failed++;
    results.errors.push({ test: 'performance', error: error.message });
  }

  return results;
}

// Run all tests
export function runAllWidgetTests() {
  console.log('🚀 Starting Comprehensive Widget Tests...\n');

  const testResults = {
    validation: runValidationTests(),
    sanitization: runSanitizationTests(),
    persistence: runPersistenceTests(),
    chartData: runChartDataTests(),
    rendering: runRenderingTests(),
    performance: runPerformanceTests()
  };

  // Calculate overall results
  const totalPassed = Object.values(testResults).reduce((sum, result) => sum + result.passed, 0);
  const totalFailed = Object.values(testResults).reduce((sum, result) => sum + result.failed, 0);
  const totalTests = totalPassed + totalFailed;

  console.log('\n📊 Test Summary:');
  console.log(`Total Tests: ${totalTests}`);
  console.log(`Passed: ${totalPassed} (${((totalPassed / totalTests) * 100).toFixed(1)}%)`);
  console.log(`Failed: ${totalFailed} (${((totalFailed / totalTests) * 100).toFixed(1)}%)`);

  if (totalFailed > 0) {
    console.log('\n❌ Failed Tests:');
    Object.entries(testResults).forEach(([category, result]) => {
      if (result.errors.length > 0) {
        console.log(`\n${category.toUpperCase()}:`);
        result.errors.forEach(error => {
          console.log(`  - ${error.test || error.type}: ${error.error || JSON.stringify(error.errors)}`);
        });
      }
    });
  }

  if (testResults.performance.metrics) {
    console.log('\n⚡ Performance Metrics:');
    Object.entries(testResults.performance.metrics).forEach(([metric, value]) => {
      console.log(`  ${metric}: ${value.toFixed(2)}ms`);
    });
  }

  return {
    success: totalFailed === 0,
    totalTests,
    totalPassed,
    totalFailed,
    results: testResults
  };
}

// Export test widgets for manual testing
export { TEST_WIDGETS };
