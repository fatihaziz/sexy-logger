import winston, { Logger as WinstonLogger } from 'winston'

export enum SexyLogLevels {
	INFO = 'info',
	DEBUG = 'debug',
	ERROR = 'error',
	WARN = 'warn',
	HTTP ='http',
	SILLY = 'silly'
}
  
export type SexyLogLevelsType = keyof typeof SexyLogLevels 

export interface SexyLogger {
	loggerPlugin?: typeof winston
	createLogger?: () => WinstonLogger
	startTimerLog?: () => void
	stopTimerLog?: () => string
}

  
export interface SexyLoggerOptions {
	rootPath: string
	transporters?: {
		console?: boolean
		logs?: boolean
	}
	consoleMode?: number
	debug?: boolean
}