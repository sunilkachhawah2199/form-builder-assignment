import mongoose, { Schema, Document } from 'mongoose';
import { ISubmission } from '../types/index.js';

const SubmissionSchema = new Schema<ISubmission & Document>({
    formId: {
        type: String,
        required: true,
        ref: 'Form',
        index: true
    },
    responses: {
        type: Schema.Types.Mixed,
        required: true
    },
    submittedAt: {
        type: Date,
        default: Date.now,
        index: true
    },
    ipAddress: {
        type: String
    },
    metadata: {
        type: Schema.Types.Mixed
    }
}, {
    timestamps: true
});

// Compound index for efficient queries
SubmissionSchema.index({ formId: 1, submittedAt: -1 });

export const Submission = mongoose.model<ISubmission & Document>('Submission', SubmissionSchema);