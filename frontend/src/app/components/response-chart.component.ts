import { AfterViewInit, Component, ElementRef, Input, OnChanges, OnDestroy, ViewChild } from '@angular/core';
import { Chart, registerables } from 'chart.js';
import { Check } from '../services/models';

Chart.register(...registerables);

@Component({
  selector: 'app-response-chart',
  template: `<canvas #canvas></canvas>`,
  styles: [`:host { display: block; height: 120px; position: relative; }`],
})
export class ResponseChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() checks: Check[] = [];
  @ViewChild('canvas') canvas?: ElementRef<HTMLCanvasElement>;

  private chart?: Chart;
  private ready = false;

  ngAfterViewInit() {
    this.ready = true;
    this.draw();
  }

  ngOnChanges() {
    if (this.ready) this.draw();
  }

  ngOnDestroy() {
    this.chart?.destroy();
  }

  private draw() {
    if (!this.canvas) return;
    const labels = this.checks.map(c =>
      new Date(c.checked_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    // a failed check has no response time, so leave a gap in the line
    const values = this.checks.map(c => (c.is_up ? c.response_ms : null));

    if (this.chart) {
      this.chart.data.labels = labels;
      this.chart.data.datasets[0].data = values;
      this.chart.update('none');
      return;
    }

    this.chart = new Chart(this.canvas.nativeElement, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Response time (ms)',
          data: values,
          borderColor: '#1f3a5f',
          backgroundColor: 'rgba(31, 58, 95, 0.1)',
          fill: true,
          tension: 0.3,
          pointRadius: 2,
          spanGaps: false,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { maxTicksLimit: 5 }, grid: { display: false } },
          y: { beginAtZero: true, title: { display: true, text: 'ms' } },
        },
      },
    });
  }
}