import type { LogsParamType } from '../type/logs-param.type.js';

export const LOGS_SERVICE = Symbol('LOGS_SERVICE');

export interface ILogsService {
    write(param: LogsParamType): Promise<void>;
}
