import type { UserInterface } from '../interface/user.interface.js';

export type UpdateUserType = Pick<
    UserInterface,
    'firstName' | 'lastName' | 'birthday' | 'avatar'
>;
