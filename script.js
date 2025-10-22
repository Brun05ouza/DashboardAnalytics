class Dashboard {
    constructor() {
        this.salesChart = null;
        this.categoryChart = null;
        this.data = {
            sales: [],
            categories: { Eletrônicos: 45, Roupas: 30, Casa: 25 },
            transactions: [],
            currentSalesType: 'line',
            currentCategoryType: 'doughnut'
        };
        this.init();
    }

    init() {
        this.createCharts();
        this.setupEventListeners();
        this.generateInitialData();
    }

    setupEventListeners() {
        document.getElementById('togglePanel').addEventListener('click', () => {
            const panel = document.getElementById('controlPanel');
            panel.classList.toggle('hidden');
        });
        
        document.getElementById('exportData').addEventListener('click', () => this.exportData());
        document.getElementById('importData').addEventListener('click', () => this.importData());
        document.getElementById('fileInput').addEventListener('change', (e) => this.handleFileImport(e));
        document.getElementById('dailyGoal').addEventListener('input', () => this.updateGoalProgress());
    }

    createCharts() {
        // Gráfico de vendas por hora
        const salesCtx = document.getElementById('salesChart').getContext('2d');
        this.salesChart = new Chart(salesCtx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Vendas (R$)',
                    data: [],
                    borderColor: '#3498db',
                    backgroundColor: 'rgba(52, 152, 219, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: { beginAtZero: true }
                },
                plugins: {
                    legend: { display: false }
                }
            }
        });

        // Gráfico de categorias
        const categoryCtx = document.getElementById('categoryChart').getContext('2d');
        this.categoryChart = new Chart(categoryCtx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(this.data.categories),
                datasets: [{
                    data: Object.values(this.data.categories),
                    backgroundColor: ['#e74c3c', '#f39c12', '#27ae60']
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { position: 'bottom' }
                }
            }
        });
    }

    generateInitialData() {
        // Inicializar com dados vazios
        document.getElementById('sales').textContent = 'R$ 0';
        document.getElementById('users').textContent = '0';
        document.getElementById('conversion').textContent = '0%';
        document.getElementById('revenue').textContent = 'R$ 0';
        
        this.updateAnalytics();
    }

    updateMetricsManual() {
        const sales = document.getElementById('inputSales').value;
        const users = document.getElementById('inputUsers').value;
        const conversion = document.getElementById('inputConversion').value;
        const revenue = document.getElementById('inputRevenue').value;

        if (sales) document.getElementById('sales').textContent = `R$ ${parseInt(sales).toLocaleString()}`;
        if (users) document.getElementById('users').textContent = parseInt(users).toLocaleString();
        if (conversion) document.getElementById('conversion').textContent = `${conversion}%`;
        if (revenue) document.getElementById('revenue').textContent = `R$ ${parseInt(revenue).toLocaleString()}`;

        // Limpar campos
        document.getElementById('inputSales').value = '';
        document.getElementById('inputUsers').value = '';
        document.getElementById('inputConversion').value = '';
        document.getElementById('inputRevenue').value = '';
    }

    addTransactionManual() {
        const product = document.getElementById('inputProduct').value;
        const value = document.getElementById('inputValue').value;
        const status = document.getElementById('inputStatus').value;

        if (!product || !value) {
            alert('Preencha produto e valor!');
            return;
        }

        const transaction = {
            time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
            product: product,
            value: `R$ ${parseFloat(value).toFixed(2)}`,
            status: status
        };

        this.data.transactions.unshift(transaction);
        
        if (this.data.transactions.length > 10) {
            this.data.transactions.pop();
        }

        this.updateTransactionsTable();

        // Limpar campos
        document.getElementById('inputProduct').value = '';
        document.getElementById('inputValue').value = '';
    }

    addSalesDataManual() {
        const hour = document.getElementById('inputHour').value;
        const value = document.getElementById('inputSalesValue').value;

        if (!hour || !value) {
            alert('Preencha hora e valor!');
            return;
        }

        const timeLabel = hour;
        const salesValue = parseInt(value);

        // Verificar se já existe dados para essa hora
        const existingIndex = this.salesChart.data.labels.indexOf(timeLabel);
        
        if (existingIndex !== -1) {
            // Atualizar valor existente
            this.salesChart.data.datasets[0].data[existingIndex] = salesValue;
        } else {
            // Adicionar novo ponto
            this.salesChart.data.labels.push(timeLabel);
            this.salesChart.data.datasets[0].data.push(salesValue);
            
            // Manter apenas os últimos 12 pontos
            if (this.salesChart.data.labels.length > 12) {
                this.salesChart.data.labels.shift();
                this.salesChart.data.datasets[0].data.shift();
            }
        }

        this.salesChart.update();

        // Limpar campos
        document.getElementById('inputHour').value = '';
        document.getElementById('inputSalesValue').value = '';
        
        this.updateAnalytics();
    }

    updateCategoryData() {
        const category = document.getElementById('inputCategory').value;
        const percent = document.getElementById('inputCategoryPercent').value;

        if (!category || !percent) {
            alert('Preencha categoria e percentual!');
            return;
        }

        this.data.categories[category] = parseInt(percent);
        
        this.categoryChart.data.labels = Object.keys(this.data.categories);
        this.categoryChart.data.datasets[0].data = Object.values(this.data.categories);
        this.categoryChart.update();

        document.getElementById('inputCategory').value = '';
        document.getElementById('inputCategoryPercent').value = '';
        
        this.updateAnalytics();
    }

    toggleChartType(chartType) {
        if (chartType === 'sales') {
            this.data.currentSalesType = this.data.currentSalesType === 'line' ? 'bar' : 'line';
            this.salesChart.config.type = this.data.currentSalesType;
            this.salesChart.update();
        } else {
            this.data.currentCategoryType = this.data.currentCategoryType === 'doughnut' ? 'pie' : 'doughnut';
            this.categoryChart.config.type = this.data.currentCategoryType;
            this.categoryChart.update();
        }
    }

    exportData() {
        const exportData = {
            metrics: {
                sales: document.getElementById('sales').textContent,
                users: document.getElementById('users').textContent,
                conversion: document.getElementById('conversion').textContent,
                revenue: document.getElementById('revenue').textContent
            },
            salesData: {
                labels: this.salesChart.data.labels,
                data: this.salesChart.data.datasets[0].data
            },
            categories: this.data.categories,
            transactions: this.data.transactions
        };
        
        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `dashboard-data-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
    }

    importData() {
        document.getElementById('fileInput').click();
    }

    handleFileImport(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                // Importar métricas
                if (data.metrics) {
                    document.getElementById('sales').textContent = data.metrics.sales;
                    document.getElementById('users').textContent = data.metrics.users;
                    document.getElementById('conversion').textContent = data.metrics.conversion;
                    document.getElementById('revenue').textContent = data.metrics.revenue;
                }
                
                // Importar dados de vendas
                if (data.salesData) {
                    this.salesChart.data.labels = data.salesData.labels;
                    this.salesChart.data.datasets[0].data = data.salesData.data;
                    this.salesChart.update();
                }
                
                // Importar categorias
                if (data.categories) {
                    this.data.categories = data.categories;
                    this.categoryChart.data.labels = Object.keys(this.data.categories);
                    this.categoryChart.data.datasets[0].data = Object.values(this.data.categories);
                    this.categoryChart.update();
                }
                
                // Importar transações
                if (data.transactions) {
                    this.data.transactions = data.transactions;
                    this.updateTransactionsTable();
                }
                
                this.updateAnalytics();
                alert('Dados importados com sucesso!');
            } catch (error) {
                alert('Erro ao importar dados. Verifique o formato do arquivo.');
            }
        };
        reader.readAsText(file);
    }

    clearAllData() {
        if (!confirm('Tem certeza que deseja limpar todos os dados?')) return;
        
        // Limpar métricas
        document.getElementById('sales').textContent = 'R$ 0';
        document.getElementById('users').textContent = '0';
        document.getElementById('conversion').textContent = '0%';
        document.getElementById('revenue').textContent = 'R$ 0';
        
        // Limpar gráficos
        this.salesChart.data.labels = [];
        this.salesChart.data.datasets[0].data = [];
        this.salesChart.update();
        
        this.data.categories = {};
        this.categoryChart.data.labels = [];
        this.categoryChart.data.datasets[0].data = [];
        this.categoryChart.update();
        
        // Limpar transações
        this.data.transactions = [];
        this.updateTransactionsTable();
        
        this.updateAnalytics();
    }

    applyFilters() {
        const period = document.getElementById('periodFilter').value;
        const date = document.getElementById('dateFilter').value;
        
        // Simulação de filtro - em um sistema real, isso faria requisições ao backend
        alert(`Filtros aplicados: ${period}${date ? ` - ${date}` : ''}`);
    }

    updateAnalytics() {
        // Média de vendas
        const salesData = this.salesChart.data.datasets[0].data;
        const avgSales = salesData.length > 0 ? 
            salesData.reduce((a, b) => a + b, 0) / salesData.length : 0;
        document.getElementById('avgSales').textContent = `R$ ${Math.round(avgSales).toLocaleString()}`;
        
        // Pico de vendas
        const maxSales = Math.max(...salesData);
        const maxIndex = salesData.indexOf(maxSales);
        const peakTime = this.salesChart.data.labels[maxIndex] || '--:--';
        document.getElementById('peakSales').textContent = peakTime;
        
        // Total de transações
        document.getElementById('totalTransactions').textContent = this.data.transactions.length;
        
        // Categoria mais vendida
        const topCategory = Object.keys(this.data.categories).reduce((a, b) => 
            this.data.categories[a] > this.data.categories[b] ? a : b, '--');
        document.getElementById('topCategory').textContent = topCategory;
    }

    updateGoalProgress() {
        const goal = parseFloat(document.getElementById('dailyGoal').value) || 0;
        const current = parseFloat(document.getElementById('sales').textContent.replace(/[R$\s.]/g, '').replace(',', '.')) || 0;
        
        const percentage = goal > 0 ? Math.min((current / goal) * 100, 100) : 0;
        
        document.getElementById('salesProgress').style.width = `${percentage}%`;
        document.getElementById('goalPercentage').textContent = `${Math.round(percentage)}%`;
    }





    updateTransactionsTable() {
        const tbody = document.querySelector('#transactionsTable tbody');
        tbody.innerHTML = '';

        this.data.transactions.forEach(transaction => {
            const row = tbody.insertRow();
            row.innerHTML = `
                <td>${transaction.time}</td>
                <td>${transaction.product}</td>
                <td>${transaction.value}</td>
                <td class="status-${transaction.status === 'Aprovado' ? 'success' : 'pending'}">
                    ${transaction.status}
                </td>
            `;
        });
    }
}

// Inicializar dashboard quando a página carregar
let dashboard;
document.addEventListener('DOMContentLoaded', () => {
    dashboard = new Dashboard();
});