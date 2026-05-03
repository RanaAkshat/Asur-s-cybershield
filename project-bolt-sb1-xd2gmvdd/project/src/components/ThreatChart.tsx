import React from 'react';
import { Pie, Bar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);

type ThreatChartProps = {
  data: {
    threatTypeCounts?: Record<string, number>;
    ipcSectionCounts?: Record<string, number>;
    trendData?: { date: string; count: number }[];
  };
  type: 'pie' | 'bar' | 'line';
  title: string;
};

export const ThreatChart: React.FC<ThreatChartProps> = ({ data, type, title }) => {
  const getChartData = () => {
    switch (type) {
      case 'pie':
        if (!data?.threatTypeCounts) return null;
        return {
          labels: Object.keys(data.threatTypeCounts),
          datasets: [
            {
              label: 'Threat Types',
              data: Object.values(data.threatTypeCounts),
              backgroundColor: ['#6366F1', '#F59E0B', '#EF4444', '#10B981', '#8B5CF6'],
            },
          ],
        };

      case 'bar':
        if (!data?.ipcSectionCounts) return null;
        return {
          labels: Object.keys(data.ipcSectionCounts),
          datasets: [
            {
              label: 'IPC Cases',
              data: Object.values(data.ipcSectionCounts),
              backgroundColor: '#3B82F6',
            },
          ],
        };

      case 'line':
        if (!data?.trendData || !Array.isArray(data.trendData)) return null;
        return {
          labels: data.trendData.map(entry => entry.date),
          datasets: [
            {
              label: 'Threats per Day',
              data: data.trendData.map(entry => entry.count),
              borderColor: '#10B981',
              fill: false,
            },
          ],
        };

      default:
        return null;
    }
  };

  const chartData = getChartData();

  if (!chartData) {
    return (
      <div className="bg-slate-800 text-slate-400 p-6 rounded-lg text-center">
        <p>No data available for {title}</p>
      </div>
    );
  }

  const renderChart = () => {
    switch (type) {
      case 'pie':
        return <Pie data={chartData} />;
      case 'bar':
        return <Bar data={chartData} />;
      case 'line':
        return <Line data={chartData} />;
      default:
        return null;
    }
  };

  return (
    <div className="bg-slate-800 p-4 rounded-lg shadow-md">
      <h3 className="text-white font-semibold mb-2">{title}</h3>
      {renderChart()}
    </div>
  );
};
