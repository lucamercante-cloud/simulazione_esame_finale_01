import { BadRequestError, NotFoundError } from '../../errors/http-error';
import { endOfDay } from '../../utils/dates';
import { CourseModel } from '../course/course.model';
import { User } from '../user/user.entity';
import { UserModel } from '../user/user.model';
import { CreateAssignmentDto, QueryAssignmentDto, UpdateAssignmentDto } from './assignment.dto';
import { Assignment, AssignmentFilterState } from './assignment.entity';
import { AssignmentModel } from './assignment.model';

const POPULATE = ['course', 'employee'];

export class AssignmentService {
    // "Scaduto" non è salvato nel database (è il virtual "expired" del model): per filtrarlo
    // si traduce in "assegnato con scadenza passata". "assigned" nel filtro = in corso e non scaduto.
    private statusCondition(stato: AssignmentFilterState, now = new Date()): Record<string, any> {
        if (stato === 'expired') return { status: 'assigned', dueDate: { $lt: now } };
        if (stato === 'assigned') return { status: 'assigned', dueDate: { $gte: now } };
        return { status: stato };
    }

    // il dipendente lavora solo sulle proprie assegnazioni, il referente su tutte
    private scope(user: User): Record<string, any> {
        return user.role === 'dipendente' ? { employee: user.id } : {};
    }

    async find(filters: QueryAssignmentDto, user: User): Promise<Assignment[]> {
        const query: Record<string, any> = this.scope(user);
        const and: Record<string, any>[] = [];

        if (filters.stato) {
            and.push(this.statusCondition(filters.stato));
        }
        if (filters.corso) {
            query.course = filters.corso;
        }
        if (filters.categoria) {
            // la categoria è del corso: prima cerco i corsi di quella categoria
            const courses = await CourseModel.find({ category: filters.categoria }, '_id');
            const ids = courses.map(c => c.id).filter(id => !filters.corso || id === filters.corso);
            query.course = { $in: ids };
        }
        if (user.role === 'referente' && filters.dipendente) {
            query.employee = filters.dipendente;
        }
        if (filters.scadenzaDa || filters.scadenzaA) {
            and.push({
                dueDate: {
                    ...(filters.scadenzaDa && { $gte: new Date(filters.scadenzaDa) }),
                    ...(filters.scadenzaA && { $lte: endOfDay(filters.scadenzaA) })
                }
            });
        }
        if (and.length) {
            query.$and = and;
        }

        return AssignmentModel.find(query).populate(POPULATE).sort({ dueDate: 1 });
    }

    async getById(id: string, user: User): Promise<Assignment> {
        // l'assegnazione di un altro dipendente è "non trovata", non "vietata"
        const assignment = await AssignmentModel.findOne({ _id: id, ...this.scope(user) }).populate(POPULATE);
        if (!assignment) {
            throw new NotFoundError();
        }
        return assignment;
    }

    async add(data: CreateAssignmentDto): Promise<Assignment> {
        const course = await CourseModel.findById(data.course);
        if (!course) {
            throw new NotFoundError('Corso non trovato');
        }
        if (!course.active) {
            throw new BadRequestError('Il corso non è attivo e non può essere assegnato');
        }

        const employee = await UserModel.findById(data.employee);
        if (!employee || employee.role !== 'dipendente') {
            throw new NotFoundError('Dipendente non trovato');
        }

        const dueDate = endOfDay(data.dueDate);
        if (dueDate < new Date()) {
            throw new BadRequestError('La data di scadenza non può essere nel passato');
        }

        // Controllo e inserimento in UN'unica operazione: se l'id è già nell'elenco non modifica nulla
        const reserved = await CourseModel.updateOne(
            { _id: course.id, assignedEmployees: { $ne: employee.id } },
            { $addToSet: { assignedEmployees: employee.id } } as any
        );
        if (reserved.modifiedCount === 0) {
            throw new BadRequestError('Il dipendente ha già ricevuto questo corso');
        }

        try {
            const assignment = await AssignmentModel.create({ course: course.id, employee: employee.id, dueDate });
            return await assignment.populate(POPULATE);
        } catch (err) {
            // se la creazione fallisce, libero il posto prenotato sopra
            await CourseModel.updateOne({ _id: course.id }, { $pull: { assignedEmployees: employee.id } } as any);
            throw err;
        }
    }

    async update(id: string, data: UpdateAssignmentDto, user: User): Promise<Assignment> {
        const assignment = await this.getById(id, user);
        if (assignment.status !== 'assigned') {
            throw new BadRequestError('Un\'assegnazione completata o annullata non può essere modificata');
        }

        const dueDate = endOfDay(data.dueDate);
        const doc = await AssignmentModel.findById(id);
        doc!.dueDate = dueDate; // se la nuova scadenza è nel futuro, "expired" torna da solo false
        await doc!.save(); // il model controlla che la scadenza non preceda l'assegnazione

        return this.getById(id, user);
    }

    async cancel(id: string, user: User): Promise<Assignment> {
        const assignment = await this.getById(id, user);
        if (assignment.status === 'completed') {
            throw new BadRequestError('Un\'assegnazione completata non può essere annullata');
        }
        if (assignment.status === 'cancelled') {
            throw new BadRequestError('L\'assegnazione è già annullata');
        }

        const doc = await AssignmentModel.findById(id);
        doc!.status = 'cancelled';
        await doc!.save();
        return this.getById(id, user);
    }

    async complete(id: string, user: User): Promise<Assignment> {
        const assignment = await this.getById(id, user); // 404 se non è la sua
        const messages = {
            completed: 'Il corso è già stato completato',
            cancelled: 'L\'assegnazione è stata annullata'
        } as const;
        if (assignment.status === 'completed' || assignment.status === 'cancelled') {
            throw new BadRequestError(messages[assignment.status]);
        }

        const doc = await AssignmentModel.findById(id);
        doc!.status = 'completed';
        doc!.completedAt = new Date();
        await doc!.save();
        return this.getById(id, user);
    }

    async remove(id: string): Promise<void> {
        const removed = await AssignmentModel.findOneAndDelete({ _id: id });
        if (!removed) {
            throw new NotFoundError();
        }
        // il dipendente torna assegnabile a quel corso
        await CourseModel.updateOne({ _id: removed.course }, { $pull: { assignedEmployees: removed.employee } } as any);
    }
}

export default new AssignmentService();
