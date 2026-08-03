// EIMS Pro - Chart Rendering Engine using Chart.js
const charts = {
  activeCharts: {},

  // Render Dashboard Bar Chart (Warehouse Capacity vs Occupancy)
  renderDashboardChart(warehouseStats) {
    const canvas = document.getElementById('dashboardTrendChart');
    if (!canvas) return;

    // Destroy existing chart to prevent canvas redraw glitches
    if (this.activeCharts['dashboard']) {
      this.activeCharts['dashboard'].destroy();
    }

    const labels = warehouseStats.map(w => w.name.split(' WH-')[0]); // Shorten name
    const occupancyData = warehouseStats.map(w => w.occupancy);
    const capacityData = warehouseStats.map(w => w.capacity);

    const ctx = canvas.getContext('2d');
    
    this.activeCharts['dashboard'] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Current Occupancy',
            data: occupancyData,
            backgroundColor: '#2563eb', // Professional blue
            borderRadius: 6,
            borderWidth: 0,
            barThickness: 32
          },
          {
            label: 'Max Storage Capacity',
            data: capacityData,
            backgroundColor: '#e6e8ea', // Light grey container
            borderRadius: 6,
            borderWidth: 0,
            barThickness: 32
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            stacked: true,
            grid: { display: false },
            ticks: { font: { family: 'Inter', size: 11 } }
          },
          y: {
            stacked: false,
            grid: { color: 'rgba(115, 118, 134, 0.1)' },
            ticks: { font: { family: 'Inter', size: 10 } }
          }
        },
        plugins: {
          legend: {
            position: 'top',
            labels: { font: { family: 'Inter', size: 11 } }
          },
          tooltip: {
            titleFont: { family: 'Inter', size: 12 },
            bodyFont: { family: 'Inter', size: 11 }
          }
        }
      }
    });
  },

  // Render Analytics charts
  async renderAnalyticsCharts() {
    this.renderProfitAnalysisChart();
    this.renderCategoryRevenueChart();
  },

  async renderProfitAnalysisChart() {
    const canvas = document.getElementById('profitAnalysisChart');
    if (!canvas) return;

    if (this.activeCharts['profit']) {
      this.activeCharts['profit'].destroy();
    }

    // Mock analytical numbers matching professional trends
    const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
    const revenue = [85000, 92000, 115000, 110000, 130000, 145000, 140000, 155000];
    const cost = [60000, 68000, 78000, 75000, 88000, 98000, 95000, 102000];

    const ctx = canvas.getContext('2d');
    
    // Create soft gradients
    const gradRev = ctx.createLinearGradient(0, 0, 0, 250);
    gradRev.addColorStop(0, 'rgba(37, 99, 235, 0.25)');
    gradRev.addColorStop(1, 'rgba(37, 99, 235, 0)');

    const gradCost = ctx.createLinearGradient(0, 0, 0, 250);
    gradCost.addColorStop(0, 'rgba(80, 95, 118, 0.15)');
    gradCost.addColorStop(1, 'rgba(80, 95, 118, 0)');

    this.activeCharts['profit'] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Sales Revenue',
            data: revenue,
            borderColor: '#2563eb',
            backgroundColor: gradRev,
            fill: true,
            tension: 0.35,
            borderWidth: 2,
            pointRadius: 3
          },
          {
            label: 'Procurement Cost',
            data: cost,
            borderColor: '#505f76',
            backgroundColor: gradCost,
            fill: true,
            tension: 0.35,
            borderWidth: 2,
            pointRadius: 3
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { family: 'Inter', size: 11 } }
          },
          y: {
            grid: { color: 'rgba(115, 118, 134, 0.1)' },
            ticks: { 
              font: { family: 'Inter', size: 10 },
              callback: (value) => `$${value / 1000}k`
            }
          }
        },
        plugins: {
          legend: {
            position: 'top',
            labels: { font: { family: 'Inter', size: 11 } }
          },
          tooltip: {
            titleFont: { family: 'Inter', size: 12 },
            bodyFont: { family: 'Inter', size: 11 }
          }
        }
      }
    });
  },

  async renderCategoryRevenueChart() {
    const canvas = document.getElementById('categoryRevenueChart');
    if (!canvas) return;

    if (this.activeCharts['category']) {
      this.activeCharts['category'].destroy();
    }

    const ctx = canvas.getContext('2d');

    // Fetch products to count category distribution
    let labels = ['Electronics', 'Apparel', 'Home & Kitchen', 'Automotives', 'Health'];
    let values = [45, 25, 15, 10, 5];

    try {
      const res = await fetch('/api/products', { headers: { 'Authorization': `Bearer ${app.authToken}` } });
      const products = await res.json();
      
      const counts = {};
      products.forEach(p => {
        counts[p.category] = (counts[p.category] || 0) + (p.stock * p.unit_price);
      });

      const categories = Object.keys(counts);
      if (categories.length > 0) {
        labels = categories;
        values = categories.map(cat => counts[cat]);
      }
    } catch (e) {
      console.error("Failed to gather categories data for chart, using defaults:", e);
    }

    this.activeCharts['category'] = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data: values,
          backgroundColor: [
            '#2563eb', // Professional blue
            '#d0e1fb', // Secondary blue
            '#bc4800', // Amber
            '#ffdbcd', // Coral peach
            '#737686'  // Slate grey
          ],
          borderWidth: 2,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { 
              font: { family: 'Inter', size: 11 },
              boxWidth: 12,
              padding: 10
            }
          },
          tooltip: {
            titleFont: { family: 'Inter', size: 12 },
            bodyFont: { family: 'Inter', size: 11 },
            callbacks: {
              label: (item) => {
                const val = item.raw;
                if (val > 100) return ` $${(val / 1000).toFixed(1)}k value`;
                return ` ${val}% share`;
              }
            }
          }
        },
        cutout: '60%'
      }
    });
  }
};

window.charts = charts;
