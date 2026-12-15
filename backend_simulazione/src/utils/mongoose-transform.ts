import { Schema } from 'mongoose';

// Da chiamare su ogni schema: espone "id" e i virtual, nasconde _id, __v e i campi indicati.
export function cleanOutput(schema: Schema<any, any, any, any, any, any, any>, hidden: string[] = []) {
    const options = {
        virtuals: true,
        transform: (_: unknown, ret: any) => {
            delete ret._id;
            delete ret.__v;
            hidden.forEach(field => delete ret[field]);
            return ret;
        }
    };
    schema.set('toJSON', options);
    schema.set('toObject', options);
}
