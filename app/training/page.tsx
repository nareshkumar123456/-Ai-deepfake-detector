'use client';

import { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface TrainingData {
  epoch: number;
  accuracy: number;
  loss: number;
  valAccuracy: number;
  valLoss: number;
}

export default function ModelTraining() {
  const [isTraining, setIsTraining] = useState(false);
  const [trainingData, setTrainingData] = useState<TrainingData[]>([]);
  const [currentEpoch, setCurrentEpoch] = useState(0);
  const [totalEpochs] = useState(100);

  // Simulate training
  useEffect(() => {
    if (!isTraining) return;

    const interval = setInterval(() => {
      setCurrentEpoch((prev) => {
        if (prev >= totalEpochs) {
          setIsTraining(false);
          return prev;
        }

        const newEpoch = prev + 1;
        const baseAccuracy = 0.65 + (newEpoch / totalEpochs) * 0.29;
        const loss = 1 - baseAccuracy * 0.8;

        setTrainingData((prev) => [
          ...prev,
          {
            epoch: newEpoch,
            accuracy: baseAccuracy + Math.random() * 0.02,
            loss: loss + Math.random() * 0.05,
            valAccuracy: baseAccuracy - 0.02 + Math.random() * 0.02,
            valLoss: loss + 0.05 + Math.random() * 0.05,
          },
        ]);

        return newEpoch;
      });
    }, 300);

    return () => clearInterval(interval);
  }, [isTraining, totalEpochs]);

  const handleReset = () => {
    setIsTraining(false);
    setCurrentEpoch(0);
    setTrainingData([]);
  };

  const lastData = trainingData[trainingData.length - 1];
  const progress = (currentEpoch / totalEpochs) * 100;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-12">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 gradient-text">Model Training Monitor</h1>
        <p className="text-xl text-white/60">
          Visualize AI model training progress, accuracy, and performance metrics
        </p>
      </div>

      {/* Controls & Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Training Controls */}
        <div className="card lg:col-span-2">
          <h3 className="text-xl font-bold text-white mb-6">Training Controls</h3>

          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <p className="text-white font-semibold">Overall Progress</p>
              <p className="text-primary font-bold">{progress.toFixed(1)}%</p>
            </div>
            <div className="w-full bg-dark-secondary rounded-full h-3 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Epoch Info */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
              <p className="text-white/60 text-sm mb-2">Current Epoch</p>
              <p className="text-3xl font-bold gradient-text">{currentEpoch}</p>
            </div>
            <div className="p-4 bg-secondary/10 rounded-lg border border-secondary/20">
              <p className="text-white/60 text-sm mb-2">Total Epochs</p>
              <p className="text-3xl font-bold text-secondary">{totalEpochs}</p>
            </div>
            <div className="p-4 bg-white/5 rounded-lg border border-white/10">
              <p className="text-white/60 text-sm mb-2">Eta</p>
              <p className="text-3xl font-bold text-white">{((totalEpochs - currentEpoch) * 0.3).toFixed(0)}s</p>
            </div>
          </div>

          {/* Control Buttons */}
          <div className="flex gap-4">
            <button
              onClick={() => setIsTraining(!isTraining)}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              {isTraining ? (
                <>
                  <Pause size={20} /> Pause
                </>
              ) : (
                <>
                  <Play size={20} /> {currentEpoch === 0 ? 'Start Training' : 'Resume'}
                </>
              )}
            </button>
            {currentEpoch > 0 && (
              <button onClick={handleReset} className="btn-outline flex items-center gap-2">
                <RotateCcw size={20} /> Reset
              </button>
            )}
          </div>
        </div>

        {/* Current Metrics */}
        <div className="card">
          <h3 className="text-xl font-bold text-white mb-6">Current Metrics</h3>

          {lastData ? (
            <div className="space-y-4">
              <div>
                <p className="text-white/60 text-sm mb-1">Training Accuracy</p>
                <p className="text-2xl font-bold gradient-text">
                  {(lastData.accuracy * 100).toFixed(2)}%
                </p>
              </div>
              <div>
                <p className="text-white/60 text-sm mb-1">Validation Accuracy</p>
                <p className="text-2xl font-bold text-secondary">
                  {(lastData.valAccuracy * 100).toFixed(2)}%
                </p>
              </div>
              <div>
                <p className="text-white/60 text-sm mb-1">Training Loss</p>
                <p className="text-2xl font-bold text-white">{lastData.loss.toFixed(4)}</p>
              </div>
              <div>
                <p className="text-white/60 text-sm mb-1">Validation Loss</p>
                <p className="text-2xl font-bold text-white">{lastData.valLoss.toFixed(4)}</p>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-48 text-white/60">
              Start training to see metrics
            </div>
          )}
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Accuracy Chart */}
        <div className="card">
          <h3 className="text-lg font-bold text-white mb-4">Accuracy Progress</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trainingData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="epoch" stroke="rgba(255,255,255,0.5)" />
              <YAxis stroke="rgba(255,255,255,0.5)" domain={[0, 1]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '1px solid rgba(99, 102, 241, 0.3)',
                }}
                labelStyle={{ color: '#fff' }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="accuracy"
                stroke="#6366f1"
                name="Training Accuracy"
                dot={false}
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="valAccuracy"
                stroke="#ec4899"
                name="Validation Accuracy"
                dot={false}
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Loss Chart */}
        <div className="card">
          <h3 className="text-lg font-bold text-white mb-4">Loss Progress</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trainingData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="epoch" stroke="rgba(255,255,255,0.5)" />
              <YAxis stroke="rgba(255,255,255,0.5)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '1px solid rgba(99, 102, 241, 0.3)',
                }}
                labelStyle={{ color: '#fff' }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="loss"
                stroke="#6366f1"
                name="Training Loss"
                dot={false}
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="valLoss"
                stroke="#ec4899"
                name="Validation Loss"
                dot={false}
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Model Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="card">
          <h4 className="font-bold text-white mb-3">Model Architecture</h4>
          <ul className="space-y-2 text-sm text-white/60">
            <li>• ResNet-50 Backbone</li>
            <li>• Custom Detection Head</li>
            <li>• 50M Parameters</li>
            <li>• Mixed Precision Training</li>
          </ul>
        </div>

        <div className="card">
          <h4 className="font-bold text-white mb-3">Training Dataset</h4>
          <ul className="space-y-2 text-sm text-white/60">
            <li>• 150K Real Videos</li>
            <li>• 100K Deepfake Samples</li>
            <li>• Multiple Sources</li>
            <li>• Balanced Distribution</li>
          </ul>
        </div>

        <div className="card">
          <h4 className="font-bold text-white mb-3">Hyperparameters</h4>
          <ul className="space-y-2 text-sm text-white/60">
            <li>• LR: 0.001</li>
            <li>• Batch: 32</li>
            <li>• Optimizer: Adam</li>
            <li>• Loss: Binary Crossentropy</li>
          </ul>
        </div>
      </div>

      {/* Training Logs */}
      <div className="card mt-8">
        <h3 className="text-lg font-bold text-white mb-4">Training Log</h3>
        <div className="bg-dark-secondary p-4 rounded h-48 overflow-y-auto font-mono text-sm text-green-400 space-y-1">
          {trainingData.length === 0 ? (
            <p className="text-white/50">Logs will appear here during training...</p>
          ) : (
            trainingData.slice(-10).map((data, idx) => (
              <div key={idx}>
                Epoch {data.epoch}/{totalEpochs} - accuracy: {(data.accuracy * 100).toFixed(2)}% - loss:
                {data.loss.toFixed(4)} - val_accuracy: {(data.valAccuracy * 100).toFixed(2)}% - val_loss:
                {data.valLoss.toFixed(4)}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
