/**
 * Calculadora Booleana y Mapa de Karnaugh
 * Lógica completa para manipulación de expresiones booleanas
 */

class BooleanCalculator {
    constructor() {
        this.variables = [];
        this.truthTable = [];
        this.minterms = [];
        this.maxterms = [];
        this.simplifiedExpression = '';
        
        // Bind methods
        this.evaluateExpression = this.evaluateExpression.bind(this);
        this.generateTruthTable = this.generateTruthTable.bind(this);
        this.findMinterms = this.findMinterms.bind(this);
        this.findMaxterms = this.findMaxterms.bind(this);
        this.simplifyWithKarnaugh = this.simplifyWithKarnaugh.bind(this);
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
            
            // Check parentheses
            if (char === '(') parentheses++;
            if (char === ')') parentheses--;
            if (parentheses < 0) throw new Error('Paréntesis de cierre inesperado');
            
            // Check operator placement
            if (['+', '·', '*', '|', '^', '⊕', '⊻'].includes(char)) {
                if (i === 0 || i === expression.length - 1) {
                    throw new Error(`Operador '${char}' en posición inválida`);
                }
                if (['+', '·', '*', '|', '^', '⊕', '⊻'].includes(lastChar) || lastChar === '(') {
                    throw new Error(`Operador '${char}' consecutivo`);
                }
            }
            
            // Check variable placement
            if (/[A-Z]/.test(char)) {
                if (lastChar === ')') {
                    throw new Error(`Variable '${char}' después de paréntesis sin operador`);
                }
            }
            
            lastChar = char;
        }
        
        if (parentheses !== 0) {
            throw new Error('Paréntesis desbalanceados');
        }
    }

    /**
     * Evaluate boolean expression for given variable values
     */
    evaluateExpression(expression, variableValues) {
        // Replace variables with values
        let evalExpr = expression;
        for (let i = 0; i < this.variables.length; i++) {
            const variable = this.variables[i];
            const value = variableValues[i];
            evalExpr = evalExpr.replace(new RegExp(variable, 'g'), value ? '1' : '0');
        }
        
        // Normalize operators
        evalExpr = evalExpr.replace(/·|\*/g, '&');
        evalExpr = evalExpr.replace(/\|/g, '|');
        evalExpr = evalExpr.replace(/\^|⊕|⊻/g, '^');
        evalExpr = evalExpr.replace(/~/g, '!');
        evalExpr = evalExpr.replace(/¬/g, '!');
        
        // Handle NOT operator (apostrophe)
        evalExpr = evalExpr.replace(/(\d)'/g, '!$1');
        
        // Add explicit multiplication for adjacent terms
        evalExpr = evalExpr.replace(/(\d)&(\d)/g, '$1 & $2');
        evalExpr = evalExpr.replace(/(\d)\|(\d)/g, '$1 | $2');
        evalExpr = evalExpr.replace(/(\d)\^(\d)/g, '$1 ^ $2');
        
        try {
            // Use Function constructor for safe evaluation
            const func = new Function('a', 'b', `
                const NOT = x => !x;
                const AND = (a, b) => a & b;
                const OR = (a, b) => a | b;
                const XOR = (a, b) => a ^ b;
                
                // Replace patterns in expression
                let expr = "${evalExpr}";
                
                // Handle NOT operations first
                expr = expr.replace(/!1/g, 'false');
                expr = expr.replace(/!0/g, 'true');
                
                // Handle binary operations
                while (expr.includes('&') || expr.includes('|') || expr.includes('^')) {
                    // Find and evaluate operations
                    let changed = false;
                    
                    // XOR operations
                    if (expr.includes('^')) {
                        expr = expr.replace(/true\^true/g, 'false');
                        expr = expr.replace(/true\^false/g, 'true');
                        expr = expr.replace(/false\^true/g, 'true');
                        expr = expr.replace(/false\^false/g, 'false');
                        changed = true;
                    }
                    
                    // AND operations
                    if (expr.includes('&')) {
                        expr = expr.replace(/true&true/g, 'true');
                        expr = expr.replace(/true&false/g, 'false');
                        expr = expr.replace(/false&true/g, 'false');
                        expr = expr.replace(/false&false/g, 'false');
                        changed = true;
                    }
                    
                    // OR operations
                    if (expr.includes('|')) {
                        expr = expr.replace(/true\|true/g, 'true');
                        expr = expr.replace(/true\|false/g, 'true');
                        expr = expr.replace(/false\|true/g, 'true');
                        expr = expr.replace(/false\|false/g, 'false');
                        changed = true;
                    }
                    
                    if (!changed) break;
                }
                
                return eval(expr);
            `);
            
            return func();
        } catch (error) {
            throw new Error(`Error evaluando expresión: ${error.message}`);
        }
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
                row.output = 0; // Default to 0 on error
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
                // Gray code for columns
                col = col ^ (col >> 1);
                break;
            case 3:
                row = (index >> 2) & 1;
                col = index & 3;
                // Gray code for columns
                col = col ^ (col >> 1);
                break;
            case 4:
                row = (index >> 2) & 3;
                col = index & 3;
                // Gray code for both
                row = row ^ (row >> 1);
                col = col ^ (col >> 1);
                break;
        }
        
        return { row, col };
    }

    /**
     * Simplify expression using Karnaugh map
     */
    simplifyWithKarnaugh() {
        const karnaughMap = this.createKarnaughMap();
        if (!karnaughMap) return '';
        
        const groups = this.findKarnaughGroups(karnaughMap);
        const simplifiedTerms = [];
        
        groups.forEach(group => {
            const term = this.createSimplifiedTerm(group, karnaughMap.rows, karnaughMap.cols);
            if (term) {
                simplifiedTerms.push(term);
            }
        });
        
        this.simplifiedExpression = simplifiedTerms.join(' + ');
        return this.simplifiedExpression;
    }

    /**
     * Find groups in Karnaugh map
     */
    findKarnaughGroups(map) {
        const groups = [];
        const visited = new Set();
        const { rows, cols, data } = map;
        
        for (let i = 0; i < rows; i++) {
            for (let j = 0; j < cols; j++) {
                if (data[i][j] === 1 && !visited.has(`${i},${j}`)) {
                    const group = this.findLargestGroup(i, j, map, visited);
                    groups.push(group);
                }
            }
        }
        
        return groups;
    }

    /**
     * Find largest possible group starting from position
     */
    findLargestGroup(startRow, startCol, map, visited) {
        const { rows, cols, data } = map;
        const group = [];
        
        // Try different group sizes
        const possibleSizes = [8, 4, 2, 1];
        
        for (let size of possibleSizes) {
            if (this.canFormGroup(startRow, startCol, size, rows, cols, data, visited)) {
                return this.createGroup(startRow, startCol, size, rows, cols, visited);
            }
        }
        
        // Single cell
        visited.add(`${startRow},${startCol}`);
        return [{ row: startRow, col: startCol }];
    }

    /**
     * Check if group can be formed
     */
    canFormGroup(startRow, startCol, size, rows, cols, data, visited) {
        const groupSize = Math.sqrt(size);
        if (Math.floor(groupSize) !== groupSize) return false;
        
        for (let i = 0; i < groupSize; i++) {
            for (let j = 0; j < groupSize; j++) {
                const row = (startRow + i) % rows;
                const col = (startCol + j) % cols;
                
                if (data[row][col] !== 1 || visited.has(`${row},${col}`)) {
                    return false;
                }
            }
        }
        
        return true;
    }

    /**
     * Create group and mark as visited
     */
    createGroup(startRow, startCol, size, rows, cols, visited) {
        const groupSize = Math.sqrt(size);
        const group = [];
        
        for (let i = 0; i < groupSize; i++) {
            for (let j = 0; j < groupSize; j++) {
                const row = (startRow + i) % rows;
                const col = (startCol + j) % cols;
                group.push({ row, col });
                visited.add(`${row},${col}`);
            }
        }
        
        return group;
    }

    /**
     * Create simplified term for a group
     */
    createSimplifiedTerm(group, rows, cols) {
        if (group.length === 0) return '';
        
        // Check which variables are constant in the group
        const constantVars = [];
        
        for (let varIndex = 0; varIndex < this.variables.length; varIndex++) {
            let isConstant = true;
            let constantValue = null;
            
            for (let cell of group) {
                const rowIdx = Math.floor(cell.row);
                const colIdx = cell.col;
                
                // Determine variable value for this cell
                const varValue = this.getVariableValueForCell(varIndex, rowIdx, colIdx, rows, cols);
                
                if (constantValue === null) {
                    constantValue = varValue;
                } else if (constantValue !== varValue) {
                    isConstant = false;
                    break;
                }
            }
            
            if (isConstant) {
                const varName = this.variables[varIndex];
                if (!constantValue) {
                    constantVars.push(`${varName}'`);
                } else {
                    constantVars.push(varName);
                }
            }
        }
        
        return constantVars.length > 0 ? constantVars.join('·') : '1';
    }

    /**
     * Get variable value for a specific cell
     */
    getVariableValueForCell(varIndex, row, col, rows, cols) {
        const numVars = this.variables.length;
        
        switch (numVars) {
            case 1:
                return col;
            case 2:
                return varIndex === 0 ? row : col;
            case 3:
                return varIndex === 0 ? row : col;
            case 4:
                if (varIndex < 2) {
                    return (row >> varIndex) & 1;
                } else {
                    return (col >> (varIndex - 2)) & 1;
                }
            default:
                return 0;
        }
    }
}

/**
 * UI Controller
 */
class BooleanCalculatorUI {
    constructor() {
        this.calculator = new BooleanCalculator();
        this.currentTheme = localStorage.getItem('theme') || 'dark';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupTheme();
        this.initializeIcons();
    }

    setupEventListeners() {
        // Input and calculation
        const expressionInput = document.getElementById('booleanExpression');
        const calculateBtn = document.getElementById('calculateBtn');
        const exampleBtns = document.querySelectorAll('.example-btn');
        
        calculateBtn.addEventListener('click', () => this.calculate());
        expressionInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.calculate();
        });
        
        // Examples
        exampleBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const expression = btn.getAttribute('data-expression');
                expressionInput.value = expression;
                this.calculate();
            });
        });
        
        // Theme toggle
        const themeToggle = document.getElementById('themeToggle');
        themeToggle.addEventListener('click', () => this.toggleTheme());
        
        // Help modal
        const helpBtn = document.getElementById('helpBtn');
        const helpModal = document.getElementById('helpModal');
        const closeHelp = document.getElementById('closeHelp');
        
        helpBtn.addEventListener('click', () => this.showModal(helpModal));
        closeHelp.addEventListener('click', () => this.hideModal(helpModal));
        helpModal.addEventListener('click', (e) => {
            if (e.target === helpModal) this.hideModal(helpModal);
        });
        
        // Copy simplified expression
        const copyBtn = document.getElementById('copySimplified');
        copyBtn.addEventListener('click', () => this.copySimplified());
        
        // Export buttons
        const exportPDF = document.getElementById('exportPDF');
        const exportImage = document.getElementById('exportImage');
        
        exportPDF.addEventListener('click', () => this.exportToPDF());
        exportImage.addEventListener('click', () => this.exportToImage());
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
        const themeIcon = document.querySelector('#themeToggle i');
        if (this.currentTheme === 'dark') {
            themeIcon.setAttribute('data-lucide', 'sun');
        } else {
            themeIcon.setAttribute('data-lucide', 'moon');
        }
        this.initializeIcons();
    }

    initializeIcons() {
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }

    calculate() {
        const expressionInput = document.getElementById('booleanExpression');
        const expression = expressionInput.value.trim();
        const errorDiv = document.getElementById('errorMessage');
        
        // Clear previous errors
        errorDiv.classList.remove('show');
        expressionInput.classList.remove('error');
        
        if (!expression) {
            this.showError('Por favor ingresa una expresión');
            return;
        }
        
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
            document.querySelector('.results-grid').classList.add('fade-in');
            
        } catch (error) {
            this.showError(error.message);
            this.clearResults();
        }
    }

    showError(message) {
        const errorDiv = document.getElementById('errorMessage');
        const expressionInput = document.getElementById('booleanExpression');
        
        errorDiv.textContent = message;
        errorDiv.classList.add('show');
        expressionInput.classList.add('error');
    }

    clearResults() {
        document.getElementById('truthTableContainer').innerHTML = 
            '<p class="empty-state">Ingresa una expresión para generar la tabla de verdad</p>';
        document.getElementById('karnaughContainer').innerHTML = 
            '<p class="empty-state">Ingresa una expresión para generar el mapa de Karnaugh</p>';
        document.getElementById('mintermsResult').innerHTML = 
            '<p class="empty-state">Los mintérminos aparecerán aquí</p>';
        document.getElementById('maxtermsResult').innerHTML = 
            '<p class="empty-state">Los maxtérminos aparecerán aquí</p>';
        document.getElementById('simplifiedExpression').innerHTML = 
            '<p class="empty-state">La expresión simplificada aparecerá aquí</p>';
    }

    updateTruthTable() {
        const container = document.getElementById('truthTableContainer');
        const table = document.createElement('table');
        table.className = 'truth-table';
        
        // Create header
        const thead = document.createElement('thead');
        const headerRow = document.createElement('tr');
        
        // Variable columns
        this.calculator.variables.forEach(variable => {
            const th = document.createElement('th');
            th.textContent = variable;
            headerRow.appendChild(th);
        });
        
        // Output column
        const outputTh = document.createElement('th');
        outputTh.textContent = 'F';
        headerRow.appendChild(outputTh);
        
        thead.appendChild(headerRow);
        table.appendChild(thead);
        
        // Create body
        const tbody = document.createElement('tbody');
        
        this.calculator.truthTable.forEach(row => {
            const tr = document.createElement('tr');
            
            // Variable values
            row.values.forEach(value => {
                const td = document.createElement('td');
                td.textContent = value;
                tr.appendChild(td);
            });
            
            // Output value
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
        const karnaughMap = this.calculator.createKarnaughMap();
        
        if (!karnaughMap) {
            container.innerHTML = '<p class="empty-state">Mapa no disponible para esta expresión</p>';
            return;
        }
        
        const mapDiv = document.createElement('div');
        mapDiv.className = 'karnaugh-map';
        mapDiv.style.gridTemplateColumns = `repeat(${karnaughMap.cols}, 64px)`;
        mapDiv.style.gridTemplateRows = `repeat(${karnaughMap.rows}, 64px)`;
        
        // Create cells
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
        // Update minterms
        const mintermsDiv = document.getElementById('mintermsResult');
        if (this.calculator.minterms.length > 0) {
            mintermsDiv.innerHTML = `<div class="result-expression">${this.calculator.minterms.join(', ')}</div>`;
        } else {
            mintermsDiv.innerHTML = '<p class="empty-state">No hay mintérminos</p>';
        }
        
        // Update maxterms
        const maxtermsDiv = document.getElementById('maxtermsResult');
        if (this.calculator.maxterms.length > 0) {
            maxtermsDiv.innerHTML = `<div class="result-expression">${this.calculator.maxterms.join(', ')}</div>`;
        } else {
            maxtermsDiv.innerHTML = '<p class="empty-state">No hay maxtérminos</p>';
        }
        
        // Update simplified expression
        const simplifiedDiv = document.getElementById('simplifiedExpression');
        if (this.calculator.simplifiedExpression) {
            simplifiedDiv.innerHTML = `<div class="result-expression">${this.calculator.simplifiedExpression}</div>`;
        } else {
            simplifiedDiv.innerHTML = '<p class="empty-state">No se pudo simplificar</p>';
        }
    }

    copySimplified() {
        if (this.calculator.simplifiedExpression) {
            navigator.clipboard.writeText(this.calculator.simplifiedExpression).then(() => {
                // Show feedback
                const copyBtn = document.getElementById('copySimplified');
                const originalIcon = copyBtn.innerHTML;
                copyBtn.innerHTML = '<i data-lucide="check"></i>Copiado';
                this.initializeIcons();
                
                setTimeout(() => {
                    copyBtn.innerHTML = originalIcon;
                    this.initializeIcons();
                }, 2000);
            });
        }
    }

    showModal(modal) {
        modal.classList.add('show');
    }

    hideModal(modal) {
        modal.classList.remove('show');
    }

    exportToPDF() {
        // Placeholder for PDF export functionality
        alert('Funcionalidad de exportación a PDF próximamente disponible');
    }

    exportToImage() {
        // Placeholder for image export functionality
        alert('Funcionalidad de exportación de imagen próximamente disponible');
    }
}

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new BooleanCalculatorUI();
});