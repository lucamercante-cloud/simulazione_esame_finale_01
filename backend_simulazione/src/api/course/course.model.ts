import { model, Schema } from 'mongoose';
import { cleanOutput } from '../../utils/mongoose-transform';
import { Course } from './course.entity';

const courseSchema = new Schema<Course>({
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    category: { type: String, required: true, trim: true },
    durationHours: {
        type: Number,
        required: true,
        validate: { validator: (v: number) => v > 0, message: 'la durata deve essere maggiore di zero' }
    },
    mandatory: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
    assignedEmployees: [{ type: Schema.Types.ObjectId, ref: 'User' }]
});

courseSchema.virtual('assignmentsCount').get(function () {
    return this.assignedEmployees?.length ?? 0;
});

courseSchema.index({ category: 1 }); // i filtri per categoria sono frequenti

cleanOutput(courseSchema, ['assignedEmployees']);

export const CourseModel = model<Course>('Course', courseSchema);
