import { User as AppUser } from '../../api/user/user.entity';
import './local/local-strategy';
import './jwt/jwt-strategy';

// così req.user ha il tipo del nostro utente
declare global {
    namespace Express {
        interface User extends AppUser {}
    }
}
