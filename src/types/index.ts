import { Request } from 'express';

export enum FieldType {
    TEXT = 'text',
    TEXTAREA = 'textarea',
    NUMBER = 'number',
    EMAIL = 'email',
    DATE = 'date',
    CHECKBOX = 'checkbox',
    RADIO = 'radio',
    SELECT = 'select',
    FILE = 'file'
}

export interface IFieldValidation {
    min?: number;
    max?: number;
    regex?: string;
    regexMessage?: string;
}

export interface INestedField {
    label: string;
    type: FieldType;
    name: string;
    required: boolean;
    options?: string[];
    validation?: IFieldValidation;
    order: number;
}

export interface IFieldOption {
    value: string;
    label: string;
    nestedFields?: INestedField[];
}

export interface IField {
    _id?: string;
    label: string;
    type: FieldType;
    name: string;
    required: boolean;
    options?: IFieldOption[];
    validation?: IFieldValidation;
    order: number;
}

export interface IForm {
    _id?: string;
    title: string;
    description?: string;
    fields: IField[];
    isActive: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface ISubmission {
    _id?: string;
    formId: string;
    responses: Record<string, any>;
    submittedAt: Date;
    ipAddress?: string;
    metadata?: Record<string, any>;
}

export interface AuthRequest extends Request {
    adminAuth?: boolean;
}