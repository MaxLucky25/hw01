import { LogAction } from '../entity/enum/log-action.enum.js';

export type LogsParamType = {
    action: LogAction;
    entityId: string;
    entityName: string;
    userId: string;
};
