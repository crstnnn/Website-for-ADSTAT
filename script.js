document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const alphaSelect = document.querySelector('select:nth-of-type(1)');
    const testTypeSelect = document.querySelector('select:nth-of-type(2)');
    const lowerCriticalValueBox = document.querySelector('.critical-value-box:first-child p');
    const upperCriticalValueBox = document.querySelector('.critical-value-box:last-child p');
    const zStatInput = document.querySelector('input[type="number"]');
    const form = document.querySelector('form.z-stat-form');
    const graphPlaceholder = document.querySelector('.graph-placeholder');
  
    // Result area (create if doesn't exist)
    let resultArea = document.createElement('div');
    resultArea.style.marginTop = '1rem';
    resultArea.style.fontWeight = '600';
    graphPlaceholder.parentElement.appendChild(resultArea);
  
    // Critical values for some alpha levels at z-table for two-tailed
    const zCriticalValues = {
      '0.10': 1.645,
      '0.05': 1.960,
      '0.01': 2.576,
    };
  
    // Initialize critical values based on current alpha and test type
    function updateCriticalValues() {
      const alphaOption = alphaSelect.value.split(' ')[0]; // e.g. "0.05"
      const testType = testTypeSelect.value;
  
      let alpha = parseFloat(alphaOption);
      let zCrit = zCriticalValues[alphaOption] || 1.960;
  
      if (testType === 'Two-Tailed Test') {
        lowerCriticalValueBox.textContent = (-zCrit).toFixed(3);
        upperCriticalValueBox.textContent = zCrit.toFixed(3);
        lowerCriticalValueBox.parentElement.style.backgroundColor = '#fee2e2'; // red tint
        upperCriticalValueBox.parentElement.style.backgroundColor = '#fee2e2';
      } else if (testType === 'One-Tailed Test (Left)') {
        lowerCriticalValueBox.textContent = (-zCrit).toFixed(3);
        upperCriticalValueBox.textContent = '';
        lowerCriticalValueBox.parentElement.style.backgroundColor = '#fee2e2';
        upperCriticalValueBox.parentElement.style.backgroundColor = '#f9fafb';
      } else if (testType === 'One-Tailed Test (Right)') {
        lowerCriticalValueBox.textContent = '';
        upperCriticalValueBox.textContent = zCrit.toFixed(3);
        upperCriticalValueBox.parentElement.style.backgroundColor = '#fee2e2';
        lowerCriticalValueBox.parentElement.style.backgroundColor = '#f9fafb';
      } else {
        // defaults
        lowerCriticalValueBox.textContent = (-1.960).toFixed(3);
        upperCriticalValueBox.textContent = 1.960.toFixed(3);
      }
    }
  
    // Draw normal distribution with acceptance and rejection regions
    function drawGraph(zStat) {
      const ctxWidth = graphPlaceholder.clientWidth;
      const ctxHeight = graphPlaceholder.clientHeight;
  
      // Clear previous canvas
      graphPlaceholder.innerHTML = '';
  
      const canvas = document.createElement('canvas');
      canvas.width = ctxWidth;
      canvas.height = ctxHeight;
      graphPlaceholder.appendChild(canvas);
  
      const ctx = canvas.getContext('2d');
  
      // Basic parameters for the normal curve
      const centerX = ctxWidth / 2;
      const centerY = ctxHeight * 0.75;
      const scaleX = ctxWidth / 8; // scale x to cover approx -4 to 4 z
      const scaleY = ctxHeight / 2.5;
  
      // Critical values
      const alphaOption = alphaSelect.value.split(' ')[0];
      const testType = testTypeSelect.value;
      const zCrit = zCriticalValues[alphaOption] || 1.960;
  
      // Draw axis line
      ctx.strokeStyle = '#888';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, centerY);
      ctx.lineTo(ctxWidth, centerY);
      ctx.stroke();
  
      // Function for normal PDF
      function normalPDF(z) {
        return Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
      }
  
      // Draw normal curve
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let px = 0; px <= ctxWidth; px++) {
        let z = (px - centerX) / scaleX; // transform px to z value
        let py = centerY - normalPDF(z) * scaleY;
        if (px === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
  
      // Draw rejection regions
      ctx.fillStyle = 'rgba(220, 38, 38, 0.3)'; // semi-transparent red
  
      if (testType === 'Two-Tailed Test') {
        let leftX = centerX + (-zCrit) * scaleX;
        let rightX = centerX + zCrit * scaleX;
  
        // Left rejection area
        ctx.beginPath();
        ctx.moveTo(0, centerY);
        for (let px = 0; px <= leftX; px++) {
          let z = (px - centerX) / scaleX;
          let py = centerY - normalPDF(z) * scaleY;
          ctx.lineTo(px, py);
        }
        ctx.lineTo(leftX, centerY);
        ctx.closePath();
        ctx.fill();
  
        // Right rejection area
        ctx.beginPath();
        ctx.moveTo(rightX, centerY);
        for (let px = rightX; px <= ctxWidth; px++) {
          let z = (px - centerX) / scaleX;
          let py = centerY - normalPDF(z) * scaleY;
          ctx.lineTo(px, py);
        }
        ctx.lineTo(ctxWidth, centerY);
        ctx.closePath();
        ctx.fill();
      } else if (testType === 'One-Tailed Test (Left)') {
        let leftX = centerX + (-zCrit) * scaleX;
        ctx.beginPath();
        ctx.moveTo(0, centerY);
        for (let px = 0; px <= leftX; px++) {
          let z = (px - centerX) / scaleX;
          let py = centerY - normalPDF(z) * scaleY;
          ctx.lineTo(px, py);
        }
        ctx.lineTo(leftX, centerY);
        ctx.closePath();
        ctx.fill();
      } else if (testType === 'One-Tailed Test (Right)') {
        let rightX = centerX + zCrit * scaleX;
        ctx.beginPath();
        ctx.moveTo(rightX, centerY);
        for (let px = rightX; px <= ctxWidth; px++) {
          let z = (px - centerX) / scaleX;
          let py = centerY - normalPDF(z) * scaleY;
          ctx.lineTo(px, py);
        }
        ctx.lineTo(ctxWidth, centerY);
        ctx.closePath();
        ctx.fill();
      }
  
      // Draw Z-statistic line if provided
      if (!isNaN(zStat)) {
        const zX = centerX + zStat * scaleX;
        ctx.strokeStyle = '#f59e0b'; // amber
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(zX, centerY);
        ctx.lineTo(zX, centerY - normalPDF(zStat) * scaleY - 10);
        ctx.stroke();
  
        // Label Z value
        ctx.fillStyle = '#b45309'; // dark amber
        ctx.font = 'bold 14px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Z = ' + zStat.toFixed(2), zX, centerY - normalPDF(zStat) * scaleY - 20);
      }
    }
  
    // Function to determine test result
    function testHypothesis(zStat) {
      const alphaOption = alphaSelect.value.split(' ')[0];
      const testType = testTypeSelect.value;
      const zCrit = zCriticalValues[alphaOption] || 1.960;
  
      if (testType === 'Two-Tailed Test') {
        if (zStat <= -zCrit || zStat >= zCrit) {
          return 'Reject the Null Hypothesis (H₀)';
        } else {
          return 'Fail to Reject the Null Hypothesis (H₀)';
        }
      } else if (testType === 'One-Tailed Test (Left)') {
        if (zStat <= -zCrit) return 'Reject the Null Hypothesis (H₀)';
        else return 'Fail to Reject the Null Hypothesis (H₀)';
      } else if (testType === 'One-Tailed Test (Right)') {
        if (zStat >= zCrit) return 'Reject the Null Hypothesis (H₀)';
        else return 'Fail to Reject the Null Hypothesis (H₀)';
      }
      return 'Unknown test type';
    }
  
    // Event listeners
    alphaSelect.addEventListener('change', () => {
      updateCriticalValues();
      drawGraph();
      resultArea.textContent = '';
    });
    testTypeSelect.addEventListener('change', () => {
      updateCriticalValues();
      drawGraph();
      resultArea.textContent = '';
    });
  
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const zStat = parseFloat(zStatInput.value);
      if (isNaN(zStat)) {
        alert('Please enter a valid numeric Z-Statistic value.');
        return;
      }
      drawGraph(zStat);
      const result = testHypothesis(zStat);
      resultArea.textContent = result;
      resultArea.style.color = result.startsWith('Reject') ? '#dc2626' : '#2563eb';
    });
  
    form.addEventListener('reset', () => {
      setTimeout(() => {
        updateCriticalValues();
        drawGraph();
        resultArea.textContent = '';
      }, 0);
    });
  
    // Initialize on page load
    updateCriticalValues();
    drawGraph();
  });