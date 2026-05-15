import mongoose from 'mongoose';

const alarmSchema = new mongoose.Schema(
  {
    alarmId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    severity: { type: String, enum: ['CRITICAL', 'WARNING', 'INFO'], required: true },
    stage: String,
    actionText: String,
    actionIcon: String,
    resolvedAt: Date,
  },
  { timestamps: true }
);

export const Alarm = mongoose.models.Alarm || mongoose.model('Alarm', alarmSchema);
