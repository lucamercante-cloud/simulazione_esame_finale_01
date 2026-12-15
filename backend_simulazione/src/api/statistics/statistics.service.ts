import { BadRequestError } from '../../errors/http-error';
import { AssignmentModel } from '../assignment/assignment.model';
import { Course } from '../course/course.entity';
import { QueryStatisticsDto } from './statistics.dto';

export type StatisticsRow = {
    mese: string;
    categoria: string;
    numeroAssegnazioni: number;
    numeroCompletamenti: number;
    percentualeCompletamento: number;
};

// "2026-05" -> primo istante del mese (UTC)
const monthStart = (m: string) => new Date(`${m}-01T00:00:00.000Z`);
const nextMonthStart = (m: string) => {
    const d = monthStart(m);
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1));
};

export class StatisticsService {
    // Il mese è quello della data di assegnazione. Le assegnazioni annullate non contano.
    async academy(filters: QueryStatisticsDto): Promise<StatisticsRow[]> {
        const from = filters.mese ?? filters.da;
        const to = filters.mese ?? filters.a;
        if (from && to && from > to) {
            throw new BadRequestError('Il periodo non è valido: "da" è successivo ad "a"');
        }

        const query: Record<string, unknown> = { status: { $ne: 'cancelled' } };
        if (filters.dipendente) {
            query.employee = filters.dipendente;
        }
        if (from || to) {
            query.assignedAt = {
                ...(from && { $gte: monthStart(from) }),
                ...(to && { $lt: nextMonthStart(to) })
            };
        }

        const assignments = await AssignmentModel.find(query).populate('course');

        const groups = new Map<string, StatisticsRow>();
        for (const a of assignments) {
            const course = a.course as unknown as Course | null;
            if (!course || (filters.categoria && course.category !== filters.categoria)) {
                continue;
            }
            const mese = a.assignedAt.toISOString().slice(0, 7);
            const key = `${mese}|${course.category}`;
            const row = groups.get(key) ?? { mese, categoria: course.category, numeroAssegnazioni: 0, numeroCompletamenti: 0, percentualeCompletamento: 0 };
            row.numeroAssegnazioni++;
            if (a.status === 'completed') {
                row.numeroCompletamenti++;
            }
            groups.set(key, row);
        }

        return [...groups.values()]
            .map(r => ({ ...r, percentualeCompletamento: Math.round((r.numeroCompletamenti / r.numeroAssegnazioni) * 10000) / 100 }))
            .sort((x, y) => x.mese.localeCompare(y.mese) || x.categoria.localeCompare(y.categoria));
    }
}

export default new StatisticsService();
