// State
        let computed = false;

        // DOM Elements
        const navBtns = document.querySelectorAll('.nav-btn');
        const pages = document.querySelectorAll('.page');
        const nullHypothesisInput = document.getElementById('null-hypothesis');
        const altHypothesisInput = document.getElementById('alt-hypothesis');
        const alphaSelect = document.getElementById('alpha');
        const testTypeSelect = document.getElementById('test-type');
        const zStatisticInput = document.getElementById('z-statistic');
        const computeBtn = document.getElementById('compute-btn');
        const resetBtn = document.getElementById('reset-btn');
        const alphaDisplay = document.getElementById('alpha-display');
        const criticalValuesContainer = document.getElementById('critical-values-container');
        const decisionCard = document.getElementById('decision-card');
        const decisionAlert = document.getElementById('decision-alert');
        const canvas = document.getElementById('normal-curve');

        // Navigation
        navBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const targetPage = btn.dataset.page;
                
                // Update active button
                navBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // Show target page
                pages.forEach(page => {
                    if (page.id === `${targetPage}-page`) {
                        page.classList.add('active');
                    } else {
                        page.classList.remove('active');
                    }
                });
            });
        });

        // Get critical values
        function getCriticalValues() {
            const alpha = parseFloat(alphaSelect.value);
            const testType = testTypeSelect.value;
            
            const zTable = {
                '0.01': 2.576,
                '0.05': 1.96,
                '0.10': 1.645
            };
            
            const criticalZ = zTable[alphaSelect.value] || 1.96;
            
            switch (testType) {
                case 'two-tailed':
                    return { lower: -criticalZ, upper: criticalZ };
                case 'left-tailed':
                    return { lower: -criticalZ, upper: null };
                case 'right-tailed':
                    return { lower: null, upper: criticalZ };
                default:
                    return { lower: -criticalZ, upper: criticalZ };
            }
        }

        // Make decision
        function makeDecision() {
            const zValue = parseFloat(zStatisticInput.value);
            const { lower, upper } = getCriticalValues();
            const testType = testTypeSelect.value;
            
            if (testType === 'two-tailed') {
                return zValue < lower || zValue > upper;
            } else if (testType === 'left-tailed') {
                return zValue < lower;
            } else {
                return zValue > upper;
            }
        }

        // Update critical values display
        function updateCriticalValues() {
            const { lower, upper } = getCriticalValues();
            const testType = testTypeSelect.value;
            
            alphaDisplay.textContent = alphaSelect.value;
            
            let html = '';
            if (testType !== 'right-tailed') {
                html += `
                    <div class="critical-value-box">
                        <div class="critical-value-label">Lower Critical Value</div>
                        <div class="critical-value-number">${lower.toFixed(3)}</div>
                    </div>
                `;
            }
            if (testType !== 'left-tailed') {
                html += `
                    <div class="critical-value-box">
                        <div class="critical-value-label">Upper Critical Value</div>
                        <div class="critical-value-number">${upper.toFixed(3)}</div>
                    </div>
                `;
            }
            
            criticalValuesContainer.innerHTML = html;
            drawNormalCurve();
        }

        // Draw normal curve
        function drawNormalCurve() {
            const ctx = canvas.getContext('2d');
            const dpr = window.devicePixelRatio || 1;
            const rect = canvas.getBoundingClientRect();
            
            canvas.width = rect.width * dpr;
            canvas.height = rect.height * dpr;
            ctx.scale(dpr, dpr);
            
            const width = rect.width;
            const height = rect.height;
            const padding = 40;
            
            ctx.clearRect(0, 0, width, height);
            
            // Normal distribution function
            const normalPDF = (x) => {
                return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
            };
            
            // Convert Z-score to canvas X coordinate
            const zToX = (z) => {
                const range = 8;
                return padding + ((z + 4) / range) * (width - 2 * padding);
            };
            
            // Convert probability density to canvas Y coordinate
            const pdfToY = (pdf) => {
                const maxPDF = normalPDF(0);
                return height - padding - (pdf / maxPDF) * (height - 2 * padding);
            };
            
            // Fill rejection regions
            const fillRejectionRegion = (startZ, endZ, color) => {
                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.moveTo(zToX(startZ), height - padding);
                
                for (let z = startZ; z <= endZ; z += 0.05) {
                    ctx.lineTo(zToX(z), pdfToY(normalPDF(z)));
                }
                ctx.lineTo(zToX(endZ), pdfToY(normalPDF(endZ)));
                ctx.lineTo(zToX(endZ), height - padding);
                ctx.closePath();
                ctx.fill();
            };
            
            const { lower, upper } = getCriticalValues();
            const testType = testTypeSelect.value;
            
            // Fill regions
            if (testType === 'two-tailed') {
                fillRejectionRegion(lower, upper, 'rgba(34, 197, 94, 0.2)');
                fillRejectionRegion(-4, lower, 'rgba(239, 68, 68, 0.2)');
                fillRejectionRegion(upper, 4, 'rgba(239, 68, 68, 0.2)');
            } else if (testType === 'left-tailed') {
                fillRejectionRegion(lower, 4, 'rgba(34, 197, 94, 0.2)');
                fillRejectionRegion(-4, lower, 'rgba(239, 68, 68, 0.2)');
            } else {
                fillRejectionRegion(-4, upper, 'rgba(34, 197, 94, 0.2)');
                fillRejectionRegion(upper, 4, 'rgba(239, 68, 68, 0.2)');
            }
            
            // Draw axes
            ctx.strokeStyle = '#333';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(padding, height - padding);
            ctx.lineTo(width - padding, height - padding);
            ctx.stroke();
            
            // Draw vertical axis at z=0
            const centerX = zToX(0);
            ctx.strokeStyle = '#ddd';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(centerX, padding);
            ctx.lineTo(centerX, height - padding);
            ctx.stroke();
            
            // Draw the normal curve
            ctx.strokeStyle = '#2563eb';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            for (let z = -4; z <= 4; z += 0.05) {
                const x = zToX(z);
                const y = pdfToY(normalPDF(z));
                if (z === -4) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            }
            ctx.stroke();
            
            // Draw critical value lines
            if (lower !== null) {
                ctx.strokeStyle = '#dc2626';
                ctx.lineWidth = 2;
                ctx.setLineDash([5, 5]);
                ctx.beginPath();
                ctx.moveTo(zToX(lower), padding);
                ctx.lineTo(zToX(lower), height - padding);
                ctx.stroke();
                ctx.setLineDash([]);
                
                ctx.fillStyle = '#dc2626';
                ctx.font = '12px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(lower.toFixed(2), zToX(lower), height - padding + 20);
            }
            
            if (upper !== null) {
                ctx.strokeStyle = '#dc2626';
                ctx.lineWidth = 2;
                ctx.setLineDash([5, 5]);
                ctx.beginPath();
                ctx.moveTo(zToX(upper), padding);
                ctx.lineTo(zToX(upper), height - padding);
                ctx.stroke();
                ctx.setLineDash([]);
                
                ctx.fillStyle = '#dc2626';
                ctx.font = '12px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(upper.toFixed(2), zToX(upper), height - padding + 20);
            }
            
            // Draw Z-statistic marker
            if (computed && zStatisticInput.value) {
                const zStatistic = parseFloat(zStatisticInput.value);
                if (!isNaN(zStatistic)) {
                    const zX = zToX(zStatistic);
                    const zY = pdfToY(normalPDF(zStatistic));
                    
                    // Draw vertical line
                    ctx.strokeStyle = '#7c3aed';
                    ctx.lineWidth = 3;
                    ctx.setLineDash([]);
                    ctx.beginPath();
                    ctx.moveTo(zX, height - padding);
                    ctx.lineTo(zX, zY);
                    ctx.stroke();
                    
                    // Draw point
                    ctx.fillStyle = '#7c3aed';
                    ctx.beginPath();
                    ctx.arc(zX, zY, 6, 0, 2 * Math.PI);
                    ctx.fill();
                    ctx.strokeStyle = '#fff';
                    ctx.lineWidth = 2;
                    ctx.stroke();
                    
                    // Label
                    ctx.fillStyle = '#7c3aed';
                    ctx.font = '12px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.fillText(`Z = ${zStatistic.toFixed(2)}`, zX, zY - 15);
                }
            }
            
            // Draw axis labels
            ctx.fillStyle = '#666';
            ctx.font = '12px sans-serif';
            ctx.textAlign = 'center';
            
            for (let z = -4; z <= 4; z += 1) {
                const x = zToX(z);
                ctx.fillText(z.toString(), x, height - padding + 20);
            }
            
            ctx.fillText('Z-Score', width / 2, height - 5);
            
            // Legend
            const legendY = padding - 10;
            ctx.font = '11px sans-serif';
            ctx.textAlign = 'left';
            
            ctx.fillStyle = 'rgba(239, 68, 68, 0.6)';
            ctx.fillRect(padding, legendY, 15, 10);
            ctx.fillStyle = '#333';
            ctx.fillText('Rejection Region', padding + 20, legendY + 8);
            
            ctx.fillStyle = 'rgba(34, 197, 94, 0.6)';
            ctx.fillRect(padding + 140, legendY, 15, 10);
            ctx.fillStyle = '#333';
            ctx.fillText('Acceptance Region', padding + 160, legendY + 8);
        }

        // Update decision display
        function updateDecision() {
            const reject = makeDecision();
            const zValue = zStatisticInput.value;
            const alpha = alphaSelect.value;
            
            const alertClass = reject ? 'alert-error' : 'alert-success';
            const icon = reject 
                ? '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>'
                : '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>';
            const title = reject ? 'Reject H₀' : 'Fail to Reject H₀';
            const description = reject
                ? `The Z-statistic (${zValue}) falls in the rejection region. There is sufficient evidence to reject the null hypothesis at α = ${alpha}.`
                : `The Z-statistic (${zValue}) falls in the acceptance region. There is insufficient evidence to reject the null hypothesis at α = ${alpha}.`;
            
            decisionAlert.innerHTML = `
                <div class="alert ${alertClass}">
                    ${icon}
                    <div style="flex:1;">
                        <div class="alert-title">${title}</div>
                        <div class="alert-description">${description}</div>
                    </div>
                </div>
            `;
        }

        // Compute button handler
        computeBtn.addEventListener('click', () => {
            if (zStatisticInput.value && nullHypothesisInput.value && altHypothesisInput.value) {
                computed = true;
                decisionCard.style.display = 'block';
                updateDecision();
                drawNormalCurve();
            }
        });

        // Reset button handler
        resetBtn.addEventListener('click', () => {
            nullHypothesisInput.value = '';
            altHypothesisInput.value = '';
            alphaSelect.value = '0.05';
            testTypeSelect.value = 'two-tailed';
            zStatisticInput.value = '';
            computed = false;
            decisionCard.style.display = 'none';
            updateCriticalValues();
        });

        // Update button state
        function updateComputeButton() {
            const hasAllInputs = zStatisticInput.value && nullHypothesisInput.value && altHypothesisInput.value;
            computeBtn.disabled = !hasAllInputs;
        }

        // Event listeners for inputs
        [nullHypothesisInput, altHypothesisInput, zStatisticInput].forEach(input => {
            input.addEventListener('input', updateComputeButton);
        });

        alphaSelect.addEventListener('change', () => {
            updateCriticalValues();
            if (computed) {
                updateDecision();
            }
        });

        testTypeSelect.addEventListener('change', () => {
            updateCriticalValues();
            if (computed) {
                updateDecision();
            }
        });

        // Handle window resize
        window.addEventListener('resize', drawNormalCurve);

        // Initialize
        updateCriticalValues();
        updateComputeButton();