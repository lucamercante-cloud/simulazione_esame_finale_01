import { model, Schema } from 'mongoose';
import { cleanOutput } from '../../utils/mongoose-transform';
import { ASSIGNMENT_STATUSES, Assignment } from './assignment.entity';

const assignmentSchema = new Schema<Assignment>({
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    employee: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    assignedAt: { type: Date, default: Date.now },
    dueDate: {
        type: Date,
        required: true,
        validate: {
            validator(this: any, value: Date) { return !this.assignedAt || value >= this.assignedAt; },
            message: 'la data di scadenza non può essere precedente alla data di assegnazione'
        }
    },
    status: { type: String, enum: ASSIGNMENT_STATUSES, default: 'assigned' },
    completedAt: {
        type: Date,
        validate: {
            validator(this: any, value: Date) { return !value || !this.assignedAt || value >= this.assignedAt; },
            message: 'la data di completamento non può essere precedente alla data di assegnazione'
        }
    }
});

// "Scaduto" non si salva: si calcola ogni volta confrontando la scadenza con adesso
assignmentSchema.virtual('expired').get(function () {
    return this.status === 'assigned' && this.dueDate < new Date();
});

assignmentSchema.index({ employee: 1, status: 1 });
assignmentSchema.index({ course: 1 });

cleanOutput(assignmentSchema);

export const AssignmentModel = model<Assignment>('Assignment', assignmentSchema);
