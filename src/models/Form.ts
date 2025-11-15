import mongoose, { Schema, Document } from 'mongoose';
import { IForm, IField, IFieldOption, INestedField, FieldType } from '../types/index.ts';

const NestedFieldSchema = new Schema<INestedField>({
    label: { type: String, required: true },
    type: {
        type: String,
        enum: Object.values(FieldType),
        required: true
    },
    name: { type: String, required: true },
    required: { type: Boolean, default: false },
    options: [{ type: String }],
    validation: {
        min: Number,
        max: Number,
        regex: String,
        regexMessage: String
    },
    order: { type: Number, required: true }
}, { _id: false });

const FieldOptionSchema = new Schema<IFieldOption>({
    value: { type: String, required: true },
    label: { type: String, required: true },
    nestedFields: [NestedFieldSchema]
}, { _id: false });

const FieldSchema = new Schema<IField>({
    label: { type: String, required: true },
    type: {
        type: String,
        enum: Object.values(FieldType),
        required: true
    },
    name: { type: String, required: true },
    required: { type: Boolean, default: false },
    options: [FieldOptionSchema],
    validation: {
        min: Number,
        max: Number,
        regex: String,
        regexMessage: String
    },
    order: { type: Number, required: true }
}, { _id: true });

const FormSchema = new Schema<IForm & Document>({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    fields: [FieldSchema],
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Index for faster queries
FormSchema.index({ isActive: 1, createdAt: -1 });

// Validate unique field names within a form
FormSchema.pre('save', function (next) {
    const fieldNames = this.fields.map(f => f.name);
    const uniqueNames = new Set(fieldNames);

    if (fieldNames.length !== uniqueNames.size) {
        return next(new Error('Field names must be unique within a form'));
    }

    next();
});

export const Form = mongoose.model<IForm & Document>('Form', FormSchema);