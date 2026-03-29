import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App implements OnInit {
  drivers: any[] = [];
  selectedDriverId: any = 1;
  events: any[] = [];
  report: any[] = [];
  chart: any;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.http.get<any[]>('http://localhost:5075/api/drivers').subscribe(data => {
      this.drivers = data;
      this.loadDriverData();
    });
  }

  loadDriverData() {
    this.http.get<any[]>(`http://localhost:5075/api/drivers/${this.selectedDriverId}/events`)
      .subscribe(data => {
        this.events = data;
      });

    this.http.get<any[]>(`http://localhost:5075/api/drivers/${this.selectedDriverId}/report`)
      .subscribe(data => {
        this.report = data;
        this.renderChart();
      });
  }

  renderChart() {
    if (this.chart) this.chart.destroy();

    this.chart = new Chart('myChart', {
      type: 'bar',
      data: {
        labels: this.report.map(r => r.eventType),
        datasets: [{
          label: 'Event Count',
          data: this.report.map(r => r.count),
          backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56']
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: 'top' }
        }
      }
    });
  }

  onDriverChange() {
    this.loadDriverData();
  }

  downloadCSV() {
    const csv = ['Date,Event Type,Severity',
      ...this.events.map(e => `${new Date(e.timestamp).toLocaleDateString()},${e.eventType},${e.severity}`)
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'safety-report.csv';
    a.click();
  }
}