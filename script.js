// Estado da aplicação
let currentResult = null;
let isCalculating = false;

// Exemplos pré-definidos
const examples = [
    {
        name: "Parábola Simples",
        expression: "x^2",
        a: 0,
        b: 2,
        description: "Função quadrática básica - área sob a parábola"
    },
    {
        name: "Função Cúbica",
        expression: "x^3",
        a: 0,
        b: 1,
        description: "Função cúbica - crescimento acelerado"
    },
    {
        name: "Seno",
        expression: "sin(x)",
        a: 0,
        b: Math.PI,
        description: "Função trigonométrica - meio período do seno"
    },
    {
        name: "Cosseno",
        expression: "cos(x)",
        a: 0,
        b: Math.PI / 2,
        description: "Função trigonométrica - quarto de período do cosseno"
    },
    {
        name: "Função Linear",
        expression: "2*x + 1",
        a: 0,
        b: 3,
        description: "Função linear - área de um trapézio"
    },
    {
        name: "Exponencial",
        expression: "exp(x)",
        a: 0,
        b: 1,
        description: "Função exponencial - crescimento exponencial"
    }
];

// ===============================
// FUNÇÕES MATEMÁTICAS
// ===============================

// Parser de expressões matemáticas
function parseExpression(expr) {
    // Substitui operadores
    expr = expr.replace(/\^/g, '**');
    expr = expr.replace(/ln/g, 'Math.log');
    expr = expr.replace(/log/g, 'Math.log10');
    expr = expr.replace(/sin/g, 'Math.sin');
    expr = expr.replace(/cos/g, 'Math.cos');
    expr = expr.replace(/tan/g, 'Math.tan');
    expr = expr.replace(/exp/g, 'Math.exp');
    expr = expr.replace(/sqrt/g, 'Math.sqrt');
    expr = expr.replace(/abs/g, 'Math.abs');
    expr = expr.replace(/pi/g, 'Math.PI');
    expr = expr.replace(/e/g, 'Math.E');
    
    return expr;
}

// Avalia uma expressão matemática
function evaluateFunction(expression, x) {
    try {
        const parsedExpr = parseExpression(expression);
        // Substitui x pelo valor
        const expr = parsedExpr.replace(/x/g, `(${x})`);
        return eval(expr);
    } catch (error) {
        throw new Error(`Erro ao avaliar a função: ${error.message}`);
    }
}

// Calcula soma de Riemann
function calculateRiemannSum(expression, a, b, n, method = 'left') {
    const deltaX = (b - a) / n;
    let sum = 0;
    
    for (let i = 0; i < n; i++) {
        let xi;
        if (method === 'left') {
            xi = a + i * deltaX;
        } else if (method === 'right') {
            xi = a + (i + 1) * deltaX;
        } else if (method === 'middle') {
            xi = a + (i + 0.5) * deltaX;
        }
        
        const yi = evaluateFunction(expression, xi);
        sum += yi * deltaX;
    }
    
    return sum;
}

// Calcula valor exato da integral (apenas para funções conhecidas)
function calculateExactIntegral(expression, a, b) {
    try {
        const expr = expression.toLowerCase().replace(/\s/g, '');
        
        // Polinômios simples
        if (expr === 'x^2' || expr === 'x**2') {
            return (Math.pow(b, 3) / 3) - (Math.pow(a, 3) / 3);
        }
        if (expr === 'x^3' || expr === 'x**3') {
            return (Math.pow(b, 4) / 4) - (Math.pow(a, 4) / 4);
        }
        if (expr === 'x') {
            return (Math.pow(b, 2) / 2) - (Math.pow(a, 2) / 2);
        }
        
        // Trigonométricas
        if (expr === 'sin(x)') {
            return -Math.cos(b) + Math.cos(a);
        }
        if (expr === 'cos(x)') {
            return Math.sin(b) - Math.sin(a);
        }
        
        // Exponencial
        if (expr === 'exp(x)') {
            return Math.exp(b) - Math.exp(a);
        }
        
        // Função linear: ax + b
        const linearMatch = expr.match(/^(\d*\.?\d*)\*?x\s*([+-]\s*\d+\.?\d*)?$/);
        if (linearMatch) {
            const coefA = parseFloat(linearMatch[1] || '1');
            const coefB = parseFloat(linearMatch[2] || '0');
            return (coefA * Math.pow(b, 2) / 2 + coefB * b) - (coefA * Math.pow(a, 2) / 2 + coefB * a);
        }
        
        return null; // Valor exato não disponível
    } catch (error) {
        return null;
    }
}

// Gera dados para plotagem
function generatePlotData(expression, a, b, n) {
    const data = {
        function: { x: [], y: [] },
        rectangles: []
    };
    
    // Pontos da função contínua
    const numPoints = 500;
    for (let i = 0; i <= numPoints; i++) {
        const x = a + (b - a) * i / numPoints;
        try {
            const y = evaluateFunction(expression, x);
            if (isFinite(y)) {
                data.function.x.push(x);
                data.function.y.push(y);
            }
        } catch (error) {
            // Ignora pontos problemáticos
        }
    }
    
    // Retângulos de Riemann (usando ponto médio para visualização)
    const deltaX = (b - a) / n;
    for (let i = 0; i < n; i++) {
        const xLeft = a + i * deltaX;
        const xRight = a + (i + 1) * deltaX;
        const xMid = xLeft + deltaX / 2;
        
        try {
            const height = evaluateFunction(expression, xMid);
            if (isFinite(height)) {
                data.rectangles.push({
                    x_coords: [xLeft, xRight, xRight, xLeft, xLeft],
                    y_coords: [0, 0, height, height, 0]
                });
            }
        } catch (error) {
            // Ignora retângulos problemáticos
        }
    }
    
    return data;
}

// ===============================
// INTERFACE E EVENTOS
// ===============================

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    loadExamples();
    setupEventListeners();
});

// Carrega exemplos na interface
function loadExamples() {
    const container = document.getElementById('examples-container');
    container.innerHTML = '';
    
    examples.forEach(example => {
        const button = document.createElement('button');
        button.className = 'example-btn';
        button.innerHTML = `
            <div class="example-name">${example.name}</div>
            <div class="example-expression">f(x) = ${example.expression}</div>
            <div class="example-description">${example.description}</div>
        `;
        button.addEventListener('click', () => loadExample(example));
        container.appendChild(button);
    });
}

// Carrega um exemplo específico
function loadExample(example) {
    document.getElementById('function').value = example.expression;
    document.getElementById('limitA').value = example.a;
    document.getElementById('limitB').value = example.b;
    hideError();
}

// Configura event listeners
function setupEventListeners() {
    // Slider de subintervalos
    const slider = document.getElementById('subdivisions');
    slider.addEventListener('input', function() {
        document.getElementById('subdivisions-value').textContent = this.value;
    });
    
    // Botões
    document.getElementById('calculate-btn').addEventListener('click', calculateIntegral);
    document.getElementById('reset-btn').addEventListener('click', reset);
    
    // Tabs
    document.getElementById('tab-riemann').addEventListener('click', () => switchTab('riemann'));
    document.getElementById('tab-comparison').addEventListener('click', () => switchTab('comparison'));
    
    // Enter no campo de função
    document.getElementById('function').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            calculateIntegral();
        }
    });
}

// Alterna entre abas
function switchTab(tab) {
    // Remove classes ativas
    document.getElementById('tab-riemann').className = 'tab tab-inactive';
    document.getElementById('tab-comparison').className = 'tab tab-inactive';
    
    // Esconde conteúdos
    document.getElementById('riemann-content').classList.add('hidden');
    document.getElementById('comparison-content').classList.add('hidden');
    
    // Ativa tab selecionada
    if (tab === 'riemann') {
        document.getElementById('tab-riemann').className = 'tab tab-active';
        document.getElementById('riemann-content').classList.remove('hidden');
    } else {
        document.getElementById('tab-comparison').className = 'tab tab-active';
        document.getElementById('comparison-content').classList.remove('hidden');
    }
}

// Mostra mensagem de erro
function showError(message) {
    document.getElementById('error-text').textContent = message;
    document.getElementById('error-message').classList.remove('hidden');
}

// Esconde mensagem de erro
function hideError() {
    document.getElementById('error-message').classList.add('hidden');
}

// Mostra loading
function showLoading() {
    document.getElementById('loading-overlay').classList.remove('hidden');
    document.getElementById('calculate-btn').disabled = true;
    isCalculating = true;
}

// Esconde loading
function hideLoading() {
    document.getElementById('loading-overlay').classList.add('hidden');
    document.getElementById('calculate-btn').disabled = false;
    isCalculating = false;
}

// Formata números
function formatNumber(num) {
    if (num === null || num === undefined || !isFinite(num)) return 'N/A';
    return Number(num).toFixed(6);
}

// Calcula integral principal
async function calculateIntegral() {
    if (isCalculating) return;
    
    const functionExpr = document.getElementById('function').value.trim();
    const limitA = parseFloat(document.getElementById('limitA').value);
    const limitB = parseFloat(document.getElementById('limitB').value);
    const subdivisions = parseInt(document.getElementById('subdivisions').value);
    
    // Validações
    if (!functionExpr) {
        showError('Por favor, insira uma função válida');
        return;
    }
    
    if (!isFinite(limitA) || !isFinite(limitB)) {
        showError('Por favor, insira limites numéricos válidos');
        return;
    }
    
    if (limitA >= limitB) {
        showError('O limite superior deve ser maior que o inferior');
        return;
    }
    
    hideError();
    showLoading();
    
    try {
        // Simula processamento
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Testa a função
        evaluateFunction(functionExpr, (limitA + limitB) / 2);
        
        // Calcula somas de Riemann
        const riemannLeft = calculateRiemannSum(functionExpr, limitA, limitB, subdivisions, 'left');
        const riemannRight = calculateRiemannSum(functionExpr, limitA, limitB, subdivisions, 'right');
        const riemannMiddle = calculateRiemannSum(functionExpr, limitA, limitB, subdivisions, 'middle');
        
        // Calcula valor exato
        const exactValue = calculateExactIntegral(functionExpr, limitA, limitB);
        
        // Calcula erros
        let errorLeft = null, errorRight = null, errorMiddle = null;
        if (exactValue !== null && exactValue !== 0) {
            errorLeft = Math.abs((riemannLeft - exactValue) / exactValue * 100);
            errorRight = Math.abs((riemannRight - exactValue) / exactValue * 100);
            errorMiddle = Math.abs((riemannMiddle - exactValue) / exactValue * 100);
        } else if (exactValue === 0) {
            errorLeft = Math.abs(riemannLeft);
            errorRight = Math.abs(riemannRight);
            errorMiddle = Math.abs(riemannMiddle);
        }
        
        // Gera dados para plotagem
        const plotData = generatePlotData(functionExpr, limitA, limitB, subdivisions);
        
        const result = {
            expression: functionExpr,
            a: limitA,
            b: limitB,
            n: subdivisions,
            riemann_left: riemannLeft,
            riemann_right: riemannRight,
            riemann_middle: riemannMiddle,
            exact_value: exactValue,
            error_left: errorLeft,
            error_right: errorRight,
            error_middle: errorMiddle,
            plot_data: plotData
        };
        
        displayResults(result);
        
    } catch (error) {
        showError(error.message || 'Erro ao calcular a integral');
    } finally {
        hideLoading();
    }
}

// Exibe os resultados
function displayResults(result) {
    currentResult = result;
    
    // Mostra containers de resultado
    document.getElementById('visualization-container').classList.remove('hidden');
    document.getElementById('results-container').classList.remove('hidden');
    document.getElementById('educational-info').classList.add('hidden');
    
    // Atualiza valores das somas de Riemann
    document.getElementById('result-left').textContent = formatNumber(result.riemann_left);
    document.getElementById('result-right').textContent = formatNumber(result.riemann_right);
    document.getElementById('result-middle').textContent = formatNumber(result.riemann_middle);
    
    // Atualiza valor exato
    document.getElementById('exact-value').textContent = 
        result.exact_value !== null ? formatNumber(result.exact_value) : 'Não disponível';
    
    // Atualiza badges de erro
    updateErrorBadges(result);
    
    // Mostra análise se há valor exato
    if (result.exact_value !== null) {
        document.getElementById('analysis-section').classList.remove('hidden');
    } else {
        document.getElementById('analysis-section').classList.add('hidden');
    }
    
    // Atualiza configuração atual
    updateCurrentConfig(result);
    
    // Plota gráfico
    plotGraph(result);
    
    // Scroll suave para visualização
    document.getElementById('visualization-container').scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
    });
}

// Atualiza badges de erro
function updateErrorBadges(result) {
    const errorElements = [
        { id: 'error-left', value: result.error_left },
        { id: 'error-right', value: result.error_right },
        { id: 'error-middle', value: result.error_middle }
    ];
    
    errorElements.forEach(({ id, value }) => {
        const element = document.getElementById(id);
        if (value !== null && isFinite(value)) {
            element.innerHTML = `<span class="badge">Erro: ${formatNumber(value)}%</span>`;
        } else {
            element.innerHTML = '';
        }
    });
}

// Atualiza configuração atual
function updateCurrentConfig(result) {
    document.getElementById('current-config').innerHTML = `
        <li>Função: f(x) = ${result.expression}</li>
        <li>Intervalo: [${result.a}, ${result.b}]</li>
        <li>Subintervalos: ${result.n}</li>
    `;
}

// Plota o gráfico
function plotGraph(result) {
    const { function: funcData, rectangles } = result.plot_data;
    
    if (funcData.x.length === 0) {
        document.getElementById('plot-container').innerHTML = 
            '<div style="display: flex; justify-content: center; align-items: center; height: 100%; color: #6b7280;">Erro ao gerar gráfico da função</div>';
        return;
    }
    
    // Trace da função contínua
    const functionTrace = {
        x: funcData.x,
        y: funcData.y,
        type: 'scatter',
        mode: 'lines',
        name: `f(x) = ${result.expression}`,
        line: { color: '#2563eb', width: 3 },
        hovertemplate: 'x: %{x:.3f}<br>f(x): %{y:.3f}<extra></extra>'
    };
    
    // Traces dos retângulos
    const rectangleTraces = rectangles.map((rect, index) => ({
        x: rect.x_coords,
        y: rect.y_coords,
        type: 'scatter',
        mode: 'lines',
        fill: 'toself',
        fillcolor: 'rgba(37, 99, 235, 0.15)',
        line: { color: 'rgba(37, 99, 235, 0.4)', width: 1 },
        showlegend: index === 0,
        name: index === 0 ? 'Retângulos de Riemann' : '',
        hoverinfo: 'skip'
    }));
    
    const layout = {
        title: {
            text: `Integral de ${result.expression} no intervalo [${result.a}, ${result.b}]`,
            font: { size: 16, family: 'Inter, sans-serif' }
        },
        xaxis: {
            title: { text: 'x', font: { size: 14 } },
            showgrid: true,
            gridcolor: 'rgba(0,0,0,0.1)',
            zeroline: true,
            zerolinecolor: 'rgba(0,0,0,0.3)'
        },
        yaxis: {
            title: { text: 'f(x)', font: { size: 14 } },
            showgrid: true,
            gridcolor: 'rgba(0,0,0,0.1)',
            zeroline: true,
            zerolinecolor: 'rgba(0,0,0,0.3)'
        },
        plot_bgcolor: 'rgba(248, 250, 252, 0.5)',
        paper_bgcolor: 'rgba(0,0,0,0)',
        font: { family: 'Inter, sans-serif', size: 12 },
        margin: { t: 60, b: 60, l: 70, r: 50 },
        legend: {
            x: 0.02,
            y: 0.98,
            bgcolor: 'rgba(255, 255, 255, 0.8)',
            bordercolor: 'rgba(0, 0, 0, 0.1)',
            borderwidth: 1
        }
    };
    
    const config = {
        displayModeBar: true,
        displaylogo: false,
        modeBarButtonsToRemove: [
            'pan2d', 'lasso2d', 'select2d', 'autoScale2d',
            'hoverClosestCartesian', 'hoverCompareCartesian'
        ],
        responsive: true
    };
    
    Plotly.newPlot('plot-container', [functionTrace, ...rectangleTraces], layout, config);
}

// Reset da aplicação
function reset() {
    // Reset dos valores
    document.getElementById('function').value = 'x^2';
    document.getElementById('limitA').value = '0';
    document.getElementById('limitB').value = '2';
    document.getElementById('subdivisions').value = '10';
    document.getElementById('subdivisions-value').textContent = '10';
    
    // Esconde resultados
    document.getElementById('visualization-container').classList.add('hidden');
    document.getElementById('results-container').classList.add('hidden');
    document.getElementById('educational-info').classList.remove('hidden');
    
    // Limpa erro
    hideError();
    
    // Reset do estado
    currentResult = null;
    
    // Volta tab para Riemann
    switchTab('riemann');
}

// ===============================
// UTILITÁRIOS
// ===============================

// Detecta se está em dispositivo móvel
function isMobile() {
    return window.innerWidth < 768;
}

// Formata números para exibição
function formatNumberDisplay(num, decimals = 6) {
    if (num === null || num === undefined || !isFinite(num)) return 'N/A';
    
    const abs = Math.abs(num);
    if (abs < 0.000001 && abs > 0) {
        return num.toExponential(3);
    } else if (abs > 1000000) {
        return num.toExponential(3);
    } else {
        return Number(num).toFixed(decimals);
    }
}

// Debounce para otimizar performance
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Exporta dados (funcionalidade extra)
function exportResults() {
    if (!currentResult) return;
    
    const data = {
        function: currentResult.expression,
        interval: [currentResult.a, currentResult.b],
        subdivisions: currentResult.n,
        results: {
            left_riemann: currentResult.riemann_left,
            right_riemann: currentResult.riemann_right,
            middle_riemann: currentResult.riemann_middle,
            exact_value: currentResult.exact_value
        },
        errors: {
            left_error: currentResult.error_left,
            right_error: currentResult.error_right,
            middle_error: currentResult.error_middle
        }
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `integral_${currentResult.expression.replace(/[^a-zA-Z0-9]/g, '_')}.json`;
    link.click();
}

// Atalhos de teclado
document.addEventListener('keydown', function(e) {
    if (e.ctrlKey || e.metaKey) {
        switch(e.key) {
            case 'Enter':
                e.preventDefault();
                if (!isCalculating) calculateIntegral();
                break;
            case 'r':
                e.preventDefault();
                reset();
                break;
        }
    }
});