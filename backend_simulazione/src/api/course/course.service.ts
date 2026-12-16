import { QueryFilter } from 'mongoose';
import { BadRequestError } from '../../errors/http-error';
import { AssignmentModel } from '../assignment/assignment.model';
import { User } from '../user/user.entity';
import { UserModel } from '../user/user.model';
import { CreateCourseDto, QueryCourseDto, UpdateCourseDto } from './course.dto';
import { Course } from './course.entity';
import { CourseModel } from './course.model';

export class CourseService {
    async find(filters: QueryCourseDto): Promise<Course[]> {
        const conditions: QueryFilter<Course>[] = [];
        if (filters.categoria) {
            conditions.push({ category: filters.categoria })
        }
        if (filters.attivo !== undefined) {
            conditions.push({ active: filters.attivo })
        }
        return CourseModel.find(conditions.length ? { $and: conditions } : {});
    }

    async getById(id: string): Promise<Course | null> {
        return CourseModel.findById(id);
    }

    async add(data: CreateCourseDto): Promise<Course> {
        return CourseModel.create(data);
    }

    async update(id: string, data: UpdateCourseDto): Promise<Course | null> {
        return CourseModel.findByIdAndUpdate(id, data, { returnDocument: 'after', runValidators: true });
    }

    async deactivate(id: string): Promise<Course | null> {
        return CourseModel.findByIdAndUpdate(id, { active: false }, { returnDocument: 'after' });
    }

    // dipendenti a cui il corso NON è ancora stato assegnato (null = corso inesistente)
    async findAssignableEmployees(id: string): Promise<User[] | null> {
        const course = await CourseModel.findById(id);
        if (!course) {
            return null;
        }
        const already = new Set(course.assignedEmployees.map(String));
        const employees = await UserModel.find({ role: 'dipendente' }).sort({ lastName: 1, firstName: 1 });
        return employees.filter(employee => !already.has(employee.id));
    }

    // false = corso inesistente
    async remove(id: string): Promise<boolean> {
        if (await AssignmentModel.exists({ course: id })) {
            throw new BadRequestError('Il corso ha assegnazioni collegate e non può essere eliminato');
        }
        const result = await CourseModel.deleteOne({ _id: id });
        return result.deletedCount > 0;
    }
}

export default new CourseService();
