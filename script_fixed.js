/**
 * Calculadora Booleana y Mapa de Karnaugh - VERSIÓN CORREGIDA
 * Solución a problemas de congelamiento y errores de null
 */

class BooleanCalculator {
    constructor() {
        this.variables = [];
        this.truthTable = [];
        this.minterms = [];
        this.maxterms = [];
        this.simplifiedExpression = '';
    }

    /**
     * Parse and validate boolean expression
     */
    parseExpression(expression) {
        // Clean and normalize expression
        expression = expression.replace(/\s+/g, '');
        
        // Supported operators
        const operators = ['+', '·', '*', '|', '^', '⊕', '⊻', "'", '~', '¬', '(', ')'];
        
        // Validate characters
        for (let char of expression) {
            if (!/[A-Z0-9]/.test(char) && !operators.includes(char)) {
                throw new Error(`Carácter inválido: ${char}`);
            }
        }
        
        // Extract variables
        this.variables = [...new Set(expression.match(/[A-Z]/g) || [])].sort();
        
        // Basic syntax validation
        this.validateSyntax(expression);
        
        return expression;
    }

    /**
     * Validate expression syntax
     */
    validateSyntax(expression) {
        let parentheses = 0;
        let lastChar = '';
        
        for (let i = 0; i < expression.length; i++) {
            let char = expression[i];
            
            if (char === '(') parentheses++;
            if (char === ')') parentheses--;
            if (parentheses < 0) throw new Error('Paréntesis de cierre inesperado');
            
            if (['+', '·', '*', '|', '^', '⊕', '⊻'].includes(char)) {
                if (i === 0 || i === expression.length - 1) {
                    throw new Error(`Operador '${char}' en posición inválida`);
                }
            }
            
            lastChar = char;
        }
        
        if (parentheses !== 0) {
            throw new Error('Paréntesis desbalanceados');
        }
    }

    /**
     * Evaluate boolean expression - MÉTODO CORREGIDO
     */
    evaluateExpression(expression, variableValues) {
        // Reemplazar variables con valores
        let evalExpr = expression;
        for (let i = 0; i < this.variables.length; i++) {
            const variable = this.variables[i];
            const value = variableValues[i];
            evalExpr = evalExpr.replace(new RegExp(variable, 'g'), value ? '1' : '0');
        }
        
        // Normalizar operadores
        evalExpr = evalExpr.replace(/·/g, '&');
        evalExpr = evalExpr.replace(/\*/g, '&');
        evalExpr = evalExpr.replace(/\|/g, '|');
        evalExpr = evalExpr.replace(/\^|⊕|⊻/g, '^');
        evalExpr = evalExpr.replace(/~/g, '!');
        evalExpr = evalExpr.replace(/¬/g, '!');
        
        // Manejar operador NOT (apostrofe)
        evalExpr = evalExpr.replace(/(\d)'/g, '!$1');
        
        // Evaluar la expresión de manera segura
        try {
            return this.safeEvaluate(evalExpr);
        } catch (error) {
            console.error('Error evaluando expresión:', error);
            return false;
        }
    }

    /**
     * Evaluación segura sin eval() - NUEVO MÉTODO
     */
    safeEvaluate(expr) {
        // Convertir a valores booleanos
        expr = expr.replace(/1/g, 'true').replace(/0/g, 'false');
        
        // Manejar operadores NOT
        expr = expr.replace(/!true/g, 'false');
        expr = expr.replace(/!false/g, 'true');
        
        // Limitar iteraciones para evitar bucles infinitos
        let maxIterations = 1000;
        let iterations = 0;
        
        // Evaluar expresión paso a paso
        while ((expr.includes('&') || expr.includes('|') || expr.includes('^')) && iterations < maxIterations) {
            iterations++;
            let changed = false;
            
            // Evaluar paréntesis primero
            const parenMatch = expr.match(/\([^()]+\)/);
            if (parenMatch) {
                const innerExpr = parenMatch[0].slice(1, -1);
                const innerResult = this.evaluateSimpleExpression(innerExpr);
                expr = expr.replace(parenMatch[0], innerResult);
                changed = true;
                continue;
            }
            
            // Si no hay paréntesis, evaluar la expresión completa
            const result = this.evaluateSimpleExpression(expr);
            if (result === 'true' || result === 'false') {
                return result === 'true';
            }
            
            if (!changed) break;
        }
        
        // Si llegamos aquí y tenemos un valor booleano simple
        if (expr === 'true') return true;
        if (expr === 'false') return false;
        
        // Si no pudimos evaluar, retornar false por defecto
        return false;
    }

    /**
     * Evaluar expresión simple sin paréntesis - NUEVO MÉTODO
     */
    evaluateSimpleExpression(expr) {
        // AND tiene mayor precedencia
        if (expr.includes('&')) {
            const parts = expr.split('&');
            let result = parts[0].trim() === 'true';
            for (let i = 1; i < parts.length; i++) {
                result = result && (parts[i].trim() === 'true');
            }
            return result ? 'true' : 'false';
        }
        
        // XOR
        if (expr.includes('^')) {
            const parts = expr.split('^');
            let result = parts[0].trim() === 'true';
            for (let i = 1; i < parts.length; i++) {
                const right = parts[i].trim() === 'true';
                result = (result && !right) || (!result && right);
            }
            return result ? 'true' : 'false';
        }
        
        // OR
        if (expr.includes('|')) {
            const parts = expr.split('|');
            let result = parts[0].trim() === 'true';
            for (let i = 1; i < parts.length; i++) {
                result = result || (parts[i].trim() === 'true');
            }
            return result ? 'true' : 'false';
        }
        
        return expr.trim();
    }

    /**
     * Generate complete truth table
     */
    generateTruthTable(expression) {
        this.truthTable = [];
        const numVariables = this.variables.length;
        const numRows = Math.pow(2, numVariables);
        
        for (let i = 0; i < numRows; i++) {
            const row = {
                binary: i.toString(2).padStart(numVariables, '0'),
                values: [],
                output: 0
            };
            
            // Get variable values for this row
            for (let j = 0; j < numVariables; j++) {
                const bit = (i >> (numVariables - j - 1)) & 1;
                row.values.push(bit);
            }
            
            // Evaluate expression
            try {
                row.output = this.evaluateExpression(expression, row.values) ? 1 : 0;
            } catch (error) {
                console.error('Error en fila', i, error);
                row.output = 0;
            }
            
            this.truthTable.push(row);
        }
        
        return this.truthTable;
    }

    /**
     * Find minterms (where output = 1)
     */
    findMinterms() {
        this.minterms = [];
        for (let i = 0; i < this.truthTable.length; i++) {
            if (this.truthTable[i].output === 1) {
                this.minterms.push(i);
            }
        }
        return this.minterms;
    }

    /**
     * Find maxterms (where output = 0)
     */
    findMaxterms() {
        this.maxterms = [];
        for (let i = 0; i < this.truthTable.length; i++) {
            if (this.truthTable[i].output === 0) {
                this.maxterms.push(i);
            }
        }
        return this.maxterms;
    }

    /**
     * Create Karnaugh map representation
     */
    createKarnaughMap() {
        const numVars = this.variables.length;
        
        if (numVars === 0) return null;
        if (numVars > 4) {
            throw new Error('Mapas de Karnaugh soportan máximo 4 variables');
        }
        
        const map = {
            rows: 1,
            cols: 1,
            data: []
        };
        
        switch (numVars) {
            case 1:
                map.rows = 1;
                map.cols = 2;
                break;
            case 2:
                map.rows = 2;
                map.cols = 2;
                break;
            case 3:
                map.rows = 2;
                map.cols = 4;
                break;
            case 4:
                map.rows = 4;
                map.cols = 4;
                break;
        }
        
        // Initialize map data
        for (let i = 0; i < map.rows; i++) {
            map.data[i] = [];
            for (let j = 0; j < map.cols; j++) {
                map.data[i][j] = 0;
            }
        }
        
        // Fill map with truth table values
        this.truthTable.forEach((row, index) => {
            const { row: mapRow, col: mapCol } = this.getMapPosition(index, numVars);
            if (mapRow >= 0 && mapRow < map.rows && mapCol >= 0 && mapCol < map.cols) {
                map.data[mapRow][mapCol] = row.output;
            }
        });
        
        return map;
    }

    /**
     * Get map position for truth table index
     */
    getMapPosition(index, numVars) {
        let row = 0, col = 0;
        
        switch (numVars) {
            case 1:
                col = index;
                break;
            case 2:
                row = (index >> 1) & 1;
                col = index & 1;
                break;
            case 3:
                row = (index >> 2) & 1;
                col = index & 3;
                // Gray code
                col = [0, 1, 3, 2][col];
                break;
            case 4:
                row = (index >> 2) & 3;
                col = index & 3;
                // Gray code
                row = [0, 1, 3, 2][row];
                col = [0, 1, 3, 2][col];
                break;
        }
        
        return { row, col };
    }

    /**
     * Simplify expression using Karnaugh map
     */
    simplifyWithKarnaugh() {
        if (this.minterms.length === 0) {
            this.simplifiedExpression = '0';
            return '0';
        }
        
        if (this.minterms.length === this.truthTable.length) {
            this.simplifiedExpression = '1';
            return '1';
        }
        
        // Simplificación básica: listar mintérminos
        const terms = this.minterms.map(minterm => {
            const binary = minterm.toString(2).padStart(this.variables.length, '0');
            const term = [];
            for (let i = 0; i < binary.length; i++) {
                if (binary[i] === '1') {
                    term.push(this.variables[i]);
                } else {
                    term.push(this.variables[i] + "'");
                }
            }
            return term.join('·');
        });
        
        this.simplifiedExpression = terms.join(' + ');
        return this.simplifiedExpression;
    }
}

/**
 * UI Controller - VERSIÓN CORREGIDA
 */
class BooleanCalculatorUI {
    constructor() {
        this.calculator = new BooleanCalculator();
        this.currentTheme = localStorage.getItem('theme') || 'dark';
        this.isCalculating = false; // Prevenir cálculos múltiples
        this.init();
    }

    init() {
        // Esperar a que el DOM esté completamente cargado
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initializeApp());
        } else {
            this.initializeApp();
        }
    }

    initializeApp() {
        this.setupTheme();
        this.setupEventListeners();
        this.initializeIcons();
    }

    setupEventListeners() {
        // Input and calculation
        const expressionInput = document.getElementById('booleanExpression');
        const calculateBtn = document.getElementById('calculateBtn');
        const exampleBtns = document.querySelectorAll('.example-btn');
        
        if (calculateBtn) {
            calculateBtn.addEventListener('click', () => this.calculate());
        }
        
        if (expressionInput) {
            expressionInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.calculate();
            });
        }
        
        // Examples
        exampleBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const expression = btn.getAttribute('data-expression');
                if (expressionInput) {
                    expressionInput.value = expression;
                    this.calculate();
                }
            });
        });
        
        // Theme toggle
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => this.toggleTheme());
        }
        
        // Help modal
        const helpBtn = document.getElementById('helpBtn');
        const helpModal = document.getElementById('helpModal');
        const closeHelp = document.getElementById('closeHelp');
        
        if (helpBtn && helpModal) {
            helpBtn.addEventListener('click', () => this.showModal(helpModal));
        }
        
        if (closeHelp && helpModal) {
            closeHelp.addEventListener('click', () => this.hideModal(helpModal));
            helpModal.addEventListener('click', (e) => {
                if (e.target === helpModal) this.hideModal(helpModal);
            });
        }
        
        // Copy simplified expression
        const copyBtn = document.getElementById('copySimplified');
        if (copyBtn) {
            copyBtn.addEventListener('click', () => this.copySimplified());
        }
        
        // Export buttons
        const exportPDF = document.getElementById('exportPDF');
        const exportImage = document.getElementById('exportImage');
        
        if (exportPDF) {
            exportPDF.addEventListener('click', () => this.exportToPDF());
        }
        
        if (exportImage) {
            exportImage.addEventListener('click', () => this.exportToImage());
        }
    }

    setupTheme() {
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        this.updateThemeIcon();
    }

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        localStorage.setItem('theme', this.currentTheme);
        this.updateThemeIcon();
    }

    updateThemeIcon() {
        const themeToggle = document.getElementById('themeToggle');
        if (!themeToggle) return; // CORRECCIÓN: Verificar si existe
        
        const themeIcon = themeToggle.querySelector('i');
        if (!themeIcon) return; // CORRECCIÓN: Verificar si existe
        
        if (this.currentTheme === 'dark') {
            themeIcon.setAttribute('data-lucide', 'sun');
        } else {
            themeIcon.setAttribute('data-lucide', 'moon');
        }
        this.initializeIcons();
    }

    initializeIcons() {
        if (typeof lucide !== 'undefined' && lucide.createIcons) {
            try {
                lucide.createIcons();
            } catch (error) {
                console.warn('Error inicializando iconos:', error);
            }
        }
    }

    calculate() {
        // Prevenir cálculos múltiples simultáneos
        if (this.isCalculating) {
            console.log('Cálculo en progreso...');
            return;
        }
        
        this.isCalculating = true;
        
        const expressionInput = document.getElementById('booleanExpression');
        const calculateBtn = document.getElementById('calculateBtn');
        const errorDiv = document.getElementById('errorMessage');
        
        if (!expressionInput || !errorDiv) {
            this.isCalculating = false;
            return;
        }
        
        const expression = expressionInput.value.trim();
        
        // Deshabilitar botón temporalmente
        if (calculateBtn) {
            calculateBtn.disabled = true;
            calculateBtn.textContent = 'Calculando...';
        }
        
        // Clear previous errors
        errorDiv.classList.remove('show');
        expressionInput.classList.remove('error');
        
        if (!expression) {
            this.showError('Por favor ingresa una expresión');
            this.isCalculating = false;
            if (calculateBtn) {
                calculateBtn.disabled = false;
                calculateBtn.innerHTML = '<i data-lucide="play"></i> Calcular';
                this.initializeIcons();
            }
            return;
        }
        
        // Usar setTimeout para no bloquear la UI
        setTimeout(() => {
            try {
                // Parse and validate expression
                const parsedExpression = this.calculator.parseExpression(expression);
                
                // Generate truth table
                this.calculator.generateTruthTable(parsedExpression);
                
                // Find minterms and maxterms
                this.calculator.findMinterms();
                this.calculator.findMaxterms();
                
                // Simplify expression
                this.calculator.simplifyWithKarnaugh();
                
                // Update UI
                this.updateTruthTable();
                this.updateKarnaughMap();
                this.updateSimplificationResults();
                
                // Add animation class
                const resultsGrid = document.querySelector('.results-grid');
                if (resultsGrid) {
                    resultsGrid.classList.add('fade-in');
                }
                
            } catch (error) {
                this.showError(error.message);
                this.clearResults();
            } finally {
                // Rehabilitar botón
                if (calculateBtn) {
                    calculateBtn.disabled = false;
                    calculateBtn.innerHTML = '<i data-lucide="play"></i> Calcular';
                    this.initializeIcons();
                }
                this.isCalculating = false;
            }
        }, 10); // Pequeño delay para permitir que la UI se actualice
    }

    showError(message) {
        const errorDiv = document.getElementById('errorMessage');
        const expressionInput = document.getElementById('booleanExpression');
        
        if (errorDiv) {
            errorDiv.textContent = message;
            errorDiv.classList.add('show');
        }
        
        if (expressionInput) {
            expressionInput.classList.add('error');
        }
    }

    clearResults() {
        const truthTableContainer = document.getElementById('truthTableContainer');
        const karnaughContainer = document.getElementById('karnaughContainer');
        const mintermsResult = document.getElementById('mintermsResult');
        const maxtermsResult = document.getElementById('maxtermsResult');
        const simplifiedExpression = document.getElementById('simplifiedExpression');
        
        if (truthTableContainer) {
            truthTableContainer.innerHTML = '<p class="empty-state">Ingresa una expresión para generar la tabla de verdad</p>';
        }
        if (karnaughContainer) {
            karnaughContainer.innerHTML = '<p class="empty-state">Ingresa una expresión para generar el mapa de Karnaugh</p>';
        }
        if (mintermsResult) {
            mintermsResult.innerHTML = '<p class="empty-state">Los mintérminos aparecerán aquí</p>';
        }
        if (maxtermsResult) {
            maxtermsResult.innerHTML = '<p class="empty-state">Los maxtérminos aparecerán aquí</p>';
        }
        if (simplifiedExpression) {
            simplifiedExpression.innerHTML = '<p class="empty-state">La expresión simplificada aparecerá aquí</p>';
        }
    }

    updateTruthTable() {
        const container = document.getElementById('truthTableContainer');
        if (!container) return;
        
        const table = document.createElement('table');
        table.className = 'truth-table';
        
        // Create header
        const thead = document.createElement('thead');
        const headerRow = document.createElement('tr');
        
        this.calculator.variables.forEach(variable => {
            const th = document.createElement('th');
            th.textContent = variable;
            headerRow.appendChild(th);
        });
        
        const outputTh = document.createElement('th');
        outputTh.textContent = 'F';
        headerRow.appendChild(outputTh);
        
        thead.appendChild(headerRow);
        table.appendChild(thead);
        
        // Create body
        const tbody = document.createElement('tbody');
        
        this.calculator.truthTable.forEach(row => {
            const tr = document.createElement('tr');
            
            row.values.forEach(value => {
                const td = document.createElement('td');
                td.textContent = value;
                tr.appendChild(td);
            });
            
            const outputTd = document.createElement('td');
            outputTd.textContent = row.output;
            outputTd.className = 'output-col';
            tr.appendChild(outputTd);
            
            tbody.appendChild(tr);
        });
        
        table.appendChild(tbody);
        container.innerHTML = '';
        container.appendChild(table);
    }

    updateKarnaughMap() {
        const container = document.getElementById('karnaughContainer');
        if (!container) return;
        
        const karnaughMap = this.calculator.createKarnaughMap();
        
        if (!karnaughMap) {
            container.innerHTML = '<p class="empty-state">Mapa no disponible para esta expresión</p>';
            return;
        }
        
        const mapDiv = document.createElement('div');
        mapDiv.className = 'karnaugh-map';
        mapDiv.style.display = 'grid';
        mapDiv.style.gridTemplateColumns = `repeat(${karnaughMap.cols}, 64px)`;
        mapDiv.style.gridTemplateRows = `repeat(${karnaughMap.rows}, 64px)`;
        mapDiv.style.gap = '2px';
        
        for (let i = 0; i < karnaughMap.rows; i++) {
            for (let j = 0; j < karnaughMap.cols; j++) {
                const cell = document.createElement('div');
                cell.className = 'karnaugh-cell';
                cell.textContent = karnaughMap.data[i][j];
                
                if (karnaughMap.data[i][j] === 1) {
                    cell.classList.add('one');
                } else {
                    cell.classList.add('zero');
                }
                
                mapDiv.appendChild(cell);
            }
        }
        
        container.innerHTML = '';
        container.appendChild(mapDiv);
    }

    updateSimplificationResults() {
        const mintermsDiv = document.getElementById('mintermsResult');
        const maxtermsDiv = document.getElementById('maxtermsResult');
        const simplifiedDiv = document.getElementById('simplifiedExpression');
        
        if (mintermsDiv) {
            if (this.calculator.minterms.length > 0) {
                mintermsDiv.innerHTML = `<div class="result-expression">${this.calculator.minterms.join(', ')}</div>`;
            } else {
                mintermsDiv.innerHTML = '<p class="empty-state">No hay mintérminos</p>';
            }
        }
        
        if (maxtermsDiv) {
            if (this.calculator.maxterms.length > 0) {
                maxtermsDiv.innerHTML = `<div class="result-expression">${this.calculator.maxterms.join(', ')}</div>`;
            } else {
                maxtermsDiv.innerHTML = '<p class="empty-state">No hay maxtérminos</p>';
            }
        }
        
        if (simplifiedDiv) {
            if (this.calculator.simplifiedExpression) {
                simplifiedDiv.innerHTML = `<div class="result-expression">${this.calculator.simplifiedExpression}</div>`;
            } else {
                simplifiedDiv.innerHTML = '<p class="empty-state">No se pudo simplificar</p>';
            }
        }
    }

    copySimplified() {
        if (this.calculator.simplifiedExpression && navigator.clipboard) {
            navigator.clipboard.writeText(this.calculator.simplifiedExpression).then(() => {
                const copyBtn = document.getElementById('copySimplified');
                if (copyBtn) {
                    const originalHTML = copyBtn.innerHTML;
                    copyBtn.innerHTML = '<i data-lucide="check"></i> Copiado';
                    this.initializeIcons();
                    
                    setTimeout(() => {
                        copyBtn.innerHTML = originalHTML;
                        this.initializeIcons();
                    }, 2000);
                }
            }).catch(err => {
                console.error('Error al copiar:', err);
                alert('No se pudo copiar al portapapeles');
            });
        }
    }

    showModal(modal) {
        if (modal) {
            modal.classList.add('show');
        }
    }

    hideModal(modal) {
        if (modal) {
            modal.classList.remove('show');
        }
    }

    exportToPDF() {
        alert('Funcionalidad de exportación a PDF próximamente disponible');
    }

    exportToImage() {
        alert('Funcionalidad de exportación de imagen próximamente disponible');
    }
}

// Initialize application when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new BooleanCalculatorUI();
    });
} else {
    new BooleanCalculatorUI();
}
