import mongoose from 'mongoose';

const snapshotSchema = new mongoose.Schema(
  {
    stages: { type: Object, required: true },
    goldenMetrics: { type: Object, required: true },
    alarms: { type: Array, default: [] },
  },
  { timestamps: true }
);

export const Snapshot = mongoose.models.Snapshot || mongoose.model('Snapshot', snapshotSchema);
