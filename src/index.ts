/**
	 * @author Turnkey Developers <https://github.com/turnkey-devs>
	 * @version 1.0
	 * @copyright Turnkey 2020
	 *
	 * @description Logger Plugin
	 */

import winston, { Logger as winstonLogger } from 'winston'
import 'winston-daily-rotate-file'
import 'winston-timer'
import { DailyRotateFileTransportOptions } from 'winston-daily-rotate-file'
import morgan from 'morgan'
import { Response } from 'express'
import { toString } from 'utility/toString'
import path from 'path'
import { concat, each, isArray, isString, merge, toLower } from 'lodash'
import { isEmpty } from 'utility/isEmpty'
import { ConsoleTransportOptions } from 'winston/lib/winston/transports'
import { SexyLogLevelsType, SexyLogLevels, SexyLoggerOptions,SexyLogger } from 'sexy-logger.interface'

export const logLevelProperties = {
	levels: <Record<SexyLogLevels,any>>{
		error: 0,
		warn: 1,
		http: 2,
		info: 3,
		debug: 4,
		silly: 5,
	},
	colors: <Record<SexyLogLevels,any>>{
		http: 'green',
		error: 'red',
		warn: 'yellow',
		info: 'cyan bold',
		debug: 'gray',
		silly: 'grey',
	},
}
  
export class SexyLoggerFactory implements SexyLogger {
	public loggerPlugin : typeof winston
	public levels: typeof logLevelProperties
	private options: SexyLoggerOptions
  
	constructor(options?: SexyLoggerOptions) {
		this.loggerPlugin = winston
		this.options = options! || { rootPath: path.resolve('../'),consoleMode: 1 }
	}
  
	private getDailyTransportConfig(): DailyRotateFileTransportOptions{
		const dailyTransportConfig = {
			filename: 'server-%DATE%.log',
			dirname: `${this.config.rootPath}/logs/`,
			colorize: true,
			json: true,
			maxSize: '1g',
			maxDays: '14',
			zippedArchive: false,
			datePattern: 'YYYY-MM-DD',
			eol:',',
			format: winston.format.combine(),
		} as DailyRotateFileTransportOptions
		return dailyTransportConfig
	}
  
	private formatFilterNot(levelKey: logLevelType){
		const format = winston.format((info,opts)=>{
			if(this.config.debug)
				return info
			return info.level !== toLower(levelKey) ? info : false
		})
		return format()
	}
  
	private getConsoleTransportConfig(mode: number): ConsoleTransportOptions{
		const printIf = (info) =>{
			if(mode === 1){
				const dataText = info['data'] ? '\n>>> Debug: '+toString(info.data) + '\n ===' : ''
				return `[${info.timestamp}] [${info.level}] [${info.type || ''}]	[${info.label || ''}] [${info.moduleName || ''}]	:	${toString(info.message) || ''} ${dataText}`
			}
			else if (mode === 2)
			{
				return `[${info.timestamp}] [${info.level}]	[${info.label || ''}] : ${info.message}`
			}
			return info
		}
  
		const consoleTransportConfig: ConsoleTransportOptions = {
			format: winston.format
				.combine(
					this.formatFilterNot('DEBUG'),
					winston.format.colorize(),
					winston.format.errors(),
					winston.format.splat(),
					winston.format.printf(info => printIf(info)),
				),
		}
		return consoleTransportConfig
	}
  
	private getDailyTransport() {
		const config = this.getDailyTransportConfig()
		return new this.loggerPlugin.transports.DailyRotateFile(config)
	}
  
	private getConsoleTransport(mode?: number) {
		const config = this.getConsoleTransportConfig(mode || 1)
		return new this.loggerPlugin.transports.Console(config)
	}
  
	public streamLogger(){
		return morgan('combined' as any,{
			stream: {
				write: function(info){
					console.log({ info })
				},
			},
			skip: function(req,res: Response){
				return res.statusCode < 405
			}, 
		})
	}
  
	public createLogger () : winstonLogger {
		const logger = this.loggerPlugin.createLogger({
			levels: logLevelProperties.levels,
			level: logLevelProperties.levels.error,
			format: winston.format.combine(
				winston.format.timestamp({
					format: 'YYYY-MM-DD HH:mm:ss',
				}),
				winston.format.errors({ stack: true }),
				winston.format.splat(),
				winston.format.prettyPrint(),
				winston.format.json({ space:1 }),
			),
			handleExceptions: true,
		})
  
		if(this.config.transporters?.console !== false){
			logger.add(this.getConsoleTransport(this.config.consoleMode))
			logger.exceptions.handle(this.getConsoleTransport(this.config.consoleMode))
		}
		if(this.config.transporters?.logs !== false){
			logger.add(this.getDailyTransport())
			logger.exceptions.handle(this.getDailyTransport())
		}
  
		winston.addColors(logLevelProperties.colors)
  
		return logger
	}
}
  
export const logger = new BeautyLogFactory().createLogger()
  
export interface loggerMessageFormat {
	moduleName?: string
	type?: string
	label?: string
	message?: string
	data?: any
}
  
export class BeautyLogFormater {
  
	private logConfig: BeautyLogConfig
	private loggerInstance : winstonLogger
  
	constructor(configs: BeautyLogConfig,loggerInstance?: winstonLogger) {
		this.logConfig = configs
		this.loggerInstance = loggerInstance!
		return this
	}
  
	public _logExec = async (message: loggerMessageFormat, level?: logLevelType) => {
  
		message['moduleName'] = this.parseModuleName(message.moduleName)
		if(isEmpty(message['message'])) 
			message['message'] = '~'
      
		if(isEmpty(message['data']))
			message['data'] = undefined
  
		switch (level) {
			case 'DEBUG':
				await this._getLogger().debug(message)
				break
			case 'HTTP':
				await this._getLogger().http(message)
				break
			case 'WARN':
				await this._getLogger().warn(message)
				break
			case 'ERROR':
				await this._getLogger().error(message)
				break
			default:
				await this._getLogger().info(message)
				break
		}
  
	}
  
	private parseModuleName(callerModule: any){
		//To support files which don't have an module
		if(typeof callerModule == 'string'){
			return callerModule
		}
		if(!isEmpty(callerModule)){
  
			if(!callerModule.filename)
				return callerModule
  
			const parts = callerModule.filename!.split(path.sep)
			return path.join(parts[parts.length -2], parts.pop())
  
		}
		return callerModule
	}
  
	private  _getLogger() {
		const config = this.logConfig
		if(isEmpty(this.loggerInstance))
			this.loggerInstance = new BeautyLogFactory(config).createLogger()
		return this.loggerInstance
	}
  
	public errorHandler = (info?: any) => {
		let objectData = {}
      
		if(typeof info =='string')
			return {}
  
		const { message, ...restData } = info || {}
      
		if(restData){
			each(restData,(val,key)=>{
				if(val instanceof Error){
					val = val.toString()
				}
				objectData = merge(objectData,{
					[key]: val,
				})
			})
		}
      
		return objectData || info || {}
	}
  
	public routeLog = (callerModule, moduleName: string | string[], info?: any, logLevel?: logLevelType) =>{
		const data = this.errorHandler(info)
		const type = 'Route'
  
		let { message } = info || {}
		if(isString(info)) message = info
  
		let label 
		if(isString(moduleName)) label = `${moduleName}`
		if(isArray(moduleName)) label = `${moduleName[0]}/${moduleName[1]}`
  
		const { req, ...restData } = info || {}
		if(!isEmpty(req))
			message = `${req!.originalUrl!.replace(/\?.*$/, '')} ${message || ''}`
  
		const messageFormat: loggerMessageFormat = {
			label,
			message,
			data: restData,
			type,
			moduleName: callerModule,
		}
  
		this._logExec(messageFormat, logLevel || 'HTTP')
	}
  
	public serviceLog = (callerModule, moduleName: string | string[], info?: any, logLevel?: logLevelType) => {
      
		const data = this.errorHandler(info) || []
		const type = 'Service'
  
		let { message } = info || {}
		if(isString(info)) message = info
  
		let label 
		if(isString(moduleName)) label = `${moduleName}`
		if(isArray(moduleName)) label = `${moduleName[0]}/${moduleName[1]}`
  
		const messageFormat: loggerMessageFormat = {
			label,
			message,
			data,
			type,
			moduleName: callerModule,
		}
  
		this._logExec( messageFormat, logLevel)
	}
  
	public eventLog = (callerModule, moduleName: string | string[], info?: any, logLevel?: logLevelType) =>{
      
		const data = this.errorHandler(info)
		const type = 'Event'
  
		let { message } = info || {}
		if(isString(info)) message = info
  
		let label 
		if(isString(moduleName)) label = `${moduleName}`
		if(isArray(moduleName)) label = `${moduleName[0]}/${moduleName[1]}`
  
		const messageFormat: loggerMessageFormat = {
			label,
			message,
			data,
			type,
			moduleName: callerModule,
		}
  
		this._logExec( messageFormat, logLevel)
	}
  
	public systemLog = (callerModule, moduleName: string | string[], info?: any, logLevel?: logLevelType) => {
      
		const debug = this.errorHandler(info)
		const type = 'System'
  
		let { message } = info || {}
		if(isString(info)) message = info
		if(!isString(message)) message = toString(message)
  
		let label 
		if(isString(moduleName)) label = `${moduleName}`
		if(isArray(moduleName)) label = `${moduleName[0]}/${moduleName[1]}`
  
		const messageFormat: loggerMessageFormat = {
			label,
			message,
			data: debug,
			type,
			moduleName: callerModule,
		}
  
		this._logExec( messageFormat, logLevel)
	}
  
	public repoLog = (callerModule, moduleName: string | string[], info?: any, logLevel?: logLevelType) => {
      
		const data = this.errorHandler(info)
		const type = 'Repository'
  
		let { message } = info || {}
		if(isString(info)) message = info
  
		let label 
		if(isString(moduleName)) label = `${moduleName}`
		if(isArray(moduleName)) label = `${moduleName[0]}/${moduleName[1]}`
  
		const messageFormat: loggerMessageFormat = {
			label,
			message,
			data,
			type,
			moduleName: callerModule,
		}
  
		this._logExec( messageFormat, logLevel)
	}
  
	public rawLog = (callerModule,label:string,info?: any, logLevel?: logLevelType) => {
      
		const data = this.errorHandler(info)
  
		let { message } = info || {}
  
		if(isString(info)) message = info
  
		const messageFormat: loggerMessageFormat = {
			label,
			message,
			data,
			type: 'Raw',
			moduleName: callerModule,
		}
  
		this._logExec( messageFormat, logLevel)
	}
  
}