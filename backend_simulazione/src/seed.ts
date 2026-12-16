import 'reflect-metadata';
import * as bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { AssignmentModel } from './api/assignment/assignment.model';
import { AssignmentStatus } from './api/assignment/assignment.entity';
import { CourseModel } from './api/course/course.model';
import { UserModel } from './api/user/user.model';
import { env } from './config/env';

// Credenziali di test (la stessa password per tutti)
export const SEED_PASSWORD = 'Password123';

export const SEED_USERS = [
    { firstName: 'Marta', lastName: 'Rossi', email: 'marta.rossi@academy.it', role: 'referente' },
    { firstName: 'Luca', lastName: 'Bianchi', email: 'luca.bianchi@azienda.it', role: 'dipendente' },
    { firstName: 'Giulia', lastName: 'Verdi', email: 'giulia.verdi@azienda.it', role: 'dipendente' },
    { firstName: 'Paolo', lastName: 'Neri', email: 'paolo.neri@azienda.it', role: 'dipendente' },
    { firstName: 'Sara', lastName: 'Gallo', email: 'sara.gallo@azienda.it', role: 'dipendente' },
    { firstName: 'Andrea', lastName: 'Conti', email: 'andrea.conti@azienda.it', role: 'dipendente' }
] as const;

export const SEED_COURSES = [
    { title: 'Antincendio base', description: 'Prevenzione incendi e uso degli estintori', category: 'Sicurezza', durationHours: 4, mandatory: true },
    { title: 'Primo soccorso', description: 'Interventi di primo soccorso in azienda', category: 'Sicurezza', durationHours: 8, mandatory: true },
    { title: 'Sicurezza sul lavoro', description: 'Formazione generale D.Lgs. 81/08', category: 'Sicurezza', durationHours: 12, mandatory: true },
    { title: 'Excel avanzato', description: 'Formule, tabelle pivot e grafici', category: 'IT', durationHours: 8, mandatory: false },
    { title: 'Cybersecurity awareness', description: 'Phishing, password e buone pratiche', category: 'IT', durationHours: 3, mandatory: true },
    { title: 'Python base', description: 'Introduzione alla programmazione', category: 'IT', durationHours: 20, mandatory: false },
    { title: 'Comunicazione efficace', description: 'Comunicare in team e con i clienti', category: 'Soft skills', durationHours: 6, mandatory: false },
    { title: 'Gestione del tempo', description: 'Priorità e organizzazione del lavoro', category: 'Soft skills', durationHours: 4, mandatory: false },
    { title: 'GDPR e privacy', description: 'Trattamento dei dati personali', category: 'Compliance', durationHours: 3, mandatory: true },
    { title: 'Excel 2010 (obsoleto)', description: 'Corso non più erogato', category: 'IT', durationHours: 6, mandatory: false, active: false }
];

// [indice corso, indice dipendente (0 = Luca ... 4 = Andrea), assegnato il, scadenza, stato, completato il]
// "Scaduto" non si salva: è un'assegnazione 'assigned' con la scadenza già passata (virtual "expired")
type Row = [number, number, string, string, AssignmentStatus, string?];
export const SEED_ASSIGNMENTS: Row[] = [
    // agosto
    [0, 0, '2026-08-03', '2026-08-31', 'completed', '2026-08-20'],
    [0, 1, '2026-08-03', '2026-08-31', 'completed', '2026-08-28'],
    [0, 2, '2026-08-10', '2026-08-31', 'assigned'],    // scadenza passata: risulta scaduto
    [8, 0, '2026-08-17', '2026-09-15', 'completed', '2026-09-01'],
    // settembre
    [1, 0, '2026-09-07', '2026-10-07', 'completed', '2026-10-10'],     // completato in ritardo
    [1, 3, '2026-09-07', '2026-10-07', 'assigned'],    // scadenza passata: risulta scaduto
    [4, 1, '2026-09-14', '2026-10-14', 'completed', '2026-09-30'],
    [4, 2, '2026-09-14', '2026-10-14', 'cancelled'],
    [3, 4, '2026-09-21', '2026-11-30', 'completed', '2026-11-12'],
    // ottobre
    [2, 1, '2026-10-05', '2026-11-05', 'completed', '2026-10-28'],
    [2, 2, '2026-10-05', '2026-11-05', 'assigned'],    // scadenza passata: risulta scaduto
    [6, 3, '2026-10-12', '2026-11-12', 'completed', '2026-11-05'],
    [6, 4, '2026-10-12', '2026-11-12', 'cancelled'],
    [7, 0, '2026-10-19', '2026-11-19', 'completed', '2026-11-10'],
    // novembre
    [4, 0, '2026-11-02', '2026-11-30', 'completed', '2026-11-20'],
    [4, 3, '2026-11-02', '2026-11-30', 'assigned'],    // scadenza passata: risulta scaduto
    [5, 1, '2026-11-09', '2027-01-31', 'assigned'],
    [8, 1, '2026-11-16', '2026-12-10', 'assigned'],    // scadenza passata: risulta scaduto
    [8, 2, '2026-11-16', '2026-12-31', 'completed', '2026-12-02'],
    // dicembre
    [3, 0, '2026-12-01', '2027-01-15', 'assigned'],
    [3, 2, '2026-12-01', '2027-01-15', 'assigned'],
    [0, 3, '2026-12-07', '2027-01-20', 'assigned'],
    [0, 4, '2026-12-07', '2027-01-20', 'assigned'],
    [7, 2, '2026-12-10', '2027-02-10', 'assigned'],
    [6, 0, '2026-12-14', '2027-02-28', 'assigned']
];

// date a mezzogiorno UTC: evitano problemi di fuso orario nel calcolo del mese
const at = (d: string) => new Date(`${d}T12:00:00.000Z`);

export async function seed() {
    await Promise.all([UserModel.deleteMany({}), CourseModel.deleteMany({}), AssignmentModel.deleteMany({})]);

    const password = await bcrypt.hash(SEED_PASSWORD, 10);
    const users = await UserModel.create(SEED_USERS.map(u => ({ ...u, password })));
    const employees = users.filter(u => u.role === 'dipendente');
    const courses = await CourseModel.create(SEED_COURSES);

    for (const [c, e, assignedAt, dueDate, status, completedAt] of SEED_ASSIGNMENTS) {
        await AssignmentModel.create({
            course: courses[c].id, employee: employees[e].id,
            assignedAt: at(assignedAt), dueDate: at(dueDate), status,
            ...(completedAt && { completedAt: at(completedAt) })
        });
        // come in AssignmentService.add: il dipendente risulta "già assegnato" al corso
        await CourseModel.updateOne({ _id: courses[c].id }, { $addToSet: { assignedEmployees: employees[e].id } });
    }
    return { users: users.length, courses: courses.length, assignments: SEED_ASSIGNMENTS.length };
}

if (require.main === module) {
    mongoose.connect(env.mongoUrl)
        .then(seed)
        .then(r => console.log(`Seed completato su ${env.mongoUrl.replace(/\/\/[^@]*@/, "//***@")}`, r))
        .catch(err => { console.error(err); process.exitCode = 1; })
        .finally(() => mongoose.disconnect());
}
