import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC = 'isPublic';

// Rend une route accessible sans jeton. Toutes les autres routes sont protégées.
export const Public = () => SetMetadata(IS_PUBLIC, true);
